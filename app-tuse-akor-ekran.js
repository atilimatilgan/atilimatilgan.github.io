// Tuşe - Akor ekranı: Renk (duygu), Geçiş (araya akor), Uyum, Kütüphane, Ezber. Bilgi app-tuse-akor.js'ten gelir.
import * as C from './app-tuse-core.js?v=1.6';
import * as A from './app-tuse-akor.js?v=1.6';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, parent, text) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text != null) e.textContent = text;
  parent?.append(e);
  return e;
};
// Akor kutusu: 6. tel solda, eşik üstte. Noktalarda nota adı, turuncu olan akora rengini verir.
export function chordBox(v, names = true) {
  const X = (string) => 26 + (6 - string) * 17;
  const first = v.hi <= 4 ? 1 : v.lo;
  const Y = (fret) => (fret === 0 ? 13 : 28 + (fret - first + 0.5) * 21);
  const svg = el('svg', { viewBox: '0 0 128 116', class: 'box', 'aria-hidden': 'true' });
  for (let k = 0; k <= 4; k++) el('line', { x1: X(6), x2: X(1), y1: 28 + k * 21, y2: 28 + k * 21, class: k === 0 && first === 1 ? 'nut' : 'fret' }, svg);
  for (let s = 6; s >= 1; s--) el('line', { x1: X(s), x2: X(s), y1: 28, y2: 112, class: 'string', 'stroke-width': 0.8 + s * 0.15 }, svg);
  if (first > 1) el('text', { x: 9, y: 43, class: 'num' }, svg, first);
  v.frets.forEach((f, i) => {
    if (f === null) el('text', { x: X(6 - i), y: 17, class: 'num' }, svg, '×');
  });
  for (const n of v.notes) {
    const g = el('g', { class: `n ${names ? n.cls : 'plain'}`, transform: `translate(${X(n.string)} ${Y(n.fret)})` }, svg);
    el('circle', { r: 8.2 }, g);
    if (names) el('text', { y: 3.6 }, g, n.name);
  }
  return svg;
}
export const readShape = (v) => v.frets.map((f, i) => `${6 - i}. tel ${f === null ? 'çalınmaz' : f === 0 ? 'boş' : `${f}. perde`}`).join(', ');

const MODES = [['renk', 'Renk'], ['gecis', 'Geçiş'], ['uyum', 'Uyum'], ['kutuphane', 'Kütüphane'], ['ezber', 'Ezber']];
const PATHS = ['C Am F G', 'Am F C G', 'Em C G D', 'G Am C D', 'Am G F E', 'Dm Bb F C'];
export const akorDefaults = {
  cMode: 'renk', cRoot: 9, cMinor: true, cPick: 'yok', cPath: 'C Am F G', cGap: 0, cAdds: {}, cFeel: 'hepsi', cBpm: 80,
  cHome: 0, cHomeMinor: false, cGuest: null, cLibRoot: 9, cType: 'm7', cPos: 0, deck: {},
};

export function makeAkor({ h, mount, chip, btn, seg, tempo, legend, board, sound, st, set, isCurrent }) {
  const select = (k, label, value, options, fn) => h('select', { 'data-k': k, 'aria-label': label, onchange: (e) => fn(e.target.value) }, options);
  const option = (value, now, text) => h('option', { value, selected: String(value) === String(now) }, text);
  const roots = (k, label, now, quality, fn) => select(k, label, now, [...Array(12).keys()].map((pc) => option(pc, now, A.chordAt(pc, quality).root)), (v) => fn(Number(v)));
  const majmin = (k, label, minor, fn) => select(k, label, minor, [option(false, minor, 'majör'), option(true, minor, 'minör')], (v) => fn(v === 'true'));
  const first = (c) => A.pathVoicings([c])[0];
  const card = (k, on, v, name, text, fn, tag) => h('button', { type: 'button', class: 'card', 'data-k': k, 'aria-pressed': String(!!on), 'aria-label': `${name}${text ? `, ${text}` : ''}. ${readShape(v)}`, onclick: fn },
    tag && h('span', { class: 'kind small' }, tag), chordBox(v), h('strong', {}, name), text && h('span', { class: 'soft small' }, text));

  return {
    sel: null, // klavyede duran akor: { chord, v }
    hidden: null, // "gizle ve bul": { v, chord, found, misses, card }
    missed: null,

    // --- ortak -------------------------------------------------------------
    leave() {
      this.hidden = null;
      this.missed = null;
      clearTimeout(this.timer);
    },
    change(patch) {
      sound.stop();
      this.leave();
      set(patch);
      this.render();
    },
    show(chord, v = first(chord)) {
      this.sel = { chord, v };
      this.draw();
      board.reveal(v.lo, v.hi);
    },
    draw() {
      const { v } = this.hidden || this.sel;
      const h0 = this.hidden && !this.done();
      const text = (n) => (st.label === 'degree' ? n.degree : n.name);
      const marks = v.notes.filter((n) => !h0 || this.hidden.found.has(`${n.string}:${n.fret}`)).map((n) => ({ ...n, cls: h0 ? 'good' : n.cls, text: text(n) }));
      if (!h0) v.frets.forEach((f, i) => f === null && marks.push({ string: 6 - i, fret: 0, cls: 'mute', text: '×' }));
      if (this.missed) marks.push({ ...this.missed, cls: 'wrong', text: C.SHARPS[C.mod(C.midiAt(this.missed.string, this.missed.fret))] });
      board.draw(marks);
    },
    // parts: [{ chord, beats, v?, i?, added? }]
    async play(parts, { bpm = 80, onPart, after } = {}) {
      const vs = A.pathVoicings(parts.map((p) => p.chord));
      let t = 0;
      const seq = parts.map((p, k) => {
        const x = { ...p, v: p.v || vs[k], t };
        t += p.beats;
        return x;
      });
      const back = this.sel;
      await sound.start({
        bpm, loop: false,
        getRound: () => ({ events: seq.flatMap((p) => A.chordEvents(p.v, p.t, p.beats)), length: t }),
        onBeat: ({ inRound }) => {
          const p = seq.find((x) => x.t === inRound);
          if (!p) return;
          this.show(p.chord, p.v);
          onPart?.(p);
        },
                onEnd: () => {
          if (!isCurrent()) return;
          if (back) this.show(back.chord, back.v);
          onPart?.(null);
          after?.();
          this.playLabel();
        },
      });
      this.playLabel();
    },
    // Aynı düğme başlatır ve durdurur; ekranı baştan çizmeden yalnız yazısı değişir.
    playLabel() {
      document.querySelectorAll('#foot [data-play]').forEach((b) => (b.textContent = sound.playing && b.dataset.k === this.playing ? 'Durdur' : b.dataset.play));
    },
    playBtn(k, label, parts, opts = {}, cls = '') {
      const b = btn(k, label, () => {
        const mine = sound.playing && this.playing === k;
        sound.stop();
        opts.onPart?.(null);
        if (mine) this.playLabel();
        else {
          this.playing = k;
          this.play(parts(), { bpm: 84, ...opts, ...(opts.bpm ? { bpm: opts.bpm() } : {}) });
        }
      }, cls);
      b.dataset.play = label;
      return b;
    },
    strum(chord, v) {
      this.playing = null;
      this.show(chord, v);
      this.play([{ chord, v, beats: 4 }], { bpm: 100 });
    },
    keys() {
      return legend([['background:var(--blue)', 'kök'], ['background:var(--mid)', 'akorun öteki sesleri'], ['background:var(--tint)', 'rengi veren ses']]);
    },
    toLibrary(chord) {
      const type = chord.bass ? '' : chord.quality;
      return btn('tolib', 'Öteki konumları', () => this.change({ cMode: 'kutuphane', cLibRoot: chord.rootPc, cType: type, cPos: 0 }), 'text');
    },

    render() {
      this.hidden = null;
      const mode = MODES.some(([id]) => id === st.cMode) ? st.cMode : 'renk';
      this.mode = mode;
      this.playing = null;
      this.top = h('div', { class: 'stack' });
      mount(document.querySelector('#head'), h('div', { class: 'stack' },
        h('div', { class: 'chips', role: 'group', 'aria-label': 'Akor çalışması' }, MODES.map(([id, name]) => chip(`m-${id}`, id === mode, name, () => this.change({ cMode: id })))), this.top));
      this[mode]();
    },

    // --- Renk --------------------------------------------------------------
    renk() {
      const { base, list } = A.colours(st.cRoot, st.cMinor);
      const pick = list.find((x) => x.chord.quality === st.cPick) || null;
      const bv = first(base);
      const v = pick && A.pathVoicings([base, pick.chord])[1];
      mount(this.top,
        h('div', { class: 'pick' }, roots('root', 'Kök nota', st.cRoot, st.cMinor ? 'm' : '', (r) => this.change({ cRoot: r })), majmin('minor', 'Majör ya da minör', st.cMinor, (m) => this.change({ cMinor: m, cPick: 'yok' })),
          h('span', { class: 'notes', style: 'margin-left:auto' }, base.tones.map((t) => t.name).join(' '))),
        h('p', { class: 'soft lead' }, 'Bildiğin akoru seç, sonra ona bir duygu ver. Kartların altında akorda neyin değiştiği yazıyor.'));
      if (pick) this.show(pick.chord, v);
      else this.show(base, bv);
      mount(document.querySelector('#foot'), h('div', { class: 'stack' },
        h('div', { class: 'panel' },
          pick ? [h('h2', {}, `${base.name} → ${pick.chord.name}`), h('p', { class: 'lead' }, h('b', {}, `${pick.change}. `), pick.text)] : [h('h2', {}, base.name), h('p', { class: 'lead' }, 'Sade hâli. Aşağıdan bir dokunuş seç ve farkı dinle.')],
          h('div', { class: 'row' },
            pick ? this.playBtn('both', 'Önce sade, sonra renkli', () => [{ chord: base, v: bv, beats: 4 }, { chord: pick.chord, v, beats: 4 }], {}, 'main') : this.playBtn('one', 'Dinle', () => [{ chord: base, v: bv, beats: 4 }], {}, 'main'),
            pick && btn('hide', 'Gizle ve bul', () => this.hide(pick.chord, v)), pick && this.toLibrary(pick.chord)),
          this.keys()),
        h('div', { class: 'feels' }, A.FEELS.map((f) => h('section', { class: 'feel' }, h('h2', {}, f.name), h('div', { class: 'cards' }, list.filter((x) => x.feel === f.id).map((x) => card(`q-${x.chord.quality || 'maj'}`, x === pick, A.pathVoicings([base, x.chord])[1], x.chord.name, x.change, () => {
          this.change({ cPick: x.chord.quality });
          this.strum(this.sel.chord, this.sel.v);
        }))))))));
    },

    // --- Geçiş -------------------------------------------------------------
    gecis() {
      const input = h('input', { type: 'text', id: 'path', value: st.cPath, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'data-k': 'path', oninput: (e) => {
        sound.stop();
        set({ cPath: e.target.value, cAdds: {}, cGap: 0 });
        this.path();
      } });
      this.box = h('div', { class: 'stack' });
      mount(this.top, h('div', { class: 'song' },
        h('div', { class: 'row' }, h('label', { for: 'path', class: 'soft' }, 'Şarkının akorları, her ölçüye bir akor'),
          h('div', { class: 'chips push', role: 'group', 'aria-label': 'Hazır diziler' }, PATHS.map((x) => h('button', { type: 'button', class: 'chip mini', onclick: () => {
            input.value = x;
            input.dispatchEvent(new Event('input'));
          } }, x)))), input), this.box);
      this.path();
    },
    pathData() {
      const { chords: all, bad } = C.parseProgression(st.cPath);
      const chords = all.slice(0, 12);
      const key = C.detectKey(chords);
      const pairs = chords.map((a, i) => ({ a, b: chords[(i + 1) % chords.length] }));
      const options = pairs.map(({ a, b }) => A.bridges(a, b, key));
      const adds = Object.fromEntries(Object.entries(st.cAdds).map(([i, id]) => [i, options[i]?.find((x) => x.id === id)]).filter(([, x]) => x));
      return { chords, bad, key, pairs, options, adds };
    },
    path() {
      const d = this.pathData();
      const foot = document.querySelector('#foot');
      if (!d.chords.length) {
        mount(this.box, h('p', { class: 'soft' }, st.cPath.trim() ? 'Tanıdığım bir akor yok. Akorları Em, C, G7, F#m gibi yaz.' : 'Şarkının akorlarını yaz: C Am F G gibi.'));
        board.draw([]);
        mount(foot);
        return;
      }
      const gap = Math.min(st.cGap, d.chords.length - 1);
      const { a, b } = d.pairs[gap];
      const names = (x) => x.chords.map((c) => c.name).join(' ');
      this.chain = [];
      const count = Object.keys(d.adds).length;
      mount(this.box,
        d.bad.length ? h('p', { class: 'soft' }, `Tanımadığım yazım atlandı: ${d.bad.join(', ')}`) : null,
        h('div', { class: 'chain', role: 'group', 'aria-label': 'Akorlar ve aralarındaki geçişler' }, d.chords.map((c, i) => {
          const name = h('span', { class: 'cn' }, c.name);
          const g = h('button', { type: 'button', class: `gap${d.adds[i] ? ' has' : ''}`, 'data-k': `gap${i}`, 'aria-pressed': String(i === gap), 'aria-label': `${c.name} ile ${d.pairs[i].b.name} arası${d.adds[i] ? `: ${names(d.adds[i])}` : ''}`, onclick: () => {
            sound.stop();
            set({ cGap: i });
            this.path();
          } }, d.adds[i] ? names(d.adds[i]) : '+');
          this.chain[i] = { name, g };
          return [name, g];
        }), d.chords.length > 1 && h('span', { class: 'soft small' }, '↺ başa')),
        h('p', { class: 'soft lead' }, h('strong', {}, `${a.name} → ${b.name}. `), A.relation(a, b).text));
      this.show(a);
      const light = (p) => this.chain.forEach((x, i) => {
        x.name.classList.toggle('on', !!p && p.i === i && !p.added);
x.g.classList.toggle('on', !!p?.added && p.gap === i);
      });
      const opts = d.options[gap].filter((x) => st.cFeel === 'hepsi' || x.feel === st.cFeel);
      mount(foot, h('div', { class: 'stack' },
        h('div', { class: 'row' },
          this.playBtn('all', count ? 'Dokunuşlu dinle' : 'Diziyi dinle', () => [...A.buildPath(d.chords, d.adds), { chord: d.chords[0], beats: 4, i: 0 }], { bpm: () => st.cBpm, onPart: light }, 'main'),
          count > 0 && this.playBtn('plain', 'Sade dinle', () => [...A.buildPath(d.chords), { chord: d.chords[0], beats: 4, i: 0 }], { bpm: () => st.cBpm, onPart: light }),
          tempo(st.cBpm, (v) => set({ cBpm: v })),
          h('div', { class: 'push' }, btn('tosolo', 'Bu akorlara solo çal', () => {
            set({ song: d.chords.map((c) => c.name).join(' '), soloScale: null });
            location.hash = '#solo';
          }, 'text small'))),
        count > 2 && count > d.chords.length / 2 && h('p', { class: 'soft' }, 'Çok dokunuş koydun. Dört ölçüde bir tane çoğu zaman daha güçlü durur.'),
        h('h2', {}, `${a.name} ile ${b.name} arasına`),
        h('div', { class: 'chips', role: 'group', 'aria-label': 'Duygu' }, [{ id: 'hepsi', name: 'Hepsi' }, ...A.FEELS].map((f) => chip(`f-${f.id}`, st.cFeel === f.id, f.name, () => {
          sound.stop();
          set({ cFeel: f.id });
          this.path();
        }))),
        h('ul', { class: 'bridges' }, opts.map((x) => {
          const on = d.adds[gap]?.id === x.id;
          const seq = A.pathVoicings([a, ...x.chords, b]).slice(1, -1);
          return h('li', { class: on ? 'on' : '' },
            h('div', { class: 'boxes' }, seq.map((v, k) => h('button', { type: 'button', class: 'card bare', 'data-k': `b-${x.id}-${k}`, 'aria-label': `${x.chords[k].name}: ${readShape(v)}`, onclick: () => this.strum(x.chords[k], v) }, chordBox(v), h('strong', {}, x.chords[k].name)))),
            h('div', { class: 'stack', style: 'gap:6px' }, h('p', {}, h('span', { class: 'kind' }, A.feelName(x.feel)), ' · ', h('strong', {}, x.title)), h('p', { class: 'soft' }, x.why),
              h('div', { class: 'row' }, this.playBtn(`p-${x.id}`, 'Dinle', () => A.buildPath([a, b], { 0: x }), { bpm: () => st.cBpm }),
                btn(`a-${x.id}`, on ? 'Çıkar' : 'Şarkıya koy', () => {
                  sound.stop();
                  const adds = { ...st.cAdds };
                  if (on) delete adds[gap];
                  else adds[gap] = x.id;
                  set({ cAdds: adds });
                  this.path();
                }))));
        })),
        this.keys()));
    },

    // --- Uyum --------------------------------------------------------------
    uyum() {
      const fam = A.family(st.cHome, st.cHomeMinor);
      const home = fam.home;
      const chosen = (st.cGuest && C.parseChord(st.cGuest)) || home;
      const v = first(chosen);
      const judge = A.verdict(chosen, fam);
      const isHome = chosen.rootPc === home.rootPc && chosen.quality === home.quality;
      mount(this.top,
        h('div', { class: 'pick' }, roots('home', 'Evin kökü', st.cHome, st.cHomeMinor ? 'm' : '', (r) => this.change({ cHome: r, cGuest: null })), majmin('homeminor', 'Majör ya da minör ev', st.cHomeMinor, (m) => this.change({ cHomeMinor: m, cGuest: null })),
          h('span', { class: 'notes', style: 'margin-left:auto' }, fam.scale.notes.map((n) => n.name).join(' '))),
        h('p', { class: 'soft lead' }, 'Şarkının evini seç. Ailedeki akorlar bu yedi notadan kurulur ve birbiriyle geçinir; misafirler dışarıdan bir nota getirir ama nereye gideceklerini bilirler.'));
      this.show(chosen, v);
      const pick = (c) => () => {
        this.change({ cGuest: c.name });
        this.strum(this.sel.chord, this.sel.v);
      };
      const isOn = (c) => c.name === chosen.name;
      const member = judge.member || fam.members.find((m) => m.chord.rootPc === chosen.rootPc && C.triad(m.chord) === C.triad(chosen));
      const guest = judge.guest;
      const seq = isHome ? [home, fam.members[3].chord, fam.members[4].chord, home] : [home, chosen, ...(guest?.to && guest.to.rootPc !== home.rootPc ? [guest.to] : []), home];
      mount(document.querySelector('#foot'), h('div', { class: 'stack' },
        h('div', { class: 'panel' },
          h('h2', {}, chosen.name, ' ', h('span', { class: `level ${judge.level}` }, isHome ? 'ev' : judge.level)),
          h('p', { class: 'lead' }, isHome ? `Şarkı burada dinlenir. Aşağıdan bir akor seç, bu evde nasıl durduğunu dinle.` : judge.text, !isHome && ` ${home.name} ile: ${A.relation(home, chosen).text}`),
          member && judge.level === 'aile' && h('div', { class: 'row' }, h('span', { class: 'soft' }, `${home.name} evinde taşıdığı renkler:`), h('div', { class: 'chips' }, [member.chord, ...member.colours].map((c) => chip(`col-${c.quality || 'maj'}`, isOn(c), c.name, pick(c))))),
          h('div', { class: 'row' }, this.playBtn('trip', isHome ? 'Evi dinle' : `Evden çık, ${chosen.name}, eve dön`, () => seq.map((chord) => ({ chord, beats: 4 })), { bpm: () => 100 }, 'main'),
            btn('topath', 'Geçiş dizisine ekle', () => this.change({ cMode: 'gecis', cPath: `${st.cPath.trim()} ${chosen.name}`.trim() }))),
          this.keys()),
        h('section', { class: 'feel' }, h('h2', {}, 'Aile'), h('div', { class: 'cards seven' }, fam.members.map((m) => card(`fam-${m.roman}`, isOn(m.chord), first(m.chord), m.chord.name, m.text, pick(m.chord), `${m.roman} · ${m.role}`)))),
        h('section', { class: 'feel' }, h('h2', {}, 'Sık gelen misafirler'), h('div', { class: 'cards seven' }, fam.guests.map((g, i) => card(`guest-${i}`, isOn(g.chord), first(g.chord), g.chord.name, g.text, pick(g.chord), g.to ? `${A.feelName(g.feel)} · sonra ${g.to.name}` : A.feelName(g.feel))))),
        h('section', { class: 'feel' }, h('h2', {}, 'Aklındaki akor bu eve uyar mı?'), h('form', { class: 'row', onsubmit: (e) => {
          e.preventDefault();
          const c = C.parseChord(e.target.elements.ask.value.trim());
          if (c) pick(c)();
          else this.askMsg.textContent = 'Bu yazımı tanımadım. F#m, Bb, E7, Am(add9) gibi yaz.';
          if (c) window.scrollTo({ top: 0, behavior: 'smooth' });
        } }, h('label', { for: 'ask', class: 'soft' }, 'Akor'), h('input', { id: 'ask', name: 'ask', type: 'text', class: 'field', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'E7' }), h('button', { type: 'submit', class: 'btn' }, 'Bak'), (this.askMsg = h('span', { class: 'soft', role: 'status' }))))));
    },

    // --- Kütüphane ---------------------------------------------------------
    kutuphane() {
      const type = A.typeOf(st.cType) || A.TYPES[0];
      const chord = A.chordAt(st.cLibRoot, type.q);
      const vs = A.voicings(chord);
      const pos = Math.min(st.cPos, vs.length - 1);
      const v = vs[pos];
      const groups = [{ id: 'sade', name: 'Sade' }, ...A.FEELS];
      mount(this.top,
        h('div', { class: 'pick' }, roots('libroot', 'Kök nota', st.cLibRoot, type.q, (r) => this.change({ cLibRoot: r, cPos: 0 })),
          select('type', 'Akor türü', type.q, groups.map((g) => h('optgroup', { label: g.name }, A.TYPES.filter((t) => t.feel === g.id).map((t) => option(t.q, type.q, t.name)))), (q) => this.change({ cType: q, cPos: 0 })),
          h('span', { class: 'notes', style: 'margin-left:auto' }, chord.tones.map((t) => t.name).join(' '))),
        h('div', { class: 'row' }, h('p', { class: 'soft lead' }, h('strong', {}, `${chord.name}. `), type.text),
          h('div', { class: 'push' }, seg('Etiket', st.label === 'degree' ? 'degree' : 'name', [['name', 'Nota'], ['degree', 'Derece']], (l) => this.change({ label: l })))));
      this.show(chord, v);
      const root = v.notes[0];
      const move = v.open && v.lo < 5 ? 'Boş tellerle çınlayan açık şekil. Kaydırabileceğin hâlleri yanında.' : `Kökü ${root.string}. telin ${root.fret}. perdesinde. Şekli kaydırırsan kök hangi notaya gelirse akor onun olur.`;
      mount(document.querySelector('#foot'), h('div', { class: 'stack' },
        h('div', { class: 'cards' }, vs.map((x, i) => card(`pos${i}`, i === pos, x, x.place === 'açık' ? 'Açık' : x.place, `kök ${x.notes[0].string}. telde`, () => {
          this.change({ cPos: i });
          this.strum(this.sel.chord, this.sel.v);
        }))),
        h('p', { class: 'lead' }, move, chord.quality === 'dim7' ? ' Dim7\'de üç perde kaydırınca aynı akor çıkar.' : '', (type.opt || []).length && type.opt.some((d) => !v.notes.some((n) => n.degree === d)) ? ' Bu şekilde beşli yok; gitarda ilk bırakılan ses odur.' : ''),
        h('div', { class: 'row' }, this.playBtn('lib', 'Dinle', () => [{ chord, v, beats: 4 }], {}, 'main'), this.playBtn('liball', 'Bütün konumları sırayla', () => vs.map((x) => ({ chord, v: x, beats: 4 })), { bpm: () => 100 }), btn('hide', 'Gizle ve bul', () => this.hide(chord, v)),
          btn('torenk', 'Bu kökün renkleri', () => this.change({ cMode: 'renk', cRoot: chord.rootPc, cMinor: C.triad(chord) === 'min' || C.triad(chord) === 'dim', cPick: type.q }), 'text')),
        this.keys()));
    },

    // --- Ezber -------------------------------------------------------------
    ezber() {
      const level = (d) => st.deck[d.name] || 0;
      const got = A.DECK.filter((d) => level(d) >= 3).length;
      const d = A.DECK.find((x) => x.name === this.peek) || A.nextCard(st.deck, null);
      mount(this.top, h('p', { class: 'lead' }, `Elinin altında durması gereken yirmi dokunuş, kolaydan zora. ${got ? `${got} tanesi artık sende. ` : ''}Akorun adı gelir, parmakların yerini boş klavyede bulursun. Üç kez en çok bir yanlışla bulunca noktaları dolar.`));
      this.show(d.chord, d.voicing);
      mount(document.querySelector('#foot'), h('div', { class: 'stack' },
        h('div', { class: 'row' }, btn('deck', got === A.DECK.length ? 'Tekrar et' : 'Başla', () => this.deal(null), 'main'), h('p', { class: 'soft' }, 'Önce akora bak ve gitarda bas. Bir oturumda üç dört akor yeter.')),
        h('div', { class: 'cards' }, A.DECK.map((x) => h('button', { type: 'button', class: 'card', 'data-k': `d-${x.name}`, 'aria-pressed': String(x === d), 'aria-label': `${x.name}, ${A.feelName(x.feel)}, ${level(x)}/3. ${readShape(x.voicing)}`, onclick: () => {
          this.peek = x.name;
          this.change({});
          this.strum(x.chord, x.voicing);
        } }, h('span', { class: 'kind small' }, A.feelName(x.feel)), chordBox(x.voicing), h('strong', {}, x.name), h('span', { class: 'dots' }, [0, 1, 2].map((k) => h('i', { class: k < level(x) ? 'on' : '' })))))),
        this.keys()));
    },
    deal(last) {
      const d = A.nextCard(st.deck, last);
      this.hide(d.chord, d.voicing, d);
    },

    // --- Gizle ve bul ------------------------------------------------------
    need() {
      return this.hidden.v.notes.filter((n) => n.fret > 0);
    },
    done() {
      return this.need().every((n) => this.hidden.found.has(`${n.string}:${n.fret}`));
    },
    hide(chord, v, deck = null) {
      sound.stop();
      this.missed = null;
      this.sel = { chord, v };
      this.hidden = { chord, v, found: new Set(), misses: 0, deck, gaveUp: false };
      this.draw();
      board.reveal(v.lo, v.hi);
      this.finder();
      window.scrollTo({ top: 0 });
    },
    finder() {
      const { chord, v, found, misses, deck, gaveUp } = this.hidden;
      const need = this.need();
      const got = need.filter((n) => found.has(`${n.string}:${n.fret}`)).length;
      const done = this.done();
      const from = deck?.from && C.parseChord(deck.from);
      const end = () => {
        this.leave();
        this.render();
      };
      const open = v.notes.filter((n) => n.fret === 0).map((n) => `${n.string}.`);
      mount(this.top, h('div', { class: 'stack' },
        h('p', { class: 'question', role: 'status' }, done ? `${chord.name}${gaveUp ? '' : misses ? `, ${misses} yanlışla` : ', hiç yanlışsız'}` : [h('b', {}, chord.name), ' parmakları nereye basar?']),
        h('p', { class: 'soft lead' }, done ? A.typeOf(chord.quality)?.text : [deck ? `${A.feelName(deck.feel)}. ` : '', from && !chord.bass ? `${from.name} akorundan farkı: ${A.change(from, chord)}. ` : '', `${v.place === 'açık' ? 'Eşiğe yakın' : `${v.lo}. perde çevresinde`}, kökü ${v.notes[0].string}. telde.${open.length ? ` Boş çınlayan: ${open.length > 1 ? `${open.slice(0, -1).join(', ')} ve ${open.at(-1)}` : open[0]} tel.` : ''}`])));
      mount(document.querySelector('#foot'), h('div', { class: 'stack' },
        h('p', { class: `feed ${done && !gaveUp ? 'good' : ''}`, role: 'status' }, done ? (deck ? (gaveUp ? 'Bir dahaki sefere. Şimdi bak, bas, çal.' : misses <= 1 ? 'Oldu. Gitarda da bir kez bas.' : 'Buldun ama yanlışlar vardı; bu akor yakında yine gelecek.') : 'Hepsi yerinde.') : `${need.length} parmak yerinden ${got} tanesi bulundu. ${sound.micOn ? 'Klavyeye dokun ya da gitarda telleri tek tek çal.' : 'Klavyeye dokun; Mikrofon açıksa telleri tek tek çalabilirsin.'}`),
        h('div', { class: 'row' },
          done ? (deck ? btn('nextcard', 'Sıradaki', () => this.deal(deck.name), 'main') : btn('again', 'Bir daha', () => this.hide(chord, v), 'main')) : btn('giveup', 'Göster', () => {
            this.hidden.gaveUp = true;
            need.forEach((n) => this.hidden.found.add(`${n.string}:${n.fret}`));
            this.finish();
          }),
          done && this.playBtn('hear', 'Dinle', () => [{ chord, v, beats: 4 }]),
          btn('end', 'Bitir', end)),
        done && this.keys()));
    },
    finish() {
      const { deck, misses, gaveUp } = this.hidden;
      if (deck) {
        const was = st.deck[deck.name] || 0;
        const now = gaveUp ? Math.max(0, was - 1) : misses <= 1 ? Math.min(3, was + 1) : was;
        set({ deck: { ...st.deck, [deck.name]: now } });
      }
      this.missed = null;
      this.draw();
      this.finder();
    },
    hit(string, fret, byEar = false) {
      if (!this.hidden || this.done()) return;
      clearTimeout(this.timer);
      this.missed = null;
      const n = this.hidden.v.notes.find((x) => x.string === string && x.fret === fret);
      if (n) this.hidden.found.add(`${string}:${fret}`);
      else {
        if (!byEar) this.hidden.misses++; // tınlayan komşu tel yanlış sayılmasın
        this.missed = { string, fret };
        this.timer = setTimeout(() => {
          this.missed = null;
          if (isCurrent() && this.hidden) this.draw();
        }, 900);
      }
      if (this.done()) this.finish();
      else {
        this.draw();
        this.finder();
      }
    },

    cell(string, fret) {
      board.flash(string, fret);
      if (!sound.playing) sound.pluck(C.midiAt(string, fret));
      this.hit(string, fret);
    },
    heard(midi) {
      const v = (this.hidden || this.sel)?.v;
      if (!v) return;
      const places = C.placeHeard(midi, v.notes);
      if (!places.length) return;
      board.flashAll(places, 900);
      if (!this.hidden) return;
      const p = places.find((x) => v.notes.some((n) => n.string === x.string && n.fret === x.fret)) || places[0];
      this.hit(p.string, p.fret, true);
    },
    micChanged() {
      if (this.hidden) this.finder();
    },
    key(e) {
      if (e.key !== ' ') return false;
      document.querySelector('#foot .btn.main')?.click();
      return true;
    },
  };
}
