/* YourSeed gönderim kontrolü: makale metnini tarayıcıda okur; bölümleri, kelime sayılarını, tablo ve şekil atıflarını çıkarır.
   YSCheck(metin) arayüzden bağımsızdır, hiçbir yere veri göndermez. Arayüz app-yourseed.js içindedir. */
window.YSCheck = (() => {
  // Büyük harf ve Türkçe karakter farkını kaldırır: "GİRİŞ" ve "Giriş" -> "giris"
  const fold = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim();
  // Word gibi boşluğa göre sayar; yalnızca markdown işaretinden oluşan parçalar sayılmaz
  const words = s => s.split(/\s+/).filter(w => w && !/^[#*_|>]+$/.test(w)).length;

  const MAIN = ['intro', 'methods', 'results', 'discussion', 'conclusion'];
  const DECL = ['ethics', 'funding', 'conflict', 'contrib', 'data', 'ack'];
  // Desenler fold() sonucuna, başlığın tamamına uygulanır
  const HEADS = [
    [['abstract'], 'abstract|structured abstract|ozet|oz|turkce ozet|ingilizce ozet'],
    [['summary'], 'summary'],
    [['keywords'], 'key ?-?words?(?: and phrases)?|index terms|anahtar (?:kelime|sozcuk)(?:ler)?'],
    [['results', 'discussion'], 'results? and discussions?|bulgular ve tartisma'],
    [['discussion', 'conclusion'], 'discussions? and conclusions?|tartisma ve sonuc(?:lar)?'],
    [['intro'], 'introduction|background|(?:introduction|background) and (?:background|objectives?|aims?|purpose)|giris(?: ve amac)?'],
    [['methods'], '(?:(?:materials?|patients?|subjects?|participants?) and )?methods?(?: and materials?)?|methodology|experimental procedures?|(?:gerec(?:ler)?|materyal|hastalar|bireyler) (?:ve )?(?:yontem(?:ler)?|metod|metot)|yontem(?:ler)?(?: ve gerec(?:ler)?)?|metod|metot|metodoloji'],
    [['results'], 'results?|findings|bulgular'],
    [['sonuclar'], 'sonuclar'],
    [['discussion'], '(?:general )?discussions?|tartisma'],
    [['conclusion'], 'conclusions?|concluding remarks|(?:summary|conclusions?) and (?:conclusions?|recommendations|future directions)|sonuc|sonuc(?:lar)? ve oneriler'],
    [['references'], 'references?(?: list| cited)?|bibliography|(?:literature|works) cited|kaynaklar|kaynakca|referanslar'],
    [['ethics'], "ethic(?:s|al)(?: [a-z' ,]{1,50})?|etik(?: [a-z' ,]{1,40})?"],
    [['funding'], '(?:sources? of )?funding(?: sources?| statement| information| disclosure)?|financial (?:support|disclosure)s?|(?:finansal|maddi) destek(?: beyani)?|finansman|destekleyen (?:kurum|kurulus)(?:lar)?'],
    [['conflict'], '(?:(?:declaration|statement|disclosure) of )?(?:conflicts? of|competing|conflicting) interests?(?: statement| disclosure)?|disclosures?(?: statement)?|cikar (?:catismasi|cakismasi)(?: beyani)?'],
    [['contrib'], "(?:authors?'?s? )?contributions?(?: statement)?|credit [a-z ]{1,50}|yazar(?:larin)? katki(?:lari|si)?(?: beyani| orani)?"],
    [['data'], "data (?:and [a-z ]{1,30} )?(?:availability|sharing|accessibility)(?: statement)?|availability of data[a-z ]{0,30}|veri(?:lerin)? (?:erisilebilirligi|paylasimi|kullanilabilirligi|erisimi)(?: beyani)?"],
    [['ack'], 'acknowledge?ments?|tesekkur'],
    [['captions'], '(?:figure|table)s?(?: (?:legends?|captions?))?|(?:list of )?(?:figures|tables)(?: and (?:figures|tables))?|(?:sekil|tablo)(?:ler|lar)?(?: (?:ve|aciklamalari|alt yazilari|basliklari|tablolar|sekiller))*'],
    [['appendix'], 'appendi(?:x|ces)(?: [a-z0-9])?|supplement(?:ary|al) (?:materials?|data|information|files?)|supporting information|ek(?:ler)?(?: \\d+)?'],
    [['other'], '(?:statements and )?declarations?|beyanlar|abbreviations|kisaltmalar|highlights|extended abstract|genisletilmis ozet|onecikanlar|one cikanlar']
  ].map(([kinds, re]) => [kinds, new RegExp(`^(?:${re})$`)]);
  const LABEL = /^(?:objectives?|aims?|purpose|amac|hedef|context|design|setting)$/;

  const clean = line => line.replace(/\*\*|__/g, '').replace(/^[\s#>]+/, '').replace(/^(?:\d+(?:\.\d+)*[.)]?|[IVX]+[.)])\s+(?=\p{L})/u, '').trim();
  function kindsOf(text) {
    const t = fold(text).replace(/[\s:.*_]+$/, '');
    if (!t || t.length > 80) return null;
    const hit = HEADS.find(([, re]) => re.test(t));
    return hit ? hit[0] : null;
  }
  // "Funding: This work..." gibi aynı satırda süren başlık
  function runIn(text) {
    const m = text.match(/^([^:.—–]{2,60}?)\s*([:.—–])\s*(\S.*)$/u);
    if (m) {
      const kinds = kindsOf(m[1]);
      if (kinds) return { kinds, title: m[1], sep: m[2], rest: m[3] };
      if (LABEL.test(fold(m[1])) && m[2] === ':') return { kinds: ['label'], title: m[1], sep: m[2], rest: m[3] };
    }
    const k = text.match(/^(key ?words?|anahtar (?:kelimeler|sözcükler))\s+(\S.*)$/iu);
    return k && /[,;]/.test(k[2]) ? { kinds: ['keywords'], title: k[1], sep: ':', rest: k[2] } : null;
  }

  /* ---------- Tablo ve şekiller ---------- */
  const NAME = '(tables?|tablo(?:lar)?|çizelge(?:ler)?|figures?|figs?\\.?|şek[iİ]l(?:ler)?|şek\\.|res[iİ]m(?:ler)?|graf[iİ]k(?:ler)?)';
  const NUM = '(?:[SE]?\\d{1,3}(?:\\.\\d{1,3})*|[IVX]{1,5}(?![\\p{L}\\d]))';
  const PRE = '((?:supplement(?:ary|al)|suppl?\\.|online|ek)\\s+)?';
  const CAPTION = new RegExp(`^${PRE}${NAME}\\s*(${NUM})([A-Za-z](?![\\p{L}]))?(.*)$`, 'iu');
  const MENTION = new RegExp(`(?<![\\p{L}\\d])${PRE}${NAME}\\s*(${NUM})[A-Za-z]?(?![\\p{L}])((?:\\s*(?:,\\s*(?:and|ve)|,|and|ve|&|to|through|ile|–|-)\\s*(?:(?:tables?|tablo|figures?|figs?\\.?|şekil)\\s*)?(?:[SE]?\\d{1,3}[A-Za-z]?|[IVX]{1,5})(?![\\p{L}\\d]|[.]\\d|\\s*%))*)`, 'giu');
  const PLACEHOLDER = /(?:insert|place|about here|near here|buraya|yaklaşık)/iu;
  const ROMAN = { I: 1, V: 5, X: 10 };
  function number(raw) {
    if (/\d/.test(raw)) return raw.toUpperCase();
    if (raw !== raw.toUpperCase()) return null; // "table i" bir numara değildir
    return String([...raw].reduce((n, c, i, a) => n + (ROMAN[c] < (ROMAN[a[i + 1]] || 0) ? -ROMAN[c] : ROMAN[c]), 0));
  }
  function label(name) {
    const n = fold(name);
    if (/^tables?$/.test(n)) return ['table', 'Table'];
    if (/^tablo/.test(n)) return ['table', 'Tablo'];
    if (/^cizelge/.test(n)) return ['table', 'Çizelge'];
    if (/^fig/.test(n)) return ['figure', 'Figure'];
    if (/^sek/.test(n)) return ['figure', 'Şekil'];
    return /^res/.test(n) ? ['picture', 'Resim'] : ['graph', 'Grafik'];
  }
  function item(pre, name, raw) {
    let n = number(raw);
    if (!n) return null;
    if (pre && /^\d/.test(n)) n = 'S' + n;
    const [kind, text] = label(name);
    return { key: `${kind} ${n}`, kind, n, text: `${text} ${n}`, extra: /^[SE]/.test(n) };
  }
  function caption(line) {
    const m = line.match(CAPTION);
    if (!m) return null;
    const after = m[5];
    // "Table 1 shows", "Tablo 1'de", "Figure 2, ..." cümledir; "Table 1. ...", "Table 1 Demographics" ve tek başına "Table 1" başlıktır
    if (after.trim() && !/^\s*[.:|—–-]/u.test(after) && !/^\s+\p{Lu}/u.test(after)) return null;
    return item(m[1], m[2], m[3]);
  }
  function mentions(text) {
    const out = [];
    for (const m of text.matchAll(MENTION)) {
      const first = item(m[1], m[2], m[3]);
      if (!first) continue;
      out.push({ ...first, sure: true });
      const plural = /^(?:tables|figures|figs|tablolar|sekiller)/.test(fold(m[2]));
      let prev = +first.n;
      for (const c of (m[4] || '').matchAll(/(,\s*(?:and|ve)|,|and|ve|&|to|through|ile|–|-)\s*(tables?|tablo|figures?|figs?\.?|şekil)?\s*([SE]?\d{1,3}|[IVX]{1,5})/giu)) {
        // "Table 1, 25 participants": tekil addan sonra virgülle gelen sayı tablo numarası değildir
        if (c[1] === ',' && !plural && /^(?:table|fig)/i.test(m[2]) && !c[2]) break;
        const next = item(m[1], c[2] || m[2], c[3]);
        if (!next) break;
        const sure = plural || Boolean(c[2]);
        if (/^(?:to|through|–|-)$/i.test(c[1]) && prev && +next.n > prev && +next.n - prev < 30) {
          for (let i = prev + 1; i < +next.n; i++) out.push({ ...item(m[1], m[2], String(i)), sure });
        }
        out.push({ ...next, sure });
        prev = +next.n;
      }
    }
    return out;
  }

  /* Beyanlar çoğu kez başlıksız yazılır; metinde geçmesi de yeterli sayılır */
  const PHRASE = {
    ethics: /ethics? (?:committee|approval|board|review)|ethical approval|institutional review board|\birb\b|etik kurul/,
    funding: /\bfunding\b|\bfunded by\b|financial support|grant (?:no|number)|finansal destek|maddi destek|tubitak/,
    conflict: /conflicts? of interest|competing interests?|cikar (?:catismasi|cakismasi)/,
    contrib: /author contributions?|all authors (?:read|contributed|approved|reviewed)|yazar(?:larin)? katki/,
    data: /data availability|\bdata\b[^.]{0,80}\bavailable\b|veri(?:ler|leri|lere)\b[^.]{0,80}(?:talep|erisil|paylas)/,
    ack: /\b(?:we|authors?) (?:would like to |also |gratefully )?(?:thank|acknowledge)\b|tesekkur ed/
  };

  return function check(text) {
    const lines = text.replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ').split('\n').map(l => l.replace(/^(\s*[\d.]+[.)]?)\t(?=\s*\p{L}[^\t]*$)/u, '$1 '));
    const own = lines.map(l => (l.trim() && l.length < 120 ? kindsOf(clean(l)) : null));
    const hasBulgular = own.some(k => k && k.includes('results'));
    own.forEach((k, i) => { if (k && k[0] === 'sonuclar') own[i] = hasBulgular ? ['conclusion'] : ['results']; });
    const laterSame = (i, kinds) => own.slice(i + 1).some(k => k && kinds.some(x => k.includes(x)));

    const segs = [], items = new Map(), body = [], found = new Set(), marks = new Set();
    let seg, started = false, afterTable = false, abstractLimit = -1;
    const open = (kinds, title) => { seg = { kinds, title, words: 0 }; segs.push(seg); kinds.forEach(k => found.add(k)); if (MAIN.includes(kinds[0])) started = true; };
    open(['front'], '');
    const keep = (it, how) => { const o = items.get(it.key) || { ...it, caption: false, mention: false, sure: false }; o[how] = true; items.set(it.key, o); return o; };

    // Özetin sonu: hemen ardından gelen anahtar kelimelere kadar her şey özettir
    function findEnd(i) {
      for (let j = i, n = 0; j < lines.length && n < 900; j++) {
        const line = clean(lines[j]), k = own[j] || (runIn(line) || {}).kinds;
        if (j > i && k && k[0] === 'keywords') return j;
        if (j > i && k && k[0] === 'abstract') return -1;
        n += words(line);
      }
      return -1;
    }

    lines.forEach((rawLine, i) => {
      const line = clean(rawLine);
      if (!line) { return; }
      let kinds = own[i], rest = '', title = line.replace(/[\s:.*_]+$/, ''), r = null;
      if (!kinds && (r = runIn(line))) { kinds = r.kinds; rest = r.rest; title = r.title; }
      const now = seg.kinds[0];

      if (kinds) {
        const k = kinds[0];
        if (k === 'summary') kinds = started ? (rest ? null : ['conclusion']) : ['abstract'];
        else if (k === 'label') kinds = now === 'front' && !started && !found.has('abstract') ? ['abstract'] : null;
        else if (k === 'sonuclar') kinds = null; // özet içindeki "Sonuçlar:" etiketi
        else if (now === 'references' && (rest || MAIN.includes(k) || k === 'abstract' && !own[i])) kinds = null;
        else if (k === 'abstract' && rest && started) kinds = null;
        else if (MAIN.includes(k)) {
          if (rest) kinds = now === 'front' && !started && !found.has('abstract') && r.sep === ':' ? ['abstract'] : null;
          else if (now === 'abstract' && (i < abstractLimit || laterSame(i, kinds))) kinds = null;
        } else if (DECL.includes(k) && (now === 'abstract' || now === 'methods')) {
          if (now === 'methods' || rest) marks.add(k); // yöntemin alt başlığı: bölüm değişmez
          kinds = null;
        } else if (rest && ['captions', 'appendix', 'other', 'references'].includes(k)) kinds = null;
        if (kinds && (kinds !== own[i] || rest) && r && (MAIN.includes(k) || k === 'label')) { rest = line; title = ''; } // başlıksız yapılandırılmış özet
      }
      if (kinds) {
        open(kinds, title);
        afterTable = false;
        if (kinds[0] === 'abstract') abstractLimit = findEnd(i);
        if (!rest) return;
      }
      const content = kinds ? rest : line;
      const isRef = seg.kinds[0] === 'references';

      if (!kinds && !isRef) {
        const prev = i && lines[i - 1].trim();
        const wrapped = prev && prev.length > 40 && !/[.!?:;)\]]$/.test(prev) && !/\t/.test(prev); // PDF'ten bölünmüş cümle
        const bare = line.replace(/^[[(<{\s]+|[\])>}\s]+$/g, '');
        if (bare.length < 90 && PLACEHOLDER.test(bare)) {
          const spots = mentions(bare);
          if (spots.length) { spots.forEach(s => keep(s, 'caption')); return; }
        }
        const cap = !wrapped && caption(line);
        if (cap) { keep(cap, 'caption'); afterTable = true; return; }
        if (/\S\s*\t\s*\S/.test(rawLine) || /^\s*\|.*\|\s*$/.test(rawLine)) { afterTable = true; return; } // tablo satırı
        if (afterTable && /^(?:note|notes|not|abbreviations|kısaltmalar)\s*[.:]/iu.test(line)) return;
        afterTable = false;
      }
      seg.words += words(content);
      if (!isRef) body.push(content);
      if (seg.kinds[0] === 'keywords') open(['post'], '');
    });

    // Cümle satır sonunda bölünmüş olabilir; atıfları birleşik metinde ara
    const joined = body.join(' ');
    for (const m of mentions(joined)) { const o = keep(m, 'mention'); if (m.sure) o.sure = true; }

    // Girişten önceki Methods, Results, Conclusion başlıkları özetin ara başlıklarıdır
    const introAt = segs.map(s => s.kinds.includes('intro')).lastIndexOf(true);
    let abs = null;
    for (const s of segs.slice(0, Math.max(0, introAt))) {
      if (s.kinds[0] === 'abstract') abs = s;
      else if (MAIN.includes(s.kinds[0])) {
        s.words += words(s.title);
        if (abs) { abs.words += s.words; s.kinds = ['merged']; } else { s.kinds = ['abstract']; s.title = ''; abs = s; }
      }
    }
    for (let i = segs.length; i--;) if (segs[i].kinds[0] === 'merged') segs.splice(i, 1);
    found.clear();
    started = false;
    for (const s of segs) { s.kinds.forEach(k => found.add(k)); if (MAIN.includes(s.kinds[0])) started = true; }
    marks.forEach(k => found.add(k));

    const posts = segs.filter(s => s.kinds[0] === 'post'), last = posts[posts.length - 1];
    const untitledIntro = !found.has('intro') && Boolean(last) && last.words >= 100;
    if (untitledIntro) last.kinds = ['intro'];
    const noHeads = !started && !untitledIntro;
    // Giriş başlığı da anahtar kelimeler de yoksa özetin nerede bittiği anlaşılamaz
    const longAbstract = !found.has('intro') && !untitledIntro && segs.some(s => s.kinds[0] === 'abstract' && s.words > 500);
    const isMain = s => MAIN.includes(s.kinds[0]) || (noHeads && ['front', 'post'].includes(s.kinds[0]));

    const folded = fold(joined);
    const has = id => found.has(id) || (id in PHRASE && PHRASE[id].test(folded));
    const order = (a, b) => a.kind.localeCompare(b.kind) * -1 || a.n.localeCompare(b.n, 'en', { numeric: true });
    const all = [...items.values()].sort(order);
    // Yalnızca "Tablo 1 ve 25" gibi belirsiz bir eşleşmeden doğan öğe yok sayılır
    const real = all.filter(o => o.caption || o.sure);
    return {
      total: words(text),
      main: segs.filter(isMain).reduce((n, s) => n + s.words, 0),
      abstracts: segs.filter(s => s.kinds[0] === 'abstract').map(s => ({ title: s.title, words: s.words })),
      segments: segs.filter(s => s.title || (s.kinds[0] === 'intro' && s.words)),
      empty: segs.filter(s => [...MAIN, 'abstract'].includes(s.kinds[0]) && s.title && !s.words).map(s => s.title),
      noHeads, untitledIntro, longAbstract, has,
      tables: real.filter(o => o.kind === 'table' && !o.extra).length,
      figures: real.filter(o => o.kind !== 'table' && !o.extra).length,
      unmentioned: real.filter(o => o.caption && !o.mention).map(o => o.text),
      uncaptioned: real.filter(o => !o.caption && !o.extra).map(o => o.text)
    };
  };
})();
