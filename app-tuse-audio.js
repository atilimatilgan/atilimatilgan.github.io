// Tuşe - ses: naylon tel sesi, zamanlayıcı (altyapı ve örnekler) ve mikrofondan nota tanıma.

const midiToFreq = (m) => 440 * 2 ** ((m - 69) / 12);
const freqToMidi = (f) => 69 + 12 * Math.log2(f / 440);

// ---------------------------------------------------------------------------
// Perde tespiti
// ---------------------------------------------------------------------------
// Tek ses perde tespiti: YIN algoritması (de Cheveigné & Kawahara, 2002).
// Dizüstü mikrofonları pes telin temel frekansını zayıf alır; YIN periyodu
// ölçtüğü için temel frekans zayıf olsa da doğru notayı bulur.

export function createPitchDetector({
  sampleRate,
  minFreq = 65, // pes E (82 Hz) altında biraz pay
  maxFreq = 1100, // 1. telin 19. perdesi (~988 Hz) üstünde biraz pay
  threshold = 0.15,
} = {}) {
  const tauMin = Math.max(2, Math.floor(sampleRate / maxFreq));
  let yin = new Float32Array(0);

  return function detect(buf) {
    const n = buf.length;
    let sumSq = 0;
    for (let i = 0; i < n; i++) sumSq += buf[i] * buf[i];
    const rms = Math.sqrt(sumSq / n);

    const tauMax = Math.min(Math.floor(sampleRate / minFreq), Math.floor(n / 2));
    const w = n - tauMax;
    if (yin.length < tauMax + 1) yin = new Float32Array(tauMax + 1);

    // Fark fonksiyonu + birikimli ortalamaya göre normalizasyon
    yin[0] = 1;
    let running = 0;
    for (let tau = 1; tau <= tauMax; tau++) {
      let d = 0;
      for (let j = 0; j < w; j++) {
        const diff = buf[j] - buf[j + tau];
        d += diff * diff;
      }
      running += d;
      yin[tau] = running > 0 ? (d * tau) / running : 1;
    }

    // Eşiğin altına düşen ilk çukur
    let tau = -1;
    for (let t = tauMin; t <= tauMax; t++) {
      if (yin[t] < threshold) {
        while (t + 1 <= tauMax && yin[t + 1] < yin[t]) t++;
        tau = t;
        break;
      }
    }
    if (tau === -1) {
      let best = tauMin;
      for (let t = tauMin + 1; t <= tauMax; t++) if (yin[t] < yin[best]) best = t;
      if (yin[best] >= 0.35) return { freq: null, clarity: 1 - yin[best], rms };
      tau = best;
    }

    // Pes telde ilk çukur 2. ya da 3. doğuşkana ait olabilir (vuruşun ilk anında temel ses zayıftır).
    // Periyodun iki ya da üç katı belirgin biçimde daha iyi oturuyorsa asıl nota odur; üstteki ses ayrıca bildirilir.
    // Tizde periyot iki örnek arasına düşebilir; o yüzden çukurların ara değerle bulunan gerçek dipleri karşılaştırılır.
    const depth = (t) => {
      if (t <= 1 || t >= tauMax) return yin[t];
      const denom = yin[t - 1] + yin[t + 1] - 2 * yin[t];
      return denom > 0 ? Math.max(0, yin[t] - (yin[t - 1] - yin[t + 1]) ** 2 / (8 * denom)) : yin[t];
    };
    let upper = null;
    for (let again = 0; again < 2; again++) {
      const here = depth(tau);
      if (here < 0.005) break;
      let low = -1;
      for (const k of [2, 3]) {
        const hi = Math.ceil(tau * k * 1.02);
        if (hi > tauMax) continue;
        for (let t = Math.floor(tau * k * 0.98); t <= hi; t++) if (yin[t] < 0.5 * here && (low === -1 || yin[t] < yin[low])) low = t;
      }
      if (low === -1) break;
      upper = upper ?? tau;
      tau = low;
    }

    // Parabolik ara değerleme ile perde altı (sub-sample) hassasiyet
    const refine = (t) => {
      if (t <= 1 || t >= tauMax) return t;
      const denom = yin[t - 1] + yin[t + 1] - 2 * yin[t];
      return denom === 0 ? t : t + (yin[t - 1] - yin[t + 1]) / (2 * denom);
    };
    return { freq: sampleRate / refine(tau), clarity: 1 - yin[tau], rms, upper: upper && { freq: sampleRate / refine(upper), clarity: 1 - yin[upper], tau: upper } };
  };
}

// Gitar için iki pencereli tespit. Kısa pencere (~45 ms) hızlı tepki verir.
// Pes notalarda (kalın E ve A tellerinin alt perdeleri) kısa pencereye yalnızca
// 3-4 periyot sığar ve oda gürültüsü/zayıf temel frekans sonucu bozabilir; o yüzden
// kısa pencere pes bir nota duyduğunda ya da hiçbir şey bulamadığında, uzun
// pencereyle (~90 ms) yeniden bakıyoruz.
export const LONG_WINDOW = 4096;
export const SHORT_WINDOW = 2048;
const LOW_CHECK_HZ = 200;

export function createGuitarDetector({ sampleRate, minClarity = 0.82 }) {
  const short = createPitchDetector({ sampleRate });
  const long = createPitchDetector({ sampleRate, minFreq: 60 });

  return function detect(buf) {
    const s = short(buf.length > SHORT_WINDOW ? buf.subarray(buf.length - SHORT_WINDOW) : buf);
    const shortOk = s.freq && s.clarity >= minClarity;
    if (buf.length <= SHORT_WINDOW || (shortOk && s.freq >= LOW_CHECK_HZ)) return { ...s, window: 'kısa' };
    const l = long(buf);
    const longOk = l.freq && l.clarity >= minClarity;
    if (longOk && (!shortOk || l.freq < LOW_CHECK_HZ)) return { ...l, rms: s.rms, window: 'uzun' };
    return { ...s, window: 'kısa' };
  };
}

// ---------------------------------------------------------------------------
// Naylon tel (Karplus-Strong): kısa bir vuruş, tel boyu kadar gecikmede dönerek söner.
// ---------------------------------------------------------------------------
export function pluckSamples(midi, sampleRate, seconds = 2.8) {
  const f = midiToFreq(midi);
  const period = sampleRate / f;
  const damp = 0.36; // naylon: tizler çabuk söner
  let whole = Math.floor(period - damp);
  let frac = period - damp - whole;
  if (frac < 0.15) {
    whole -= 1;
    frac += 1;
  }
  const allpass = (1 - frac) / (1 + frac);
  const t60 = Math.max(1.5, 5.2 - (midi - 40) * 0.085);
  const loss = 10 ** (-3 / (f * t60));
  const len = Math.floor(sampleRate * seconds);
  const line = new Float32Array(whole);
  // uyarım: yumuşatılmış gürültü, telin ~1/5'inden çekilmiş gibi taranmış
  let seed = 1234 + midi * 77;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const cutoff = Math.min(0.62, 0.1 + (f * 9) / sampleRate);
  let a = 0;
  let b = 0;
  const raw = new Float32Array(whole);
  for (let i = 0; i < whole * 2; i++) {
    a += cutoff * (rand() - a);
    b += cutoff * (a - b);
    raw[i % whole] = b;
  }
  const pick = Math.max(1, Math.round(whole * 0.19));
  let mean = 0;
  for (let i = 0; i < whole; i++) mean += line[i] = raw[i] - 0.85 * raw[(i + whole - pick) % whole];
  mean /= whole;
  for (let i = 0; i < whole; i++) line[i] -= mean;
  const out = new Float32Array(len);
  let p = 0;
  let prev = 0;
  let apIn = 0;
  let apOut = 0;
  let peak = 1e-6;
  for (let i = 0; i < len; i++) {
    const x = line[p];
    out[i] = x;
    peak = Math.max(peak, Math.abs(x));
    const lp = loss * ((1 - damp) * x + damp * prev);
    prev = x;
    const y = allpass * lp + apIn - allpass * apOut;
    apIn = lp;
    apOut = y;
    line[p] = y;
    p = p + 1 === whole ? 0 : p + 1;
  }
  const attack = Math.floor(sampleRate * 0.003);
  const release = Math.floor(sampleRate * 0.12);
  for (let i = 0; i < len; i++) out[i] = (out[i] / peak) * Math.min(1, i / attack) * Math.min(1, (len - i) / release);
  return out;
}

// ---------------------------------------------------------------------------
// Ses motoru
// ---------------------------------------------------------------------------
const MIN_CLARITY = 0.82;
const GATE = 10 ** (-50 / 20);

// Verilen periyotla tekrar etmeyen kısmın büyüklüğü: üstteki sesin açıklayamadığı pes tel sesi.
function residue(buf, tau) {
  let d = 0;
  for (let j = tau; j < buf.length; j++) d += (buf[j] - buf[j - tau]) ** 2;
  return Math.sqrt(d / (buf.length - tau));
}
const STEADY = 3; // karar için art arda aynı çıkması gereken bakış (her biri ~21 ms)
const STEADY_HIGH = 5;
const STEADY_DOUBT = 10;

// Ses parçalarından nota kararı. push(parça, şimdi, sessiz) → { pitch, note } ya da null.
export function createListener({ sampleRate }) {
  const detect = createGuitarDetector({ sampleRate, minClarity: MIN_CLARITY });
  const win = new Float32Array(LONG_WINDOW);
  const s = { chunks: 0, recent: [], doubt: false, past: [], before: null, rising: false, lowHit: false, avg: 0, armed: true, last: null, lastAt: 0, heardAt: 0 };
  return function push(data, now, muted = false) {
    win.copyWithin(0, data.length);
    win.set(data, win.length - data.length);
    if (++s.chunks % 2) return null;
    const r = detect(win);
    const rising = r.rms > GATE && r.rms > s.avg * 1.8 + 0.002;
    if (rising && !s.rising) {
      s.before = s.past[0]; // vuruştan hemen önceki ses
      s.lowHit = false;
    }
    s.rising = rising;
    s.past = [...s.past.slice(-3), win.slice(-SHORT_WINDOW)];
    if (rising && now - s.lastAt > 180) {
      s.armed = true;
      s.recent = [];
    }
    s.avg = s.avg * 0.85 + r.rms * 0.15;
    if (muted) {
      s.armed = false;
      s.recent = [];
      s.last = null;
      return null;
    }
    // Pes ses vuruştan önce de aynı güçte tınlıyorduysa yeni çalınan nota üsttekidir (E tınlarken oktavını çalmak gibi).
    const { upper } = r;
    if (upper && s.before && !s.lowHit) {
      const was = residue(s.before, upper.tau);
      const wasLow = residue(s.before, Math.round(sampleRate / r.freq)) < 0.5 * was; // önceki ses bu pes nota mıydı?
      if (!wasLow || residue(win.subarray(-SHORT_WINDOW), upper.tau) > 1.4 * was) s.lowHit = true; // pes tele bu vuruşta basılmış
    }
    const doubt = !!(upper && upper.clarity > MIN_CLARITY && s.before && !s.lowHit);
    const { freq, clarity } = doubt ? upper : r;
    const m = freq && r.rms > GATE && clarity > MIN_CLARITY ? freqToMidi(freq) : null;
    if (m === null || m < 38 || m > 82) {
      s.recent = [];
      if (s.last !== null && now - s.heardAt > 350) {
        s.last = null;
        return { pitch: null };
      }
      return null;
    }
    s.heardAt = now;
    const midi = Math.round(m);
    s.recent = [...s.recent.slice(1 - STEADY_DOUBT), midi];
    // Tiz bir ses, henüz oturmamış pes telin doğuşkanı olabilir; vuruştan sonra ona biraz daha süre ver.
    s.doubt = doubt || (s.doubt && s.recent.length > 1 && s.recent.at(-2) === midi);
    const need = s.doubt ? STEADY_DOUBT : s.armed && midi >= 52 ? STEADY_HIGH : STEADY;
    if (s.recent.length < need || s.recent.slice(-need).some((x) => x !== midi)) return null;
    const out = { pitch: { midi, cents: (m - midi) * 100 }, note: null };
    // uygulamanın kendi sesinin kuyruğu nota sayılmasın: ilk nota mutlaka bir vuruşla başlar
    // vuruş yokken bir oktav (ya da oktav + beşli) yukarı atlama yeni nota değil, sönen telin doğuşkanıdır
    const overtone = !s.armed && s.last !== null && [12, 19, 24].includes(midi - s.last);
    if (overtone) return null;
    if (s.armed || (s.last !== null && s.last !== midi)) {
      s.armed = false;
      s.last = midi;
      s.lastAt = now;
      out.note = midi;
    }
    return out;
  };
}

export class Sound {
  constructor() {
    this.ctx = null;
    this.buffers = new Map();
    this.live = new Set();
    this.run = null;
    this.stream = null;
    this.mutedUntil = 0;
    this.listenWhilePlaying = false;
    this.onNote = null;
    this.onPitch = null;
  }

  async ready() {
    if (!this.ctx) {
      const ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      this.ctx = ctx;
      const out = ctx.createDynamicsCompressor();
      out.threshold.value = -14;
      out.ratio.value = 3;
      const body = ctx.createBiquadFilter();
      body.type = 'peaking';
      body.frequency.value = 190;
      body.Q.value = 0.9;
      body.gain.value = 3.5;
      const soft = ctx.createBiquadFilter();
      soft.type = 'highshelf';
      soft.frequency.value = 3200;
      soft.gain.value = -5;
      // küçük bir oda
      const ir = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.1), ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = ir.getChannelData(c);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2;
      }
      const room = ctx.createConvolver();
      room.buffer = ir;
      const wet = ctx.createGain();
      wet.gain.value = 0.11;
      body.connect(soft).connect(out);
      soft.connect(room).connect(wet).connect(out);
      // altyapı ve solo üst üste binince ses tavana çarpmasın
      this.out = ctx.createGain();
      this.out.gain.value = 0.62;
      out.connect(this.out).connect(ctx.destination);
      this.lead = ctx.createGain();
      this.lead.gain.value = 0.75;
      this.back = ctx.createGain();
      this.back.gain.value = 0.6;
      this.lead.connect(body);
      this.back.connect(body);
    }
    if (this.ctx.state !== 'running') await this.ctx.resume();
    return this.ctx;
  }

  buffer(midi) {
    if (!this.buffers.has(midi)) {
      const data = pluckSamples(midi, this.ctx.sampleRate);
      const b = this.ctx.createBuffer(1, data.length, this.ctx.sampleRate);
      b.copyToChannel(data, 0);
      this.buffers.set(midi, b);
    }
    return this.buffers.get(midi);
  }

  tone(midi, when, vel, bus, dur) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffer(midi);
    const g = this.ctx.createGain();
    g.gain.value = vel;
    src.connect(g).connect(bus);
    src.start(when);
    if (dur) {
      g.gain.setValueAtTime(vel, when + dur);
      g.gain.setTargetAtTime(0, when + dur, 0.07);
      src.stop(when + dur + 0.5);
    }
    src.level = g.gain;
    this.live.add(src);
    src.onended = () => this.live.delete(src);
  }

  tick(when, strong) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.frequency.value = strong ? 1500 : 1100;
    g.gain.setValueAtTime(strong ? 0.12 : 0.07, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.05);
    o.connect(g).connect(this.ctx.destination);
    o.start(when);
    o.stop(when + 0.06);
  }

  // Tek nota (dokunulan perde). Hoparlörden çıkan ses mikrofona girer; o sırada dinlemeyi durdur.
  async pluck(midi, muteMs = 900) {
    await this.ready();
    this.mutedUntil = performance.now() + muteMs;
    this.tone(midi, this.ctx.currentTime + 0.005, 0.9, this.lead);
  }

  // Zamanlayıcı. getRound(k) her turda { events: [{ t, midi, dur, vel, bus, data }], length } verir (vuruş cinsinden).
  async start({ getRound, bpm, loop = true, countIn = 0, onEvent, onBeat, onEnd }) {
    await this.ready();
    this.stop();
    const run = { bpm, loop, getRound, onEvent, onBeat, onEnd, anchorTime: this.ctx.currentTime + 0.12, anchorBeat: -countIn, round: 0, roundStart: 0, queue: [], marks: [], beat: -countIn, countIn };
    const load = () => {
      const r = getRound(run.round);
      run.length = Math.max(1, r.length || 0);
      run.events = [...r.events].sort((a, b) => a.t - b.t);
      run.i = 0;
    };
    load();
    const timeOf = (b) => run.anchorTime + ((b - run.anchorBeat) * 60) / run.bpm;
    run.timeOf = timeOf;
    const schedule = () => {
      if (this.run !== run) return;
      const now = this.ctx.currentTime;
      const ahead = now + (document.hidden ? 1.6 : 0.18);
      for (let guard = 0; guard < 500; guard++) {
        const e = run.events[run.i];
        const nextNote = e ? run.roundStart + e.t : Infinity;
        const end = run.roundStart + run.length;
        const nextBeat = run.done ? Infinity : run.beat;
        const b = Math.min(nextNote, nextBeat, end);
        if (timeOf(b) > ahead) break;
        const when = Math.max(now + 0.002, timeOf(b));
        if (b === nextBeat && nextBeat < end) {
          const inCount = run.beat < 0;
          if (inCount) this.tick(when, run.beat === -run.countIn);
          run.marks.push({ time: when, beat: run.beat, round: run.round, inRound: run.beat - run.roundStart });
          run.beat += 1;
        } else if (b === nextNote) {
          this.tone(e.midi, when, e.vel ?? 0.85, e.bus === 'back' ? this.back : this.lead, e.dur ? (e.dur * 60) / run.bpm + 0.12 : 0);
          run.queue.push({ time: when, e, round: run.round });
          run.i += 1;
        } else {
          if (!run.loop) {
            run.done = true;
            run.endTime = timeOf(end);
            break;
          }
          run.roundStart = end;
          run.round += 1;
          load();
        }
      }
      if (run.done && now > run.endTime + 0.05) {
        this.stop();
        onEnd?.();
      }
    };
    // ekrandaki ışıklar, sesin gerçekten duyulduğu ana göre yanar
    const paint = () => {
      if (this.run !== run) return;
      const heard = this.ctx.currentTime - (this.ctx.outputLatency || 0);
      // shift ayrı satırda: onBeat?.(kuyruk.shift()) yazılırsa ve onBeat yoksa kuyruk hiç boşalmaz, sayfa donar
      while (run.marks.length && run.marks[0].time <= heard) {
        const mark = run.marks.shift();
        onBeat?.(mark);
      }
      while (run.queue.length && run.queue[0].time <= heard) {
        const q = run.queue.shift();
        onEvent?.(q.e, q.round);
      }
    };
    this.run = run;
    run.timers = [setInterval(schedule, 40), setInterval(paint, 16)];
    schedule();
  }

  setBpm(bpm) {
    const r = this.run;
    if (!r) return;
    const now = this.ctx.currentTime + 0.18;
    const beat = r.anchorBeat + ((now - r.anchorTime) * r.bpm) / 60;
    r.anchorTime = now;
    r.anchorBeat = beat;
    r.bpm = bpm;
  }

  get playing() {
    return !!this.run;
  }

  stop() {
    if (this.run) {
      this.run.timers.forEach(clearInterval);
      this.run = null;
      this.mutedUntil = performance.now() + 500;
    }
    for (const s of this.live) {
      try {
        // kısa bir sönüş: hem çıt sesi olmasın hem yeni akor eskisinin üstüne binmesin
        const now = this.ctx.currentTime;
        s.level?.cancelScheduledValues?.(now);
        s.level?.setTargetAtTime?.(0, now, 0.006);
        s.stop(now + 0.04);
      } catch {
        /* henüz başlamamış */
      }
    }
    this.live.clear();
  }

  // -------------------------------------------------------------------------
  // Mikrofon
  // -------------------------------------------------------------------------
  get micOn() {
    return !!this.stream;
  }

  async micStart() {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Bu tarayıcı mikrofona izin vermiyor.');
    // Konuşma için yapılan yankı/gürültü işlemleri gitar sesini bozar; hepsi kapalı.
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    try {
      await this.ready();
      if (!this.tapReady) {
        await this.ctx.audioWorklet.addModule('app-tuse-tap.js?v=1.6');
        this.tapReady = true;
      }
      this.listen(this.ctx.createMediaStreamSource(this.stream));
    } catch (e) {
      this.micStop();
      throw e;
    }
  }

  // Kaynağı dinlemeye bağlar (mikrofon; sınamada herhangi bir ses düğümü).
  listen(source) {
    this.source = source;
    this.tap = new AudioWorkletNode(this.ctx, 'tuse-tap', { channelCount: 1, channelCountMode: 'explicit', numberOfOutputs: 1 });
    const zero = this.ctx.createGain();
    zero.gain.value = 0;
    source.connect(this.tap).connect(zero).connect(this.ctx.destination);
    const push = createListener({ sampleRate: this.ctx.sampleRate });
    this.tap.port.onmessage = ({ data }) => {
      const now = performance.now();
      const r = push(data, now, now < this.mutedUntil || (this.playing && !this.listenWhilePlaying));
      if (!r) return;
      if (r.pitch !== undefined) this.onPitch?.(r.pitch);
      if (r.note != null) this.onNote?.(r.note);
    };
  }

  micStop() {
    this.source?.disconnect();
    this.tap?.disconnect();
    if (this.tap) this.tap.port.onmessage = null;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = this.source = this.tap = null;
    this.onPitch?.(null);
  }
}
