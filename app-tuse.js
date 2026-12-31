// Tuşe - arayüz. Ortada hep aynı klavye; ekranlar (Gam, Akor, Notalar, Solo) üstünü ve altını değiştirir.
import * as C from './app-tuse-core.js?v=1.6';
import { LESSONS, SCALE_PATH, todayPlan } from './app-tuse-ders.js?v=1.6';
import { CHORD_LESSONS } from './app-tuse-akor-ders.js?v=1.6';
import { nextCard } from './app-tuse-akor.js?v=1.6';
import { makeAkor, akorDefaults, chordBox, readShape } from './app-tuse-akor-ekran.js?v=1.6';
import { Sound } from './app-tuse-audio.js?v=1.6';

const $ = (s) => document.querySelector(s);
const sound = new Sound();
const COURSES = [
  { title: 'Solo dersleri', intro: 'Klavyeyi tanı, gamları bölge bölge aç, sonunda kendi solonu çal.', lessons: LESSONS },
  { title: 'Akor dersleri', intro: 'Bildiğin akorları hüzünlü, canlı ya da öfkeli yapan dokunuşlar ve araya giren akorlar.', lessons: CHORD_LESSONS },
];
const ALL_LESSONS = COURSES.flatMap((c) => c.lessons);

// ---------------------------------------------------------------------------
// Kayıtlı durum (yalnızca bu tarayıcıda)
// ---------------------------------------------------------------------------
const KEY = 'tuse';
const st = {
  root: 4, scale: 'minpent', region: 0, line: 0, label: 'name', pattern: 'line', bpm: 70,
  step: 's6', ask: 'name', acc: false, stats: {},
  song: 'Em C G D', soloScale: null, soloRegion: 0, soloBpm: 76, beats: 4, demo: 'on', density: 'few', seed: 1,
  lessons: {}, lessonStep: {}, cleared: {}, ...akorDefaults,
};
try {
  // ilk günkü adla kaydedilmiş ilerleme varsa taşı
  const old = localStorage.getItem('sap-haritasi');
  if (old && !localStorage.getItem(KEY)) localStorage.setItem(KEY, old);
  localStorage.removeItem('sap-haritasi');
  Object.assign(st, JSON.parse(localStorage.getItem(KEY)) || {});
} catch {
  /* kayıt yok ya da okunamıyor */
}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
    /* gizli pencere */
  }
};
const set = (patch) => {
  Object.assign(st, patch);
  save();
};

// ---------------------------------------------------------------------------
// DOM yardımcıları
// ---------------------------------------------------------------------------
function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter((x) => x != null && x !== false));
  return e;
}
// Yeniden çizimde klavye odağı kaybolmasın: odaktaki düğme data-k ile geri bulunur.
function mount(box, ...kids) {
  const k = box.contains(document.activeElement) ? document.activeElement.dataset.k : null;
  box.replaceChildren(...kids.flat(9).filter(Boolean));
  if (k) box.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
}
const chip = (k, on, label, fn) => h('button', { type: 'button', class: 'chip', 'data-k': k, 'aria-pressed': String(!!on), onclick: fn }, label);
const btn = (k, label, fn, cls = '') => h('button', { type: 'button', class: `btn ${cls}`, 'data-k': k, onclick: fn }, label);
const seg = (label, value, options, fn) => h('div', { class: 'seg', role: 'group', 'aria-label': label },
  options.map(([v, text]) => h('button', { type: 'button', 'data-k': `${label}-${v}`, 'aria-pressed': String(v === value), onclick: () => fn(v) }, text)));
const tempo = (value, fn) => {
  const out = h('span', {}, `${value} vuruş/dk`);
  return h('label', { class: 'tempo' }, 'Tempo', h('input', { type: 'range', min: 40, max: 140, step: 2, value, 'data-k': 'tempo', oninput: (e) => {
    out.textContent = `${e.target.value} vuruş/dk`;
    fn(Number(e.target.value));
    sound.setBpm(Number(e.target.value));
  } }), out);
};
const message = (text) => {
  $('#msg').hidden = !text;
  $('#msg').textContent = text || '';
};
const joinTr = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ve ${a.at(-1)}`);

// ---------------------------------------------------------------------------
// Klavye
// ---------------------------------------------------------------------------
const NS = 'http://www.w3.org/2000/svg';
const s = (tag, attrs, parent, text) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text != null) e.textContent = text;
  parent?.append(e);
  return e;
};
const board = (() => {
  const W = 1080;
  const H = 226;
  const NUT = 72;
  const TOP = 22;
  const GAP = 33;
  const K = 26;
  const X = (f) => NUT + ((W - 8 - NUT) * (1 - 2 ** (-f / K))) / (1 - 2 ** (-C.FRETS / K));
  const cx = (f) => (f === 0 ? NUT - 24 : (X(f - 1) + X(f)) / 2);
  const cy = (n) => TOP + (n - 1) * GAP;
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'board', role: 'img', 'aria-label': 'Gitar klavyesi, boş telden 15. perdeye' });
  s('rect', { x: NUT, y: TOP - 14, width: W - 8 - NUT, height: GAP * 5 + 28, class: 'wood' }, svg);
  const band = s('rect', { y: TOP - 18, height: GAP * 5 + 36, rx: 8, class: 'band' }, svg);
  for (const f of [3, 5, 7, 9, 15]) s('circle', { cx: cx(f), cy: cy(3.5), r: 6, class: 'inlay' }, svg);
  for (const y of [2.5, 4.5]) s('circle', { cx: cx(12), cy: cy(y), r: 6, class: 'inlay' }, svg);
  for (let f = 1; f <= C.FRETS; f++) s('line', { x1: X(f), x2: X(f), y1: TOP - 14, y2: cy(6) + 14, class: 'fret' }, svg);
  s('line', { x1: NUT, x2: NUT, y1: TOP - 15, y2: cy(6) + 15, class: 'nut' }, svg);
  for (let n = 1; n <= 6; n++) {
    s('line', { x1: NUT, x2: W - 8, y1: cy(n), y2: cy(n), class: 'string', 'stroke-width': 0.9 + n * 0.32 }, svg);
    s('text', { x: 11, y: cy(n) + 5, class: 'sname' }, svg, C.STRING_NAMES[n - 1]);
  }
  for (let f = 0; f <= C.FRETS; f++) s('text', { x: cx(f), y: H - 6, class: `num${[3, 5, 7, 9, 12, 15].includes(f) ? ' mark' : ''}` }, svg, f === 0 ? 'boş' : f);
  const lines = s('g', { class: 'links' }, svg);
  const layer = s('g', {}, svg);
  const now = Array.from({ length: 6 }, () => s('circle', { r: 17, class: 'now' }, svg));
  const hits = s('g', {}, svg);
  let onCell = null;
  for (let n = 1; n <= 6; n++) for (let f = 0; f <= C.FRETS; f++) {
    const x1 = f === 0 ? NUT - 48 : X(f - 1);
    const r = s('rect', { x: x1, y: cy(n) - GAP / 2, width: (f === 0 ? NUT : X(f)) - x1, height: GAP, class: 'hit', 'data-c': `${n}:${f}` }, hits);
    r.addEventListener('click', () => onCell?.(n, f));
  }
  $('#boardwrap').append(svg);
  let timer;
  return {
    set onCell(fn) { onCell = fn; },
    draw(notes, range = null, links = []) {
      layer.replaceChildren();
      lines.replaceChildren();
      for (const [a, b] of links) s('line', { x1: cx(a[1]), y1: cy(a[0]), x2: cx(b[1]), y2: cy(b[0]) }, lines);
      for (const n of notes) {
        const g = s('g', { class: `n ${n.cls}`, transform: `translate(${cx(n.fret)} ${cy(n.string)})` }, layer);
        s('circle', { r: n.cls.includes('faint') ? 5.5 : 14 }, g);
        if (n.text) s('text', { y: 4.5, ...(n.text.length > 2 ? { class: 'long' } : {}) }, g, n.text);
      }
      band.style.display = range ? '' : 'none';
      if (range) {
        const x1 = range[0] === 0 ? NUT - 46 : X(range[0] - 1) + 2;
        band.setAttribute('x', x1);
        band.setAttribute('width', X(Math.max(1, range[1])) - 2 - x1);
      }
    },
    flash(string, fret, ms = 500) {
      this.flashAll([{ string, fret }], ms);
    },
    flashAll(places, ms = 500) {
      now.forEach((c, i) => {
        const p = places[i];
        c.classList.toggle('on', !!p);
        if (!p) return;
        c.setAttribute('cx', cx(p.fret));
        c.setAttribute('cy', cy(p.string));
      });
      clearTimeout(timer);
      timer = setTimeout(() => now.forEach((c) => c.classList.remove('on')), ms);
    },
    // Dar ekranda çalışılan yer görünür kalsın
    reveal(lo, hi) {
      const w = $('#boardwrap');
      if (w.scrollWidth <= w.clientWidth) return;
      const scale = svg.getBoundingClientRect().width / W;
      w.scrollTo({ left: ((cx(lo) + cx(hi)) / 2) * scale - w.clientWidth / 2, behavior: 'smooth' });
    },
  };
})();

// ---------------------------------------------------------------------------
// Tab
// ---------------------------------------------------------------------------
let tabButtons = [];
function tabView(bars, { chords = false, empty = false } = {}) {
  tabButtons = [];
  return h('div', { class: `tab${chords ? ' chords' : ''}${empty ? ' empty' : ''}`, role: 'group', 'aria-label': 'Tab' }, bars.map((bar) => h('div', { class: 'bar', style: chords ? '' : `--w:${Math.max(120, bar.events.length * 21 + 24)}px` },
    bar.head,
    h('div', { class: 'lines' }),
    bar.events.map((e) => {
      const b = h('button', {
        type: 'button', class: e.mark ? 't' : '', tabindex: '-1', 'aria-label': `${e.name}, ${e.string}. tel ${e.fret === 0 ? 'boş' : `${e.fret}. perde`}`,
        style: `left:calc(16px + (100% - 30px) * ${(e.t / bar.length).toFixed(4)});top:${8 + (e.string - 1) * 16}px`,
        onclick: () => {
          board.flash(e.string, e.fret, 900);
          sound.pluck(e.midi);
        },
      }, String(e.fret));
      tabButtons[e.i] = b;
      return b;
    }))));
}
let lit = null;
function lightTab(i) {
  lit?.classList.remove('on');
  lit = tabButtons[i] || null;
  lit?.classList.add('on');
}
function toBars(events, beats) {
  const count = Math.ceil((events.at(-1).t + events.at(-1).dur - 1e-6) / beats);
  return Array.from({ length: count }, (_, b) => ({ length: beats, events: events.filter((e) => e.t >= b * beats - 1e-6 && e.t < (b + 1) * beats - 1e-6).map((e) => ({ ...e, t: e.t - b * beats })) }));
}
function stopAll() {
  sound.stop();
  lightTab(-1);
}

const noteText = (n) => (st.label === 'name' ? n.name : st.label === 'degree' ? n.degree : '');
const legend = (items) => h('p', { class: 'legend' }, items.map(([css, text]) => h('span', {}, h('i', { style: css }), text)));

// ---------------------------------------------------------------------------
// Gam
// ---------------------------------------------------------------------------
const gam = {
  found: null, // "gizle ve bul" açıkken: bulunan notalar
  data() {
    const scale = C.buildScale(st.root, st.scale);
    const regions = C.buildRegions(scale);
    const region = st.region >= 0 ? regions[Math.min(st.region, 4)] : null;
    const notes = region ? region.notes : st.line ? C.neckNotes(scale).filter((n) => n.string === st.line) : null;
    return { scale, regions, region, notes };
  },
  change(patch) {
    stopAll();
    this.found = null;
    set(patch);
    this.render();
    const { region } = this.data();
    if (region) board.reveal(region.lo, region.hi);
  },
  render() {
    const d = (this.d = this.data());
    const { scale, regions, region } = d;
    const select = (k, label, value, options, fn) => h('select', { 'data-k': k, 'aria-label': label, onchange: (e) => fn(e.target.value) }, options.map(([v, t]) => h('option', { value: v, selected: String(v) === String(value) }, t)));
    mount($('#head'), h('div', { class: 'stack' },
      h('div', { class: 'stack', style: 'gap:6px' },
        h('div', { class: 'pick' },
          select('root', 'Kök nota', st.root, C.ROOT_LABELS.map((n, pc) => [pc, n]), (v) => this.change({ root: Number(v) })),
          select('scale', 'Gam', st.scale, C.SCALES.map((x) => [x.id, x.name]), (v) => this.change({ scale: v })),
          h('span', { class: 'notes', style: 'margin-left:auto' }, scale.notes.map((n) => n.name).join(' '))),
        h('p', { class: 'soft lead' }, scale.note)),
      h('div', { class: 'row' },
        h('div', { class: 'chips', role: 'group', 'aria-label': 'Klavye bölgesi' },
          chip('r-1', !region, 'Tüm klavye', () => this.change({ region: -1 })),
          regions.map((r) => chip(`r${r.index}`, region?.index === r.index, `${r.label}. perde`, () => this.change({ region: r.index })))),
        h('div', { class: 'push' }, seg('Etiket', st.label, [['name', 'Nota'], ['degree', 'Derece'], ['none', 'Etiketsiz']], (v) => {
          set({ label: v });
          this.render();
        }))),
      !region && h('div', { class: 'chips', role: 'group', 'aria-label': 'Tek tel' },
        chip('l0', !st.line, 'Bütün teller', () => this.change({ line: 0 })),
        [6, 5, 4, 3, 2, 1].map((n) => chip(`l${n}`, st.line === n, `${n}. tel`, () => this.change({ line: n }))))));
    this.draw();
    this.foot();
  },
  draw() {
    const { scale, region, notes } = this.d;
    const key = (n) => `${n.string}:${n.fret}`;
    const inside = notes && new Set(notes.map(key));
    const marks = C.neckNotes(scale).filter((n) => !inside || !inside.has(key(n))).map((n) => ({ ...n, cls: inside ? 'plain faint' : n.role, text: inside ? '' : noteText(n) }));
    for (const n of notes || []) {
      if (this.found && !this.found.has(key(n))) continue;
      marks.push({ ...n, cls: n.role, text: this.found ? n.name : noteText(n) });
    }
    if (this.found) marks.splice(0, marks.length, ...marks.filter((n) => !n.cls.includes('faint')));
    if (this.miss) marks.push({ ...this.miss, cls: 'wrong', text: C.bothNames(C.midiAt(this.miss.string, this.miss.fret)).split('/')[0] });
    board.draw(marks, region ? [region.lo, region.hi] : null);
  },
  foot() {
    const { scale, region, notes } = this.d;
    if (!notes) {
      mount($('#foot'), h('div', { class: 'stack' }, this.legend(), h('p', { class: 'soft' }, 'Tab görmek ve dinlemek için bir perde bölgesi ya da tek bir tel seç.')));
      return;
    }
    if (this.found) {
      const done = this.found.size === notes.length;
      mount($('#foot'), h('div', { class: 'stack' },
        h('p', { class: `question${done ? '' : ''}`, role: 'status' }, done ? `Tamam: ${notes.length} notanın hepsi. ${this.misses ? `${this.misses} yanlış basış.` : 'Hiç yanlış basmadın.'}${region ? (this.misses <= 2 ? ' Bu bölge artık sende.' : ' En çok iki yanlışla bitirirsen bölge tamam sayılır.') : ''}` : `${notes.length} notadan ${this.found.size} tanesi bulundu`),
        !done && h('p', { class: 'soft' }, `Notalar gizli. ${region ? 'Mavi bölgede' : `${st.line}. telde`} ${scale.root} ${scale.name} notalarını ${sound.micOn ? 'gitarında çal ya da perdelere dokun' : 'perdelere dokunarak bul; gitarınla çalmak istersen Mikrofon düğmesini aç'}.`),
        h('div', { class: 'row' }, btn('again', done ? 'Bir daha' : 'Baştan', () => this.hide(), done ? 'main' : ''), btn('show', 'Notaları göster', () => {
          this.found = null;
          this.draw();
          this.foot();
        }))));
      return;
    }
    const events = C.patternEvents(notes, st.pattern).map((e, i) => ({ ...e, i, mark: e.role === 'root' }));
    this.events = events;
    const roots = notes.filter((n) => n.role === 'root').map((n) => `${n.string}. tel ${n.fret === 0 ? 'boş' : n.fret}`);
    mount($('#foot'), h('div', { class: 'stack' },
      h('div', { class: 'row' },
        btn('play', sound.playing ? 'Durdur' : 'Dinle', () => this.toggle(), 'main'),
        seg('Çalışma', st.pattern, C.PATTERNS.map((p) => [p.id, p.name]), (v) => {
          stopAll();
          set({ pattern: v });
          this.foot();
        }),
        tempo(st.bpm, (v) => set({ bpm: v })),
        h('div', { class: 'push' }, btn('hide', 'Gizle ve bul', () => this.hide()))),
      tabView(toBars(events, 4)),
      h('div', { class: 'row' }, this.legend(), h('p', { class: 'soft small push' }, `Kökler (${scale.root}): ${roots.join(', ')}.`)),
      h('details', {}, h('summary', {}, 'Nasıl çalışayım?'), h('ol', {},
        h('li', {}, 'Bölgeyi tab\'dan çal; çalarken tab\'a değil klavyeye bak. Çalan nota klavyede turuncu halkayla yanar.'),
        h('li', {}, 'Koyu mavi kökleri ezberle. Kökü bilince gerisi hep aynı şekil: kökü değiştirdiğinde şekil klavyede kayar.'),
        h('li', {}, '"Gizle ve bul" ile notaları kapat ve bölgeyi boş klavyeden çıkar.'),
        h('li', {}, 'İki komşu bölge rahatlayınca aralarında geçiş yap: ortak perdeler köprüdür.')))));
  },
  legend() {
    const added = this.d.scale.notes.some((n) => n.role === 'added');
    return legend([['background:var(--blue)', 'kök'], ['background:var(--mid)', `${this.d.scale.degrees.includes('3') ? 'majör' : 'minör'} akorun sesleri`], ['background:#d3eaf6;border-color:#8dbfd9', 'gamın diğer sesleri'], added && ['background:#fff;border-color:#7d9aa8', 'pentatoniğe eklenen']].filter(Boolean));
  },
  hide() {
    stopAll();
    this.found = new Set();
    this.misses = 0;
    this.draw();
    this.foot();
  },
  async toggle() {
    if (sound.playing) {
      stopAll();
      this.foot();
      return;
    }
    const last = this.events.at(-1);
    const length = Math.ceil((last.t + last.dur - 1e-6) / 4) * 4;
    await sound.start({ bpm: st.bpm, getRound: () => ({ events: this.events, length }), onEvent: (e) => {
      board.flash(e.string, e.fret, (e.dur * 60000) / st.bpm + 120);
      lightTab(e.i);
    } });
    this.foot();
  },
  hit(string, fret) {
    const { notes } = this.d;
    board.flash(string, fret);
    if (!this.found || this.found.size === notes.length) return;
    const n = notes.find((x) => x.string === string && x.fret === fret);
    clearTimeout(this.missTimer);
    this.miss = null;
    if (n) {
      this.found.add(`${string}:${fret}`);
      if (this.found.size === notes.length && this.d.region && this.misses <= 2) set({ cleared: { ...st.cleared, [`${st.root}:${st.scale}:${this.d.region.index}`]: 1 } });
    } else {
      this.misses++;
      this.miss = { string, fret };
      this.missTimer = setTimeout(() => {
        this.miss = null;
        if (current === this) this.draw();
      }, 900);
    }
    this.draw();
    this.foot();
  },
  cell(string, fret) {
    sound.pluck(C.midiAt(string, fret));
    this.hit(string, fret);
  },
  heard(midi) {
    const { region } = this.d;
    if (!region && !st.line) {
      board.flashAll(C.everyPlace(midi), 900);
      return;
    }
    const open = st.line && !region ? C.midiAt(st.line, 0) : null;
    const p = open !== null && midi >= open && midi <= open + C.FRETS ? { string: st.line, fret: midi - open } : C.placeMidi(midi, { region });
    if (p) this.hit(p.string, p.fret);
  },
  key(e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const n = Math.max(-1, Math.min(4, st.region + (e.key === 'ArrowRight' ? 1 : -1)));
      if (n !== st.region) this.change({ region: n });
      return true;
    }
    if (e.key === ' ' && this.d.notes && !this.found) {
      this.toggle();
      return true;
    }
    return false;
  },
};

// ---------------------------------------------------------------------------
// Notalar: saymadan bul
// ---------------------------------------------------------------------------
const quiz = {
  q: null,
  setup() {
    const step = C.STEPS.find((x) => x.id === st.step) || C.STEPS[0];
    const g = gam.data();
    const region = g.region || g.regions[0];
    this.step = step;
    this.scale = step.id === 'scale' ? g.scale : null;
    this.cells = C.quizCells(step, { accidentals: st.acc, region });
    this.region = step.id === 'scale' ? region : null;
  },
  name(pc) {
    return this.scale?.byPc.get(C.mod(pc))?.name ?? C.bothNames(pc);
  },
  change(patch) {
    this.stop();
    set(patch);
    this.render();
  },
  stop() {
    clearTimeout(this.timer);
    this.q = null;
  },
  render() {
    this.setup();
    const { step, cells } = this;
    const levels = cells.map((c) => C.mastery(st.stats[C.cellKey(c)]));
    const known = levels.filter((x) => x === 3).length;
    mount($('#head'), h('div', { class: 'stack' },
      h('div', { class: 'chips', role: 'group', 'aria-label': 'Adım' }, C.STEPS.map((x) => chip(x.id, x.id === st.step, x.name, () => this.change({ step: x.id })))),
      h('div', { class: 'row' },
        seg('Soru', st.ask, [['name', 'Adını söyle'], ['find', 'Yerini bul']], (v) => this.change({ ask: v })),
        step.id !== 'scale' && h('label', { class: 'check' }, h('input', { type: 'checkbox', 'data-k': 'acc', checked: st.acc, onchange: (e) => this.change({ acc: e.target.checked }) }), 'Diyez ve bemoller de gelsin'),
        this.q && h('div', { class: 'push' }, btn('end', 'Bitir', () => {
          this.stop();
          this.render();
        }))),
      this.q ? this.question() : h('p', { class: 'lead' }, step.id === 'scale' ? `${this.scale.root} ${this.scale.name}, ${this.region.label}. perde: ${this.scale.notes.map((n) => n.name).join(' ')}. Gamı ve bölgeyi Gam ekranından değiştirebilirsin.` : step.hint)));
    if (this.q) this.drawQuestion();
    else {
      board.draw(cells.map((c, i) => ({ ...c, cls: `m${levels[i]}`, text: this.name(C.midiAt(c.string, c.fret)).split('/')[0] })), this.region ? [this.region.lo, this.region.hi] : null);
    }
    if (this.q) this.answers();
    else {
      mount($('#foot'), h('div', { class: 'stack' },
        h('div', { class: 'row' }, btn('start', 'Başla', () => this.start(), 'main'), h('p', {}, known ? `${cells.length} notanın ${known} tanesini saymadan biliyorsun.` : 'Önce klavyeye bak, sonra başla. Saymak serbest ama hedef iki saniyenin altı.')),
        legend([['background:#fff;border-color:#aeb9be', 'henüz sorulmadı'], ['background:#f3c3b4', 'karıştırıyorsun'], ['background:#f7e3a3', 'doğru ama yavaş'], ['background:#b5dfc3', 'biliyorsun']]),
        h('details', {}, h('summary', {}, 'Saymadan bulmanın kısa yolu'), h('ol', {},
          h('li', {}, 'Boş, 5., 7. ve 12. perdeler işaret noktası. Aradaki notayı eşikten değil, en yakın işaretten bul.'),
          h('li', {}, 'E ile F ve B ile C yan yana; diğer doğal notaların arası iki perde.'),
          h('li', {}, 'Oktav: 6. ve 5. telden iki tel ince, iki perde ileri. 4. ve 3. telden iki tel ince, üç perde ileri.'),
          h('li', {}, '12. perdeden sonrası baştan başlar: 12. perde boş telle aynı adı taşır.')))));
    }
  },
  question() {
    const c = this.q.cell;
    const name = this.name(C.midiAt(c.string, c.fret));
    return h('p', { class: 'question', role: 'status' }, st.ask === 'name' ? 'Turuncu nokta hangi nota?' : [`${c.string}. telde `, h('b', {}, name), ' nerede?']);
  },
  drawQuestion() {
    const { cell, state, tapped } = this.q;
    const text = this.name(C.midiAt(cell.string, cell.fret)).split('/')[0];
    const marks = [];
    if (state === 'ask') {
      if (st.ask === 'name') marks.push({ ...cell, cls: 'ask', text: '?' });
      else for (let f = 0; f <= (this.region ? C.FRETS : C.QUIZ_FRETS); f++) marks.push({ string: cell.string, fret: f, cls: 'plain faint', text: '' });
    } else marks.push({ ...(state === 'good' && tapped ? tapped : cell), cls: 'good', text });
    if (state === 'wrong' && tapped) marks.push({ ...tapped, cls: 'wrong', text: this.name(C.midiAt(tapped.string, tapped.fret)).split('/')[0] });
    board.draw(marks, this.region ? [this.region.lo, this.region.hi] : null);
    if (st.ask === 'name' || state !== 'ask') board.reveal(cell.fret, cell.fret);
  },
  options() {
    if (this.scale) return this.scale.notes.map((n) => n.pc);
    return st.acc ? [...Array(12).keys()] : [0, 2, 4, 5, 7, 9, 11];
  },
  answers() {
    const { state, cell, picked } = this.q;
    const right = C.mod(C.midiAt(cell.string, cell.fret));
    const avg = this.run.good ? this.run.time / this.run.good : 0;
    mount($('#foot'), h('div', { class: 'stack' },
      st.ask === 'name'
        ? h('div', { class: 'answers' }, this.options().map((pc) => h('button', {
          type: 'button', 'data-k': `a${pc}`, class: `${this.name(pc).length > 2 ? 'pair ' : ''}${state !== 'ask' && pc === right ? 'good' : pc === picked ? 'wrong' : ''}`, onclick: () => this.answerName(pc),
        }, this.name(pc))))
        : state === 'ask' && h('p', { class: 'soft' }, sound.micOn ? 'Perdeye dokun ya da notayı gitarında çal.' : 'Perdeye dokun. Mikrofonu açarsan gitarında çalarak da cevap verebilirsin.'),
      h('div', { class: 'row' },
        h('p', { class: `feed ${state === 'ask' ? '' : state}`, role: 'status' }, state === 'good' ? `Doğru, ${this.q.sec.toFixed(1).replace('.', ',')} saniye.` : state === 'wrong' ? C.landmarkHint(cell) : ''),
        state === 'wrong' && btn('next', 'Devam', () => this.next(), 'main')),
      this.run.total ? h('p', { class: 'soft' }, `Bu turda ${this.run.total} sorudan ${this.run.good} doğru${this.run.good ? `, ortalama ${avg.toFixed(1).replace('.', ',')} saniye` : ''}.`) : null));
    if (state === 'wrong') $('#foot').querySelector('[data-k=next]').focus({ preventScroll: true });
  },
  start() {
    this.run = { total: 0, good: 0, time: 0 };
    this.next();
  },
  next() {
    clearTimeout(this.timer);
    const last = this.q ? C.cellKey(this.q.cell) : null;
    this.q = { cell: C.nextCell(this.cells, st.stats, last), state: 'ask', t0: performance.now() };
    this.render();
  },
  resolve(ok, extra) {
    const q = this.q;
    q.sec = (performance.now() - q.t0) / 1000;
    q.state = ok ? 'good' : 'wrong';
    Object.assign(q, extra);
    const k = C.cellKey(q.cell);
    st.stats[k] = C.recordAnswer(st.stats[k], ok, q.sec);
    save();
    this.run.total++;
    if (ok) {
      this.run.good++;
      this.run.time += q.sec;
      this.timer = setTimeout(() => current === this && this.next(), 650);
    }
    this.render();
  },
  answerName(pc) {
    if (this.q?.state !== 'ask') return;
    const midi = C.midiAt(this.q.cell.string, this.q.cell.fret);
    sound.pluck(midi, 700);
    this.resolve(C.mod(midi) === pc, { picked: pc });
  },
  cell(string, fret) {
    const midi = C.midiAt(string, fret);
    sound.pluck(midi, 700);
    board.flash(string, fret);
    if (this.q?.state === 'ask' && st.ask === 'find') this.place(string, fret);
  },
  place(string, fret) {
    const c = this.q.cell;
    // Aynı telde aynı adlı nota (boş ve 12. perde) da doğrudur.
    const ok = string === c.string && C.mod(C.midiAt(string, fret) - C.midiAt(c.string, c.fret)) === 0;
    this.resolve(ok, { tapped: { string, fret } });
  },
  heard(midi) {
    const c = this.q?.cell;
    if (!c) {
      board.flashAll(C.placeHeard(midi, this.cells));
      return;
    }
    const fret = midi - C.midiAt(c.string, 0);
    // Ses hangi telde çalındığını söylemez; sorulan telde çalınabiliyorsa orada sayılır.
    const p = fret >= 0 && fret <= C.FRETS ? { string: c.string, fret } : C.placeMidi(midi);
    if (!p) return;
    board.flash(p.string, p.fret);
    if (this.q?.state === 'ask' && st.ask === 'find') this.place(p.string, p.fret);
  },
  key(e) {
    if (this.q?.state === 'ask' && st.ask === 'name' && /^[a-g]$/i.test(e.key)) {
      const letter = e.key.toUpperCase();
      const pc = this.options().find((x) => this.name(x)[0] === letter && (this.scale || this.name(x).length === 1));
      if (pc != null) this.answerName(pc);
      return true;
    }
    if (e.key === ' ' && !this.q) {
      this.start();
      return true;
    }
    return false;
  },
};

// ---------------------------------------------------------------------------
// Solo: şarkının akorları üstünde
// ---------------------------------------------------------------------------
const SONGS = ['Em C G D', 'Am F C G', 'Am Dm E7 Am', 'Em Am B7 Em', 'G D Em C', 'A7 D7 A7 E7'];
const solo = {
  bar: 0,
  data() {
    const { chords, bad } = C.parseProgression(st.song);
    if (!chords.length) return { chords, bad };
    const key = C.detectKey(chords);
    const options = C.suggestScales(key, chords);
    const id = options.some((x) => x.id === st.soloScale) ? st.soloScale : options[0].id;
    const scale = C.buildScale(key.rootPc, id);
    const regions = C.buildRegions(scale);
    const region = regions[Math.min(st.soloRegion, 4)];
    const lick = C.makeLick({ chords, region, beats: st.beats, density: st.density, seed: st.seed }).map((e, i) => ({ ...e, i, mark: e.target }));
    return { chords, bad, key, options, scale, regions, region, lick };
  },
  render() {
    const input = h('input', { type: 'text', id: 'song', value: st.song, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'data-k': 'song', 'aria-describedby': 'songhelp', oninput: (e) => {
      if (sound.playing) stopAll();
      set({ song: e.target.value, soloScale: null });
      this.bar = 0;
      this.update();
    } });
    this.top = h('div', { class: 'stack' });
    mount($('#head'), h('div', { class: 'stack' },
      h('div', { class: 'song' },
        h('div', { class: 'row' }, h('label', { for: 'song', class: 'soft' }, 'Şarkının akorları, her ölçüye bir akor'),
          h('div', { class: 'chips push', id: 'songhelp', role: 'group', 'aria-label': 'Hazır akor dizileri' }, SONGS.map((x) => h('button', { type: 'button', class: 'chip mini', onclick: () => {
            stopAll();
            input.value = x;
            set({ song: x, soloScale: null });
            this.bar = 0;
            this.update();
          } }, x)))),
        input),
      this.top));
    this.update();
  },
  update() {
    const d = (this.d = this.data());
    if (!d.chords.length) {
      mount(this.top, h('p', { class: 'soft' }, st.song.trim() ? `"${st.song.trim()}" içinde tanıdığım bir akor yok. Akorları Em, C, G7, F#m gibi yaz.` : 'Şarkının akorlarını yaz: Em C G D gibi.'));
      board.draw([]);
      mount($('#foot'));
      return;
    }
    this.bar = Math.min(this.bar, d.chords.length - 1);
    const other = (d.key.mode === 'major' ? C.mod(d.key.rootPc - 3) : C.mod(d.key.rootPc + 3));
    mount(this.top,
      d.bad.length ? h('p', { class: 'soft' }, `Tanımadığım yazım atlandı: ${d.bad.join(', ')}`) : null,
      h('div', { class: 'row' }, h('strong', {}, `${d.scale.root} ${d.key.mode === 'major' ? 'majör' : 'minör'}${d.key.blues ? ' (blues)' : ''} tonu.`), h('span', {}, 'Üzerine çal:'),
        h('div', { class: 'chips', role: 'group', 'aria-label': 'Gam' }, d.options.map((o) => chip(`g${o.id}`, o.id === d.scale.id, [`${d.scale.root} ${C.scaleById(o.id).name} `, h('small', {}, o.why)], () => this.change({ soloScale: o.id }))))),
      h('div', { class: 'row' },
        h('div', { class: 'chips', role: 'group', 'aria-label': 'Klavye bölgesi' }, d.regions.map((r) => chip(`r${r.index}`, r.index === d.region.index, `${r.label}. perde`, () => {
          this.change({ soloRegion: r.index });
          board.reveal(this.d.region.lo, this.d.region.hi);
        }))),
        h('button', { type: 'button', class: 'btn text push small', 'data-k': 'togam', title: `Aynı notalar: ${C.SHARPS[other]} ${d.key.mode === 'major' ? 'minör' : 'majör'}`, onclick: () => {
          set({ root: d.key.rootPc, scale: d.scale.id, region: d.region.index });
          location.hash = '#gam';
        } }, 'Bu gamı Gam ekranında çalış')));
    this.heads = d.chords.map((c, i) => h('button', { type: 'button', class: 'cname', 'data-k': `c${i}`, 'aria-pressed': 'false', onclick: () => {
      if (!sound.playing) {
        this.show(i);
        sound.ready().then(() => C.accompaniment([c], 4).slice(0, 4).forEach((e, k) => sound.tone(e.midi, sound.ctx.currentTime + 0.02 + k * 0.05, e.vel, sound.back)));
      }
    } }, c.name, h('span', { class: 'beats' }, Array.from({ length: st.beats }, () => h('i')))));
    this.targets = h('p', { class: 'lead', 'aria-live': 'off' });
    this.controls = h('div', { class: 'stack' });
    this.options = h('div', { class: 'stack' });
    this.tabBox = h('div');
    mount($('#foot'), h('div', { class: 'stack' }, this.targets, this.controls, this.tabBox, this.options,
      h('details', {}, h('summary', {}, 'Küçük bir solo nasıl kurulur?'), h('ol', {},
        h('li', {}, 'Örneği dinle: her ölçünün ilk notası o akorun bir sesi. Tab\'da altı çizili sayılar bunlar.'),
        h('li', {}, 'Önce yalnızca hedefleri çal: akor değişince klavyede koyu mavi olan bir noktaya bas ve bırak çınlasın.'),
        h('li', {}, 'Sonra araya iki üç nota koy: bir sonraki hedefe komşu notalardan yürü.'),
        h('li', {}, '"Sırayla" seçeneğinde bir turu uygulama çalar, bir tur altyapı boş kalır; o tur senin.'),
        h('li', {}, 'Az nota iyi durur. Şarkıyı söylerken yalnızca boşlukları doldur.')))));
    this.drawControls();
    this.drawTab();
    this.show(this.bar);
  },
  drawControls() {
    mount(this.controls,
      h('div', { class: 'row' },
        btn('play', sound.playing ? 'Durdur' : 'Başlat', () => this.toggle(), 'main'),
        tempo(st.soloBpm, (v) => set({ soloBpm: v })),
        seg('Ölçü', st.beats, [[4, '4/4'], [3, '3/4']], (v) => this.change({ beats: v })),
        h('span', { class: 'soft', role: 'status' }, sound.playing && st.demo === 'turns' ? (this.mine ? 'Sıra sende.' : 'Dinle.') : '')));
    mount(this.options,
      h('div', { class: 'row' }, h('span', {}, 'Örnek solo'),
        seg('Örnek solo', st.demo, [['on', 'Çalsın'], ['turns', 'Sırayla'], ['off', 'Sussun']], (v) => this.change({ demo: v })),
        seg('Yoğunluk', st.density, [['few', 'Az nota'], ['many', 'Çok nota']], (v) => this.change({ density: v })),
        btn('seed', 'Başka bir cümle', () => this.change({ seed: st.seed + 1 }))),
      sound.micOn ? h('label', { class: 'check' }, h('input', { type: 'checkbox', 'data-k': 'phones', checked: sound.listenWhilePlaying, onchange: (e) => (sound.listenWhilePlaying = e.target.checked) }), 'Kulaklık taktım: altyapı çalarken de gitarımı dinle') : null);
  },
  drawTab() {
    const { chords, lick } = this.d;
    const bars = chords.map((c, b) => ({ head: this.heads[b], length: st.beats, events: st.demo === 'off' ? [] : lick.filter((e) => e.t >= b * st.beats && e.t < (b + 1) * st.beats).map((e) => ({ ...e, t: e.t - b * st.beats })) }));
    mount(this.tabBox, tabView(bars, { chords: true, empty: st.demo === 'off' }));
  },
  change(patch) {
    const was = sound.playing;
    if (was) stopAll();
    set(patch);
    this.update();
    if (was) this.toggle();
  },
  show(i) {
    this.bar = i;
    const { chords, region, scale } = this.d;
    const c = chords[i];
    this.heads.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    const { targets, outside } = C.chordTargets(region, c, scale);
    const hot = new Set(targets.map((n) => n.midi));
    const label = (n) => (st.label === 'degree' ? n.degree : n.name);
    board.draw([
      ...region.notes.map((n) => ({ ...n, cls: hot.has(n.midi) ? 'target' : 'scale', text: label(n) })),
      ...outside.map((n) => ({ ...n, cls: 'outside', text: n.name })),
    ], [region.lo, region.hi]);
    const names = [...new Set(c.tones.filter((t) => scale.byPc.has(t.pc)).map((t) => t.name))];
    const out = [...new Set(outside.map((n) => n.name))];
    this.targets.replaceChildren(h('strong', {}, c.name), ` çalarken hedefin ${joinTr(names)}: klavyede koyu mavi.`, out.length ? ` ${joinTr(out)} akorda var, gamda yok (kesik çizgili); kısa basarsan güzel bir gerilim verir.` : '');
  },
  async toggle() {
    if (sound.playing) {
      stopAll();
      this.drawControls();
      return;
    }
    const d = this.d;
    const back = C.accompaniment(d.chords, st.beats).map((e) => ({ ...e, bus: 'back' }));
    const length = d.chords.length * st.beats;
    this.mine = false;
    this.show(0);
    await sound.start({
      bpm: st.soloBpm, countIn: st.beats,
      getRound: (k) => ({ length, events: [...back, ...(st.demo === 'on' || (st.demo === 'turns' && k % 2 === 0) ? d.lick : [])] }),
      onBeat: ({ inRound, beat, round }) => {
        if (beat < 0) return;
        const bar = Math.floor(inRound / st.beats);
        if (inRound % st.beats === 0) this.show(bar);
        this.heads[bar]?.querySelectorAll('i').forEach((x, k) => x.classList.toggle('on', k <= inRound % st.beats));
        const mine = st.demo === 'turns' && round % 2 === 1;
        if (mine !== this.mine) {
          this.mine = mine;
          lightTab(-1);
          this.drawControls();
        }
      },
      onEvent: (e) => {
        if (e.i == null) return;
        board.flash(e.string, e.fret, Math.min(1200, (e.dur * 60000) / st.soloBpm + 80));
        lightTab(e.i);
      },
    });
    this.drawControls();
  },
  cell(string, fret) {
    board.flash(string, fret);
    sound.pluck(C.midiAt(string, fret));
  },
  heard(midi) {
    const p = C.placeMidi(midi, { region: this.d.region });
    if (p) board.flash(p.string, p.fret, 800);
  },
  key(e) {
    if (e.key === ' ' && this.d.chords.length) {
      this.toggle();
      return true;
    }
    return false;
  },
};

// ---------------------------------------------------------------------------
// Ders: hoca anlatır, klavyede gösterir, çalar, sonra sana yaptırır
// ---------------------------------------------------------------------------
const rich = (text) => text.split('**').map((x, i) => (i % 2 ? h('b', {}, x) : x));
const ders = {
  render() {
    const id = location.hash.split('/')[1];
    this.lesson = ALL_LESSONS.find((l) => l.id === id) || null;
    this.course = COURSES.find((c) => c.lessons.includes(this.lesson))?.lessons;
    if (!this.lesson) this.home();
    else this.step(Math.min(st.lessonStep[id] || 0, this.lesson.steps.length - 1));
  },

  home() {
    $('#boardwrap').hidden = true;
    const plan = todayPlan(st);
    const go = (hash, patch = {}) => () => {
      set(patch);
      location.hash = hash;
    };
    const scaleName = (p) => `${C.ROOT_LABELS[p.root]} ${C.scaleById(p.id).name}`;
    const region = C.buildRegions(C.buildScale(plan.scale.root, plan.scale.id))[plan.scale.region];
    const nextChord = CHORD_LESSONS.find((l) => !st.lessons[l.id]);
    const work = [
      plan.lesson && ['Ders', plan.lesson.title, plan.lesson.sub, 'Derse gir', go(`#ders/${plan.lesson.id}`)],
      ['Notalar', plan.step.name, 'Adını söyle, sonra yerini bul. Üç dakika dolunca bırak.', 'Çalış', go('#notalar', { step: plan.step.id })],
      ['Gam', `${scaleName(plan.scale)}, ${region.label}. perde`, 'Tab\'dan çal, sonra "Gizle ve bul" ile kendini dene.', 'Çalış', go('#gam', { root: plan.scale.root, scale: plan.scale.id, region: plan.scale.region, line: 0 })],
      nextChord ? ['Akor', nextChord.title, nextChord.sub, 'Derse gir', go(`#ders/${nextChord.id}`)] : ['Akor', `Ezber: ${nextCard(st.deck, null).name}`, 'Boş klavyede üç dört akor bul, sonra gitarda bas.', 'Çalış', go('#akor', { cMode: 'ezber' })],
      !plan.lesson && ['Solo', 'Kendi şarkın', 'Akorlarını yaz, "Sırayla" seç, bir tur sen çal.', 'Çal', go('#solo', { demo: 'turns' })],
    ].filter(Boolean);
    mount($('#head'), h('div', { class: 'stack plan' },
      h('h1', {}, 'Bugün yirmi dakika'),
      h('p', { class: 'soft lead' }, 'Dört kısa iş, her birine beş dakika. Vaktin azsa ilk ikisi yeter. Her gün az çalışmak, hafta sonu iki saat çalışmaktan iyidir. Liste ilerlemene göre kendini yeniler.'),
      h('ol', { class: 'today' }, work.map(([kind, title, text, label, fn], i) => h('li', {}, h('span', { class: 'kind' }, kind), h('div', {}, h('strong', {}, title), h('p', { class: 'soft small' }, text)), btn(`t${i}`, label, fn, i ? '' : 'main')))),
      COURSES.map(({ title, intro, lessons }) => {
        const done = lessons.filter((l) => st.lessons[l.id]).length;
        const next = lessons.find((l) => !st.lessons[l.id]);
        return [h('h2', {}, title),
          h('p', { class: 'soft lead' }, `${intro} ${done ? `${lessons.length} dersin ${done} tanesini bitirdin.` : 'Her ders bir öncekinin üstüne kurulur.'}`),
          h('ol', { class: 'lessons' }, lessons.map((l, i) => h('li', {}, h('a', { href: `#ders/${l.id}`, class: st.lessons[l.id] ? 'done' : l === next ? 'next' : '' },
            h('span', { class: 'no' }, st.lessons[l.id] ? '✓' : String(i + 1)), h('span', {}, h('strong', {}, l.title), h('span', { class: 'soft small' }, l.sub)), st.lessons[l.id] && h('span', { class: 'vh' }, 'bitti')))))];
      }),
      h('h2', {}, 'Gamların sırası'),
      h('p', { class: 'soft lead' }, 'Bir bölgeyi Gam ekranında "Gizle ve bul" ile en çok iki yanlışla bitirince noktası dolar.'),
      h('ol', { class: 'path' }, SCALE_PATH.map((p) => {
        const got = [0, 1, 2, 3, 4].map((r) => !!st.cleared[`${p.root}:${p.id}:${r}`]);
        return h('li', {}, h('a', { href: '#gam', onclick: () => set({ root: p.root, scale: p.id, region: Math.max(0, got.indexOf(false)), line: 0 }) },
          h('span', {}, h('strong', {}, scaleName(p)), h('span', { class: 'soft small' }, p.why)),
          h('span', { class: 'dots', role: 'img', 'aria-label': `5 bölgenin ${got.filter(Boolean).length} tanesi tamam` }, got.map((x) => h('i', { class: x ? 'on' : '' })))));
      }))));
    mount($('#foot'));
  },

  step(i) {
    stopAll();
    this.i = i;
    this.s = this.lesson.steps[i];
    this.found = new Set();
    this.missed = null;
    this.note = '';
    this.same = '';
    this.scene = 0;
    this.answer = null;
    set({ lessonStep: { ...st.lessonStep, [this.lesson.id]: i } });
    const n = this.lesson.steps.length;
    const no = this.course.indexOf(this.lesson) + 1;
    mount($('#head'), h('div', { class: 'stack' },
      h('div', { class: 'row' }, h('a', { class: 'back', href: '#ders' }, '← Dersler'), h('span', { class: 'soft' }, `${this.course === LESSONS ? 'Solo' : 'Akor'}, ders ${no}`),
        h('div', { class: 'pips push', role: 'img', 'aria-label': `Adım ${i + 1}, toplam ${n}` }, Array.from({ length: n }, (_, k) => h('i', { class: k < i ? 'was' : k === i ? 'on' : '' })))),
      h('h1', {}, this.lesson.title),
      h('div', { class: 'say' }, this.s.say.map((p) => h('p', {}, rich(p))))));
    this.draw();
    this.foot();
    window.scrollTo({ top: 0 });
    const marks = this.s.marks || this.s.play.scenes[0].marks;
    const fs = [...marks, ...(this.s.task?.cells || [])].map((m) => m.fret);
    if (fs.length) board.reveal(Math.min(...fs), Math.max(...fs));
  },

  draw() {
    const scene = (!this.s.task || !this.s.marks || sound.playing) && this.s.play?.scenes?.[Math.min(this.scene, (this.s.play.scenes.length || 1) - 1)];
    const k = (m) => `${m.string}:${m.fret}`;
    const name = (m) => this.s.marks?.find((x) => k(x) === k(m) && x.text)?.text || C.SHARPS[C.mod(C.midiAt(m.string, m.fret))];
    const marks = (scene ? scene.marks : this.s.marks).filter((m) => !this.found.has(k(m)));
    for (const x of this.found) {
      const [string, fret] = x.split(':').map(Number);
      marks.push({ string, fret, cls: 'good', text: name({ string, fret }) });
    }
    for (const m of this.missed || []) marks.push({ ...m, cls: 'wrong', text: name(m) });
    board.draw(marks, (scene || this.s).band || null, this.s.links);
  },

  foot() {
    const { play, task, quiz: ask, go } = this.s;
    const last = this.i === this.lesson.steps.length - 1;
    const need = task ? (task.any ? 1 : task.cells.length) : 0;
    const finished = task && this.found.size >= need;
    this.ready = (!task || finished) && (!ask || this.answer === ask.right);
    const nextLesson = this.course[this.course.indexOf(this.lesson) + 1];
    const scenes = play?.scenes;
    const tab = play?.tab && play.events.filter((e) => e.string);
    mount($('#foot'), h('div', { class: 'stack' },
      scenes && scenes.length > 1 && h('div', { class: scenes[0].v ? 'cards small' : 'chips', role: 'group', 'aria-label': 'Akorlar' }, scenes.map((x, k) => {
        const pick = () => {
          stopAll();
          this.scene = k;
          this.draw();
          this.foot();
        };
        return x.v ? h('button', { type: 'button', class: 'card', 'data-k': `s${k}`, 'aria-pressed': String(k === this.scene), 'aria-label': `${x.name}: ${readShape(x.v)}`, onclick: pick }, chordBox(x.v, !task || finished), h('strong', {}, x.name)) : chip(`s${k}`, k === this.scene, x.name, pick);
      })),
      task && h('p', { class: `feed ${finished ? 'good' : this.note ? 'wrong' : ''}`, role: 'status' }, finished ? task.done : this.note || `${need > 1 ? `${need} notadan ${this.found.size} tanesi bulundu. ` : ''}${sound.micOn ? 'Klavyeye dokun ya da gitarında çal.' : 'Klavyeye dokun; Mikrofon açıksa gitarında da çalabilirsin.'}`),
      !task && sound.micOn && h('p', { class: 'feed soft', role: 'status', id: 'same' }, this.same),
      ask && h('div', { class: 'stack' }, h('p', { class: 'ask' }, ask.ask),
        h('div', { class: 'chips' }, ask.options.map((o, k) => h('button', { type: 'button', 'data-k': `q${k}`, class: `chip${this.answer === null ? '' : k === ask.right && this.answer === ask.right ? ' yes' : k === this.answer ? ' no' : ''}`, onclick: () => {
          this.answer = k;
          this.foot();
        } }, o))),
        h('p', { class: `feed ${this.answer === ask.right ? 'good' : 'wrong'}`, role: 'status' }, this.answer === null ? '' : this.answer === ask.right ? ask.why : 'Bir daha düşün; yukarıdaki anlatımda ipucu var.')),
      tab && tabView(toBars(tab.map((e, k) => ({ ...e, i: k, name: C.SHARPS[C.mod(e.midi)] })), 4).map((b, k) => ({ ...b, head: scenes?.[k] && h('span', { class: 'cname' }, scenes[k].name) })), { chords: !!scenes }),
      h('div', { class: 'row' },
        play && btn('play', sound.playing ? 'Durdur' : 'Dinle', () => this.toggle(), this.ready ? '' : 'main'),
        go && btn('go', go.label, () => {
          this.finish(last);
          set(go.set);
          location.hash = go.hash;
        }),
        h('div', { class: 'row push' },
          this.i > 0 && btn('prev', 'Geri', () => this.step(this.i - 1)),
          !last ? btn('next', this.ready ? 'Devam' : 'Atla', () => this.step(this.i + 1), this.ready ? 'main' : '')
            : btn('next', nextLesson ? `Sonraki ders: ${nextLesson.title}` : 'Dersleri bitir', () => {
              this.finish(true);
              location.hash = nextLesson ? `#ders/${nextLesson.id}` : '#ders';
            }, 'main')))));
  },

  finish(done) {
    if (done) set({ lessons: { ...st.lessons, [this.lesson.id]: 1 }, lessonStep: { ...st.lessonStep, [this.lesson.id]: 0 } });
  },

  async toggle() {
    if (sound.playing) {
      stopAll();
      this.foot();
      return;
    }
    const { play } = this.s;
    let i = 0;
    const events = play.events.map((e) => ({ ...e, i: e.string ? i++ : null }));
    const end = Math.max(...events.map((e) => e.t + (e.dur || 1)));
    const starts = [0];
    for (const x of play.scenes || []) starts.push(starts.at(-1) + (x.beats || 4));
    const length = play.scenes ? starts.at(-1) : Math.ceil(end) + 1;
    this.scene = 0;
    await sound.start({
      bpm: play.bpm, loop: false,
      getRound: () => ({ events, length }),
      onBeat: ({ inRound }) => {
        const k = starts.indexOf(inRound);
        if (!play.scenes || k < 0 || k >= play.scenes.length) return;
        this.scene = k;
        this.draw();
        $('#foot').querySelectorAll('[data-k^=s]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === `s${this.scene}`)));
      },
      onEvent: (e) => {
        if (e.i == null || e.quiet) return;
        board.flash(e.string, e.fret, Math.min(1400, (e.dur * 60000) / play.bpm + 80));
        lightTab(e.i);
      },
      onEnd: () => {
        lightTab(-1);
        if (current !== this || !this.lesson) return;
        this.scene = 0;
        this.draw();
        this.foot();
      },
    });
    this.foot();
  },

  // places: duyulan sesin çalınmış olabileceği yerler; dokunulan perdede tek yer
  check(string, fret, places = [{ string, fret }]) {
    const { task } = this.s;
    if (!task || this.found.size >= (task.any ? 1 : task.cells.length)) return;
    clearTimeout(this.timer);
    this.missed = null;
    if (task.cells.some((c) => c.string === string && c.fret === fret)) {
      this.found.add(`${string}:${fret}`);
      this.note = '';
    } else {
      this.missed = places;
      this.note = [C.sameSound(places), task.miss].filter(Boolean).join(' ');
      this.timer = setTimeout(() => {
        this.missed = null;
        if (current === this && this.lesson) this.draw();
      }, 1000);
    }
    this.draw();
    this.foot();
  },
  cell(string, fret) {
    board.flash(string, fret);
    sound.pluck(C.midiAt(string, fret));
    this.check(string, fret);
  },
  heard(midi) {
    if (!this.lesson) return;
    // Ses hangi telde çalındığını söylemez: aranan yerlerden aynı sesi veren ilk boş yere say.
    const hit = this.s.task?.cells.find((c) => C.midiAt(c.string, c.fret) === midi && !this.found.has(`${c.string}:${c.fret}`));
    const { task, marks, play } = this.s;
    const places = hit ? [hit] : C.placeHeard(midi, [...(task?.cells || []), ...((play?.scenes ? play.scenes[this.scene]?.marks : marks) || [])]);
    if (!places.length) return;
    const [p] = places;
    board.flashAll(places, 900);
    this.same = C.sameSound(places);
    if ($('#same')) $('#same').textContent = this.same;
    if (hit || !this.found.size || !this.s.task.cells.some((c) => C.midiAt(c.string, c.fret) === midi)) this.check(p.string, p.fret, places);
  },
  key(e) {
    if (!this.lesson) return false;
    if (e.key === 'ArrowRight' && this.i < this.lesson.steps.length - 1) this.step(this.i + 1);
    else if (e.key === 'ArrowLeft' && this.i > 0) this.step(this.i - 1);
    else if (e.key === ' ' && this.s.play) this.toggle();
    else return false;
    return true;
  },
};

// ---------------------------------------------------------------------------
// Ekranlar, mikrofon, klavye
// ---------------------------------------------------------------------------
let current = null;
const akor = makeAkor({ h, mount, chip, btn, seg, tempo, legend, board, sound, st, set, isCurrent: () => current === akor });
const views = { ders, gam, akor, notalar: quiz, solo };
function route() {
  const name = location.hash.slice(1).split('/')[0];
  const id = views[name] ? name : ALL_LESSONS.every((l) => st.lessons[l.id]) ? 'gam' : 'ders';
  $('#boardwrap').hidden = false;
  stopAll();
  quiz.stop();
  akor.leave();
  gam.found = null;
  gam.miss = null;
  current = views[id];
  document.querySelectorAll('#tabs a').forEach((a) => (a.hash === `#${id}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  current.render();
  const r = id === 'gam' ? gam.d.region : id === 'solo' ? solo.d.region : null;
  if (r) board.reveal(r.lo, r.hi);
}
board.onCell = (string, fret) => current.cell(string, fret);

$('#mic').addEventListener('click', async () => {
  message('');
  if (sound.micOn) sound.micStop();
  else {
    try {
      await sound.micStart();
    } catch (e) {
      message(e.name === 'NotAllowedError' ? 'Mikrofona izin verilmedi. Adres çubuğundaki simgeden izin verip yeniden dene.' : e.name === 'NotFoundError' ? 'Mikrofon bulunamadı.' : `Mikrofon açılamadı: ${e.message}`);
    }
  }
  $('#mic').setAttribute('aria-pressed', String(sound.micOn));
  if (current === solo && solo.controls) solo.drawControls();
  else if (current === gam) gam.foot();
  else if (current === akor) akor.micChanged();
  else if (current === ders && ders.lesson) ders.foot();
  else if (current === quiz && quiz.q) quiz.answers();
});
sound.onNote = (midi) => current.heard(midi);
sound.onPitch = (p) => {
  const cents = p && Math.round(p.cents);
  $('#heard').replaceChildren(...(p ? [h('b', {}, C.SHARPS[C.mod(p.midi)]), ` ${cents > 0 ? '+' : ''}${cents} sent`] : []));
};
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input, select, textarea')) return;
  if (e.key === ' ' && e.target.closest('button, a, summary')) return;
  if (current.key(e)) e.preventDefault();
});
window.addEventListener('hashchange', route);
window.tuse = { sound, st, C, views };
route();
