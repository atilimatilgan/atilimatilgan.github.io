// Tuşe - akor bilgisi: renkler (duygu), klavyedeki konumlar, araya konan akorlar, uyum ve ezber listesi.
// Tarayıcıya bağlı değildir; tests/akor.test.mjs her şekli ve her öneriyi denetler.
import * as C from './app-tuse-core.js?v=1.6';

// ---------------------------------------------------------------------------
// Duygular ve akor türleri
// ---------------------------------------------------------------------------
// Bir akorun duygusu yasa değil, kulak alışkanlığıdır; tempo ve yer değiştirir. Burada en yaygın etkisi yazılı.
export const FEELS = [
  { id: 'huzun', name: 'Hüzünlü' },
  { id: 'sicak', name: 'Sıcak' },
  { id: 'canli', name: 'Canlı' },
  { id: 'merak', name: 'Havada' },
  { id: 'gergin', name: 'Gergin' },
  { id: 'ofke', name: 'Öfkeli' },
];
export const feelName = (id) => FEELS.find((f) => f.id === id)?.name || 'Sade';

// opt: gitarda parmak yetmeyince ilk bırakılan ses
export const TYPES = [
  { q: '', name: 'majör', feel: 'sade', text: 'Açık ve sağlam. Bütün renkler bunun üstüne konur.' },
  { q: 'm', name: 'minör', feel: 'sade', text: 'Majörün üçlüsü bir perde iner, ses içe döner.' },
  { q: 'madd9', name: 'minör add9', feel: 'huzun', text: 'Üçlü ile 9 yan yana sürtünür; en ince hüzün burada. Tek tek çalınca parlar.' },
  { q: 'm9', name: 'minör 9', feel: 'huzun', opt: ['5'], text: 'Hüzünlü ama sıcak. Yavaş şarkıda minörün yerine geçer.' },
  { q: 'm6', name: 'minör 6', feel: 'huzun', opt: ['5'], text: 'Buruk ve eski zaman. Yavaşta içli, hızlı ritimde dansa çağırır.' },
  { q: 'm7', name: 'minör 7', feel: 'sicak', text: 'Minörün yumuşamış hâli. Neredeyse her minör akorun yerine çalabilirsin.' },
  { q: 'm11', name: 'minör 11', feel: 'sicak', opt: ['5'], text: 'Geniş ve sakin. Acelesi olmayan minör.' },
  { q: 'maj7', name: 'majör 7', feel: 'sicak', text: 'Kökün yarım ses altı eklenir. Tatlı, biraz özlemli.' },
  { q: 'maj9', name: 'majör 9', feel: 'sicak', opt: ['5'], text: 'Majör 7\'nin daha geniş hâli; gün batımı gibi.' },
  { q: '6', name: 'majör 6', feel: 'canli', opt: ['5'], text: 'Güler yüzlü ve hafif. Majör 7\'den daha az duygusal.' },
  { q: 'add9', name: 'add9', feel: 'canli', text: 'Majör akora ışık katar. Pop ve halk şarkılarının parlak akoru.' },
  { q: '9', name: '9', feel: 'canli', opt: ['5'], text: 'Oynak ve kıvrak: funk, blues, bossa.' },
  { q: '13', name: '13', feel: 'canli', opt: ['5', '9'], text: '7\'li akorun gülümseyeni; dönüşü neşeli yapar.' },
  { q: 'sus2', name: 'sus2', feel: 'merak', text: 'Üçlü yok; ne hüzünlü ne neşeli. Açık bir manzara gibi durur.' },
  { q: 'sus4', name: 'sus4', feel: 'merak', text: 'Üçlünün yerine 4 geçmiş, inmek ister. Ardından sade akoru çal, kapı kapanır.' },
  { q: '7sus4', name: '7sus4', feel: 'merak', text: 'Dönüşü bekletir ama germez.' },
  { q: '11', name: '11', feel: 'merak', opt: ['5'], text: '7sus4\'ün daha geniş hâli. Gitarda 3. ses çoğu zaman çalınmaz, çünkü 11 ile çarpışır.' },
  { q: 'maj7#11', name: 'majör 7♯11', feel: 'merak', opt: ['5'], text: 'Rüya gibi, yere basmayan bir majör. Majör evin 4. akorunda çok doğal durur.' },
  { q: '7', name: '7', feel: 'gergin', opt: ['5'], text: 'Çözülmek ister: beş ses aşağıdaki akora iter. G7, C\'yi çağırır.' },
  { q: '7b9', name: '7♭9', feel: 'gergin', opt: ['5'], text: 'Minör akora dönüşün en dramatik yolu. Flamenko ve tango kokar.' },
  { q: '7#5', name: '7♯5', feel: 'gergin', text: '7\'li akorun gerdirilmişi. Kısa tut, hemen çöz.' },
  { q: 'mmaj7', name: 'minör majör 7', feel: 'gergin', text: 'Hüzünlü ve tedirgin; eski casus filmlerinin akoru. Genellikle geçerken çalınır.' },
  { q: 'm7b5', name: 'yarım dim (m7♭5)', feel: 'gergin', text: 'Kırılgan ve karanlık. Minör evde V7\'den hemen önce gelir.' },
  { q: 'dim7', name: 'dim7', feel: 'gergin', text: 'Bütün sesleri üçer perde arayla. İki akorun arasında yarım ses basamak olur.' },
  { q: 'dim', name: 'dim', feel: 'gergin', text: 'Daralmış minör. Tek başına durmaz, bir yere gitmek ister.' },
  { q: 'aug', name: 'artık (+)', feel: 'gergin', text: 'Beşli yarım ses yukarı çekilmiş; soru işareti gibi biter.' },
  { q: '5', name: '5 (güç akoru)', feel: 'ofke', text: 'Üçlü yok, yalnızca kök ve beşli. Sert ve düz; avuçla hafif susturunca hırçınlaşır.' },
  { q: '7#9', name: '7♯9', feel: 'ofke', opt: ['5'], text: 'Majör ve minör üçlü aynı akorda çarpışır. Rock\'ta "Hendrix akoru" diye bilinir.' },
];
export const typeOf = (q) => TYPES.find((t) => t.q === q);
const BASIC = new Set(['1', '3', '♭3', '5']);

// Kök (ses ya da ad) + tür → akor. Ses verilirse en sade yazım seçilir.
export function chordAt(root, q) {
  const name = typeof root === 'number' ? C.bestRoot(C.mod(root), C.QUALITY[q]) : root;
  const c = C.parseChord(name + q);
  // çift diyez / çift bemol klavyede okunmaz: kök öyleyse sade adıyla yaz
  return name.length > 2 ? chordAt(c.rootPc, q) : c;
}
const plain = (name) => (name.length > 2 ? C.SHARPS[C.pcOfName(name)] : name);

// ---------------------------------------------------------------------------
// Klavyedeki konumlar
// ---------------------------------------------------------------------------
// Şekiller 6. telden 1. tele; kaydırılabilir olanlar kökü 5. perdede yazılmıştır (6. tel A, 5. tel D, 4. tel G).
const shape = (text) => [...text].map((x) => (x === 'x' ? null : parseInt(x, 16)));
const MOVABLE = {
  6: {
    '': '577655', m: '577555', 7: '575655', m7: '575555', maj7: '5x665x', 6: '5x465x', m6: '5x455x', sus4: '577755', 5: '577xxx', add9: '5x7657', madd9: '5x7557',
    9: '5x5657', m9: '5x5557', maj9: '5x6657', 11: '5x543x', m11: '5x553x', 13: '5x567x', '7sus4': '575755', '7b9': '5x5656', '7#9': '5x5658', '7#5': '5x566x',
    aug: '5x766x', dim: '5675xx', dim7: '5x454x', m7b5: '5x554x', mmaj7: '5x655x', 'maj7#11': '5x664x',
  },
  5: {
    '': 'x57775', m: 'x57765', 7: 'x57575', m7: 'x57565', maj7: 'x57675', mmaj7: 'x57665', 6: 'x57777', m6: 'x5343x', sus4: 'x57785', sus2: 'x57755', 5: 'x577xx',
    add9: 'x5425x', madd9: 'x5325x', 9: 'x5455x', m9: 'x5355x', maj9: 'x5465x', 11: 'x55555', m11: 'x55565', 13: 'x54557', '7sus4': 'x57585', '7b9': 'x5454x', '7#9': 'x5456x',
    '7#5': 'x5x576', aug: 'x5433x', dim: 'x5676x', dim7: 'x5646x', m7b5: 'x5656x', 'maj7#11': 'x5667x',
  },
  4: {
    '': 'xx5787', m: 'xx5786', 7: 'xx5767', m7: 'xx5766', maj7: 'xx5777', mmaj7: 'xx5776', 6: 'xx5757', m6: 'xx5756', sus4: 'xx5788', sus2: 'xx5785', 5: 'xx578x',
    add9: 'xx5435', madd9: 'xx5335', 9: 'xx5465', m9: 'xx5365', maj9: 'xx5475', 11: 'xx5565', m11: 'xx5566', '7sus4': 'xx5768', '7b9': 'xx5464', '7#9': 'xx5466',
    '7#5': 'xx5867', aug: 'xx5443', dim: 'xx5686', dim7: 'xx5656', m7b5: 'xx5666', 'maj7#11': 'xx5677',
  },
};
// Boş tellerin çınladığı açık şekiller; klasik gitarda en güzel tınlayanlar
const OPEN = {
  C: 'x32010', C7: 'x32310', Cmaj7: 'x32000', Cadd9: 'x32030', C6: 'x32210', Cmaj9: 'x30000', 'Cmaj7#11': 'x32002', Csus2: 'x3003x', D: 'xx0232', Dadd9: 'xx0252',
  E: '022100', Em: '022000', E7: '020100', Em7: '022030', Emaj7: '021100', E6: '022120', Em6: '022020', Em9: '020002', Eadd9: '024100', Emadd9: '024000', Esus4: '022200', E9: '020102',
  E7b9: '020101', Emmaj7: '021000', E7sus4: '020200', Em11: '000000', Eaug: '032110',
  A: 'x02220', Am: 'x02210', A7: 'x02020', Am7: 'x02010', Amaj7: 'x02120', A6: 'x02222', Am6: 'x02212', Asus2: 'x02200', Asus4: 'x02230', Aadd9: 'x02420', Amadd9: 'x02410', A9: 'x02423', Am9: 'x02413',
  Ammaj7: 'x02110', A7sus4: 'x02030', A11: 'x00000', Am11: 'x00010', A7b9: 'x02323', A13: 'x02022',
  G: '320003', G7: '320001', Gmaj7: '320002', G6: '320000', Gadd9: '3x0203', Gsus4: '330013', B7: 'x21202', Bm7: 'x20202', Bm11: 'x20200', B7sus4: 'x22202',
  Fmaj7: 'xx3210', 'Fmaj7#11': 'xx3200', 'F♯m11': '2x2200',
  'G/B': 'x20003', 'D/F♯': '200232', 'C/G': '332010', 'C/E': '032010', 'Am/G': '3x2210', 'Am/E': '002210', 'C/B': 'x2x010', 'Em/D': 'xx0000', 'E/G♯': '4x2100', 'A/C♯': 'x4222x', 'Em/B': 'x22000',
};
const openShape = (c) => OPEN[c.root + c.quality + (c.bass ? `/${c.bass}` : '')];

function voicing(c, frets, form) {
  const notes = frets.map((fret, i) => {
    if (fret === null) return null;
    const string = 6 - i;
    const midi = C.midiAt(string, fret);
    const tone = c.tones.find((t) => t.pc === C.mod(midi));
    const name = tone ? plain(tone.name) : c.bass || C.SHARPS[C.mod(midi)];
    const deg = tone?.degree ?? 'bas';
    return { string, fret, midi, name, degree: deg, cls: deg === '1' ? 'root' : BASIC.has(deg) ? 'chord' : 'tint' };
  }).filter(Boolean);
  const pressed = frets.filter((f) => f > 0);
  const lo = pressed.length ? Math.min(...pressed) : 0;
  const hi = pressed.length ? Math.max(...pressed) : 0;
  return { key: frets.map((f) => f ?? 'x').join('-'), frets, notes, form, lo, hi, open: frets.includes(0), place: frets.includes(0) && lo < 5 ? 'açık' : `${lo}. perde` };
}

const uses = (a, b) => a.every((f, i) => f === null || f === b[i]); // a, b'nin eksik hâli mi?

// Akorun klavyedeki konumları, eşikten gövdeye doğru.
export function voicings(c) {
  if (c.bass) return slashVoicings(c);
  const list = [];
  const add = (frets, form) => {
    if (!list.some((v) => uses(frets, v.frets))) list.push(voicing(c, frets, form));
  };
  if (openShape(c)) add(shape(openShape(c)), 'açık');
  for (const root of [6, 5, 4]) {
    const text = MOVABLE[root][c.quality];
    if (!text) continue;
    const base = shape(text);
    let at = C.mod(c.rootPc - C.midiAt(root, 0));
    let frets = base.map((f) => (f === null ? null : f - 5 + at));
    if (frets.some((f) => f !== null && f < 0)) {
      at += 12;
      frets = frets.map((f) => (f === null ? null : f + 12));
    }
    if (Math.max(...frets.filter((f) => f !== null)) <= C.FRETS) add(frets, `kök ${root}. telde`);
  }
  return list.sort((a, b) => (b.form === 'açık') - (a.form === 'açık') || a.lo - b.lo || a.hi - b.hi);
}

// Bası kökten başka olan akorlar (G/B): bas telde bir nota, üstte akorun üç sesi.
function slashVoicings(c) {
  const found = [];
  if (openShape(c)) found.push(voicing(c, shape(openShape(c)), openShape(c).includes('0') ? 'açık' : 'bas 5. telde'));
  const fretsOf = (s, lo, hi) => c.tones.map((t) => t.pc).flatMap((pc) => [0, 12].map((o) => C.mod(pc - C.midiAt(s, 0)) + o)).filter((f) => f >= lo && f <= hi);
  for (const [bass, upper] of [[6, [4, 3, 2]], [5, [4, 3, 2]], [5, [3, 2, 1]], [4, [3, 2, 1]], [6, [3, 2, 1]]]) {
    const b = C.mod(c.bassPc - C.midiAt(bass, 0));
    let best = null;
    const [x, y, z] = upper.map((s) => fretsOf(s, Math.max(0, b - 3), Math.max(b, 1) + 3));
    for (const i of x) for (const j of y) for (const k of z) {
      const pcs = new Set([i, j, k].map((f, n) => C.mod(C.midiAt(upper[n], f))));
      if (c.tones.some((t) => !pcs.has(t.pc))) continue;
      const pressed = [b, i, j, k].filter((f) => f > 0);
      const span = pressed.length ? Math.max(...pressed) - Math.min(...pressed) : 0;
      if (span > 3) continue;
      const cost = span * 2 + pressed.length + Math.abs((i + j + k) / 3 - b) * 0.5;
      if (!best || cost < best.cost) best = { cost, frets: [6, 5, 4, 3, 2, 1].map((s) => (s === bass ? b : upper.includes(s) ? [i, j, k][upper.indexOf(s)] : null)) };
    }
    if (best && !found.some((v) => uses(best.frets, v.frets))) found.push(voicing(c, best.frets, `bas ${bass}. telde`));
  }
  return found.sort((a, b) => (b.form === 'açık') - (a.form === 'açık') || a.lo - b.lo);
}

const center = (v) => (v.lo + v.hi) / 2;
const effort = (v) => center(v) * 0.35 + (v.open ? 0 : 0.8);
// Bir diziyi elin az gezeceği konumlarla çal.
export function pathVoicings(chords) {
  let prev = null;
  return chords.map((c) => {
    const cost = (v) => effort(v) + (prev ? Math.abs(center(v) - center(prev)) * 0.8 : 0);
    prev = voicings(c).reduce((a, b) => (cost(b) < cost(a) ? b : a));
    return prev;
  });
}

// ---------------------------------------------------------------------------
// Renk: bildiğin akora bir dokunuş
// ---------------------------------------------------------------------------
const COLOURS = {
  maj: [
    ['huzun', 'm', 'Üçlü bir perde iner. Majör bir şarkının 4. akorunda yap: ışık bir an söner.'],
    ['huzun', 'm6', 'Bir önceki dokunuşun daha buruğu. Eve dönmeden hemen önce.'],
    ['sicak', 'maj7', 'Tatlı ve özlemli. Yavaş şarkıda sade majörün yerine koy.'],
    ['sicak', 'maj9', 'Aynı sıcaklık, daha geniş.'],
    ['canli', 'add9', 'Akor aynı kalır, ışığı artar. Hemen her majör akorda işe yarar.'],
    ['canli', '6', 'Hafif ve güler yüzlü. Şarkının son akorunda dene.'],
    ['canli', '9', 'Oynaklık katar. Blues ve funk\'ta sade 7\'nin yerine.'],
    ['merak', 'sus2', 'Ne hüzünlü ne neşeli. Söz başlamadan önce güzel bekletir.'],
    ['merak', 'sus4', 'Önce bunu, sonra sade hâlini çal: gerilir ve rahatlar.'],
    ['merak', 'maj7#11', 'Rüya gibi. Majör evin 4. akorunda dene.'],
    ['gergin', '7', 'Bir sonraki akora iter; beş ses aşağısı onu bekler.'],
    ['gergin', '7b9', 'Ardından minör geliyorsa en dramatik itiş.'],
    ['gergin', 'aug', 'Beşliyi yarım ses yukarı çek. Yarım ölçü yeter.'],
    ['ofke', '5', 'Üçlüyü at. Sert ve düz.'],
    ['ofke', '7#9', 'İki üçlü çarpışır. Hırçın bir ritimle çal.'],
  ],
  min: [
    ['huzun', 'madd9', 'En ince hüzün. Telleri tek tek çal, 9\'un üçlüye sürtmesini duy.'],
    ['huzun', 'm9', 'Hüzünlü ama yumuşak; gece şarkısı.'],
    ['sicak', 'm7', 'Köşeleri yuvarlar. Neredeyse her minör akorun yerine geçer.'],
    ['sicak', 'm11', 'Geniş ve sakin; uzun tutulan akorda.'],
    ['canli', 'm6', 'Ritimle çalınca dansa çağırır: tango, bossa, çingene cazı. Yavaş çalınca buruklaşır.'],
    ['canli', '', 'Minörü bir anda majöre çevir. Şarkının en son akorunda güneş açar.'],
    ['merak', 'sus2', 'Üçlü kaybolur, hüzün askıda kalır. Sonra minöre dön.'],
    ['merak', 'sus4', 'Minöre inmeden önce küçük bir bekleyiş.'],
    ['gergin', 'mmaj7', 'Hüzne tedirginlik katar. Minör ile minör 7 arasından geçerken çal.'],
    ['gergin', 'm7b5', 'Beşli yarım ses iner, zemin kayar. V7\'den önce.'],
    ['gergin', 'dim7', 'En karanlık hâli. Uzun durma, bir yere götür.'],
    ['ofke', '5', 'Üçlüyü at. Hüzün gider, sertlik kalır.'],
    ['ofke', '7#9', 'Minör üçlüyü tutar, altına majörünü de koyar. Hırçın.'],
  ],
};
// Sade akora göre ne değişti? "C yerine B", "D eklenir"
export function change(base, c) {
  const has = (x, pc) => x.tones.some((t) => t.pc === pc);
  const gone = base.tones.filter((t) => !has(c, t.pc));
  const fresh = c.tones.filter((t) => !has(base, t.pc));
  const parts = [];
  for (const g of gone) {
    const dist = (t) => Math.min(C.mod(t.pc - g.pc), C.mod(g.pc - t.pc));
    const to = fresh.filter((t) => dist(t) <= 2).sort((a, b) => dist(a) - dist(b))[0];
    if (to) fresh.splice(fresh.indexOf(to), 1);
    parts.push(to ? `${plain(g.name)} yerine ${plain(to.name)}` : `${plain(g.name)} çıkar`);
  }
  if (fresh.length) parts.push(`${fresh.map((t) => plain(t.name)).join(' ve ')} eklenir`);
  return parts.join(', ');
}
export function colours(rootPc, minor) {
  const base = chordAt(rootPc, minor ? 'm' : '');
  return { base, list: COLOURS[minor ? 'min' : 'maj'].map(([feel, q, text]) => {
    const chord = chordAt(base.root, q);
    return { feel, chord, text, change: change(base, chord) };
  }) };
}

// ---------------------------------------------------------------------------
// Uyum: evin ailesi, misafirler, yabancılar
// ---------------------------------------------------------------------------
const ROLE = { ev: 'ev', yol: 'yolculuk', geri: 'dönüş isteği' };
const FAMILY = {
  major: [['I', 'ev', 'Ev. Şarkı burada dinlenir.'], ['ii', 'yol', 'Evden yumuşak bir çıkış; ardından V\'i sever.'], ['iii', 'ev', 'Evin sessiz, biraz içli odası.'], ['IV', 'yol', 'Pencereyi açar, ferahlatır.'], ['V', 'geri', 'Eve dönmek ister.'], ['vi', 'ev', 'Evin hüzünlü yüzü.'], ['vii°', 'geri', 'V\'in ince hâli; eve iter. Az kullanılır.']],
  minor: [['i', 'ev', 'Ev. Şarkı burada dinlenir.'], ['ii°', 'yol', 'Kırılgan ve karanlık; ardından V7\'yi sever.'], ['III', 'ev', 'Evin aydınlık yüzü.'], ['iv', 'yol', 'Hüznü derinleştirir.'], ['v', 'yol', 'Yumuşak ama eve itmez. Güçlü dönüş istersen V7 yap.'], ['VI', 'yol', 'Geniş ve duygulu.'], ['VII', 'geri', 'Eve ya da III\'e doğru, başı dik yürür.']],
};
// Aile dışından ama sık çağrılan akorlar: derece, tür, duygu, sonra gittiği akor, açıklama
const GUESTS = {
  major: [
    ['4', 'm', 'huzun', ['1', ''], 'Ödünç alınmış minör. Eve dönmeden önce ışığı söndürür.'],
    ['3', '7', 'gergin', ['6', 'm'], 'Evin hüzünlü yüzüne açılan kapı.'],
    ['6', '7', 'canli', ['2', 'm'], 'Şarkıyı öne doğru iter, adımlarını hızlandırır.'],
    ['2', '7', 'canli', ['5', ''], 'V\'i parlatır; ardından V, sonra ev.'],
    ['1', '7', 'gergin', ['4', ''], 'Evi bir anlığına huzursuz eder ve IV\'e yollar.'],
    ['♭7', '', 'canli', ['1', ''], 'Rock\'ın sevdiği misafir; eve kuralsız ama kendinden emin döner.'],
    ['♭6', '', 'merak', ['1', ''], 'Film sahnesi gibi beklenmedik bir genişlik.'],
  ],
  minor: [
    ['5', '7', 'gergin', ['1', 'm'], 'En sık gelen misafir. Eve en güçlü dönüş.'],
    ['5', '7b9', 'gergin', ['1', 'm'], 'Aynı dönüşün dramatik hâli.'],
    ['7', 'dim7', 'gergin', ['1', 'm'], 'Evin yarım ses altından basamak.'],
    ['4', '', 'canli', ['1', 'm'], 'Minör eve aydınlık getirir, başını kaldırır.'],
    ['♭2', '', 'ofke', ['1', 'm'], 'İspanyol havası; evin bir perde üstünden sertçe iner.'],
    ['1', '7', 'gergin', ['4', 'm'], 'Evi huzursuz eder ve iv\'e yollar.'],
    ['1', '', 'canli', null, 'Şarkının en son akorunu majör çal: güneş açar.'],
  ],
};
const degreeRoot = (root, d) => plain(C.spellDegree(root, d));

export function family(rootPc, minor) {
  const mode = minor ? 'minor' : 'major';
  const scale = C.buildScale(rootPc, mode);
  const n = scale.notes;
  const find = (pcs, list) => list.find((q) => C.QUALITY[q].length === pcs.length && C.QUALITY[q].every((d) => pcs.includes(C.mod(C.degree(d).semi))));
  const members = n.map((x, i) => {
    const rel = [0, 2, 4, 6].map((k) => C.mod(n[(i + k) % 7].pc - x.pc));
    const triad = find(rel.slice(0, 3), ['', 'm', 'dim']);
    const chord = chordAt(x.name, triad);
    const [roman, role, text] = FAMILY[mode][i];
    // gamın dışına çıkmadan taşıyabildiği renkler
    const skip = triad === 'm' ? ['5', 'mmaj7'] : ['5'];
    const colours = TYPES.map((t) => chordAt(x.name, t.q)).filter((c) => c.quality !== triad && !skip.includes(c.quality) && c.tones.every((t) => scale.byPc.has(t.pc)) && (C.triad(c) === C.triad(chord) || C.triad(c) === 'any'));
    return { chord, seventh: chordAt(x.name, find(rel, ['maj7', 'm7', '7', 'm7b5'])), roman, role: ROLE[role], text, colours };
  });
  const guests = GUESTS[mode].map(([d, q, feel, to, text]) => ({ chord: chordAt(degreeRoot(scale.root, d), q), feel, to: to && chordAt(degreeRoot(scale.root, to[0]), to[1]), text }));
  return { scale, minor, home: members[0].chord, members, guests };
}

const same = (a, b) => a.rootPc === b.rootPc && a.bassPc === b.bassPc && a.pcs.size === b.pcs.size && [...a.pcs].every((p) => b.pcs.has(p));
const list = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} ve ${names.at(-1)}`);

// Bir akor bu evde nasıl durur? aile, misafir ya da yabancı; hangi sesleri dışarıda kalıyor?
export function verdict(c, fam) {
  const out = c.tones.filter((t) => !fam.scale.byPc.has(t.pc)).map((t) => plain(t.name));
  const guest = fam.guests.find((g) => same(g.chord, c)) || fam.guests.find((g) => g.chord.rootPc === c.rootPc && C.triad(g.chord) === C.triad(c) && [...g.chord.pcs].every((p) => c.pcs.has(p)));
  const member = fam.members.find((m) => m.chord.rootPc === c.rootPc);
  if (!out.length) return { level: 'aile', out, member, text: `Bütün sesleri ${fam.home.name} evinin içinde. ${member?.text ?? ''} Rahatça kullan.` };
  if (guest) return { level: 'misafir', out, guest, text: `${list(out)} evin dışından, ama kulak bu misafiri tanır. ${guest.text}${guest.to ? ` Ardından ${guest.to.name} çal.` : ''}` };
  return { level: 'yabancı', out, text: `${list(out)} evin dışında kalıyor. ${out.length === 1 ? 'Tek ses olduğu için geçerken kaldırır, üstünde uzun durma.' : 'Burada durursan şarkı başka yere gitmiş gibi olur. Yanlış değil ama bilerek yap.'}` };
}

// İki akorun ortak sesleri ve yarım ses kayan sesleri: geçişin ne kadar yumuşak olacağını bunlar söyler.
export function relation(a, b) {
  const shared = a.tones.filter((t) => b.pcs.has(t.pc)).map((t) => plain(t.name));
  const slide = a.tones.filter((t) => !b.pcs.has(t.pc)).map((t) => {
    const to = b.tones.find((u) => !a.pcs.has(u.pc) && [1, 11].includes(C.mod(u.pc - t.pc)));
    return to && `${plain(t.name)} → ${plain(to.name)}`;
  }).filter(Boolean);
  const parts = [shared.length ? `Ortak ses: ${list(shared)}.` : 'Ortak sesleri yok, geçiş keskin duyulur.'];
  if (slide.length) parts.push(`Yarım ses kayan: ${slide.join(', ')}.`);
  if (shared.length >= 2) parts.push('Çok yakınlar; geçiş yumuşak.');
  return { shared, slide, text: parts.join(' ') };
}

// ---------------------------------------------------------------------------
// Geçiş: iki akorun arasına ne konur?
// ---------------------------------------------------------------------------
// at 'a': birinci akorun sonunda, 'b': ikinci akorun başında çalınır.
export function bridges(a, b, key) {
  const toMinor = C.triad(b) === 'min' || C.triad(b) === 'dim';
  const R = b.root;
  const deg = (d, q) => chordAt(degreeRoot(R, d), q);
  const out = [];
  const add = (id, feel, at, chords, title, why) => {
    if (chords.some((c, i) => !c || (i === 0 && at === 'a' && same(c, a)) || same(c, b))) return;
    out.push({ id, feel, at, chords, title, why });
  };
  const v7 = deg('5', '7');
  const lead = plain(v7.tones[1].name);
  const pull = `İçindeki ${lead}, ${R} sesinin yarım ses altında; oraya çekilir.`;
  if (toMinor) {
    add('ikibes', 'huzun', 'a', [deg('2', 'm7b5'), deg('5', '7b9')], 'İki basamakta in', `Önce kırılgan, sonra gergin; ${b.name} gelince iç çeker gibi çözülür.`);
    add('altinci', 'sicak', 'a', [deg('♭6', 'maj7')], 'Geniş bir nefes', `${b.root}m akorunun üç sesi zaten içinde, altına yalnızca ${degreeRoot(R, '♭6')} girer; yumuşacık iner.`);
  } else {
    add('ivm', 'huzun', 'a', [deg('4', 'm6')], 'Işığı söndür', `Ödünç minör. İçindeki ${plain(C.spellDegree(R, '♭6'))} yarım ses inip ${plain(C.spellDegree(R, '5'))} olur; hüzün oradadır.`);
    add('ikibes', 'sicak', 'a', [deg('2', 'm7'), deg('5', '9')], 'Yumuşak iki basamak', 'Caz ve bossanın en sevdiği yürüyüş; her adım bir sonrakini hazırlar.');
  }
  if (C.triad(a) === 'min') add('cizgi', 'huzun', 'a', [chordAt(a.root, 'mmaj7'), chordAt(a.root, 'm7')], 'İçinden bir ses insin', `Akor yerinde durur, yalnızca bir ses yarım yarım iner: ${plain(a.root)}, ${plain(C.spellDegree(a.root, '7'))}, ${plain(C.spellDegree(a.root, '♭7'))}.`);
  else if (C.triad(a) === 'maj' && !C.isDominant(a)) {
    const down = C.mod(b.rootPc - a.rootPc) === 5;
    add('cizgi', 'sicak', 'a', [chordAt(a.root, 'maj7'), chordAt(a.root, down ? '7' : '6')], 'İçinden bir ses insin', `Akor yerinde durur, yalnızca bir ses iner: ${plain(a.root)}, ${plain(C.spellDegree(a.root, '7'))}, ${plain(C.spellDegree(a.root, down ? '♭7' : '6'))}.`);
  }
  add('yedi', 'canli', 'a', [deg('♭7', '')], 'Omuz ver', `${b.name} akorunun bir tam ses altından düz ve kendinden emin bir çıkış.`);
  add('dokuz', 'canli', 'a', [deg('5', toMinor ? '7' : '13')], toMinor ? 'Kapıyı çal' : 'Gülümseyen dönüş', `${pull}${toMinor ? '' : ' 13. ses gerginliği neşeye çevirir.'}`);
  add('v11', 'merak', 'a', [deg('5', '7sus4')], 'Acele ettirme', `${v7.name} yerine bunu çal: aynı yere götürür ama itmez.`);
  add('sus', 'merak', 'b', [deg('1', 'sus4')], 'Varışı geciktir', `${b.name} yerine önce bunu çal, sonra ${plain(C.spellDegree(R, '4'))} sesini ${plain(C.spellDegree(R, toMinor ? '♭3' : '3'))} yap.`);
  add('dim', 'gergin', 'a', [deg('7', 'dim7')], 'Yarım ses basamak', C.mod(b.rootPc - a.rootPc) === 2 ? `Bas yürür: ${plain(a.root)}, ${degreeRoot(R, '7')}, ${R}. Araya giren dim akorunun en güzel yeri.` : `${b.name} akorunun yarım ses altından tırmanır.`);
  add('v7b9', 'gergin', 'a', [deg('5', toMinor ? '7b9' : '7#5')], 'İpi ger', toMinor ? `${pull} ♭9 dramı artırır.` : `${pull} ♯5 bir çekim daha ekler.`);
  add('v7s9', 'ofke', 'a', [deg('5', '7#9')], 'Dişini göster', `İki üçlü çarpışır, sonra ${b.name} üstüne düşer.`);
  if (toMinor) add('frig', 'ofke', 'a', [deg('♭2', '')], 'İspanyol inişi', `${b.name} akorunun bir perde üstü. Flamenkodaki sert iniş.`);
  // Bas yürüyüşü: kökler üçlü aralıktaysa aradaki gam sesini basa koy
  const up = C.mod(b.rootPc - a.rootPc);
  if (key && [3, 4, 8, 9].includes(up)) {
    const scale = C.buildScale(key.rootPc, key.mode);
    const steps = up < 6 ? [2, 1, 3] : [10, 11, 9];
    const pc = steps.map((s) => C.mod(a.rootPc + s)).find((p) => scale.byPc.has(p) && p !== b.rootPc);
    if (pc != null) {
      const bass = plain(scale.byPc.get(pc).name);
      const inv = family(key.rootPc, key.mode === 'minor').members.map((m) => m.chord).find((c) => c.quality !== 'dim' && c.tones[1].pc === pc);
      const upper = up > 6 && C.triad(a) === 'min' ? chordAt(a.root, 'm') : inv;
      if (upper) add('bas', up > 6 ? 'huzun' : 'canli', 'a', [C.parseChord(`${upper.name}/${bass}`)], 'Bas yürüsün', `Başparmağın basamak basamak gider: ${plain(a.root)}, ${bass}, ${R}. Klasik gitarcıya en yakışanı.`);
    }
  }
  return FEELS.flatMap((f) => out.filter((x) => x.feel === f.id));
}

// Diziyi çalınacak parçalara böler. adds[i]: i. akordan sonrakine geçerken seçilen dokunuş. Her akor 4 vuruş.
export function buildPath(chords, adds = {}) {
  const parts = [];
  chords.forEach((c, i) => {
    const before = adds[(i + chords.length - 1) % chords.length];
    const late = before?.at === 'b' ? before.chords[0] : null;
    const after = adds[i]?.at === 'a' ? adds[i].chords : [];
    const tail = after.length ? 2 : 0;
    const head = late ? (after.length ? 1 : 2) : 0;
    if (late) parts.push({ chord: late, beats: head, i, added: true, gap: (i + chords.length - 1) % chords.length });
    parts.push({ chord: c, beats: 4 - head - tail, i });
    for (const x of after) parts.push({ chord: x, beats: tail / after.length, i, added: true, gap: i });
  });
  return parts;
}

// ---------------------------------------------------------------------------
// Çalınış: parmaklar bir arada, sonra tek tek (akorun rengi böyle duyulur)
// ---------------------------------------------------------------------------
export function chordEvents(v, t, beats, { bus = 'lead', loud = 1, pick = true } = {}) {
  const n = v.notes;
  const vel = (loud * 0.72) / Math.sqrt(n.length); // altı tel birden tavana çarpmasın
  const ev = (x, at, dur, k) => ({ t: at, dur, midi: x.midi, string: x.string, fret: x.fret, vel, bus, quiet: true, k });
  const out = n.map((x, k) => ev(x, t + k * 0.045, beats - k * 0.045, k));
  if (pick && beats >= 4) n.slice(-3).forEach((x, k) => out.push({ ...ev(x, t + 2 + k * 0.5, beats - 2 - k * 0.5, k), vel: vel * 0.9 }));
  else if (pick && beats >= 2) out.push({ ...ev(n.at(-2), t + 1, beats - 1, 0), vel: vel * 0.7 });
  return out;
}

// ---------------------------------------------------------------------------
// Ezber: elin altında durması gereken dokunuşlar, kolaydan zora
// ---------------------------------------------------------------------------
export const DECK = [
  ['Em(add9)', '024000', 'huzun', 'Em'], ['Am(add9)', 'x02410', 'huzun', 'Am'], ['Am7', 'x02010', 'sicak', 'Am'], ['Cmaj7', 'x32000', 'sicak', 'C'], ['Fmaj7', 'xx3210', 'sicak', 'F'],
  ['Cadd9', 'x32030', 'canli', 'C'], ['Dsus2', 'xx0230', 'merak', 'D'], ['Dsus4', 'xx0233', 'merak', 'D'], ['Am6', 'x02212', 'canli', 'Am'], ['G/B', 'x20003', 'huzun', 'G'],
  ['Dm6', 'xx0201', 'huzun', 'Dm'], ['A7sus4', 'x02030', 'merak', 'A'], ['E7♭9', '020101', 'gergin', 'E'], ['Am(maj7)', 'x02110', 'gergin', 'Am'], ['Bm7♭5', 'x2323x', 'gergin', 'Bm'],
  ['G♯°7', '4x343x', 'gergin', null], ['Fm6', '1x011x', 'huzun', 'Fm'], ['D9', 'x5455x', 'canli', 'D'], ['E7♯9', 'x7678x', 'ofke', 'E'], ['A13', '5x567x', 'canli', 'A'],
].map(([name, text, feel, from]) => ({ name, feel, from, chord: C.parseChord(name), voicing: voicing(C.parseChord(name), shape(text), 'ezber') }));
export const nextCard = (levels, last) => {
  const open = DECK.filter((d) => (levels[d.name] || 0) < 3 && d.name !== last);
  const pool = open.length ? open.slice(0, 5) : DECK.filter((d) => d.name !== last); // bir seferde en çok beş akor üstünde çalış
  return pool.reduce((a, b) => ((levels[b.name] || 0) < (levels[a.name] || 0) ? b : a));
};
export const shapeOf = (name, text) => voicing(C.parseChord(name), shape(text), 'ders');
