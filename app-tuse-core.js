// Tuşe - çekirdek: gamlar, klavye bölgeleri, akor okuma, ton bulma, örnek cümle, alıştırma.
// Tarayıcıya bağlı değildir; tests/core.test.mjs bu dosyayı doğrudan sınar.
// Teller tab'daki gibi numaralı: 1 = ince e, 6 = kalın E.

export const TUNING = [64, 59, 55, 50, 45, 40];
export const STRING_NAMES = ['e', 'B', 'G', 'D', 'A', 'E'];
export const FRETS = 15;

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
export const mod = (n, m = 12) => ((n % m) + m) % m;
export const midiAt = (string, fret) => TUNING[string - 1] + fret;
export const SHARPS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const FLATS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
export const NATURAL_PCS = new Set(LETTER_PC);
// İki adlı sesler: "F♯/G♭"
export const bothNames = (pc) => (NATURAL_PCS.has(mod(pc)) ? SHARPS[mod(pc)] : `${SHARPS[mod(pc)]}/${FLATS[mod(pc)]}`);
// Kök seçicideki ad: gitarda alışılmış yazım
export const ROOT_LABELS = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];

export function pcOfName(name) {
  const pc = LETTER_PC[LETTERS.indexOf(name[0])];
  let acc = 0;
  for (const c of name.slice(1)) acc += c === '♯' ? 1 : c === '♭' ? -1 : 0;
  return mod(pc + acc);
}

// '♭3' -> { num: 3, semi: 3 }
export function degree(label) {
  const num = Number(label.replace(/[^\d]/g, ''));
  const acc = (label.match(/♯/g) || []).length - (label.match(/♭/g) || []).length;
  return { num, semi: LETTER_PC[(num - 1) % 7] + (num > 7 ? 12 : 0) + acc };
}

// Kökün adına göre derecenin doğru harfle yazımı: E'de 2 = F♯, G minörde ♭3 = B♭.
export function spellDegree(root, label) {
  const { num, semi } = degree(label);
  const li = (LETTERS.indexOf(root[0]) + num - 1) % 7;
  let acc = mod(pcOfName(root) + semi - LETTER_PC[li]);
  if (acc > 6) acc -= 12;
  return LETTERS[li] + (acc > 0 ? '♯'.repeat(acc) : '♭'.repeat(-acc));
}

const spellCost = (names) => names.reduce((s, n) => s + (n.length - 1) + (n.length > 2 ? 5 : 0), 0);
export function bestRoot(pc, degrees) {
  const options = [...new Set([SHARPS[pc], FLATS[pc]])];
  const cost = (r) => spellCost(degrees.map((d) => spellDegree(r, d)));
  return options.reduce((a, b) => (cost(b) <= cost(a) ? b : a));
}

// ---------------------------------------------------------------------------
// Gamlar
// ---------------------------------------------------------------------------
export const SCALES = [
  { id: 'minpent', name: 'minör pentatonik', family: 'minor', degrees: ['1', '♭3', '4', '5', '♭7'], note: 'Beş nota. Minör şarkıların üstünde yanlış durması en zor gam; soloya buradan başla.' },
  { id: 'minor', name: 'doğal minör', family: 'minor', degrees: ['1', '2', '♭3', '4', '5', '♭6', '♭7'], note: 'Minör pentatoniğe iki nota ekler: 2 ve ♭6. İçi boş noktalar bu iki nota.' },
  { id: 'harmonic', name: 'armonik minör', family: 'minor', degrees: ['1', '2', '♭3', '4', '5', '♭6', '7'], note: 'Doğal minörün 7. sesi yarım ses tizleşir. Klasik gitarın tanıdık minör sesi; V7 akorunun üstünde kullanılır.' },
  { id: 'blues', name: 'blues', family: 'minor', degrees: ['1', '♭3', '4', '♭5', '5', '♭7'], note: 'Minör pentatonik ve bir geçiş notası: ♭5. Üstünde durma, içinden geç.' },
  { id: 'majpent', name: 'majör pentatonik', family: 'major', degrees: ['1', '2', '3', '5', '6'], note: 'Beş nota. Majör şarkıların üstünde en rahat gam.' },
  { id: 'major', name: 'majör', family: 'major', degrees: ['1', '2', '3', '4', '5', '6', '7'], note: 'Majör pentatoniğe iki nota ekler: 4 ve 7. İçi boş noktalar bu iki nota.' },
  { id: 'dorian', name: 'dor', family: 'minor', degrees: ['1', '2', '♭3', '4', '5', '6', '♭7'], note: 'Doğal minörün 6. sesi yarım ses tizleşir; minörün daha aydınlık hâli.' },
  { id: 'mixolydian', name: 'miksolidyen', family: 'major', degrees: ['1', '2', '3', '4', '5', '6', '♭7'], note: 'Majörün 7. sesi yarım ses pesleşir. Rock ve halk şarkılarında sık.' },
  { id: 'phrygian', name: 'frig', family: 'minor', degrees: ['1', '♭2', '♭3', '4', '5', '♭6', '♭7'], note: 'Doğal minörün 2. sesi yarım ses pesleşir; İspanyol havasının başladığı yer.' },
  { id: 'spanish', name: 'İspanyol (frig dominant)', family: 'minor', degrees: ['1', '♭2', '3', '4', '5', '♭6', '♭7'], note: 'Flamenkonun gamı. E üzerinde, E ve F majör akorlarıyla dene.' },
];
export const scaleById = (id) => SCALES.find((s) => s.id === id) || SCALES[0];

const PENT = { minor: [0, 3, 5, 7, 10], major: [0, 2, 4, 7, 9] };

export function buildScale(rootPc, id) {
  const def = scaleById(id);
  const root = bestRoot(rootPc, def.degrees);
  const chord = def.degrees.includes('3') ? new Set(['1', '3', '5']) : new Set(['1', '♭3', '5']);
  const pent = new Set(PENT[def.family]);
  const notes = def.degrees.map((d) => {
    const { semi } = degree(d);
    return { degree: d, semi, pc: mod(rootPc + semi), name: spellDegree(root, d), role: d === '1' ? 'root' : chord.has(d) ? 'chord' : pent.has(semi) ? 'scale' : 'added' };
  });
  return { ...def, rootPc, root, notes, byPc: new Map(notes.map((n) => [n.pc, n])) };
}

export const neckNotes = (scale, frets = FRETS) => {
  const out = [];
  for (let s = 6; s >= 1; s--) {
    for (let f = 0; f <= frets; f++) {
      const n = scale.byPc.get(mod(midiAt(s, f)));
      if (n) out.push({ string: s, fret: f, midi: midiAt(s, f), ...n });
    }
  }
  return out;
};

// Pentatonik kutular: her telde iki nota, kalın telden inceye.
function pentBoxes(rootPc, family) {
  const inPent = (m) => PENT[family].includes(mod(m - rootPc));
  const boxes = [];
  for (let start = 0; start < 12; start++) {
    if (!inPent(midiAt(6, start))) continue;
    const midis = [];
    for (let m = midiAt(6, start); midis.length < 12; m++) if (inPent(m)) midis.push(m);
    let notes = midis.map((m, i) => ({ string: 6 - Math.floor(i / 2), midi: m, fret: m - midiAt(6 - Math.floor(i / 2), 0) }));
    if (notes.some((n) => n.fret < 0)) notes = notes.map((n) => ({ ...n, midi: n.midi + 12, fret: n.fret + 12 }));
    boxes.push(notes);
  }
  return boxes;
}

// Beş bölge. Yedi notalı gamlar aynı beş pentatonik kutuya eklenen notalarla kurulur:
// eklenen nota iki komşusunun arasına, elin durduğu yere en yakın tele yazılır.
export function buildRegions(scale) {
  const regions = pentBoxes(scale.rootPc, scale.family).map((base) => {
    const frets = base.map((n) => n.fret);
    const lo = Math.min(...frets);
    const hi = Math.max(...frets);
    const outside = (f) => Math.max(0, lo - f, f - hi);
    const notes = base.filter((n) => scale.byPc.has(mod(n.midi)));
    const have = new Set(notes.map((n) => n.midi));
    for (let m = base[0].midi - 2; m <= base[11].midi + 2; m++) {
      if (have.has(m) || !scale.byPc.has(mod(m))) continue;
      const below = base.filter((n) => n.midi < m).pop();
      const above = base.find((n) => n.midi > m);
      let best = null;
      for (let s = below ? below.string : 6; s >= (above ? above.string : 1); s--) {
        const f = m - midiAt(s, 0);
        if (f < 0) continue;
        if ((!below || !above) && outside(f)) continue; // uçlara yalnızca el yer değiştirmeden ekle
        if (!best || outside(f) < outside(best.fret)) best = { string: s, midi: m, fret: f };
      }
      if (best) notes.push(best);
    }
    notes.sort((a, b) => a.midi - b.midi);
    const full = notes.map((n) => ({ ...n, ...scale.byPc.get(mod(n.midi)) }));
    const fs = full.map((n) => n.fret);
    return { lo: Math.min(...fs), hi: Math.max(...fs), notes: full };
  });
  return regions.sort((a, b) => a.lo - b.lo || a.hi - b.hi).map((r, index) => ({ ...r, index, label: `${r.lo === 0 ? 'boş' : r.lo}–${r.hi}` }));
}

// Bir ses, bölge biliniyorsa oradaki yerine; bilinmiyorsa ele en yakın yere yazılır.
export function placeMidi(midi, { region = null, near = 3 } = {}) {
  const hit = region?.notes.find((n) => n.midi === midi);
  if (hit) return { string: hit.string, fret: hit.fret };
  const center = region ? (region.lo + region.hi) / 2 : near;
  let best = null;
  for (let s = 6; s >= 1; s--) {
    const fret = midi - midiAt(s, 0);
    if (fret < 0 || fret > FRETS) continue;
    const cost = Math.abs(fret - center) - (fret === 0 && center < 5 ? 1 : 0);
    if (!best || cost < best.cost) best = { string: s, fret, cost };
  }
  return best && { string: best.string, fret: best.fret };
}

// Bir sesin klavyedeki bütün yerleri.
export function everyPlace(midi) {
  return [6, 5, 4, 3, 2, 1].map((string) => ({ string, fret: midi - midiAt(string, 0) })).filter((p) => p.fret >= 0 && p.fret <= FRETS);
}
const placeName = (p) => (p.fret === 0 ? `boş ${p.string}. tel` : `${p.string}. tel ${p.fret}. perde`);
// Birden çok yerde çalınabilen ses için açıklama; tek yer varsa boş.
export function sameSound(places) {
  if (places.length < 2) return '';
  return `${SHARPS[mod(midiAt(places[0].string, places[0].fret))]}: ${places.map(placeName).join(' = ')}. Aynı ses; hangisini çaldığın sesten anlaşılmaz.`;
}

// Ekranda belli yerler gösterilirken duyulan ses. Aynı sesi veren gösterilmiş yerlerin hepsi döner (ses hangi
// telde çalındığını söylemez); hiçbiri yoksa gösterilen tellerde, gösterilen perdelere en yakın yer.
export function placeHeard(midi, shown = []) {
  const same = shown.filter((c, i) => midiAt(c.string, c.fret) === midi && shown.findIndex((x) => x.string === c.string && x.fret === c.fret) === i);
  if (same.length) return same.map(({ string, fret }) => ({ string, fret })).sort((a, b) => b.fret - a.fret);
  let best = null;
  for (const c of shown) {
    const fret = midi - midiAt(c.string, 0);
    if (fret < 0 || fret > FRETS) continue;
    const cost = Math.abs(fret - c.fret);
    if (!best || cost < best.cost) best = { string: c.string, fret, cost };
  }
  const p = best ? { string: best.string, fret: best.fret } : placeMidi(midi);
  return p ? [p] : [];
}

// ---------------------------------------------------------------------------
// Gam çalışma kalıpları (tab ve çalma için). t ve dur vuruş (dörtlük) cinsinden.
// ---------------------------------------------------------------------------
export const PATTERNS = [
  { id: 'line', name: 'Düz' },
  { id: 'threes', name: 'Üçerli' },
  { id: 'fours', name: 'Dörderli' },
  { id: 'thirds', name: 'Atlamalı' },
];
export function patternEvents(notes, id) {
  const n = notes.length;
  let groups = [];
  const down = [...notes.keys()].reverse();
  const run = (order) => {
    if (id === 'line') return order.map((i) => [i]);
    const g = [];
    if (id === 'thirds') for (let k = 0; k + 2 < n; k++) g.push([order[k], order[k + 2]]);
    else {
      const size = id === 'threes' ? 3 : 4;
      for (let k = 0; k + size <= n; k++) g.push(order.slice(k, k + size));
    }
    return g;
  };
  const up = run([...notes.keys()]);
  const dn = run(down);
  groups = id === 'line' ? [...up, ...dn.slice(1)] : [...up, ...dn];
  const dur = id === 'threes' ? 1 / 3 : id === 'fours' ? 0.25 : 0.5;
  const events = [];
  let t = 0;
  for (const g of groups) for (const i of g) {
    events.push({ t, dur, ...notes[i] });
    t += dur;
  }
  events[events.length - 1].dur = 1;
  return events;
}

// ---------------------------------------------------------------------------
// Akorlar
// ---------------------------------------------------------------------------
export const QUALITY = {
  '': ['1', '3', '5'], m: ['1', '♭3', '5'], 7: ['1', '3', '5', '♭7'], maj7: ['1', '3', '5', '7'], m7: ['1', '♭3', '5', '♭7'],
  mmaj7: ['1', '♭3', '5', '7'], dim: ['1', '♭3', '♭5'], dim7: ['1', '♭3', '♭5', '♭♭7'], m7b5: ['1', '♭3', '♭5', '♭7'], aug: ['1', '3', '♯5'],
  sus2: ['1', '2', '5'], sus4: ['1', '4', '5'], '7sus4': ['1', '4', '5', '♭7'], 6: ['1', '3', '5', '6'], m6: ['1', '♭3', '5', '6'],
  9: ['1', '3', '5', '♭7', '9'], m9: ['1', '♭3', '5', '♭7', '9'], maj9: ['1', '3', '5', '7', '9'], add9: ['1', '3', '5', '9'], 5: ['1', '5'],
  madd9: ['1', '♭3', '5', '9'], 11: ['1', '5', '♭7', '9', '11'], m11: ['1', '♭3', '5', '♭7', '11'], 13: ['1', '3', '5', '♭7', '9', '13'],
  '7b9': ['1', '3', '5', '♭7', '♭9'], '7#9': ['1', '3', '5', '♭7', '♯9'], '7#5': ['1', '3', '♯5', '♭7'], 'maj7#11': ['1', '3', '5', '7', '♯11'],
};
const ALIAS = { min: 'm', mi: 'm', maj: '', M: '', M7: 'maj7', Maj7: 'maj7', 'Δ': 'maj7', min7: 'm7', mM7: 'mmaj7', '°': 'dim', o: 'dim', '°7': 'dim7', 'ø': 'm7b5', 'm7♭5': 'm7b5', '+': 'aug', sus: 'sus4', '7sus': '7sus4', min6: 'm6', '(add9)': 'add9', 'm(add9)': 'madd9', 'm(maj7)': 'mmaj7', '°7♭5': 'dim', '7♭9': '7b9', '7♯9': '7#9', '7♯5': '7#5',
  '7+': '7#5', aug7: '7#5', 'maj7♯11': 'maj7#11', min9: 'm9', min11: 'm11', '7(b9)': '7b9', '7(#9)': '7#9' };
const SHOWN = { m7b5: 'm7♭5', dim: '°', dim7: '°7', aug: '+', mmaj7: 'm(maj7)', madd9: 'm(add9)', '7b9': '7♭9', '7#9': '7♯9', '7#5': '7♯5', 'maj7#11': 'maj7♯11' };

export function parseChord(text) {
  const m = text.trim().match(/^([A-Ga-g])([#♯b♭]?)([^/]*)(?:\/([A-Ga-g])([#♯b♭]?))?$/);
  if (!m) return null;
  const acc = (a) => (a === '#' || a === '♯' ? '♯' : a ? '♭' : '');
  const root = m[1].toUpperCase() + acc(m[2]);
  let q = m[3];
  if (q in ALIAS) q = ALIAS[q];
  if (!(q in QUALITY)) return null;
  const degrees = QUALITY[q];
  const rootPc = pcOfName(root);
  const tones = degrees.map((d) => ({ degree: d, pc: mod(rootPc + degree(d).semi), name: spellDegree(root, d) }));
  const bass = m[4] ? m[4].toUpperCase() + acc(m[5]) : null;
  const shown = SHOWN[q] ?? q;
  return { name: root + shown + (bass ? `/${bass}` : ''), root, rootPc, quality: q, tones, pcs: new Set(tones.map((t) => t.pc)), bass, bassPc: bass ? pcOfName(bass) : rootPc };
}

export function parseProgression(text) {
  const parts = text.split(/[\s,|–—-]+/).filter(Boolean);
  const chords = [];
  const bad = [];
  for (const p of parts) {
    const c = parseChord(p);
    if (c) chords.push(c);
    else bad.push(p);
  }
  return { chords: chords.slice(0, 32), bad };
}

// ---------------------------------------------------------------------------
// Ton bulma: her majör ve minör ton için akorların ne kadarı tona ait?
// ---------------------------------------------------------------------------
// Büyük üçlü önce: 7♯9 akorunda ikisi de vardır ama akor majör ailedendir.
export const triad = (c) => (c.pcs.has(mod(c.rootPc + 4)) ? 'maj' : c.pcs.has(mod(c.rootPc + 3)) ? (c.pcs.has(mod(c.rootPc + 6)) && !c.pcs.has(mod(c.rootPc + 7)) ? 'dim' : 'min') : 'any');
export const isDominant = (c) => triad(c) === 'maj' && c.pcs.has(mod(c.rootPc + 10));
const FIT = {
  major: { '0maj': 1, '2min': 1, '4min': 1, '5maj': 1, '7maj': 1, '9min': 1, '11dim': 1, '10maj': 0.3, '2maj': 0.2, '5min': 0.2 },
  minor: { '0min': 1, '2dim': 1, '3maj': 1, '5min': 1, '7min': 0.9, '7maj': 1, '8maj': 1, '10maj': 1, '5maj': 0.4, '11dim': 0.8, '1maj': 0.3 },
};
export function detectKey(chords) {
  if (!chords.length) return null;
  const dominant = chords.every(isDominant);
  let best = null;
  for (const mode of ['major', 'minor']) {
    for (let pc = 0; pc < 12; pc++) {
      let score = 0;
      for (const c of chords) {
        const step = mod(c.rootPc - pc);
        const t = triad(c);
        const fit = t === 'any' ? Math.max(FIT[mode][`${step}maj`] ?? -1, FIT[mode][`${step}min`] ?? -1) : FIT[mode][step + t] ?? -1;
        score += fit;
        if (step === 7 && isDominant(c)) score += 0.5;
      }
      score /= chords.length;
      const isTonic = (c) => c.rootPc === pc && (triad(c) === (mode === 'major' ? 'maj' : 'min') || triad(c) === 'any');
      if (isTonic(chords[0])) score += 0.3;
      if (isTonic(chords[chords.length - 1])) score += 0.2;
      if (chords.some(isTonic)) score += 0.15;
      if (dominant && mode === 'major' && chords[0].rootPc === pc) score += 2;
      if (!best || score > best.score + 1e-9) best = { rootPc: pc, mode, score };
    }
  }
  return { ...best, blues: dominant };
}

// Tona göre önerilen gamlar; ilki en güvenlisi.
export function suggestScales(key, chords) {
  if (key.blues) return [{ id: 'minpent', why: 'blues havası' }, { id: 'blues', why: 'geçiş notasıyla' }, { id: 'majpent', why: 'daha tatlı' }];
  if (key.mode === 'major') return [{ id: 'majpent', why: 'en güvenli' }, { id: 'major', why: 'daha zengin' }];
  const five = chords.find((c) => c.rootPc === mod(key.rootPc + 7) && c.pcs.has(mod(key.rootPc + 11)));
  const out = [{ id: 'minpent', why: 'en güvenli' }, { id: 'minor', why: 'daha zengin' }];
  if (five) out.push({ id: 'harmonic', why: `${five.name} üstünde` });
  out.push({ id: 'blues', why: 'geçiş notasıyla' });
  return out;
}

// O akor çalarken bölgede basılacak hedefler. Akorun gam dışında kalan sesi (E minörde B7'nin D♯'si)
// ayrıca işaretlenir.
export function chordTargets(region, chord, scale) {
  const targets = region.notes.filter((n) => chord.pcs.has(mod(n.midi)));
  const outside = [];
  for (const t of chord.tones) {
    if (scale.byPc.has(t.pc)) continue;
    for (let s = 6; s >= 1; s--) {
      for (let f = region.lo; f <= region.hi; f++) if (mod(midiAt(s, f)) === t.pc) outside.push({ string: s, fret: f, midi: midiAt(s, f), pc: t.pc, name: t.name, degree: t.degree });
    }
  }
  return { targets, outside };
}

// ---------------------------------------------------------------------------
// Örnek cümle: her ölçünün başında o akorun bir sesi, ölçünün sonunda bir sonraki hedefe götüren kısa geliş.
// ---------------------------------------------------------------------------
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const PICKUPS = {
  few: [[-2, -1], [2, 1], [1, -1], [-1, 1]],
  many: [[-3, -2, -1], [3, 2, 1], [2, 1, -1], [-2, -1, 1], [4, 3, 2, 1], [-4, -3, -2, -1], [1, 2, 1, -1], [-1, -2, -1, 1]],
};
export function makeLick({ chords, region, beats = 4, density = 'few', seed = 1 }) {
  const rand = rng(seed);
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const notes = region.notes;
  const n = notes.length;
  const targetsOf = (c) => {
    const idx = [...notes.keys()].filter((i) => c.pcs.has(mod(notes[i].midi)));
    return idx.length ? idx : [...notes.keys()];
  };
  // hedefler: önceki hedefe yakın, orta-tiz sesler, aynı sesi üst üste çalmadan
  const targets = [];
  let prev = Math.round(n * (0.55 + 0.15 * rand()));
  chords.forEach((c, bar) => {
    const last = bar === chords.length - 1 && chords.length > 1;
    const opts = targetsOf(c).filter((i) => i >= Math.floor(n * 0.42)); // solo ince tellerde duyulur
    const pool = opts.length ? opts : targetsOf(c);
    const cost = (i) => {
      const d = Math.abs(i - prev);
      const third = c.tones[1] && mod(notes[i].midi) === c.tones[1].pc ? -0.8 : 0;
      const root = last && mod(notes[i].midi) === c.rootPc ? -1.2 : 0;
      return (d === 0 ? 2.5 : d * 0.6) + 0.12 * Math.abs(i - n * 0.68) + third + root + rand() * 1.4;
    };
    prev = pool.map((i) => [cost(i), i]).sort((a, b) => a[0] - b[0])[0][1];
    targets.push(prev);
  });
  // geliş motifi: A A B A, böylece cümle rastgele değil, tekrar eden bir fikir gibi duyulur
  const A = pick(PICKUPS[density]);
  const B = pick(PICKUPS[density].filter((p) => p !== A));
  const events = [];
  chords.forEach((c, bar) => {
    const t0 = bar * beats;
    const nextTarget = targets[(bar + 1) % targets.length];
    const motif = bar % 4 === 2 ? B : A;
    const step = 0.5;
    const pickStart = beats - motif.length * step;
    const holdMax = density === 'few' ? beats - 1.5 : 2;
    const split = density === 'many' && rand() < 0.5 && pickStart >= 2;
    const target = targets[bar];
    if (split) {
      const near = targetsOf(c).filter((i) => i !== target).sort((a, b) => Math.abs(a - target) - Math.abs(b - target))[0] ?? target;
      events.push({ t: t0, dur: 1, target: true, ...notes[target] }, { t: t0 + 1, dur: pickStart - 1, ...notes[near] });
    } else events.push({ t: t0, dur: Math.min(holdMax, pickStart), target: true, ...notes[target] });
    const at = (off) => {
      let i = nextTarget + off;
      if (i < 0 || i >= n) i = nextTarget - off;
      return Math.max(0, Math.min(n - 1, i));
    };
    motif.forEach((off, k) => {
      let i = at(off);
      // armonik gerilim akorunda gamın ♭7'si akorun büyük 3'lüsüyle çarpışır: bir yana kay
      const clash = [...c.pcs].some((pc) => !notes.some((x) => mod(x.midi) === pc) && mod(pc - notes[i].midi) === 1);
      if (clash) i = i + 1 < n ? i + 1 : i - 1;
      events.push({ t: t0 + pickStart + k * step, dur: step, ...notes[i] });
    });
  });
  return events;
}

// Altyapı: baş parmak bası, parmaklar üst sesleri çalar (p-i-m-a).
export function accompaniment(chords, beats = 4) {
  const events = [];
  let center = 60;
  chords.forEach((c, bar) => {
    const bass = 40 + mod(c.bassPc - 40);
    const upper = [];
    for (let m = 52; m <= 67; m++) if (c.pcs.has(mod(m)) && m > bass + 4) upper.push(m);
    // renkli akorlarda rengi veren ses (son derece) ve üçlü duyulsun; yarım ses bitişik iki ses ancak bunun için yan yana gelsin
    const tint = c.tones.length > 3 ? c.tones.at(-1).pc : null;
    const third = c.tones.find((t) => t.degree === '3' || t.degree === '♭3');
    const cost = (i) => {
      const three = upper.slice(i, i + 3);
      return Math.abs(three[1] - center) + (tint !== null && !three.some((x) => mod(x) === tint) ? 6 : 0) + (tint !== null && third && !three.some((x) => mod(x) === third.pc) ? 5 : 0) + (three.some((x, k) => k && x - three[k - 1] === 1) ? 3 : 0);
    };
    let best = 0;
    for (let i = 0; i + 3 <= upper.length; i++) if (cost(i) < cost(best)) best = i;
    const [i, m, a] = upper.slice(best, best + 3);
    center = m ?? center;
    const top = a ?? m ?? i;
    const t0 = bar * beats;
    const order = beats === 3 ? [null, i, m, top, m, i] : [null, i, m, top, null, m, i, m];
    order.forEach((x, k) => {
      const isBass = x === null;
      const fifth = bass + 7 <= 52 && c.pcs.has(mod(bass + 7)) ? bass + 7 : bass;
      const midi = isBass ? (k === 0 ? bass : fifth) : x;
      if (midi != null) events.push({ t: t0 + k * 0.5, midi, vel: isBass ? 0.8 : k % 2 ? 0.34 : 0.42 });
    });
  });
  return events;
}

// ---------------------------------------------------------------------------
// Nota bulma alıştırması
// ---------------------------------------------------------------------------
export const STEPS = [
  { id: 's6', name: '6. tel', strings: [6], hint: 'Kalın E teli. 1. tel (ince e) ile adları aynı: birini öğrenince ikisini bilirsin.' },
  { id: 's5', name: '5. tel', strings: [5], hint: 'A teli. 6. ve 5. tel, bütün bare akorlarının kök telleri.' },
  { id: 's4', name: '4. tel', strings: [4], hint: 'D teli. 6. teldeki notanın oktavı: iki tel ince, iki perde ileri.' },
  { id: 's3', name: '3. tel', strings: [3], hint: 'G teli. 5. teldeki notanın oktavı: iki tel ince, iki perde ileri.' },
  { id: 's2', name: '2. tel', strings: [2], hint: 'B teli. 4. teldeki notanın oktavı: iki tel ince, bu kez üç perde ileri.' },
  { id: 'all', name: 'Bütün teller', strings: [1, 2, 3, 4, 5, 6], hint: 'Hepsi karışık. Hedef: nota başına iki saniyenin altı.' },
  { id: 'scale', name: 'Seçili gam', strings: [1, 2, 3, 4, 5, 6], hint: 'Gam ekranında seçtiğin bölgenin notaları.' },
];
export const QUIZ_FRETS = 12;
export function quizCells(step, { accidentals = false, region = null } = {}) {
  if (step.id === 'scale' && region) return region.notes.filter((n) => n.fret <= FRETS).map((n) => ({ string: n.string, fret: n.fret }));
  const out = [];
  for (const s of step.strings) for (let f = 0; f <= QUIZ_FRETS; f++) if (accidentals || NATURAL_PCS.has(mod(midiAt(s, f)))) out.push({ string: s, fret: f });
  return out;
}
export const cellKey = (c) => `${c.string}:${c.fret}`;
export const FAST = 2; // saniye
// 0 = hiç sorulmadı, 1 = zor, 2 = yavaş, 3 = biliyor
export function mastery(st) {
  if (!st || !st.n) return 0;
  if (st.ok < 0.6) return 1;
  return st.sec <= FAST && st.ok >= 0.8 && st.n >= 3 ? 3 : 2;
}
export function recordAnswer(st, ok, sec) {
  const s = st || { n: 0, ok: 0, sec: 4 };
  const w = s.n === 0 ? 1 : 0.35;
  return { n: s.n + 1, ok: s.ok + ((ok ? 1 : 0) - s.ok) * w, sec: ok ? s.sec + (Math.min(sec, 10) - s.sec) * w : s.sec };
}
export function nextCell(cells, stats, lastKey, rand = Math.random) {
  const pool = cells.length > 1 ? cells.filter((c) => cellKey(c) !== lastKey) : cells;
  const weight = (c) => [2, 4, 2, 0.6][mastery(stats[cellKey(c)])];
  let r = rand() * pool.reduce((s, c) => s + weight(c), 0);
  for (const c of pool) {
    r -= weight(c);
    if (r <= 0) return c;
  }
  return pool[pool.length - 1];
}
// Saymak yerine en yakın işaret perdesinden (0, 5, 7, 12) tarif et.
export function landmarkHint(cell) {
  const marks = [0, 5, 7, 12];
  const near = marks.reduce((a, b) => (Math.abs(b - cell.fret) < Math.abs(a - cell.fret) ? b : a));
  const d = cell.fret - near;
  const name = (f) => bothNames(midiAt(cell.string, f));
  const place = near === 0 ? 'boşu' : `${near}. perdesi`;
  if (d === 0) return `${cell.string}. telin ${place} ${name(near)}. Bu bir işaret noktası, aklında kalsın.`;
  return `${cell.string}. telin ${place} ${name(near)}; ${Math.abs(d)} perde ${d > 0 ? 'ilerisi' : 'gerisi'} ${name(cell.fret)}.`;
}
