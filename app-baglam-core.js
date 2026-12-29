/* Bağlam: arayüzden bağımsız mantık. Node ile de çalışır. */
const Core = (() => {
  const F = typeof require !== 'undefined' && typeof window === 'undefined' ? require('./app-baglam-fsrs.js') : window.FSRS;
  const DAY = 864e5, SHIFT = 4 * 36e5; // gün gece 04.00'te döner
  const norm = s => String(s ?? '').normalize('NFC').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
  const pad = n => String(n).padStart(2, '0');
  const dayKey = (t = Date.now()) => { const d = new Date(t - SHIFT); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const dayStart = (t = Date.now(), plus = 0) => { const d = new Date(t - SHIFT); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + plus, 4).getTime(); };
  const shuffle = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* --- aralıklı tekrar (FSRS). Kısa adımlar kapalı: aralıklar gün cinsinden. --- */
  const sched = F.fsrs({ request_retention: 0.9, enable_fuzz: true, enable_short_term: false, maximum_interval: 3650 });
  const slim = c => ({ due: +new Date(c.due), s: c.stability, d: c.difficulty, n: c.reps, l: c.lapses, st: c.state, last: c.last_review ? +new Date(c.last_review) : 0, iv: c.scheduled_days });
  const full = c => { const x = F.createEmptyCard(new Date(c.due)); return Object.assign(x, { stability: c.s, difficulty: c.d, reps: c.n, lapses: c.l, state: c.st, scheduled_days: c.iv, last_review: c.last ? new Date(c.last) : undefined }); };
  const newCard = (now = Date.now()) => slim(F.createEmptyCard(new Date(dayStart(now, 1))));
  const rate = (card, g, now = Date.now()) => slim(sched.next(full(card), new Date(now), g).card); // g: 1 unuttum, 2 zor, 3 iyi, 4 kolay
  const isDue = (card, now = Date.now()) => !!card && card.due < dayStart(now, 1);
  const days = (card, now = Date.now()) => Math.max(1, Math.round((dayStart(card.due) - dayStart(now)) / DAY));
  const preview = (card, now = Date.now()) => [1, 2, 3, 4].map(g => days(rate(card, g, now), now));

  /* --- *abandoned|abandon* işaretli metin --- */
  const MARK = /\*([^*|\n]+)(?:\|([^*\n]+))?\*/g;
  function parts(text) {
    const out = []; let i = 0; text = String(text ?? '').replace(/\*\*/g, '*');
    for (const m of text.matchAll(MARK)) { if (m.index > i) out.push({ t: text.slice(i, m.index) }); out.push({ t: m[1], id: norm(m[2] || m[1]) }); i = m.index + m[0].length; }
    if (i < text.length) out.push({ t: text.slice(i) });
    return out;
  }
  const plain = text => parts(text).map(p => p.t).join('');

  /* --- txt listeleri: biçim bilinmediği için yumuşak okur --- */
  const SEP = /\t+|\s*;\s*|\s*=\s*|\s*:\s+|\s+[-–—]+>?\s+|\s*→\s*/;
  function parseList(raw, comma = 'auto') {
    const lines = String(raw ?? '').replace(/^\uFEFF/, '').split(/\r?\n/)
      .map(l => l.trim().replace(/^(?:\d+\s*[.)\-]\s*|[-•*·]\s+)/, '').replace(/^"|"$/g, '').trim()).filter(l => l && !/^(#|\/\/)/.test(l));
    const noSep = lines.filter(l => !SEP.test(l)), counts = noSep.map(l => l.split(',').filter(x => x.trim()).length);
    if (comma === 'auto') { const two = counts.filter(c => c === 2).length, many = counts.filter(c => c > 2).length; comma = two > noSep.length / 2 && two >= many ? 'pair' : 'list'; }
    const caps = lines.filter(l => /^[A-Z][a-z]/.test(l)).length > lines.length / 2, out = new Map(); // hepsi büyük harfle başlıyorsa küçült, April gibi adlara dokunma
    const add = (en, tr = '') => {
      en = en.replace(/\s*[([](?:n|v|adj|adv|noun|verb|prep|conj|phr|phrasal verb|isim|fiil|sıfat|zarf)\.?[)\]]\s*/gi, ' ').replace(/\s*\([^)]*\)\s*$/, '').replace(/\s*\d+$/, '').replace(/[\s.,;:]+$/, '').replace(/\s+/g, ' ').trim(); // "bank (river)", "close 1" gibi notları at
      const id = norm(en); if (!id || !/\p{L}/u.test(id) || id.length > 60) return;
      const old = out.get(id); if (!old) out.set(id, { en: caps && /^[A-Z][a-z']+$/.test(en) ? id : en, tr: tr.trim() }); else if (!old.tr) old.tr = tr.trim();
    };
    for (const l of lines) {
      const m = l.match(SEP);
      if (m && m.index > 0) add(l.slice(0, m.index), l.slice(m.index + m[0].length).split('\t')[0]);
      else if (comma === 'pair') { const i = l.indexOf(','); i > 0 ? add(l.slice(0, i), l.slice(i + 1)) : add(l); }
      else l.split(',').forEach(x => add(x));
    }
    return { items: [...out.values()], comma, hasComma: counts.some(c => c > 1) };
  }

  /* --- yapay zekâdan gelen paket --- */
  const str = v => typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '';
  const arr = v => Array.isArray(v) ? v : [];
  function parseJson(raw) {
    raw = String(raw ?? '').trim(); const a = raw.indexOf('{'), b = raw.lastIndexOf('}');
    if (a < 0) return null;
    const s = raw.slice(a, b > a ? b + 1 : undefined);
    for (const t of [s, s.replace(/,\s*([}\]])/g, '$1'), s.replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, '$1')]) { try { return JSON.parse(t); } catch {} }
    throw new Error('Yanıt yarım kalmış ya da bozulmuş görünüyor. Yapay zekâdan yanıtı yalnızca JSON olarak, baştan sona tekrar vermesini iste.');
  }
  function parsePack(o) {
    const warn = [], words = new Map(), stories = [];
    for (const k of arr(o.kelimeler)) {
      const en = str(k?.en), tr = str(k?.tr), id = norm(en); if (!id) continue;
      if (!tr) { warn.push(`“${en}” için Türkçe anlam yok, atlandı.`); continue; }
      const ex = arr(k.ornekler).map(e => typeof e === 'string' ? { en: e, tr: '' } : { en: str(e?.en), tr: str(e?.tr) }).filter(e => e.en).map(e => ({ ...e, en: markIn(e.en, id) })).slice(0, 4);
      words.set(id, { id, en, tr, pos: str(k.tur), ex });
    }
    for (const s of arr(o.okumalar)) {
      const title = str(s?.baslik) || 'Okuma', text = str(s?.metin), t = [...new Set(arr(s?.hedef).map(norm))].filter(Boolean);
      if (!text) { warn.push(`“${title}” metni boş, atlandı.`); continue; }
      let body = text; const have = new Set(parts(body).map(p => p.id));
      for (const id of t) if (!have.has(id)) { const b = markIn(body, id, true); if (b === body) warn.push(`“${title}” metninde “${id}” geçmiyor.`); body = b; }
      const qs = arr(s.sorular).map(q => ({ q: str(q?.soru), opts: arr(q?.secenekler).map(str).filter(Boolean), a: Number(q?.dogru), why: str(q?.aciklama), word: norm(q?.kelime) })).filter(q => q.q && q.opts.length > 1 && Number.isInteger(q.a) && q.a >= 0 && q.a < q.opts.length);
      if (qs.length < arr(s.sorular).length) warn.push(`“${title}”: ${arr(s.sorular).length - qs.length} soru eksik olduğu için atlandı.`);
      stories.push({ id: hash(title + plain(text)), title, text: body, targets: t.length ? t : [...new Set(parts(body).map(p => p.id).filter(Boolean))], qs });
    }
    if (!words.size && !stories.length) throw new Error('İçinde kelime ya da okuma parçası bulunamadı. Yanıtın tamamını yapıştırdığından emin ol.');
    return { words: [...words.values()], stories, warn };
  }
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return 'o' + h.toString(36); };
  /* İşaret unutulmuşsa kelimeyi (çekimli hâliyle de) bulup işaretler. */
  function markIn(text, id, more) {
    if (!more && /\*[^*]+\*/.test(text)) return text;
    let hit = false; // var olan *işaretli* parçalara dokunma
    const own = text.split(/(\*[^*\n]+\*)/), multi = id.includes(' ');
    return own.map(seg => {
      if (hit || /^\*[^*]+\*$/.test(seg)) return seg;
      if (multi) { const i = seg.toLowerCase().indexOf(id); if (i < 0) return seg; hit = true; return seg.slice(0, i) + `*${seg.slice(i, i + id.length)}*` + seg.slice(i + id.length); }
      return seg.replace(/[A-Za-z][A-Za-z'’-]*/g, w => { if (hit || !forms(norm(w)).includes(id)) return w; hit = true; return norm(w) === id ? `*${w}*` : `*${w}|${id}*`; });
    }).join('');
  }

  /* --- kabaca kök bulma: "bildiğin kelime oranı" ve işaretleme için --- */
  const IRR = Object.fromEntries('was:be were:be is:be are:be am:be been:be being:be has:have had:have did:do does:do done:do went:go gone:go goes:go said:say made:make took:take taken:take came:come saw:see seen:see knew:know known:know thought:think found:find left:leave told:tell gave:give given:give felt:feel kept:keep got:get began:begin begun:begin brought:bring bought:buy wrote:write written:write ran:run sat:sit stood:stand heard:hear met:meet paid:pay spoke:speak spoken:speak held:hold lost:lose grew:grow grown:grow became:become fell:fall slept:sleep taught:teach sent:send built:build broke:break broken:break chose:choose chosen:choose children:child people:person men:man women:woman feet:foot better:good best:good worse:bad worst:bad'.split(' ').map(x => x.split(':')));
  function forms(w) {
    w = w.replace(/'(s|re|ve|ll|d|m)$|'$/, ''); const o = [w]; if (IRR[w]) o.push(IRR[w]);
    for (const [a, reps] of [['ies', ['y']], ['ied', ['y']], ['ily', ['y']], ['ier', ['y']], ['es', ['', 'e']], ['s', ['']], ['ed', ['', 'e']], ['ing', ['', 'e']], ['ly', ['', 'le']], ['er', ['', 'e']], ['est', ['', 'e']]])
      if (w.endsWith(a) && w.length > a.length + 2) { const b = w.slice(0, -a.length); reps.forEach(r => o.push(b + r)); if (/([^aeiou])\1$/.test(b)) o.push(b.slice(0, -1)); }
    return [...new Set(o)];
  }
  const BASIC = new Set('a an the i you he she it we they me him her us them my your his its our their mine yours this that these those be have do go will would can could shall should may might must not no yes and or but so if when while because as than then of in on at to from by for with about into out up down over under after before between through during off again here there where why how what who which all any both each few more most other some such only own same too very just also ever never always one two three first last now still even back away around every another much many s t'.split(' '));
  function coverage(text, known, targets = []) {
    const tg = new Set(targets), ws = (plain(text).match(/[A-Za-z][A-Za-z'’]*/g) || []); if (!ws.length) return 0;
    let ok = 0, n = 0; for (const w of ws) { const f = forms(norm(w)); if (f.some(x => tg.has(x))) continue; n++; if (/^[A-Z]/.test(w) && !f.some(x => known.has(x)) || f.some(x => BASIC.has(x) || known.has(x))) ok++; }
    return n ? ok / n : 1;
  }

  /* --- çoktan seçmeli sorular --- */
  const TYPES = { en2tr: 'İngilizce → Türkçe', tr2en: 'Türkçe → İngilizce', infer: 'Cümleden anlam', cloze: 'Boşluk doldurma' };
  const senses = s => norm(s).split(/\s*[,;/]\s*/);
  function others(w, pool, r) {
    const mine = new Set(senses(w.tr)), seen = new Set([w.id]);
    const ok = shuffle(pool, r).filter(x => x.tr && !seen.has(x.id) && !senses(x.tr).some(t => mine.has(t)) && seen.add(x.id));
    const same = ok.filter(x => x.pos && x.pos === w.pos), pick = [], trs = new Set();
    for (const x of [...same, ...ok]) if (pick.length < 3 && !pick.includes(x) && !trs.has(norm(x.tr))) { pick.push(x); trs.add(norm(x.tr)); }
    return pick;
  }
  function question(w, type, pool, r = Math.random) {
    const ds = others(w, pool, r); if (!w.tr || ds.length < 2) return null;
    const exs = (w.ex || []).filter(e => parts(e.en).some(p => p.id === w.id));
    if ((type === 'infer' || type === 'cloze') && !exs.length) type = type === 'infer' ? 'en2tr' : 'tr2en';
    const ex = exs.length ? exs[Math.floor(r() * exs.length)] : null, en = type === 'tr2en' || type === 'cloze';
    const opts = shuffle([w, ...ds], r); return { type, id: w.id, ex, opts: opts.map(o => en ? o.en : o.tr), a: opts.indexOf(w) };
  }
  function quiz(ws, pool, n, types = Object.keys(TYPES), r = Math.random) {
    const out = []; ws = shuffle(ws, r); if (!ws.length) return out; const ts = shuffle(types, r);
    for (let i = 0, k = 0; out.length < n && k < Math.max(n, ws.length) * 2; k++, i++) { const lap = Math.floor(i / ws.length), q = question(ws[i % ws.length], ts[(i + lap) % ts.length], pool, r); if (q && !out.some(x => x.id === q.id && x.type === q.type)) out.push(q); }
    return out;
  }

  /* --- kullanıcının yapay zekâ uygulamasına yapıştıracağı komut --- */
  function buildPrompt({ groups, known, level, topic }) {
    const all = groups.flat(), n = groups.length;
    return `Sen deneyimli bir İngilizce öğretmenisin. Ana dili Türkçe olan bir öğrenci için kelime çalışma paketi hazırla.

HEDEF KELİMELER (${all.length} kelime, ${n} okuma parçası)
${groups.map((g, i) => `Parça ${i + 1}: ${g.map(w => w.tr ? `${w.en} (= ${w.tr})` : w.en).join('; ')}`).join('\n')}

YAPILACAKLAR
1. Her hedef kelime için: kısa Türkçe karşılık (en fazla 2 anlam), sözcük türü ve 2 doğal İngilizce örnek cümle ile Türkçe çevirileri. Parantezde anlam verdiysem o anlamı kullan.
   Cümleler, kelimeyi bilmeyen birinin anlamını tahmin edebileceği kadar ipucu taşısın.
2. Her parça için 120-180 kelimelik, ${topic ? `“${topic}” konulu, ` : ''}başı ve sonu olan kısa bir metin yaz. O parçanın hedef kelimelerinin hepsi metinde geçsin.
   Hedef kelimeler dışında ${level} düzeyini aşma${known.length ? ' ve öncelikle aşağıdaki bilinen kelimeleri kullan' : ''}. Metindeki kelimelerin en az %95'i öğrencinin tanıyacağı kelimeler olsun.
3. Her metnin altına 4 soruluk çoktan seçmeli test koy: 2 soru metni anlama, 2 soru hedef kelimenin anlamını bağlamdan çıkarma. Sorular ve seçenekler İngilizce, açıklama Türkçe olsun. Doğru seçeneğin yeri değişsin.
${known.length ? `\nBİLİNEN KELİMELERDEN ÖRNEKLER\n${known.join(', ')}\n` : ''}
İŞARETLEME
Örnek cümlelerde ve metinde hedef kelimeyi yıldız içine al: *abandon*. Kelime çekimliyse yalın hâlini dik çizgiden sonra yaz: *abandoned|abandon*. Başka hiçbir yerde yıldız kullanma.

ÇIKTI
Yalnızca aşağıdaki yapıda geçerli JSON ver, öncesine ve sonrasına açıklama yazma. "dogru" 0'dan başlayan sıra numarasıdır. Paragrafları \\n\\n ile ayır, metin içindeki çift tırnakları \\" olarak yaz.
{
  "kelimeler": [
    { "en": "abandon", "tr": "terk etmek, bırakmak", "tur": "fiil",
      "ornekler": [ { "en": "They *abandoned|abandon* the car in the snow.", "tr": "Arabayı karda bıraktılar." } ] }
  ],
  "okumalar": [
    { "baslik": "Kısa İngilizce başlık", "hedef": ["abandon"], "metin": "...",
      "sorular": [ { "soru": "...", "secenekler": ["...", "...", "...", "..."], "dogru": 2, "kelime": "abandon", "aciklama": "..." } ] }
  ]
}
"tur" şunlardan biri olsun: isim, fiil, sıfat, zarf, diğer. "kelime" alanını yalnızca kelime sorularında yaz.`;
  }
  return { DAY, norm, dayKey, dayStart, shuffle, newCard, rate, isDue, days, preview, parts, plain, parseList, parseJson, parsePack, forms, BASIC, coverage, TYPES, question, quiz, buildPrompt };
})();
if (typeof module !== 'undefined') module.exports = Core;
