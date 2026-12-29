/* Metin çekirdeği: DOM gerektirmeyen, test edilebilir işlevler */
const Core = (() => {
  const LET = /[\p{L}\p{N}]/u;
  const ABBR = new Set(('dr prof doç yrd av sn vb vs vd bkz örn çev yay haz ed s ss sf cilt c no nr tel mah cad sok apt st müh alb gen ' +
    'mr mrs ms jr sr etc fig figs eq vol al approx ca cf dept inc ltd resp e.g i.e p pp a.m p.m m.ö m.s yy bk').split(' '));
  const TR_STOP = new Set('ve bir bu da de için ile çok gibi daha ne o ama olarak olan kadar sonra değil ben her şey ki mi en var yok'.split(' '));
  const EN_STOP = new Set('the and of to a in is that it was for on with as he she his her be at by this had not are but from'.split(' '));
  const VOW = /[aeıioöuüâîû]/i;

  function detectLang(text, declared) {
    const ws = text.toLocaleLowerCase('tr').split(/[^\p{L}]+/u).slice(0, 4000);
    let t = 0, e = 0;
    for (const w of ws) { if (TR_STOP.has(w)) t++; if (EN_STOP.has(w) || w === 'ıs' || w === 'ın' || w === 'ıt' || w === 'hıs') e++; if (/[ğş]/.test(w)) t += .5; }
    if (t + e >= 4) { if (t > e * 1.8) return 'tr'; if (e > t * 1.8) return 'en'; }
    const d = (declared || '').toLowerCase();
    return d.slice(0, 2) || 'en';
  }
  const strip = w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
  const norm = w => strip(w).replace(/[’‘]/g, "'").replace(/\s+/g, ' ').toLowerCase();

  /* 0 yok, 1 virgül, 2 cümle sonu */
  function endKind(word, next, lang) {
    const tail = (word.match(/[^\p{L}\p{N}]+$/u) || [''])[0];
    if (/[!?…]|\.{2,}/.test(tail)) {
      const n = next && next.match(/\p{L}/u);
      return n && n[0] === n[0].toLocaleLowerCase(lang === 'tr' ? 'tr' : 'en') && n[0] !== n[0].toUpperCase() ? 1 : 2;
    }
    if (tail.includes('.')) {
      const core = strip(word), low = core.toLocaleLowerCase(lang === 'tr' ? 'tr' : 'en');
      if (!next) return 2;
      const first = (next.match(/[\p{L}\p{N}]/u) || [''])[0];
      const lower = first && first !== first.toUpperCase();
      if (lower) return 0;
      if (ABBR.has(low) && !/["”’)»]/.test(tail)) return 0;
      if (/^\p{Lu}$/u.test(core)) return 0;
      if (lang === 'tr' && /^\d{1,2}$/.test(core)) return 0;
      if (lang === 'tr' && /^[IVX]+$/.test(core)) return 0;
      return 2;
    }
    return /[,;:—–]/.test(tail) ? 1 : 0;
  }

  /* words: [{t, end(paragraf sonu)}] → k (duraksama türü), s (cümle başı sırası) */
  function annotate(words, lang) {
    let s = 0;
    words.forEach((w, i) => {
      w.s = s;
      const nx = words[i + 1];
      w.k = w.end ? 3 : endKind(w.t, nx && nx.t, lang);
      if (w.k >= 2) s = i + 1;
    });
    let sum = 0;
    for (const w of words) sum += rawWeight(w);
    words.avg = words.length ? sum / words.length : 1;
    return words;
  }
  function rawWeight(w) {
    const n = strip(w.t).length;
    return 1 + [0, .4, .9, 1.4][w.k || 0] + Math.max(0, n - 10) * .06;
  }
  /* Ortalama hız, seçilen kelime/dk ile aynı kalsın diye bölüm ortalamasına bölünür */
  const duration = (w, wpm, avg, smart) => 60000 / wpm * (smart ? rawWeight(w) / (avg || 1) : 1);

  function orp(s, shift = 0) {
    const chars = [...s];
    const idx = []; chars.forEach((c, i) => { if (LET.test(c)) idx.push(i); });
    if (!idx.length) return 0;
    const n = idx.length;
    const base = n <= 1 ? 0 : n <= 5 ? 1 : n <= 9 ? 2 : n <= 13 ? 3 : 4;
    return idx[Math.max(0, Math.min(n - 1, base + (n > 1 ? shift : 0)))];
  }

  /* Türkçe: her hece bir ünlü taşır; ünlüden hemen önceki ünsüz sonraki heceye geçer */
  function syllables(word) {
    const c = [...word], cuts = [];
    let seen = false;
    for (let i = 0; i < c.length; i++) {
      if (!VOW.test(c[i])) continue;
      if (seen) { const p = c[i - 1]; cuts.push(/\p{L}/u.test(p) && !VOW.test(p) ? i - 1 : i); }
      seen = true;
    }
    const out = []; let a = 0;
    for (const k of cuts) { if (k > a) { out.push(c.slice(a, k).join('')); a = k; } }
    out.push(c.slice(a).join(''));
    return out;
  }
  function splitLong(word, lang, max = 13) {
    if (lang !== 'tr' || strip(word).length <= max || /[-–—\/@.]\p{L}|\d/u.test(word)) return [word];
    const syl = syllables(word), len = [...word].length, parts = Math.ceil(len / max), out = [];
    let cur = '', used = 0;
    for (let i = 0; i < syl.length; i++) {
      const target = (out.length + 1) * len / parts;
      if (cur && out.length < parts - 1 && used + cur.length + syl[i].length / 2 > target) { out.push(cur); used += cur.length; cur = ''; }
      cur += syl[i];
    }
    out.push(cur);
    return out.map((p, i) => i < out.length - 1 ? p + '-' : p);
  }

  const sentenceStart = (words, i) => words[i] ? words[i].s : 0;
  function sentenceRange(words, i) {
    const a = sentenceStart(words, i); let b = i;
    while (b < words.length - 1 && words[b + 1].s === a) b++;
    return [a, b];
  }
  function paragraphRange(words, i) {
    let a = i, b = i;
    while (a > 0 && !words[a - 1].end) a--;
    while (b < words.length - 1 && !words[b].end) b++;
    return [a, b];
  }

  /* Aralıklı tekrar: kutu ilerledikçe ara açılır */
  const DAYS = [1, 3, 7, 14, 30, 60, 120], DAY = 864e5;
  function dayStart(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function addDays(t, n) { const d = new Date(dayStart(t)); d.setDate(d.getDate() + n); return d.getTime(); }
  function grade(card, g, now = Date.now()) {
    const box = card.box || 0, c = { ...card, seen: (card.seen || 0) + 1, last: now };
    if (g === 0) { c.box = 0; c.miss = (card.miss || 0) + 1; c.due = dayStart(now); }
    else if (g === 1) { c.box = Math.max(1, box); c.due = addDays(now, 1); }
    else { c.due = addDays(now, DAYS[Math.min(box, DAYS.length - 1)]); c.box = Math.min(box + 1, DAYS.length); }
    return c;
  }
  const isDue = (c, now = Date.now()) => (c.due || 0) <= now;
  /* cümledeki kelimeyi boşlukla ayır: [önce, kelime, sonra] */
  function cloze(sentence, text) {
    const esc = text.replace(/[’‘']/g, "'").replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['’‘]").replace(/\s+/g, '\\s+');
    const m = new RegExp('(?<![\\p{L}\\p{N}])' + esc + '(?![\\p{L}\\p{N}])', 'iu').exec(sentence || '');
    return m ? [sentence.slice(0, m.index), m[0], sentence.slice(m.index + m[0].length)] : null;
  }
  /* Kayıtlı aralığın yerini doğrular; kelime sırası değiştiyse metni en yakın yerde arar */
  function anchor(words, a, text) {
    const t = text.split(' '), at = i => i >= 0 && i + t.length <= words.length && t.every((x, j) => words[i + j].t === x);
    if (at(a)) return a;
    for (let d = 1; d < words.length; d++) { if (at(a - d)) return a - d; if (at(a + d)) return a + d; }
    return -1;
  }
  const sortNotes = l => [...l].sort((x, y) => x.c - y.c || x.a - y.a || x.added - y.added);
  function noteGroups(list) {
    const g = []; for (const n of sortNotes(list)) { const l = n.chapter || 'Başlangıç'; if (!g.length || g[g.length - 1].label !== l) g.push({ label: l, items: [] }); g[g.length - 1].items.push(n); } return g;
  }
  const quote = n => n.type === 'mark' ? n.text + '…' : '“' + n.text.replace(/^[“"]|[”"]$/g, '') + '”';
  const noteText = n => (n.type === 'mark' ? 'Yer imi: ' : '') + quote(n) + (n.note ? '\nNot: ' + n.note : '');
  const notesText = (book, list) => [book.title + (book.author ? ' / ' + book.author : ''), ...noteGroups(list).flatMap(g => ['## ' + g.label, ...g.items.map(noteText)])].join('\n\n') + '\n';
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/\n/g, '<br>');
  const notesHtml = (book, list) => `<h1>${esc(book.title)}</h1>` + (book.author ? `<p>${esc(book.author)}</p>` : '') + noteGroups(list).map(g => `<h2>${esc(g.label)}</h2>` + g.items.map(n => n.type === 'mark' ? `<p>Yer imi: ${esc(quote(n))}</p>` : `<blockquote>${esc(quote(n))}</blockquote>` + (n.note ? `<p><b>Not:</b> ${esc(n.note)}</p>` : '')).join('')).join('');
  return { anchor, noteGroups, noteText, notesText, notesHtml, LET, detectLang, strip, norm, endKind, annotate, rawWeight, duration, orp, syllables, splitLong, sentenceStart, sentenceRange, paragraphRange, grade, isDue, cloze, DAY };
})();
if (typeof module !== 'undefined') module.exports = Core;
