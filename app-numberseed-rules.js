/* NumberSeed: makaledeki sayıları hesapla denetler. Arayüzden bağımsızdır, metin tarayıcıdan çıkmaz.
   NS_RULES.analyze(metin) -> { items, abstracts, refs }. Her öğe: { type, cat, level, s, e, v }.
   level: 'bad' hesap tutmuyor, 'look' bakılmalı, 'ok' hesaplandı ve uyumlu. Açıklamalar app-numberseed-content.js içindedir. */
window.NS_RULES = (() => {
  /* ---------- Dağılımlar ---------- */
  function lnGamma(x) {
    const c = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lnGamma(1 - x);
    x -= 1;
    let a = 0.99999999999980993;
    const t = x + 7.5;
    c.forEach((v, i) => { a += v / (x + i + 1); });
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  // Düzenlenmiş tamamlanmamış beta (sürekli kesir)
  function betaI(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    if (x > (a + 1) / (a + b + 2)) return 1 - betaI(1 - x, b, a);
    const tiny = 1e-300, front = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x)) / a;
    let c = 1, d = 1 - (a + b) * x / (a + 1);
    d = 1 / (Math.abs(d) < tiny ? tiny : d);
    let f = d;
    for (let m = 1; m < 1000; m++) {
      for (const k of [m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)), -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1))]) {
        d = 1 + k * d; d = 1 / (Math.abs(d) < tiny ? tiny : d);
        c = 1 + k / c; if (Math.abs(c) < tiny) c = tiny;
        f *= c * d;
      }
      if (Math.abs(c * d - 1) < 1e-13) break;
    }
    return front * f;
  }
  // Düzenlenmiş üst tamamlanmamış gama
  function gammaQ(a, x) {
    if (x <= 0) return 1;
    const front = Math.exp(-x + a * Math.log(x) - lnGamma(a));
    if (x < a + 1) {
      let sum = 1 / a, term = sum;
      for (let n = 1; n < 5000 && Math.abs(term) > Math.abs(sum) * 1e-15; n++) { term *= x / (a + n); sum += term; }
      return 1 - front * sum;
    }
    let b = x + 1 - a, c = 1e300, d = 1 / b, f = d;
    for (let i = 1; i < 5000; i++) {
      const k = -i * (i - a);
      b += 2;
      d = 1 / (k * d + b); c = b + k / c;
      f *= d * c;
      if (Math.abs(d * c - 1) < 1e-14) break;
    }
    return front * f;
  }
  const P = {
    t: (x, df) => betaI(df / (df + x * x), df / 2, 0.5),
    F: (x, a, b) => (x <= 0 ? 1 : betaI(b / (b + a * x), b / 2, a / 2)),
    chi: (x, df) => gammaQ(df / 2, x / 2),
    z: x => gammaQ(0.5, x * x / 2),
    r: (x, df) => (Math.abs(x) >= 1 ? 0 : P.t(x * Math.sqrt(df / (1 - x * x)), df))
  };

  /* ---------- Sayılar ---------- */
  // Uzunluk korunur: bulunan konumlar özgün metinde de geçerlidir
  const level = t => t.replace(/[−–—‒‐‑]/g, '-').replace(/[\u00a0\u2000-\u200a\u202f\u2060]/g, ' ').replace(/[’‘`´]/g, "'").replace(/＝/g, '=').replace(/(?<=\d)·(?=\d)/g, '.');
  const NUM = '(?:[1-9]\\d{0,2}(?:,\\d{3})+(?!\\d)(?:\\.\\d+)?|[1-9]\\d{0,2}(?:\\.\\d{3})+(?!\\d)(?:,\\d+)?|\\d+[.,]\\d+|\\d+|\\.\\d+)';
  const INT = '(?:[1-9]\\d{0,2}(?:[.,]\\d{3})+(?![\\d])|\\d+)';
  const B = '(?<![\\p{L}\\d_])'; // sözcük başı
  const N0 = '(?<![\\d.,]|\\p{L}-?|\\d-)';
  // Tek ayraçtan sonra üç basamak varsa (1.200 / 1,200) ayracın anlamı yazıma bağlıdır
  function read(raw, comma, stat) {
    const t = raw.replace(/\s/g, ''), neg = t[0] === '-', s = t.replace(/^-/, ''), seps = s.match(/[.,]/g) || [];
    let dec = null;
    if (new Set(seps).size > 1) dec = seps[seps.length - 1];
    else if (seps.length === 1) {
      const tail = s.split(/[.,]/)[1].length, lead = s.split(/[.,]/)[0];
      if (stat || tail !== 3 || !lead || lead === '0') dec = seps[0];
      else dec = (seps[0] === ',') === comma ? seps[0] : null;
    }
    const clean = [...s].filter(c => !/[.,]/.test(c) || c === dec).join('').replace(',', '.');
    const d = dec ? s.length - s.lastIndexOf(dec) - 1 : 0, x = Number(clean);
    return { x: neg ? -x : x, d, h: 0.5 * 10 ** -d, raw: t };
  }
  const WORDS = {};
  (() => {
    const en1 = 'one two three four five six seven eight nine'.split(' '), ten = 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
    'ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ').forEach((w, i) => { WORDS[w] = 10 + i; });
    en1.forEach((w, i) => { WORDS[w] = i + 1; });
    ten.forEach((w, i) => { WORDS[w] = 20 + 10 * i; en1.forEach((o, j) => { WORDS[`${w}-${o}`] = 21 + 10 * i + j; }); });
    const tr1 = 'bir iki üç dört beş altı yedi sekiz dokuz'.split(' ');
    'on yirmi otuz kırk elli altmış yetmiş seksen doksan'.split(' ').forEach((w, i) => { WORDS[w] = 10 * (i + 1); tr1.forEach((o, j) => { WORDS[`${w} ${o}`] = 10 * (i + 1) + j + 1; }); });
    tr1.slice(1).forEach((w, i) => { WORDS[w] = i + 2; });
  })();
  const WORD = new RegExp(`(?<![\\p{L}-])(?:${Object.keys(WORDS).sort((a, b) => b.length - a.length).join('|')})(?![\\p{L}-])`, 'giu');
  const wordValue = w => WORDS[w.toLocaleLowerCase('en').replace(/i̇/g, 'i')];
  const PEOPLE = "(?:participants?|patients?|subjects?|individuals?|people|persons?|children|adults?|adolescents?|infants?|newborns?|students?|volunteers?|listeners?|respondents?|users?|ears?|cases|controls|women|men|girls|boys|katılımcı|hasta|birey|kişi|çocuk|yetişkin|ergen|bebek|yenidoğan|öğrenci|gönüllü|dinleyici|kullanıcı|kulak|olgu|denek)";
  const DESC = '(?:\\s+(?!and\\b|or\\b|ve\\b|veya\\b|to\\b|of\\b|in\\b|with\\b|for\\b|by\\b|at\\b|from\\b)[\\p{L}-]{2,}){0,3}?';

  /* ---------- Bölümler ---------- */
  const fold = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').replace(/\s+/g, ' ').trim();
  const headOf = line => fold(line.replace(/\*\*|__/g, '').replace(/^[\s#>]+/, '').replace(/^\d+(?:\.\d+)*[.)]?\s+(?=\p{L})/u, '')).replace(/[\s:.*_-]+$/, '');
  const H = {
    abs: /^(?:structured |ingilizce |turkce |extended )?(?:abstract|ozet|oz|summary)$/,
    absRun: /^(?:abstract|ozet|oz|summary)\s*[:.-]\s*\S/,
    key: /^(?:key ?-?words?|index terms|anahtar (?:kelime|sozcuk)(?:ler)?)\b/,
    intro: /^(?:introduction|background|giris(?: ve amac)?)$/,
    refs: /^(?:references?(?: list)?|bibliography|(?:literature|works) cited|kaynaklar|kaynakca|referanslar)$/,
    after: /^(?:(?:table|tablo|figure|sekil|supplementary table|ek tablo)\s*[a-z]?\d+|appendi(?:x|ces)|ek(?:ler)?\b|tables?$|tablolar$|figure legends?$)/
  };
  function sections(text) {
    const lines = [];
    for (let pos = 0; pos <= text.length;) {
      let end = text.indexOf('\n', pos);
      if (end < 0) end = text.length;
      lines.push({ s: pos, e: end, h: headOf(text.slice(pos, end)) });
      pos = end + 1;
    }
    let refs = null;
    const r = lines.map(l => H.refs.test(l.h)).lastIndexOf(true);
    if (r >= 0) {
      const back = lines.findIndex((l, i) => i > r && H.after.test(l.h)); // kaynakçadan sonra gelen tablolar incelenir
      refs = [lines[r].s, back < 0 ? text.length : lines[back].s];
    }
    const abstracts = [];
    let from = 0;
    for (let i = 0; i < lines.length; i++) {
      const run = H.absRun.test(lines[i].h);
      if (!H.abs.test(lines[i].h) && !run) continue;
      if (refs && lines[i].s >= refs[0]) break;
      let first = true, j = i + 1, end = -1;
      for (; j < lines.length; j++) {
        const h = lines[j].h;
        if (!h) continue;
        if (H.key.test(h) || H.abs.test(h) || H.absRun.test(h)) { end = j; break; }
        // "Giriş" yapılandırılmış özetin ilk ara başlığı da olabilir
        if (H.intro.test(h) && !(first && !run && lines.slice(j + 1).some(l => H.intro.test(l.h) || H.key.test(l.h)))) { end = j; break; }
        first = false;
      }
      if (end < 0) break;
      abstracts.push([run ? lines[i].s : lines[i].e, lines[end].s]);
      from = H.key.test(lines[end].h) ? lines[end].e : lines[end].s;
      i = end - 1;
    }
    return { abstracts, refs, from };
  }

  function analyze(source) {
    const T = level(source), items = [], { abstracts, refs, from } = sections(source);
    const inRefs = at => Boolean(refs && at >= refs[0] && at < refs[1]);
    const comma = (T.match(/(?<![\d.,(])\d+,(?:\d{1,2}|\d{4,})(?![\d,])/g) || []).length > (T.match(/(?<![\d.,])\d*\.(?:\d{1,2}|\d{4,})(?![\d.])/g) || []).length;
    const turkish = /[ğışİĞŞ]/.test(T);
    const all = (re, flags = 'gu') => [...T.matchAll(new RegExp(re, flags))].filter(m => !inRefs(m.index));
    const add = (type, cat, lev, s, e, v = {}) => items.push({ type, cat, level: lev, s, e, v });
    const num = (raw, stat) => read(raw, comma, stat);

    // Cümle sınırı: boş satır, tablo satırı, kısa satır ya da nokta + büyük harf
    const cuts = [0];
    for (const m of T.matchAll(/\n[ \t]*\n+|\n|(?<!\b(?:vs|Fig|Dr|al|approx|ca|ort|maks|min))[.!?]["')\]]*\s+(?=[\p{Lu}\d])/gu)) {
      if (m[0] === '\n') {
        const line = T.slice(T.lastIndexOf('\n', m.index - 1) + 1, m.index), nextLine = T.slice(m.index + 1).split('\n', 1)[0];
        if (line.length >= 50 && !line.includes('\t') && !nextLine.includes('\t')) continue;
      }
      cuts.push(m.index + m[0].length);
    }
    cuts.push(T.length);
    const sentences = cuts.slice(0, -1).map((s, i) => [s, cuts[i + 1]]);
    const sentenceAt = at => {
      let lo = 0, hi = sentences.length - 1;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (sentences[mid][0] <= at) lo = mid; else hi = mid - 1; }
      return lo;
    };

    /* ---------- p değerleri ---------- */
    const P_RE = `${B}p(?:\\s*-?\\s*(?:values?|değeri))?\\s*(=|<|>|≤|≥|:|of|was)\\s*(-?${NUM})(?![\\d.,]*\\d|\\s*%|\\s*[×x*]\\s*10|e-?\\d)`;
    const ps = all(P_RE, 'giu').map(m => ({ s: m.index, e: m.index + m[0].length, op: { '≤': '<', '≥': '>', '<': '<', '>': '>' }[m[1]] || '=', ...num(m[2], true) }));
    for (const p of ps) {
      if (p.x > 1 || p.x < 0) add('pRange', 'stat', 'bad', p.s, p.e, { p: p.raw });
      else if (p.x === 0 && p.op !== '>') add('pZero', 'stat', 'look', p.s, p.e, { p: p.raw });
    }

    /* ---------- Test istatistiği ve p ---------- */
    const SN = `(-?\\s?${NUM})`, O = '\\s*[\\[(]\\s*', X = '\\s*[\\])]\\s*';
    const CHI = '(?:[χΧ]\\s*(?:\\^?2|²)?|[Xx](?:\\^?2|²)|chi-?\\s?squared?|ki-?\\s?kare)';
    const DF = turkish ? '(?:df|sd|s\\.d\\.)' : '(?:df|d\\.f\\.)';
    const stats = [];
    const stat = (kind, re, pick, flags = 'gu') => {
      for (const m of all(re, flags)) {
        const g = pick(m), s = m.index, e = s + m[0].length;
        if (!stats.some(x => s < x.e && e > x.s)) stats.push({ kind, s, e, x: num(g[0], true), df: g.slice(1).map(d => num(d, kind !== 'chi').x), raw: T.slice(s, e).replace(/\s+/g, ' ') });
      }
    };
    stat('t', `${B}[tT]${O}(${NUM})${X}=\\s*${SN}`, m => [m[2], m[1]]);
    stat('t', `${B}t(\\d{1,4})\\s*=\\s*${SN}`, m => [m[2], m[1]]);
    stat('t', `${B}t\\s*=\\s*${SN}\\s*[,;(\\[]\\s*${DF}\\s*=\\s*(${NUM})`, m => [m[1], m[2]]);
    stat('F', `${B}F${O}(${NUM})\\s*[,;]\\s*(${NUM})${X}=\\s*${SN}`, m => [m[3], m[1], m[2]]);
    stat('F', `${B}F(\\d{1,2})\\s*[,;]\\s*(\\d{1,4})\\s*=\\s*${SN}`, m => [m[3], m[1], m[2]]);
    stat('chi', `${B}${CHI}${O}(\\d+)(?:\\s*[,;]\\s*[nN]\\s*=\\s*${INT})?${X}=\\s*${SN}`, m => [m[2], m[1]], 'giu');
    stat('chi', `${B}${CHI}\\s*=\\s*${SN}\\s*[,;(\\[]\\s*${DF}\\s*=\\s*(\\d+)`, m => [m[1], m[2]], 'giu');
    stat('r', `${B}r${O}(\\d+)${X}=\\s*${SN}`, m => [m[2], m[1]]);
    stat('rn', `${B}r\\s*=\\s*${SN}\\s*[,;(\\[]\\s*[nN]\\s*=\\s*(\\d+)`, m => [m[1], m[2]]);
    stat('z', `${B}[zZ]\\s*=\\s*${SN}`, m => [m[1]]);
    for (const q of stats) if (q.kind === 'rn') { q.kind = 'r'; q.df = [q.df[0] - 2]; }
    stats.sort((a, b) => a.s - b.s);

    const oneTail = /one[- ](?:tailed|sided)|tek (?:yönlü|kuyruklu)/iu.test(T);
    const adjusted = /bonferroni|holm|tukey|benjamini|false discovery|\bFDR\b|scheff|(?:adjusted|corrected) p|düzeltilmiş p/iu.test(T);
    const sphere = /greenhouse|huynh|sphericity|küresellik/iu.test(T);
    // p'ye kadar başka bir istatistik başlıyorsa p ona aittir
    const OTHER = new RegExp(`${B}(?:[UWHQtTFrzZ]|OR|HR|RR|[bBβ]|${CHI})\\s*(?:=|[\\[(]\\s*\\d)`, 'u');
    const after = (at, len = 170) => {
      const end = Math.min(sentences[sentenceAt(at - 1)][1], at + len), cut = T.slice(at, end), o = cut.match(OTHER);
      return o ? at + o.index : end;
    };
    for (const q of stats) {
      const stop = after(q.e), p = ps.find(x => x.s >= q.e && x.s < stop);
      const e = p ? p.e : q.e, base = { stat: q.raw };
      if (q.kind === 'r' && Math.abs(q.x.x) > 1) { add('rRange', 'stat', 'bad', q.s, q.e, base); continue; }
      if (q.kind !== 't' && q.kind !== 'z' && q.kind !== 'r' && q.x.x < 0) { add('negative', 'stat', 'bad', q.s, q.e, base); continue; }
      if (q.df.some(d => !(d > 0))) continue;
      if (q.kind === 'F') {
        const eta = T.slice(q.e, stop).match(new RegExp(`(?:η\\s?_?p\\s?\\^?[2²]|η\\s?\\^?[2²]\\s?_?p|(?:partial|kısmi|parsiyel)\\s+(?:η\\s?\\^?[2²]|eta[- ]?(?:squared|kare(?:si)?)))\\s*(?:=|:)\\s*(${NUM})`, 'iu'));
        if (eta) {
          const g = num(eta[1], true), f = v => v * q.df[0] / (v * q.df[0] + q.df[1]), lo = f(Math.max(0, q.x.x - q.x.h)), hi = f(q.x.x + q.x.h);
          const at = q.e + eta.index, fine = g.x + g.h * 1.02 >= lo && g.x - g.h * 1.02 <= hi;
          add(fine ? 'etaOk' : 'eta', 'stat', fine ? 'ok' : 'bad', fine ? at : q.s, at + eta[0].length, { ...base, rep: g.raw, calc: f(q.x.x), d: Math.max(2, g.d) });
        }
      }
      if (!p || p.x > 1 || p.x < 0) continue;
      const f = v => P[q.kind](v, ...q.df), x = Math.abs(q.x.x), cap = q.kind === 'r' ? 1 : Infinity;
      const calc = f(x), lo = f(Math.min(cap, x + q.x.h)), hi = f(Math.max(0, x - q.x.h));
      const fits = (a, b) => (p.op === '<' ? a < p.x + 1e-12 : p.op === '>' ? b > p.x - 1e-12 : p.x + p.h * 1.001 >= a && p.x - p.h * 1.001 <= b);
      const v = { ...base, p: `p ${p.op} ${p.raw}`, calc };
      if (fits(lo, hi)) { add('statOk', 'stat', 'ok', q.s, e, v); continue; }
      if (p.x === 0 && hi < 0.0005) continue; // "p = .000" ayrıca işaretlendi
      const sided = ['t', 'z', 'r'].includes(q.kind) && fits(lo / 2, hi / 2);
      if (sided) { add(oneTail ? 'statOk' : 'oneTail', 'stat', oneTail ? 'ok' : 'look', q.s, e, oneTail ? { ...v, calc: calc / 2 } : v); continue; }
      const reported = p.op === '<' ? (p.x <= 0.05 ? true : null) : p.op === '>' ? (p.x >= 0.05 ? false : null) : p.x < 0.05;
      const flips = reported !== null && reported !== (calc < 0.05);
      if ((adjusted || (q.kind === 'F' && sphere)) && p.op !== '<' && p.x > calc) add('statAdj', 'stat', 'look', q.s, e, v);
      else add(flips ? 'statFlip' : 'stat', 'stat', 'bad', q.s, e, v);
    }

    /* ---------- Sayı ve yüzde ---------- */
    const PCT = `(?:%\\s?(${NUM})|(${NUM})\\s?(?:%|percent|per cent)|yüzde\\s(${NUM}))`;
    const pctOf = (m, i) => num(m[i] || m[i + 1] || m[i + 2], true);
    const used = [], free = (s, e) => !used.some(([a, z]) => s < z && e > a), dens = [];
    const END = '(?=\\s*(?:[)\\],;.]|$|\\n))';
    function ratio(re, pick, flags = 'giu') {
      for (const m of all(re, flags)) {
        const s = m.index, e = s + m[0].length, g = pick(m), n = num(g[0]), N = num(g[1]), p = g[2];
        if (!free(s, e) || n.d || N.d || !N.x || n.x > N.x) continue;
        used.push([s, e]);
        dens.push(N.x);
        const real = 100 * n.x / N.x, off = Math.abs(p.x - real), v = { n: n.raw, N: N.raw, p: p.raw, calc: real, d: p.d };
        if (off <= p.h * 1.0001) add('pctOk', 'pct', 'ok', s, e, v);
        else if (off < 2 * p.h) add('pctRound', 'pct', 'look', s, e, v);
        else add('pct', 'pct', 'bad', s, e, v);
      }
    }
    const A = `${N0}(${INT})`, OF = '\\s*(?:/|of(?: the)?(?: total)?(?: of)?|out of(?: the)?)\\s*', NEQ = '(?:n\\s*=\\s*)?';
    const GAP = '(?:\\s+[\\p{L}-]+){0,6}?';
    ratio(`${A}${OF}(${INT})(?:'\\p{L}+)?${GAP}\\s*[(\\[,;:=]\\s*${PCT}${END}`, m => [m[1], m[2], pctOf(m, 3)]);
    ratio(`${N0}${PCT}(?:'\\p{L}+)?\\s*[(\\[,;]\\s*${NEQ}(${INT})${OF}(${INT})(?![\\d.,]\\d)`, m => [m[4], m[5], pctOf(m, 1)]);
    ratio(`${A}\\s*[(\\[]\\s*${PCT}\\s*[)\\]]\\s*(?:of|out of)(?: the)?\\s+(${INT})(?![\\d.,]*\\d|\\s?%)`, m => [m[1], m[5], pctOf(m, 2)]);
    ratio(`${N0}${PCT}\\s+of(?: the)?\\s+(${INT})${GAP}\\s*[(\\[]\\s*n\\s*=\\s*(${INT})\\s*[)\\]]`, m => [m[5], m[4], pctOf(m, 1)]);
    const GEN = "\\s+(?:[\\p{L}-]+\\s+){0,2}?[\\p{L}-]+(?:n[ıiuü]n|[ıiuü]n|dan|den|tan|ten)\\s+";
    ratio(`${A}${GEN}(${INT})(?:'?[\\p{L}]+)?${GAP}\\s*[(\\[]\\s*${PCT}${END}`, m => [m[2], m[1], pctOf(m, 3)]);
    ratio(`${A}${GEN}${PCT}(?:'?[\\p{L}]+)?${GAP}\\s*[(\\[]\\s*n\\s*=\\s*(${INT})\\s*[)\\]]`, m => [m[5], m[1], pctOf(m, 2)]);

    // Paydası yazılmamış "12 (30%)": metindeki sayılardan hiçbiri payda olamıyorsa işaretle
    const ints = new Set(dens);
    for (const m of all(`${N0}${INT}(?![.,]?\\d)`)) ints.add(num(m[0]).x);
    for (const m of all(WORD.source, 'giu')) ints.add(wordValue(m[0]));
    const loose = [];
    const take = (m, n, p) => {
      const s = m.index, e = s + m[0].length, c = num(n);
      if (free(s, e) && !c.d && c.x > 0 && !(c.x >= 1900 && c.x < 2100) && p.x > 0 && p.x <= 100) { loose.push({ s, e, n: c, p, at: sentenceAt(s) }); used.push([s, e]); }
    };
    for (const m of all(`${N0}(${INT})\\s*[(\\[]\\s*${PCT}\\s*[)\\]]`, 'giu')) take(m, m[1], pctOf(m, 2));
    for (const m of all(`${N0}${PCT}(?:'\\p{L}+)?\\s*[(\\[]\\s*n\\s*=\\s*(${INT})\\s*[)\\]]`, 'giu')) take(m, m[4], pctOf(m, 1));
    for (const a of loose) { // aynı cümledeki sayıların toplamı da payda olabilir
      const same = loose.filter(b => b.at === a.at);
      if (same.length > 1) ints.add(same.reduce((t, b) => t + b.n.x, 0));
    }
    // n ve yüzdeden çıkan payda aralığı; k = 2 yuvarlama yerine kesilmiş yüzdeleri de kapsar
    const span = (a, k) => {
      const h = a.p.h * k * 1.0001, hi = a.p.x - h > 0 ? 100 * a.n.x / (a.p.x - h) : Infinity;
      return [Math.max(a.n.x, Math.ceil(100 * a.n.x / (a.p.x + h))), Math.floor(hi)];
    };
    for (const a of loose) a.span = span(a, 1);
    const tight = loose.filter(a => a.span[1] - a.span[0] <= Math.max(1, a.span[0] * 0.03));
    for (const a of loose) {
      const [from1, to] = a.span, v = { n: a.n.raw, p: a.p.raw, lo: from1, hi: to };
      const fit = [...ints].filter(x => x >= from1 && x <= to);
      // Tabloda paydası yazılmamış bir sütun: yakındaki en az iki sayı daha aynı paydayı veriyorsa uyumlu say
      if (!fit.length) for (let N = from1; N <= Math.min(to, from1 + 60); N++) if (tight.filter(b => b !== a && Math.abs(b.s - a.s) < 1500 && b.span[0] <= N && b.span[1] >= N).length > 1) { fit.push(N); break; }
      const [w1, w2] = span(a, 2), cut = fit.length ? [] : [...ints].filter(x => x >= w1 && x <= w2);
      if (cut.length) add('pctCut', 'pct', 'look', a.s, a.e, { ...v, N: Math.max(...cut), calc: 100 * a.n.x / Math.max(...cut), d: a.p.d });
      else if (from1 > to) add('pctNever', 'pct', 'bad', a.s, a.e, v);
      else if (fit.length) add('pctFit', 'pct', 'ok', a.s, a.e, { ...v, N: Math.max(...fit) });
      else add(from1 === to ? 'pctOne' : 'pctNone', 'pct', 'look', a.s, a.e, v);
    }

    /* ---------- Güven aralığı ---------- */
    const CI = `(?:(9[059](?:[.,]\\d)?)\\s?%|%\\s?(9[059](?:[.,]\\d)?))\\s*(?:CIs?|GA|confidence intervals?|güven aralı(?:ğı|k)\\p{L}*)\\s*[:=,]?\\s*[\\[(]?\\s*(-?${NUM})\\s?%?\\s*(?:,|;|to|ile|ila|-)\\s*(-?${NUM})(?![\\d.,]*\\d|\\s*[×x*]\\s*10|e[-+]?\\d)`;
    const RATIO = /(?:\b(?:a?OR|a?HR|a?RR)|odds ratio|hazard ratio|risk ratio|relative risk|olasılık oranı|odds oranı)$/iu;
    const DIFF = /(?:\b(?:MD|SMD|d|g|b|B|r)|β|difference|fark|ortalama farkı)$/u;
    for (const m of all(CI, 'giu')) {
      const s = m.index, e = s + m[0].length, lo = num(m[3], true), hi = num(m[4], true), sen = sentences[sentenceAt(s)];
      const v = { lo: lo.raw, hi: hi.raw };
      if (lo.x > hi.x) { add('ciOrder', 'ci', 'look', s, e, v); continue; }
      const before = T.slice(Math.max(sen[0], s - 90), s);
      const est = before.match(new RegExp(`([\\p{L}βη' ]+?)\\s*(?:=|:|was|of|idi)\\s*(-?${NUM})\\s*(?:%|dB(?: (?:HL|SPL|SNR|nHL))?|ms|Hz|years?|points?|yıl|puan)?[\\s,;(\\[]*$`, 'u'));
      if (!est) continue;
      const label = est[1].trim(), x = num(est[2], true), at = s - before.length + est.index + est[0].search(/\S/);
      const ratioLike = RATIO.test(label), diffLike = DIFF.test(label);
      if (!ratioLike && !diffLike && !/(?:^|\s)(?:M|mean|average|ortalama|ort|median|medyan|ICC|AUC|sensitivity|specificity|duyarlılık|özgüllük|prevalence|prevalans|threshold|eşik|score|puan)$/iu.test(label)) continue;
      const w = { ...v, est: x.raw };
      if (x.x + x.h * 1.01 < lo.x - lo.h || x.x - x.h * 1.01 > hi.x + hi.h) { add('ciOut', 'ci', 'bad', at, e, w); continue; }
      add('ciOk', 'ci', 'ok', at, e, w);
      if (!(ratioLike || diffLike) || (m[1] || m[2]) !== '95') continue;
      const stop = Math.min(after(e, 60), sen[1]), p = ps.find(q => q.s >= e && q.s < stop);
      if (!p || p.x > 1) continue;
      const none = ratioLike ? 1 : 0, holds = lo.x - lo.h <= none && hi.x + hi.h >= none, strict = lo.x + lo.h < none && hi.x - hi.h > none;
      const sig = p.op === '<' ? (p.x <= 0.05 ? true : null) : p.op === '>' ? (p.x >= 0.05 ? false : null) : p.x + p.h <= 0.05 ? true : p.x - p.h >= 0.05 ? false : null;
      if (sig === true && strict) add('ciP', 'ci', 'look', at, p.e, { ...w, none, p: `p ${p.op} ${p.raw}` });
      else if (sig === false && !holds) add('ciPNot', 'ci', 'look', at, p.e, { ...w, none, p: `p ${p.op} ${p.raw}` });
    }

    /* ---------- Örneklem ve dağılım ---------- */
    const samples = []; // { x, s, e }: örneklem büyüklüğü olarak yazılmış sayılar
    for (const m of all(`${B}[nN]\\s*=\\s*(${INT})(?![.,]?\\d)`)) samples.push({ x: num(m[1]).x, s: m.index, e: m.index + m[0].length, eq: m[0][0] });
    for (const m of all(`(?<![\\d.,/-]|[\\p{L}]-)(${INT})(?:'\\p{L}+)?${DESC}\\s+${PEOPLE}(?!\\p{L}*[- ]year)`, 'giu')) samples.push({ x: num(m[1]).x, s: m.index, e: m.index + m[0].length, noun: true });
    for (const m of all(`${WORD.source}${DESC}\\s+${PEOPLE}`, 'giu')) { const w = m[0].match(new RegExp(WORD.source, 'iu')); samples.push({ x: wordValue(w[0]), s: m.index, e: m.index + m[0].length, noun: true }); }

    const FEM = `(?<![\\d.,])(\\d+)(?:'\\p{L}+)?(?:\\s*[(\\[]\\s*${PCT}\\s*[)\\]])?\\s+(?:females?|women|girls|kadın|kız)`, MAL = `(?<![\\d.,])(\\d+)(?:'\\p{L}+)?(?:\\s*[(\\[]\\s*${PCT}\\s*[)\\]])?\\s+(?:males?|men|boys|erkek)`;
    sentences.forEach(([s, e], k) => {
      if (inRefs(s)) return;
      const t = T.slice(s, e), hits = re => [...t.matchAll(new RegExp(re, 'giu'))];
      const inside = samples.filter(x => x.s >= s && x.s < e);
      const f = hits(FEM), ml = hits(MAL);
      if (f.length === 1 && ml.length === 1) {
        const spans = [f[0], ml[0]].map(m => [s + m.index, s + m.index + m[0].length]);
        const totals = [...new Set(inside.filter(x => !spans.some(([a, z]) => x.s < z && x.e > a)).map(x => x.x))], sum = Number(f[0][1]) + Number(ml[0][1]);
        if (totals.length === 1) {
          const all3 = [...spans.flat(), ...inside.filter(x => x.x === totals[0]).flatMap(x => [x.s, x.e])];
          add(totals[0] === sum ? 'sexOk' : 'sex', 'sum', totals[0] === sum ? 'ok' : 'look', Math.min(...all3), Math.max(...all3), { f: f[0][1], m: ml[0][1], sum, N: totals[0] });
        }
      }
      // "40 katılımcı ... (n = 20) ve ... (n = 21)"
      const groups = inside.filter(x => x.eq === 'n'), totals = inside.filter(x => x.noun || x.eq === 'N');
      if (groups.length > 1 && totals.length === 1 && /group|assign|randomi[sz]|divided|allocat|split|arms?\b|grup|grub|ayrıl|rastgele|randomize/iu.test(t)) {
        const sum = groups.reduce((a, x) => a + x.x, 0), N = totals[0].x, big = Math.max(...groups.map(x => x.x));
        const near = k ? samples.filter(x => x.s >= sentences[k - 1][0] && x.s < s).map(x => x.x) : [];
        if (sum === N) add('groupsOk', 'sum', 'ok', Math.min(totals[0].s, groups[0].s), Math.max(totals[0].e, groups[groups.length - 1].e), { sum, N });
        else if (big < N && !near.includes(sum) && sum - big !== N && !groups.some(x => x.x === N)) add('groups', 'sum', 'look', Math.min(totals[0].s, groups[0].s), Math.max(totals[0].e, groups[groups.length - 1].e), { parts: groups.map(x => x.x).join(' + '), sum, N });
      }
      // Ortalama, verilen en küçük ve en büyük değerin arasında mı
      const mean = hits(`${B}(?:M|mean|average|ortalama(?:sı)?|ort\\.?|X̄)(?:\\s+(?:age|yaş(?:ı|ları)?|(?:was|of)))*\\s*(?:=|:|was|of|,)?\\s*(${NUM})(?!\\s*%|\\s*-\\s*\\d)`).filter(m => /^(?:M|X̄)(?=[\s=:])|^(?:mean|average|ort)/iu.test(m[0]) && !/^m\b/.test(m[0]));
      const range = hits(`(?:range[ds]?|aralı(?:k|ğı)|min\\.?\\s?-\\s?(?:max|maks)\\.?|aged|ages|yaşları)\\s*(?:=|:|,|from|between|was)?\\s*(${NUM})\\s*(?:-|to|and|ile|ila)\\s*(${NUM})(?![\\d])`);
      if (mean.length === 1 && range.length === 1) {
        const x = num(mean[0][1], true), a = num(range[0][1], true), b = num(range[0][2], true);
        const s1 = s + Math.min(mean[0].index, range[0].index), e1 = s + Math.max(mean[0].index + mean[0][0].length, range[0].index + range[0][0].length), v = { mean: x.raw, lo: a.raw, hi: b.raw };
        if (a.x < b.x) {
          const fine = x.x + x.h >= a.x - a.h && x.x - x.h <= b.x + 1; // 65 yaş, 65,9'a kadar sürer
          add(fine ? 'meanOk' : 'mean', 'sum', fine ? 'ok' : 'bad', s1, e1, v);
          const sd = hits(`(?:${B}(?:SD|SS|standard deviation|standart sapma(?:sı)?)\\s*(?:=|:|,|of|was)?|±)\\s*(${NUM})`);
          if (sd.length === 1) {
            const y = num(sd[0][1], true), top = (b.x + 1 - a.x) / 2;
            if (y.x - y.h > top * 1.08) { const at = s + sd[0].index; add('sd', 'sum', 'bad', Math.min(s1, at), Math.max(e1, at + sd[0][0].length), { ...v, sd: y.raw, top }); }
          }
        }
      }
      // Anlamlılık sözü ile p değeri
      const here = ps.filter(p => p.s >= s && p.s < e), words = hits('significan(?:t|tly|ce)|anlamlı(?:\\p{L}*)');
      if (here.length === 1 && here[0].op === '=' && here[0].x <= 1 && words.length === 1 && !/\b(?:but|while|whereas|however|(?:al)?though|except|unless|trend|approach|marginal|clinical\w* significan|set at|threshold|alpha)|ancak|fakat|oysa|iken|eğilim|sınırda|klinik olarak anlamlı|kabul edil/iu.test(t)) {
        const no = /\b(?:no|not|non|neither|nor|without|lack|fail\w*|n't)\b|nonsignificant|insignificant|anlamlı (?:değil|olma)|\p{L}+(?:madı|medi|mamış|memiş|mamak|memek|maktadır değil|mıyor|miyor|muyor|müyor)\p{L}*|\b(?:yok|değil)/iu.test(t), p = here[0], at = s + words[0].index;
        const lo = Math.min(at, p.s), hi = Math.max(at + words[0][0].length, p.e), v = { p: `p = ${p.raw}` };
        if (!no && p.x - p.h > 0.05) add('claimYes', 'stat', 'look', lo, hi, v);
        const linked = /(?:\b(?:no|not|neither|fail\w*)|n't)\b(?:\s+[\p{L}-]+){0,3}?\s+(?:statistically\s+)?significan|non-?significan|insignifican/iu.test(t) || (no && /anlamlı/iu.test(t));
        if (linked && p.x + p.h < 0.045) add('claimNo', 'stat', 'look', lo, hi, v);
      }
    });
    // Serbestlik derecesi metindeki en büyük örneklemi aşıyor mu
    const largest = Math.max(0, ...samples.map(x => x.x), ...dens);
    if (largest >= 5 && !/mixed[- ](?:effects?|models?)|multilevel|satterthwaite|kenward|karma (?:etkili|model)|trials|deneme/iu.test(T))
      for (const q of stats) if (['t', 'r'].includes(q.kind) && q.df[0] >= largest * 1.0001 && !(q.df[0] <= 2 * largest - 2 && samples.filter(x => x.x === largest).length > 1)) add('df', 'sum', 'look', q.s, q.e, { stat: q.raw, df: q.df[0], N: largest });

    /* ---------- Özetteki sayılar metinde var mı ---------- */
    const parts = [], bodyFrom = abstracts.length ? from : 0;
    const inAbstract = at => abstracts.some(([a, z]) => at >= a && at < z);
    const numbers = (s, e) => {
      const out = [], t = T.slice(s, e);
      for (const m of t.matchAll(new RegExp(`(?<![\\d.,]|[\\p{L}_][-.]?|https?:\\S*|doi\\S*|@\\S*|\\b10\\.\\d{4,}/\\S*)(${NUM})(?!\\d|[.,]\\d|(?:st|nd|rd|th)\\b)`, 'giu'))) {
        const a = s + m.index, z = a + m[0].length, q = num(m[1]), left = T.slice(Math.max(0, a - 14), a), right = T.slice(z, z + 26);
        out.push({ s: a, e: z, ...q, left, right, pct: /%\s?$/.test(left) || /^\s?(?:%|percent)/.test(right) });
      }
      return out;
    };
    const bodyWords = T.slice(bodyFrom).split(/\s+/).length - (refs ? T.slice(...refs).split(/\s+/).length : 0);
    if (abstracts.length && bodyWords >= 80) {
      const body = numbers(bodyFrom, T.length).filter(n => !inRefs(n.s) && !inAbstract(n.s));
      const spoken = all(WORD.source, 'giu').filter(m => m.index >= bodyFrom).map(m => wordValue(m[0]));
      const bodySamples = new Set([...samples.filter(x => x.s >= bodyFrom && !inAbstract(x.s)).map(x => x.x)]);
      for (const i of items) if (i.s >= bodyFrom && ['sex', 'sexOk', 'groups', 'groupsOk'].includes(i.type)) bodySamples.add(i.v.sum);
      for (const i of items) if (i.s >= bodyFrom && ['pctOk', 'pct', 'pctRound'].includes(i.type)) bodySamples.add(num(i.v.N).x);
      const same = (a, b) => { const A1 = Math.abs(a.x), B1 = Math.abs(b.x); return Math.abs(A1 - B1) < 1e-9 || (a.d !== b.d && Math.abs(A1 - B1) <= Math.max(a.h, b.h) * 1.0001); };
      const about = n => new Set((T.slice(Math.max(0, n.s - 70), n.e + 50).toLocaleLowerCase('tr').match(/\p{L}{4,}/gu) || []));
      for (const [s, e] of abstracts) {
        let seen = 0, missing = 0;
        const abs = numbers(s, e);
        for (const n of abs) {
          if (/^\.\d{4,}\//.test(n.right) || /^\d+\.\d{4,}$/.test(n.raw) && n.right[0] === '/') continue; // DOI
          if (/^\s?%?\s*(?:CIs?|GA|confidence|güven)/iu.test(n.right) || /p(?:\s*-?\s*(?:values?|değeri))?\s*[<>≤≥]\s*$/iu.test(n.left) || (/^\d{4}$/.test(n.raw) && n.x >= 1900 && n.x < 2100) || (/(?:^|\n)\s*$/.test(n.left) && /^[.)]\s/.test(n.right))) continue;
          const who = !n.d && samples.find(x => x.s <= n.s && x.e >= n.e);
          seen++;
          const exists = who ? body.some(b => b.x === n.x) || spoken.includes(n.x) : body.some(b => same(n, b)) || (!n.d && spoken.includes(n.x));
          const wrongPlace = exists && who && bodySamples.size && !bodySamples.has(n.x);
          if (exists && !wrongPlace) continue;
          missing++;
          // Benzer sözcüklerle çevrili, özette geçmeyen en yakın sayı
          const mine = about(n), sym = n.left.match(/([\p{L}²]+)\s*[=(]\s*-?$/u), cands = body.filter(b => b.pct === n.pct && Math.abs(b.x) > 0.4 * Math.abs(n.x) && Math.abs(b.x) < 2.5 * Math.abs(n.x) && !abs.some(a => a.raw === b.raw))
            .map(b => ({ b, k: [...about(b)].filter(w => mine.has(w)).length + (sym && b.left.replace(/\s*-?$/, '').endsWith(sym[0].replace(/\s*-?$/, '')) ? 1 : 0) + (who && samples.some(y => y.s <= b.s && y.e >= b.e) ? 2 : 0) }))
            .filter(c => c.k > 1).sort((a, b) => b.k - a.k || Math.abs(a.b.x - n.x) - Math.abs(b.b.x - n.x));
          const near = cands[0] && cands[0].b;
          add(wrongPlace ? 'absSample' : near ? 'absNear' : 'abs', 'abs', 'look', n.s, n.e, { n: n.pct ? `%${n.raw}` : n.raw, near: near ? (near.pct ? `%${near.raw}` : near.raw) : '', at: near ? [near.s, near.e] : null });
        }
        parts.push({ s, e, seen, missing });
      }
    }
    items.sort((a, b) => a.s - b.s || b.e - a.e);
    const seenKeys = {};
    for (const i of items) {
      const k = `${i.type}|${source.slice(i.s, i.e).replace(/\s+/g, ' ')}`;
      seenKeys[k] = (seenKeys[k] || 0) + 1;
      i.key = `${k}|${seenKeys[k]}`;
    }
    return { items, abstracts: parts, hasAbstract: abstracts.length > 0, refs, stats: stats.length };
  }
  return { analyze, P, read };
})();
