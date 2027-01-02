/* RefSeed: kaynakçayı Crossref ve OpenAlex kayıtlarıyla karşılaştırır.
   Ayırma ve karşılaştırma app-refseed-core.js, metinler app-refseed-content.js içindedir; ortak stiller app-yourseed.css. */
(() => {
  const L = document.documentElement.lang === 'tr' ? 'tr' : 'en', T = window.RS_CONTENT[L], P = window.RS_CONTENT.prompts[L], C = window.RSCore;
  const CR = 'https://api.crossref.org/works', OA = 'https://api.openalex.org/works', GAP = 1150, BATCH = 20;
  const CR_SELECT = 'DOI,title,subtitle,original-title,author,issued,published,published-print,published-online,container-title,short-container-title,volume,issue,page,article-number,type,updated-by,update-to';
  const OA_SELECT = 'id,doi,title,publication_year,authorships,primary_location,biblio,is_retracted,type';
  const fill = (s, map) => s.replace(/{(\w+)}/g, (_, k) => map[k] ?? '');

  /* ---------- Sorgular ---------- */
  const cache = new Map(), wait = ms => new Promise(r => setTimeout(r, ms));
  let last = 0, oaOff = false;
  async function crossref(path) { // sırayla, saniyede bir
    if (cache.has(path)) return cache.get(path);
    for (const pause of [0, 3000, 7000, 15000]) {
      await wait(Math.max(pause, last + GAP - Date.now()));
      let r = null;
      try { r = await fetch(CR + path); } catch { /* bağlantı koptu veya sınır aşıldı */ }
      last = Date.now();
      if (r && r.status === 404) { cache.set(path, null); return null; }
      if (r && r.ok) { const d = (await r.json()).message; cache.set(path, d); return d; }
      if (r && r.status !== 429 && r.status < 500) break;
    }
    throw new Error('fail');
  }
  async function openalex(filter, n) {
    if (oaOff) throw new Error('off');
    const url = `${OA}?filter=${filter}&per-page=${n}&select=${OA_SELECT}`;
    if (cache.has(url)) return cache.get(url);
    let key = '';
    try { key = localStorage.getItem('phraseseed:key') || ''; } catch { /* depolama kapalı */ }
    let r;
    try { r = await fetch(url, key ? { headers: { Authorization: `Bearer ${key}` } } : {}); } catch { throw new Error('off'); }
    if (r.status === 429 || r.status === 401 || r.status === 403) oaOff = true;
    if (!r.ok) throw new Error('off');
    const out = (await r.json()).results.map(C.fromOpenAlex);
    cache.set(url, out);
    return out;
  }
  const id = d => d.toLowerCase();
  async function byDoi(list) {
    const found = new Map(), odd = list.filter(d => /[,|]/.test(d)), easy = list.filter(d => !/[,|]/.test(d));
    for (let i = 0; i < easy.length; i += BATCH) {
      const part = easy.slice(i, i + BATCH), d = await crossref(`?filter=${part.map(x => 'doi:' + encodeURIComponent(x)).join(',')}&rows=${part.length}&select=${CR_SELECT}`);
      for (const w of (d && d.items) || []) found.set(id(w.DOI), C.fromCrossref(w));
    }
    for (const x of odd) { const w = await crossref('/' + encodeURIComponent(x)); if (w) found.set(id(x), C.fromCrossref(w)); }
    return found;
  }

  /* ---------- Denetim ---------- */
  const S = { refs: [], body: '', cites: null, filter: 'look', running: false };
  let turn = 0;
  async function check() {
    const me = ++turn, doc = C.splitDoc(box.value);
    if (!doc.refs.length) { toast(T.noRefs); return; }
    oaOff = false;
    Object.assign(S, { refs: doc.refs.map(r => ({ ...r, state: 'wait', notes: [] })), body: doc.body, cites: C.citations(doc.body, doc.refs), filter: 'look', running: true });
    if (S.cites) S.refs.forEach(r => { r.uncited = S.cites.uncited.includes(r.n); });
    draw(); scroll();
    const alive = () => me === turn;
    let found = new Map(), down = false;
    const dois = [...new Set(S.refs.filter(r => r.doi).map(r => id(r.doi)))];
    try { found = await byDoi(dois); } catch { down = true; }
    if (!alive()) return;
    // Crossref dışındaki DOI'ler (DataCite vb.)
    const left = down ? [] : dois.filter(d => !found.has(d) && !/[,|]/.test(d)), oa = new Map();
    let oaAsked = true;
    for (let i = 0; i < left.length; i += BATCH) {
      try { (await openalex('doi:' + left.slice(i, i + BATCH).map(encodeURIComponent).join('|'), BATCH)).forEach(r => oa.set(id(r.doi), r)); } catch { oaAsked = false; }
    }
    if (!alive()) return;
    const later = [];
    for (const r of S.refs) {
      const rec = r.doi && (found.get(id(r.doi)) || oa.get(id(r.doi))), res = rec && C.compare(r, rec);
      if (res && res.level === 'same') settle(r, res);
      else {
        if (rec) r.doiOther = rec; else if (r.doi) r.doiMissing = down ? '' : oaAsked ? 'none' : 'unsure';
        later.push(r);
      }
    }
    draw();
    for (const r of later) {
      try {
        const d = await crossref(`?query.bibliographic=${encodeURIComponent(r.bare.replace(/\s+/g, ' ').trim().slice(0, 400))}&rows=5&select=${CR_SELECT}`);
        if (!alive()) return;
        let res = C.pick(r, ((d && d.items) || []).map(C.fromCrossref));
        if (!res || res.level !== 'same') {
          const q = C.words(r.title).slice(0, 30).join(' ');
          if (q.split(' ').length > 1) {
            try {
              const other = C.pick(r, await openalex('title.search:' + encodeURIComponent(q), 5));
              if (other && (!res || other.level === 'same' || (other.level === 'close' && (res.level === 'none' || other.rank > res.rank)))) res = other;
            } catch { r.oaSkip = true; }
            if (!alive()) return;
          }
        }
        settle(r, res);
      } catch { if (!alive()) return; r.state = 'fail'; }
      draw();
    }
    S.running = false;
    draw();
  }
  function settle(r, res) {
    r.res = res && res.level !== 'none' ? res : null;
    const rec = r.res && r.res.rec, same = res && res.level === 'same', has = k => same && rec.updates.some(u => u.kind === k);
    r.state = has('retracted') ? 'retracted' : r.doiOther ? 'doiOther' : same ? (has('unsure') ? 'unsure' : has('concern') || has('partial') ? 'concern' : r.res.diffs.length || r.doiMissing ? 'diff' : 'ok') : r.res ? 'close' : 'none';
    if (same) {
      const twin = S.refs.find(x => x !== r && x.n < r.n && x.res && x.res.level === 'same' && (rec.doi ? x.res.rec.doi === rec.doi : x.res.rec.url === rec.url)) || null;
      if (twin) r.twin = twin.n;
    }
  }
  const done = r => !['wait', 'fail'].includes(r.state);
  const look = r => done(r) && (r.state !== 'ok' || r.twin || r.uncited);
  const TEST = {
    look, retracted: r => r.state === 'retracted' || r.state === 'unsure', doi: r => done(r) && Boolean(r.doiOther || r.doiMissing), diff: r => done(r) && Boolean(r.res && r.res.level === 'same' && r.res.diffs.length),
    none: r => r.state === 'none' || r.state === 'close', uncited: r => Boolean(r.uncited), corrected: r => Boolean(done(r) && r.res && r.res.level === 'same' && r.res.rec.updates.some(u => u.kind === 'corrected')), ok: r => r.state === 'ok', all: () => true
  };

  /* ---------- Arayüz ---------- */
  function h(tag, props = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'on') Object.entries(v).forEach(([e, f]) => el.addEventListener(e, f));
      else if (k in el && !k.startsWith('aria')) el[k] = v;
      else el.setAttribute(k, v);
    }
    el.append(...kids.flat().filter(k => k != null && k !== false && k !== ''));
    return el;
  }
  const section = (key, label, ...kids) => h('section', { className: 'pub-year', 'aria-labelledby': `rs-${key}` },
    h('header', { className: 'pub-year__header' }, h('h2', { className: 'pub-year__label', id: `rs-${key}` }, label)), h('div', { className: 'pub-year__items ys-body' }, ...kids));
  const button = (text, click, main) => h('button', { type: 'button', className: 'ys-btn' + (main ? ' ys-btn--main' : ''), on: { click } }, text);
  const link = (href, text) => h('a', { href, target: '_blank', rel: 'noopener' }, text + ' ↗');

  const box = h('textarea', { id: 'rs-q', rows: 9, placeholder: T.ph, spellcheck: false, on: { input: tools } });
  const go = button(T.go, () => (S.running ? halt() : check()), true);
  const picker = h('input', { type: 'file', accept: '.docx,.txt,.md,text/plain', hidden: true, on: { change: async () => {
    const file = picker.files[0];
    picker.value = '';
    if (!file) return;
    try {
      const text = /\.docx$/i.test(file.name) ? await readDocx(file) : /\.(txt|md|markdown)$/i.test(file.name) || file.type === 'text/plain' ? await file.text() : null;
      if (text === null) return toast(T.fileBad);
      if (!text.trim()) return toast(T.fileEmpty);
      box.value = text; check();
    } catch { toast(T.fileBad); }
  } } });
  async function readDocx(file) { // dosya tarayıcıdan çıkmaz
    if (!window.JSZip) await new Promise((res, rej) => document.head.append(h('script', { src: 'app-okuyucu-jszip.min.js', on: { load: res, error: rej } })));
    const zip = await window.JSZip.loadAsync(file);
    const xml = new DOMParser().parseFromString(await zip.file('word/document.xml').async('string'), 'application/xml');
    const NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    return [...xml.getElementsByTagNameNS(NS, 'p')].map(p => {
      let out = '';
      for (const el of p.getElementsByTagNameNS(NS, '*')) {
        if (el.closest('Fallback') || el.parentNode.closest('p') !== p) continue;
        if (el.localName === 't') out += el.textContent;
        else if (el.localName === 'tab' && el.parentNode.localName === 'r') out += ' ';
        else if (el.localName === 'br' || el.localName === 'cr') out += '\n';
        else if (el.localName === 'noBreakHyphen') out += '-';
      }
      return out.trim();
    }).filter(Boolean).join('\n\n');
  }
  const sampleBtn = button(T.sample, () => { box.value = window.RS_CONTENT.sample; check(); });
  const clearBtn = button(T.clear, () => { turn++; box.value = ''; Object.assign(S, { refs: [], running: false }); draw(); box.focus(); });
  const live = h('p', { className: 'rs-live', role: 'status' }), bar = h('div', { className: 'rs-bar', 'aria-hidden': 'true' }, h('i')), note = h('p', { className: 'ys-help' });
  const chips = h('div', { className: 'ys-chips' }), list = h('ol', { className: 'rs-list' }), cites = h('div', { className: 'rs-cites' });
  const preview = h('pre', { className: 'ys-preview', tabIndex: 0 }), copyBtn = button(T.copy, copy, true);
  const outBox = section('results', T.results, h('div', { className: 'rs-top' }, live, bar, note), chips, list), citeBox = section('cites', T.cites, cites);
  const promptBox = section('prompt', T.prompt, h('p', { className: 'ys-help' }, T.promptHelp), preview, h('div', { className: 'ys-actions' }, copyBtn));
  const toastBox = h('div', { className: 'ys-toast', role: 'status', hidden: true });
  document.getElementById('ys-app').replaceChildren(
    section('input', T.input, h('div', { className: 'rs-form' }, h('label', { className: 'ys-q__text', htmlFor: 'rs-q' }, T.label), h('p', { className: 'ys-help' }, T.help), box, h('div', { className: 'ys-actions' }, go, button(T.open, () => picker.click()), sampleBtn, clearBtn, picker), h('p', { className: 'ys-help' }, T.privacy))),
    outBox, citeBox, promptBox, section('about', T.about, ...T.aboutText.map(t => h('p', { className: 'rs-text' }, t))), toastBox);

  function halt() { turn++; S.running = false; draw(); }
  function tools() { sampleBtn.hidden = Boolean(box.value.trim()); clearBtn.hidden = !box.value.trim(); }
  function draw() {
    const all = S.refs, n = all.length, ready = all.filter(done).length, fail = all.filter(r => r.state === 'fail').length, k = all.filter(look).length;
    tools();
    go.textContent = S.running ? T.stop : T.go;
    outBox.hidden = !n; citeBox.hidden = promptBox.hidden = !n || S.running;
    if (!n) return;
    const halted = !S.running && all.some(r => r.state === 'wait');
    live.textContent = S.running ? fill(T.busy, { n, i: ready + fail }) : halted ? fill(T.stopped, { n, i: ready }) : k || fail ? fill(T.some, { n, k }) : fill(T.allOk, { n });
    bar.hidden = !S.running; bar.firstChild.style.width = `${(ready + fail) / n * 100}%`;
    note.textContent = S.running ? T.busyHelp : fail ? fill(T.failSome, { k: fail }) : fill(T.count, { n });
    const counts = Object.fromEntries(Object.entries(TEST).map(([f, t]) => [f, all.filter(t).length]));
    if (!S.running && !halted && !counts[S.filter]) S.filter = 'all';
    const shown = Object.keys(TEST).filter(f => counts[f] || f === S.filter);
    chips.hidden = !ready;
    chips.replaceChildren(...shown.map(f => h('button', { type: 'button', className: 'ys-chip', 'aria-pressed': String(f === S.filter), on: { click: () => { S.filter = f; draw(); const b = [...chips.children].find(c => c.getAttribute('aria-pressed') === 'true'); if (b) b.focus(); } } }, `${T.filters[f]} ${counts[f]}`)));
    list.replaceChildren(...all.filter(r => TEST[S.filter](r) || (S.filter === 'look' && r.state === 'fail')).map(item));
    if (!S.running) { drawCites(); drawPrompt(); }
  }
  const TONE = { retracted: 'bad', doiOther: 'bad', none: 'warn', close: 'warn', diff: 'warn', concern: 'bad', unsure: 'warn', ok: 'ok', fail: 'mute', wait: 'mute' };
  function cite(rec) {
    const a = rec.authors.map(x => x.family || x.group), who = a.length > 3 ? `${a[0]} ${T.etal}` : a.join(', ');
    return [[who, rec.year && `(${rec.year})`].filter(Boolean).join(' '), rec.title, [rec.journal, rec.volume && rec.volume + (rec.issue ? `(${rec.issue})` : ''), rec.page || rec.article].filter(Boolean).join(', ')].filter(Boolean).join('. ').replace(/([?!.])\./g, '$1');
  }
  function findings(r) {
    const out = [], rec = r.res && r.res.rec, same = r.res && r.res.level === 'same';
    if (same) for (const u of rec.updates) out.push({ text: fill(T.updates[u.kind], { y: u.year ? ` (${u.year})` : '' }), strong: u.kind !== 'corrected', href: u.doi && 'https://doi.org/' + encodeURI(u.doi), label: T.notice });
    if (r.doiOther) out.push({ text: fill(T.doiOther, { t: r.doiOther.title }) });
    if (r.doiMissing) out.push({ text: fill(r.doiMissing === 'none' ? T.doiNone : T.doiUnsure, { d: r.doi }), href: 'https://doi.org/' + encodeURI(r.doi), label: T.doiTry });
    if (same) for (const d of r.res.diffs) out.push({ text: fill(T.diff[d.k], d) });
    if (same && rec.doi && (!r.doi || r.doiOther || r.doiMissing)) out.push({ text: fill(T.doiAdd, { d: rec.doi }), soft: true });
    if (r.state === 'none' || (r.state === 'doiOther' && !r.res)) out.push({ text: T.status.none + '. ' + T.noneText });
    if (r.res && !same) out.push({ text: T.closeText });
    if (r.oaSkip && !same) out.push({ text: T.oaSkip });
    if (r.twin) out.push({ text: fill(T.copyOf, { n: r.twin }) });
    return out;
  }
  function item(r) {
    const rec = r.res && r.res.rec, tags = [[r.state, TONE[r.state]]];
    if (r.twin) tags.push(['copy', 'warn']);
    if (r.uncited && done(r)) tags.push(['uncited', 'warn']);
    const safe = /^https?:\/\//i.test(r.url) ? r.url : '';
    return h('li', { className: 'rs-item rs-item--' + TONE[r.state] },
      h('p', { className: 'rs-tags' }, h('span', { className: 'rs-n' }, r.n + '.'), tags.map(([k, tone]) => h('span', { className: 'rs-tag rs-tag--' + tone }, T.status[k]))),
      h('p', { className: 'rs-ref' }, r.text),
      done(r) ? h('ul', { className: 'rs-find' }, findings(r).map(f => h('li', { className: f.strong ? 'rs-strong' : '' }, f.text, f.href ? [' ', link(f.href, f.label)] : null))) : null,
      rec ? h('p', { className: 'rs-rec' }, `${T.record} (${rec.source}): `, link(rec.url, cite(rec))) : null,
      done(r) && (!r.res || r.res.level !== 'same') ? h('p', { className: 'rs-rec rs-more' }, link('https://scholar.google.com/scholar?q=' + encodeURIComponent(r.title || r.text.slice(0, 200)), T.scholar), safe ? link(safe, T.web) : null) : null);
  }
  function drawCites() {
    const c = S.cites;
    if (!c) return cites.replaceChildren(h('p', { className: 'rs-text' }, T.citesNone));
    if (c.mode === 'unknown') return cites.replaceChildren(h('p', { className: 'rs-text' }, T.citesUnknown));
    const un = S.refs.filter(r => r.uncited);
    cites.replaceChildren(...(c.missing.length || un.length ? [
      c.missing.length ? h('div', {}, h('h3', {}, T.missing), h('p', { className: 'ys-help' }, T.missingHelp), h('ul', { className: 'ys-issues' }, c.missing.map(m => h('li', {}, m)))) : '',
      un.length ? h('div', {}, h('h3', {}, T.uncitedList), h('ul', { className: 'ys-issues' }, un.map(r => h('li', {}, `${r.n}. ${r.text.length > 130 ? r.text.slice(0, 130).trim() + '…' : r.text}`)))) : ''
    ].filter(Boolean) : [h('p', { className: 'rs-text' }, T.citesOk)]));
  }
  function buildPrompt() {
    const bad = S.refs.filter(r => done(r) && (r.state !== 'ok' || r.twin)), c = S.cites, un = S.refs.filter(r => r.uncited).map(r => r.n);
    if (!bad.length && !un.length && !(c && c.missing.length)) return '';
    const F = P.fields, full = rec => [[F.a, rec.authors.map(a => (a.family ? [a.family, a.given].filter(Boolean).join(', ') : a.group)).join('; ')], [F.y, rec.year], [F.t, [rec.title, rec.sub].filter(Boolean).join(': ')], [F.j, rec.journal], [F.v, rec.volume], [F.i, rec.issue], [F.p, rec.page || rec.article], [F.d, rec.doi]].filter(x => x[1]).map(x => x.join(': ')).join(' | ');
    const out = [P.head, '', `## ${P.rulesHead}`, ...P.rules.map((r, i) => `${i + 1}. ${r}`)];
    if (bad.length) out.push('', `## ${P.items}`);
    for (const r of bad) {
      out.push('', `### ${r.n}. ${T.status[r.state]}`, `${P.mine}: ${r.text}`, ...findings(r).map(f => `- ${P.found}: ${f.text}`));
      if (r.res && r.res.level === 'same') out.push(`- ${P.rec} (${r.res.rec.source}): ${full(r.res.rec)}`);
    }
    if (un.length) out.push('', `## ${P.uncited}`, un.join(', '));
    if (c && c.missing.length) out.push('', `## ${P.missing}`, ...c.missing.map(m => '- ' + m));
    return out.join('\n');
  }
  function drawPrompt() { const text = buildPrompt(); preview.textContent = text || P.nothing; copyBtn.hidden = !text; }
  async function copy() {
    let ok = true;
    try { await navigator.clipboard.writeText(preview.textContent); } catch {
      const range = document.createRange(), sel = getSelection();
      range.selectNodeContents(preview); sel.removeAllRanges(); sel.addRange(range);
      ok = document.execCommand('copy');
    }
    toast(ok ? T.copied : T.copyFail);
  }
  let timer = 0;
  function toast(text) { toastBox.textContent = text; toastBox.hidden = false; clearTimeout(timer); timer = setTimeout(() => { toastBox.hidden = true; }, 4500); }
  function scroll() { outBox.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  draw();
})();
