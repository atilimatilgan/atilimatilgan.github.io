/* RefSeed çekirdeği: kaynakçayı ayırır, kayıtlarla karşılaştırır, metin içi atıfları eşleştirir.
   Arayüzden bağımsızdır, ağa erişmez. Arayüz ve sorgular app-refseed.js içindedir. */
window.RSCore = (() => {
  const SPECIAL = { 'ı': 'i', 'ß': 'ss', 'ø': 'o', 'æ': 'ae', 'œ': 'oe', 'ł': 'l', 'đ': 'd', 'ð': 'd', 'þ': 'th' };
  const fold = s => s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[ıßøæœłđðþ]/g, c => SPECIAL[c]);
  const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  const plain = s => String(s || '').replace(/&(?:amp;)?(amp|lt|gt|quot|apos|nbsp);/g, (_, k) => ENT[k]).replace(/<\/?[a-z][^<>]*>/gi, '').replace(/\s+/g, ' ').trim();
  const tokens = s => [...s.matchAll(/[\p{L}\p{N}]+/gu)].map(m => ({ raw: m[0], t: fold(m[0]), s: m.index, e: m.index + m[0].length }));
  const words = s => tokens(s).map(x => x.t);

  function near(a, b) { // en çok bir harf farkı
    if (a === b) return true;
    if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0;
    while (i < a.length && a[i] === b[i]) i++;
    while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    return Math.max(a.length, b.length) - i - j <= 1;
  }

  /* ---------- Kaynakçayı ayırma ---------- */
  const HEAD = /^[\s#*\d.]*(?:references?(?: list| cited)?|bibliography|(?:literature|works) cited|kaynaklar|kaynakça|referanslar)[\s:.*]*$/iu;
  const TAIL = /^[\s#*]*(?:tables?|figures?|figure (?:legends?|captions?)|appendi(?:x|ces)\b.{0,40}|supplementary .{0,40}|supporting information|tablolar|şekiller|ekler|acknowledge?ments?|teşekkür|funding|conflicts? of interest|author contributions?|(?:table|figure|tablo|şekil|appendix|ek)\s+\d+[.:].*)[\s:.*]*$/iu;
  const YEAR = /(?<![\d/.-])(?:18|19|20)\d{2}(?!\d)/;
  const START = /^(?:(?:van|von|de|der|den|di|da|la|le|el|al)[ -]){0,3}\p{Lu}[\p{L}'’‑-]+(?:[ -]\p{Lu}[\p{L}'’-]+){0,3}(?:,\s*\p{Lu}|\s+\p{Lu}{1,3}\b|\.\s)|^(?:\p{Lu}\.[\s-]*){1,3}\p{Lu}\p{Ll}/u;
  const NUMBERED = /^\s*(?:\[(\d{1,3})\]|\((\d{1,3})\)|(\d{1,3})[.)](?=\s*\D))\s*/;

  const glue = lines => lines.reduce((a, l) => {
    l = l.trim();
    if (!a) return l;
    if (/https?:\/\/\S*$|10\.\d{4,9}\/\S*[/._-]$/.test(a) && /^\S*[\d/]\S*(?:\s|$)/.test(l) && !/[,;]$/.test(a) && /[/._-]$/.test(a)) return a + l;
    return /\p{L}-$/u.test(a) && /^\p{Ll}/u.test(l) ? a + l : a + ' ' + l;
  }, '').replace(/\s+/g, ' ').trim();

  function splitDoc(text) {
    const lines = text.replace(/\r\n?/g, '\n').replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/[\u200b\u00ad\ufeff]/g, '').split('\n');
    let at = -1;
    lines.forEach((l, i) => { if (l.length < 60 && HEAD.test(l)) at = i; });
    if (at < 0) return { body: '', refs: splitRefs(lines) };
    let end = lines.length;
    for (let i = at + 1; i < lines.length; i++) if (TAIL.test(lines[i])) { end = i; break; }
    return { body: lines.slice(0, at).concat(lines.slice(end)).join('\n').trim(), refs: splitRefs(lines.slice(at + 1, end)) };
  }
  function splitRefs(lines) {
    lines = lines.filter(l => !/^\s*\d{1,4}\s*$/.test(l)); // sayfa numarası
    const full = lines.filter(l => l.trim());
    let groups = [], numbered = false;
    // Sırayla artan numaralar
    const starts = [];
    let next = null;
    full.forEach((l, i) => { const m = l.match(NUMBERED), n = m && +(m[1] || m[2] || m[3]); if (n && (next === null ? n < 400 : n === next)) { starts.push(i); next = n + 1; } });
    if (starts.length > 1 && starts[0] === 0 && full.length / starts.length < 9) {
      numbered = true;
      groups = starts.map((s, k) => full.slice(s, starts[k + 1]));
    } else {
      const blocks = [[]];
      lines.forEach(l => (l.trim() ? blocks[blocks.length - 1].push(l) : blocks.push([])));
      const real = blocks.filter(b => b.length);
      // Boş satırla ayrılmış ve her blokta tek kaynak varsa bloklar esas alınır
      if (real.length > 1 && real.every(b => b.length === 1 || !b.slice(1).some((l, i) => START.test(l.trim()) && YEAR.test(b.slice(0, i + 1).join(' '))))) groups = real;
      else for (const l of full) {
        const last = groups[groups.length - 1], t = l.trim();
        if (last && !(START.test(t) && (YEAR.test(last.join(' ')) || last.join(' ').length > 60) && /[.\d)\]]$|\/\S*$/u.test(last[last.length - 1].trim()) && !/[,&:;-]$|\b(?:and|ve|of|the|in)$/i.test(last[last.length - 1].trim())) && !(full.every(x => YEAR.test(x) && x.length > 40))) last.push(l);
        else groups.push([l]);
      }
    }
    return groups.map((g, i) => {
      const line = glue(g), m = numbered ? line.match(NUMBERED) : null;
      return { n: m ? +(m[1] || m[2] || m[3]) : i + 1, text: (m ? line.slice(m[0].length) : line.replace(/^[•·*–-]\s+/, '')).trim(), numbered };
    }).filter(r => r.text.length > 15 && /\p{L}{3}/u.test(r.text)).map(r => ({ ...r, ...parse(r.text) }));
  }

  /* ---------- Tek kaynak ---------- */
  const PAGE = '([A-Za-z]{0,3}\\d+[A-Za-z]?)(?:\\s*[-–—‑]\\s*([A-Za-z]{0,3}\\d+[A-Za-z]?))?';
  function parse(text) {
    let doi = '';
    const m = text.match(/(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:?\s*)?(10\.\d{4,9}\/[^\s"“”<>]+)/i);
    if (m) {
      doi = m[1].replace(/%2F/gi, '/');
      for (let prev = ''; prev !== doi;) {
        prev = doi;
        doi = doi.replace(/[.,;:'’\]}]+$/, '');
        if (doi.endsWith(')') && doi.split('(').length < doi.split(')').length) doi = doi.slice(0, -1);
      }
    }
    const urls = [...text.matchAll(/https?:\/\/[^\s"<>]+/gi)].map(x => x[0].replace(/[.,;)\]]+$/, '')).filter(u => !/doi\.org\//i.test(u));
    // Aynı uzunlukta boşlukla silinir ki konumlar kaymasın
    const bare = text.replace(/(?:https?:\/\/\S+|doi:?\s*10\.\S+|10\.\d{4,9}\/\S+)/gi, x => ' '.repeat(x.length));
    const paren = bare.match(/\(((?:18|19|20)\d{2})[a-z]?(?:\)|,)/);
    const years = [...bare.matchAll(new RegExp(YEAR.source, 'g'))].map(x => +x[0]);
    const press = /\b(?:in press|forthcoming|baskıda|yayında|kabul edildi)\b/iu.test(bare);
    return { doi, url: urls[0] || '', bare, years, year: paren ? +paren[1] : years[0] || 0, press, title: guessTitle(bare), first: firstName(bare) };
  }
  function guessTitle(t) {
    const q = t.match(/[“"]([^”"]{12,})[”"]/);
    if (q) return q[1].replace(/[.,]$/, '');
    const apa = t.match(/\((?:18|19|20)\d{2}[^)]{0,30}\)[.,:]?\s*(.+)/);
    const cut = s => s.split(/(?<=\p{L}{2}|[)\d])[.?!]\s+(?=[\p{Lu}\d])|[.?!]?\s*\[/u);
    if (apa) return cut(apa[1])[0].replace(/[.\s]+$/, '');
    const parts = t.split(/(?<=[\p{L}\d)])[.?!]\s+/u).map(s => s.trim());
    const weight = s => (s.match(/\b\p{Ll}{3,}/gu) || []).length - 2 * (s.match(/\b\p{Lu}{1,3}(?=,|$|\s*;)/gu) || []).length;
    return parts.reduce((a, b) => (weight(b) > weight(a) ? b : a), parts[0] || '');
  }
  const PARTICLE = new Set('van von der den de di da la le el al bin ibn ter ten dos del'.split(' '));
  function firstName(t) {
    const chunk = t.split(/,|;|&|\(|\band\b|\bve\b|\bet al\b|(?<=\p{L}{3}|\p{L}{2} \p{Lu}{1,3})\.\s/u)[0].trim();
    const all = tokens(chunk).filter(x => x.raw.length > 1 && !/^\p{Lu}{2,3}$/u.test(x.raw) && /\p{L}/u.test(x.raw));
    const one = all.filter(x => !PARTICLE.has(x.t));
    return { names: one.map(x => x.t), acronym: one.length > 2 ? one.filter(x => /^\p{Lu}/u.test(x.raw)).map(x => x.t[0]).join('') : '', raw: chunk.replace(/^\W+/, '').slice(0, 60) };
  }

  /* ---------- Kayıtlar ---------- */
  const yearOf = d => d && d['date-parts'] && d['date-parts'][0] && +d['date-parts'][0][0] || 0;
  function fromCrossref(w) {
    const title = plain((w.title || [])[0]), sub = plain((w.subtitle || [])[0]);
    const pub = ['published-print', 'issued', 'published', 'published-online'].map(k => yearOf(w[k])).filter(Boolean);
    return {
      source: 'Crossref', doi: w.DOI, url: 'https://doi.org/' + encodeURI(w.DOI), type: w.type || '',
      title: title.replace(STAMP, ''), sub: sub && !fold(title).includes(fold(sub)) ? sub : '', original: plain((w['original-title'] || [])[0]),
      authors: (w.author || []).map(a => (a.family ? { family: plain(a.family), given: plain(a.given) } : { family: '', given: '', group: plain(a.name) })).filter(a => a.family || a.group),
      years: [...new Set(pub)], year: pub[0] || 0,
      journal: plain((w['container-title'] || [])[0]), journals: [...(w['container-title'] || []), ...(w['short-container-title'] || [])].map(plain),
      volume: w.volume || '', issue: w.issue || '', page: w.page || '', article: w['article-number'] || '',
      notice: Boolean((w['update-to'] || []).length), updates: updates(w['updated-by'] || [], title)
    };
  }
  const STAMP = /^\s*[[(]?\s*(?:retracted(?: article)?|withdrawn|retraction)\s*[\])]?\s*[:.]\s*|^\s*[[(](?:retracted|withdrawn)[\])]\s*/i;
  function updates(list, title) {
    const KIND = { retraction: 'retracted', withdrawal: 'retracted', removal: 'retracted', partial_retraction: 'partial', expression_of_concern: 'concern', correction: 'corrected', corrigendum: 'corrected', erratum: 'corrected' };
    const out = new Map();
    const stamped = /^\s*[[(]?\s*(?:retracted|withdrawn)\b/i.test(title), sure = u => stamped || u.source === 'retraction-watch';
    // Yayıncının gönderdiği not yanlış makaleye bağlanmış olabilir (ör. 10.1016/S0140-6736(20)30367-6);
    // Retraction Watch veya başlık doğrulamıyorsa kesin söylenmez
    for (const u of [...list].sort((a, b) => sure(b) - sure(a))) {
      let kind = KIND[String(u.type).toLowerCase().replace(/[\s-]+/g, '_')];
      if (kind === 'retracted' && !sure(u)) { if (out.has('retracted')) continue; kind = 'unsure'; }
      if (kind && !out.has(kind)) out.set(kind, { kind, doi: u.DOI || '', year: yearOf(u.updated) });
    }
    if (stamped && !out.has('retracted')) out.set('retracted', { kind: 'retracted', doi: '', year: 0 });
    const ORDER = ['retracted', 'unsure', 'partial', 'concern', 'corrected'];
    return [...out.values()].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  }
  function fromOpenAlex(w) {
    const b = w.biblio || {}, src = w.primary_location && w.primary_location.source, doi = (w.doi || '').replace(/^https?:\/\/doi\.org\//i, ''), title = plain(w.title);
    return {
      source: 'OpenAlex', doi, url: doi ? 'https://doi.org/' + encodeURI(doi) : w.id, type: w.type || '', title: title.replace(STAMP, ''), sub: '', original: '',
      authors: (w.authorships || []).map(a => plain(a.raw_author_name || (a.author && a.author.display_name))).filter(Boolean).map(n => {
        const p = n.includes(',') ? n.split(',') : [n.split(' ').pop(), n.split(' ').slice(0, -1).join(' ')];
        return { family: p[0].trim(), given: (p[1] || '').trim() };
      }),
      years: w.publication_year ? [w.publication_year] : [], year: w.publication_year || 0, journal: src ? plain(src.display_name) : '', journals: src ? [plain(src.display_name)] : [],
      volume: b.volume || '', issue: b.issue || '', page: b.first_page ? b.first_page + (b.last_page && b.last_page !== b.first_page ? '-' + b.last_page : '') : '', article: '',
      notice: false, updates: w.is_retracted ? [{ kind: 'unsure', doi: '', year: 0 }] : []
    };
  }

  /* ---------- Karşılaştırma ---------- */
  // Başlığın kaynakta en iyi oturduğu yer: ortak sözcük dizisinin oranı
  function place(title, toks, text) {
    const want = words(title), n = want.length;
    if (!n) return { score: 0, s: 0, e: 0 };
    const key = want.join('');
    for (let i = 0; i < toks.length; i++) { // noktalama ve tire farkı önemsiz
      if (!key.startsWith(toks[i].t) && !toks[i].t.startsWith(key)) continue;
      let acc = '', j = i;
      while (j < toks.length && acc.length < key.length) acc += toks[j++].t;
      if (acc === key) return bound(1, i, j);
    }
    let best = { score: 0, i: 0, j: 0 };
    const span = n + Math.max(2, Math.round(n * 0.25));
    for (let i = 0; i < toks.length; i++) {
      if (!want.some(w => near(w, toks[i].t))) continue;
      const part = toks.slice(i, i + span), dp = Array.from({ length: n + 1 }, () => new Array(part.length + 1).fill(0));
      for (let a = 1; a <= n; a++) for (let b = 1; b <= part.length; b++) dp[a][b] = near(want[a - 1], part[b - 1].t) ? dp[a - 1][b - 1] + 1 : Math.max(dp[a - 1][b], dp[a][b - 1]);
      const score = dp[n][part.length] / n;
      if (score > best.score) { let b = part.length; while (b > 1 && dp[n][b - 1] === dp[n][part.length]) b--; best = { score, i, j: i + b }; }
    }
    return best.score ? bound(best.score, best.i, best.j) : { score: 0, s: 0, e: 0 };
    function bound(score, i, j) {
      const after = toks[j] ? text.slice(toks[j - 1].e, toks[j].s) : '.';
      const open = !/[.?!:;,"”“)\]([–—/*]/.test(after); // başlık kaynakta sürüyor: daha uzun, başka bir başlık
      return { score: open ? score * 0.8 : score, open, exact: score === 1, s: toks[i].s, e: toks[j - 1].e, n };
    }
  }
  const JSTOP = new Set('the of and for in on ve de la der des et an a y und'.split(' '));
  const abbr = (p, w) => { if (p[0] !== w[0]) return false; let i = 0; for (const c of w) if (c === p[i]) i++; return i === p.length; };
  function journalFits(names, text) {
    const have = words(text);
    return names.some(name => [name, name.split(/[:(=]/)[0]].some(v => {
      const want = words(v).filter(w => !JSTOP.has(w));
      if (!want.length) return false;
      if (want.length > 2 && have.includes(want.map(w => w[0]).join(''))) return true;
      let at = 0, hit = 0;
      for (const w of want) { const k = have.findIndex((p, i) => i >= at && abbr(p, w)); if (k >= 0) { hit++; at = k + 1; } }
      return hit / want.length >= (want.length < 4 ? 1 : 0.7);
    }));
  }
  function locator(post, years) {
    const isYear = x => years.includes(+x);
    post = post.replace(/[\s(]suppl(?:ement)?\.?(?:\s*\d+)?\)?/gi, '');
    let vol = '', issue = '', from = '', to = '';
    for (const m of post.matchAll(new RegExp(`(?<![\\d.(–—-])(\\d{1,4})\\s*\\(([^()]{1,24})\\)\\s*(?:[:,;.]\\s*(?:pp?\\.?\\s*|article\\s+|s\\.\\s*)?${PAGE})?`, 'giu'))) {
      if (isYear(m[1])) continue;
      vol = m[1]; if (!isYear(m[2].trim())) issue = m[2].trim(); from = m[3] || ''; to = m[4] || '';
      if (!from && isYear(m[2].trim())) { const p = post.slice(m.index + m[0].length).match(new RegExp(`^\\s*(?:pp?\\.?\\s*)?${PAGE}`, 'i')); if (p) [, from, to = ''] = p; }
      break;
    }
    if (!vol) {
      const v = post.match(/\b(?:vol(?:ume)?|cilt)\.?\s*(\d{1,4})/i), k = post.match(/\b(?:no|issue|sayı)\.?\s*(\d{1,4})/iu);
      if (v) { vol = v[1]; if (k) issue = k[1]; }
    }
    if (!vol) for (const m of post.matchAll(new RegExp(`(?:^|[\\s;,])(\\d{1,4})\\s*[:,]\\s*(?:pp?\\.?\\s*|article\\s+)?${PAGE}(?![\\d/])`, 'giu'))) {
      if (isYear(m[1]) || (!m[3] && isYear(m[2]))) continue;
      vol = m[1]; from = m[2]; to = m[3] || ''; break;
    }
    if (!from) { const p = post.match(new RegExp(`\\b(?:pp?|ss?)\\.\\s*${PAGE}`, 'i')); if (p) { from = p[1]; to = p[2] || ''; } }
    return { vol, issue, from, to };
  }
  const expand = (a, b) => (/^\d+$/.test(a) && /^\d+$/.test(b) && b.length < a.length ? a.slice(0, a.length - b.length) + b : b);
  const NAMESTOP = new Set('and et al ve ark diğ dig vd eds ed editor editors jr sr iii for the on behalf of in with group and others phd md'.split(' '));

  function compare(ref, rec) {
    const text = ref.bare, toks = tokens(text), titles = [rec.title, rec.sub && `${rec.title} ${rec.sub}`, rec.original].filter(Boolean);
    const main = rec.title.split(/[:?]\s|\s[–—-]\s/)[0];
    if (main !== rec.title && words(main).length >= 4) titles.push(main);
    const at = titles.map(t => place(t, toks, text)).reduce((a, b) => (b.score > a.score ? b : a), { score: 0, s: 0, e: 0 });
    const diffs = [], pre = text.slice(0, at.score >= 0.5 ? at.s : text.length), post = at.score >= 0.5 ? text.slice(at.e) : text;
    const outside = at.score >= 0.5 ? pre + ' ' + post : text;

    // Yazarlar
    const people = rec.authors.filter(a => a.family), preToks = tokens(pre).filter(x => x.raw.length > 1 && /\p{L}/u.test(x.raw)), parts = a => words(a.family).filter(w => w.length > 1 && !PARTICLE.has(w));
    const has = (a, list) => { const p = parts(a); return !p.length || p.some(w => list.some(x => near(x.t, w) || x.t === p.join(''))); };
    let first = null;
    if (people.length && preToks.length) {
      const chunk = tokens(pre.split(/,|;|&|\band\b|\bve\b|\bet al\b/)[0]);
      first = has(people[0], chunk);
      if (!first) diffs.push({ k: has(people[0], preToks) ? 'order' : 'first', to: people[0].family });
      if (at.score >= 0.85) {
        const known = rec.authors.flatMap(a => words(`${a.family} ${a.given} ${a.group || ''}`)), joined = rec.authors.map(a => words(`${a.family}`).join(''));
        const extra = preToks.filter(x => x.raw.length > 2 && /^\p{Lu}/u.test(x.raw) && !/^\p{Lu}{1,3}$/u.test(x.raw) && !NAMESTOP.has(x.t) && !known.some(k => near(k, x.t)) && !joined.some(k => k.includes(x.t)));
        if (extra.length && people.length > 1 && !rec.authors.some(a => a.group) && (first || extra.length > 1 || people.length > 1)) diffs.push({ k: 'extra', from: extra.map(x => x.raw).join(', ') });
        const lost = people.slice(1).filter(a => !has(a, preToks));
        if (lost.length && !/\bet al\b|\bve (?:ark|diğ)|\bvd\b|\bothers\b|\.\s?\.\s?\.|…/iu.test(pre)) diffs.push({ k: 'missing', to: lost.map(a => a.family).slice(0, 6).join(', ') + (lost.length > 6 ? ' …' : '') });
      }
    }
    // Yıl
    const refYears = [...outside.matchAll(new RegExp(YEAR.source, 'g'))].map(x => +x[0]);
    const yearOk = refYears.length && rec.years.length ? refYears.some(y => rec.years.includes(y)) : null;
    const nearYear = yearOk || refYears.some(y => rec.years.some(z => Math.abs(y - z) < 2));
    if (yearOk === false) diffs.push({ k: 'year', from: refYears.includes(ref.year) ? ref.year : refYears[0], to: rec.years.join(' / ') });
    // Cilt, sayı, sayfa, dergi
    const loc = locator(post, refYears), same = (a, b) => fold(String(a)).replace(/^0+/, '') === fold(String(b)).replace(/^0+/, '');
    let hits = 0;
    const article = /^(?:journal-article|article|review)$/.test(rec.type);
    if (article) {
      if (loc.vol && /^\d+$/.test(rec.volume)) { if (same(loc.vol, rec.volume)) hits++; else diffs.push({ k: 'volume', from: loc.vol, to: rec.volume }); }
      if (loc.issue && /^\d+$/.test(loc.issue) && /^\d+$/.test(rec.issue) && !same(loc.issue, rec.issue)) diffs.push({ k: 'issue', from: loc.issue, to: rec.issue });
      const [p, q = ''] = rec.page.split(/\s*[-–—]\s*/);
      if (loc.from && p && /\d/.test(p)) {
        if (same(loc.from, p) || (rec.article && same(loc.from, rec.article))) {
          hits++;
          if (loc.to && q && !same(expand(loc.from, loc.to), expand(p, q))) diffs.push({ k: 'pages', from: `${loc.from}-${loc.to}`, to: rec.page });
        } else diffs.push({ k: 'pages', from: loc.from + (loc.to ? '-' + loc.to : ''), to: rec.page });
      }
      if (rec.journals.length) { if (journalFits(rec.journals, post)) hits++; else if (/\p{L}{2}/u.test(post)) diffs.push({ k: 'journal', to: rec.journal }); }
    }
    if (ref.press && rec.year) diffs.push({ k: 'press', to: rec.year });
    const short = (at.n || 0) < 5;
    let level = 'none';
    if (at.score >= 0.85 && (!short || (first && nearYear) || hits >= 2)) level = 'same';
    else if (at.score >= 0.6 && first && nearYear) level = 'same';
    else if (at.score < 0.6 && first && yearOk && hits >= 2) level = 'same'; // başlık başka dilde ya da değişik
    else if (at.score >= 0.75 || (at.score >= 0.5 && first)) level = (at.n || 0) > 2 ? 'close' : 'none';
    // Kitabın baskısı ve editörü kayıttan kayda değişir, fark hata sayılmaz
    if (level === 'same' && !ref.doi && (!article && (!first || yearOk === false) || at.n < 8 && !hits && !first && yearOk === false)) level = 'close';
    if (level === 'same' && at.score < 0.85 || level === 'same' && at.open) diffs.unshift({ k: 'title', to: rec.title });
    const rank = at.score * 4 + (first ? 1 : 0) + (yearOk ? 1 : nearYear ? 0.4 : 0) + hits * 0.5 - (rec.notice && !/retract|correct|errat|düzelt/i.test(text) ? 2 : 0) - (/^(?:component|peer-review|posted-content)$/.test(rec.type) ? 0.3 : 0);
    return { level, score: at.score, rank, diffs: level === 'same' ? diffs : [], rec };
  }
  const pick = (ref, recs) => recs.map(r => compare(ref, r)).sort((a, b) => b.rank - a.rank)[0] || null;

  /* ---------- Metin içi atıflar ---------- */
  const NUMSET = '(\\d{1,3}(?:\\s*[,–—-]\\s*\\d{1,3})*)';
  function unpack(s) {
    const out = [];
    for (const p of s.split(',')) { const [a, b] = p.split(/[–—-]/).map(Number); if (b && b > a && b - a < 60) for (let i = a; i <= b; i++) out.push(i); else { out.push(a); if (b) out.push(b); } }
    return out.filter(Boolean);
  }
  function citations(body, refs) {
    if (words(body).length < 40 || !refs.length) return null;
    const collect = re => new Set([...body.matchAll(re)].flatMap(m => unpack(m[1])));
    const nums = new Set(refs.map(r => r.n)), cover = set => refs.filter(r => set.has(r.n)).length / refs.length;
    const flat = fold(body).replace(/\s+/g, ' ');
    const cited = r => {
      const years = r.years.length ? r.years : [];
      const keys = [...r.first.names, r.first.acronym].filter(k => k && k.length > 1);
      const tail = r.press ? '(?:in press|baskida|forthcoming)' : null, y = [...years.slice(0, 3), tail].filter(Boolean).join('|');
      return y && keys.some(k => new RegExp(`(?<![\\p{L}])${k}(?![\\p{Ll}])[^;)]{0,90}?(?:${y})`, 'u').test(flat));
    };
    const byName = refs.filter(cited), square = collect(new RegExp(`\\[${NUMSET}\\]`, 'g')), round = collect(new RegExp(`\\(${NUMSET}\\)`, 'g'));
    const score = { name: byName.length / refs.length, square: cover(square), round: cover(round) * 0.9 };
    const mode = Object.keys(score).reduce((a, b) => (score[b] > score[a] ? b : a));
    if (score[mode] < 0.3) return { mode: 'unknown', uncited: [], missing: [] };
    if (mode !== 'name') {
      const set = mode === 'square' ? square : round;
      return { mode, uncited: refs.filter(r => !set.has(r.n)).map(r => r.n), missing: mode === 'square' ? [...set].filter(n => !nums.has(n)).sort((a, b) => a - b).map(n => `[${n}]`) : [] };
    }
    const missing = new Map(), NAME = "\\p{Lu}[\\p{L}'’-]+";
    const look = (name, year, label) => {
      const key = tokens(name.replace(/['’]s$/, '')).map(x => x.t).filter(t => t.length > 1 && !PARTICLE.has(t));
      if (!key.length || /^(?:january|february|march|april|may|june|july|august|september|october|november|december|ocak|subat|mart|nisan|mayis|haziran|temmuz|agustos|eylul|ekim|kasim|aralik|in|since|from|version|until)$/.test(key[0])) return;
      const ok = refs.some(r => r.years.includes(+year) && (tokens(r.bare.slice(0, 400)).some(x => key.some(k => near(x.t, k))) || key.includes(r.first.acronym)));
      if (!ok) missing.set(`${key[0]} ${year}`, label.replace(/\s+/g, ' ').trim());
    };
    for (const m of body.matchAll(new RegExp(`(${NAME})((?:\\s+(?:et al\\.?|ve ark(?:adaşları)?\\.?|ve diğ\\.?|vd\\.?|and colleagues)|(?:,\\s*${NAME})*,?\\s+(?:and|&|ve)\\s+${NAME}))?(?:['’]\\p{Ll}+)?\\s*\\(((?:19|20)\\d{2})[a-z]?[^)]{0,40}\\)`, 'gu'))) look(m[1], m[3], `${m[1]}${m[2] || ''} (${m[3]})`);
    for (const g of body.matchAll(/\(([^()]*(?:19|20)\d{2}[^()]*)\)/g)) for (const p of g[1].split(';')) {
      const m = p.match(new RegExp(`(${NAME})([^\\d]{0,80}?),?\\s*((?:19|20)\\d{2})[a-z]?(?!\\d)`, 'u'));
      if (m && (/,\s*$/.test(p.slice(0, p.indexOf(m[3]))) || /et al|ve ark/.test(m[2])) && !/\b(?:version|inc|corp|ltd|sürüm)\b/i.test(p)) look(m[1], m[3], `${m[1]}${m[2].replace(/,\s*$/, '')}, ${m[3]}`);
    }
    return { mode, uncited: refs.filter(r => !byName.includes(r)).map(r => r.n), missing: [...missing.values()] };
  }

  return { splitDoc, parse, fromCrossref, fromOpenAlex, compare, pick, citations, fold, plain, words };
})();
