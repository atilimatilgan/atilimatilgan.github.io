/* JournalSeed: özete benzeyen makalelerin yayımlandığı dergileri listeler.
   Özet tarayıcıda kalır; OpenAlex'e yalnızca arama terimleri gider.
   Metinler: app-journalseed-content.js, terim çıkarma ve sıralama: app-journalseed-core.js */
(() => {
  const L = document.documentElement.lang === 'tr' ? 'tr' : 'en', T = window.JS_CONTENT[L], C = window.JournalCore;
  const API = 'https://api.openalex.org/', KEY = 'phraseseed:key', COST = 0.0032, STEP = 12;
  const YEAR = new Date().getFullYear(), SINCE = YEAR - 10, RECENT = YEAR - 6;
  const SCOPE = { all: '', medline: ',primary_location.source.listed_in:medline', doaj: ',primary_location.source.is_in_doaj:true', tr: ',primary_location.source.listed_in:tr-dizin' };
  const KIND = ',type:article|review,primary_location.source.type:journal,is_retracted:false';
  const fill = (s, map) => s.replace(/{(\w+)}/g, (_, k) => map[k] ?? '');
  const num = n => n.toLocaleString(L);
  const sid = id => id.split('/').pop();

  /* ---------- OpenAlex ---------- */
  let apiKey = '', left = null;
  try { apiKey = localStorage.getItem(KEY) || ''; } catch { /* depolama kapalı */ }
  const cache = new Map(), wait = ms => new Promise(r => setTimeout(r, ms));
  async function ask(path, params) {
    const url = `${API}${path}?${Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}`;
    if (cache.has(url)) return cache.get(url);
    for (let go = 0; ; go++) {
      let r;
      try { r = await fetch(url, apiKey ? { headers: { Authorization: `Bearer ${apiKey}` } } : {}); } catch { throw new Error('fail'); }
      const rest = parseFloat(r.headers.get('X-RateLimit-Remaining-USD'));
      if (!Number.isNaN(rest)) { left = Math.floor(rest / COST + 1e-6); showLeft(); }
      if (r.status === 429) { // günlük hak bittiyse dur, yalnızca hız sınırıysa bekleyip yeniden dene
        if (!Number.isNaN(rest) && rest < 0.001) throw new Error('limit');
        if (go > 2) throw new Error(Number.isNaN(rest) ? 'limit' : 'slow');
        await wait(1200 * (go + 1));
        continue;
      }
      if (apiKey && (r.status === 401 || r.status === 403)) throw new Error('badKey');
      if (!r.ok) throw new Error('fail');
      const d = await r.json();
      cache.set(url, d);
      return d;
    }
  }

  async function find(text, list, scope) {
    const seen = new Set(), works = [];
    for (const q of C.queries(list)) {
      const d = await ask('works', { filter: `title_and_abstract.search:${q},from_publication_date:${SINCE}-01-01${KIND}${SCOPE[scope]}`, 'per-page': 100, select: 'id,doi,title,publication_year,authorships,primary_location,primary_topic,abstract_inverted_index' });
      for (const w of d.results) { const k = (w.title || w.id).toLowerCase(); if (!seen.has(k)) { seen.add(k); works.push(w); } }
    }
    if (!works.length) return { list: [] };
    const ranked = C.rank(text, works, list), topics = C.topics(ranked);
    const counts = new Map();
    if (topics.length) {
      const g = await ask('works', { filter: `primary_topic.id:${topics.map(t => sid(t.id)).join('|')},from_publication_date:${RECENT}-01-01${KIND}${SCOPE[scope]}`, group_by: 'primary_location.source.id' });
      g.group_by.forEach(x => counts.set(x.key, x.count));
    }
    const js = C.journals(ranked, counts), info = new Map();
    if (js.length) {
      const s = await ask('sources', { filter: `openalex:${js.slice(0, 100).map(j => sid(j.id)).join('|')}`, 'per-page': 100, select: 'id,display_name,host_organization_name,homepage_url,type,is_oa,is_in_doaj,apc_usd,summary_stats,listed_in,is_suspected_hijacked,last_publication_year' });
      s.results.forEach(x => info.set(x.id, x));
    }
    // Kapanmış ve ele geçirildiğinden kuşkulanılan dergiler gösterilmez
    const ok = js.map(j => ({ ...j, src: info.get(j.id) })).filter(j => j.src && j.src.type === 'journal' && !j.src.is_suspected_hijacked && !(j.src.last_publication_year < YEAR - 2));
    const firm = ok.filter(j => j.works.length > 1 || j.topical); // konu dışı tek makaleler yalnızca liste çok kısaysa kalır
    const shown = firm.length > 4 ? firm : ok;
    return { list: shown, topics, n: shown.reduce((a, j) => a + j.works.length, 0) };
  }

  /* ---------- Arayüz ---------- */
  function h(tag, props = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'on') Object.entries(v).forEach(([e, f]) => el.addEventListener(e, f));
      else if (k in el && !k.startsWith('aria')) el[k] = v;
      else el.setAttribute(k, v);
    }
    el.append(...kids.filter(k => k != null));
    return el;
  }
  const section = (id, label, ...kids) => h('section', { className: 'pub-year', 'aria-labelledby': `js-${id}` },
    h('header', { className: 'pub-year__header' }, h('h2', { className: 'pub-year__label', id: `js-${id}` }, label)),
    h('div', { className: 'pub-year__items ys-body' }, ...kids));
  const S = { scope: 'all', added: [], removed: new Set(), terms: [] };
  let turn = 0, timer = 0;

  const box = h('textarea', { id: 'js-text', rows: 10, placeholder: T.ph, on: { input: () => { clearTimeout(timer); timer = setTimeout(update, 250); } } });
  const turkish = h('p', { className: 'ys-help', hidden: true }, T.turkish);
  const pills = h('div', { className: 'ps-pills' }), undo = h('button', { type: 'button', className: 'ys-btn', on: { click: () => { S.removed.clear(); update(); } } }, T.undo);
  const addInput = h('input', { type: 'text', 'aria-label': T.add, placeholder: T.add, autocomplete: 'off', autocapitalize: 'none', on: { keydown: e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); add(); } } } });
  const termBox = h('div', { className: 'js-terms', hidden: true }, h('h3', {}, T.terms), h('p', { className: 'ys-help' }, T.termsHelp), pills,
    h('div', { className: 'js-add' }, addInput, h('button', { type: 'button', className: 'ys-btn', on: { click: add } }, T.addBtn)), h('div', { className: 'ys-actions' }, undo));
  const scopes = h('div', { className: 'ys-chips' }, ...Object.entries(T.scopes).map(([k, v]) => h('button', { type: 'button', className: 'ys-chip', 'aria-pressed': String(k === S.scope), on: { click: e => {
    S.scope = k; [...scopes.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.target)));
    if (!outSection.hidden) start();
  } } }, v)));
  const go = h('button', { type: 'submit', className: 'ys-btn ys-btn--main' }, T.go);
  const sample = h('button', { type: 'button', className: 'ys-btn', on: { click: () => { box.value = window.JS_CONTENT.sample; S.added = []; S.removed.clear(); update(); start(); } } }, T.example);
  const leftNote = h('p', { className: 'ys-help', hidden: true });
  function showLeft() { leftNote.hidden = left === null || left > 200; leftNote.textContent = fill(T.left, { n: num(left || 0) }); }
  const form = h('form', { className: 'ps-form', on: { submit: e => { e.preventDefault(); start(); } } },
    h('div', { className: 'ps-pane' }, h('label', { className: 'ys-q__text', htmlFor: 'js-text' }, T.label), box, turkish), termBox,
    h('div', { className: 'ps-opt' }, h('span', {}, T.scope), scopes), h('div', { className: 'ys-actions' }, go, sample), h('p', { className: 'ys-help' }, T.privacy), leftNote);
  const live = h('p', { className: 'ps-live', role: 'status' }), out = h('div', { className: 'ps-out-box' });
  const outSection = section('results', T.results, live, out);
  outSection.hidden = true;
  const keyInput = h('input', { type: 'password', value: apiKey, autocomplete: 'off', on: { change: () => {
    apiKey = keyInput.value.trim(); left = null; showLeft();
    try { if (apiKey) localStorage.setItem(KEY, apiKey); else localStorage.removeItem(KEY); } catch { /* yalnızca bu oturumda geçerli */ }
  } } });
  const ext = (href, text) => h('a', { href, target: '_blank', rel: 'noopener' }, text);
  const about = section('about', T.about, ...T.aboutText.map(t => h('p', { className: 'ps-text' }, t)), h('p', { className: 'ps-text ps-ref' }, ext('https://thinkchecksubmit.org/', T.check + ' ↗')),
    h('div', { className: 'ys-field' }, h('label', {}, T.key, keyInput), h('small', {}, T.keyHelp + ' ', ext('https://openalex.org/settings/api', T.keyLink + ' ↗'))));
  document.getElementById('ys-app').replaceChildren(section('input', T.input, form), outSection, about);

  function update() {
    clearTimeout(timer);
    const auto = box.value.trim() ? C.terms(box.value, 9 + S.removed.size).map(x => x.term) : [], have = new Set(S.added.map(C.stemAll));
    S.terms = [...S.added, ...auto.filter(t => !S.removed.has(t) && !have.has(C.stemAll(t)))].slice(0, 9);
    turkish.hidden = (box.value.match(/[ğışİ]/g) || []).length < 8;
    termBox.hidden = !S.terms.length && !S.removed.size;
    undo.parentNode.hidden = !S.removed.size;
    pills.replaceChildren(...S.terms.map(t => h('span', { className: 'js-term' }, h('span', {}, t), h('button', { type: 'button', 'aria-label': fill(T.remove, { t }), on: { click: () => {
      if (S.added.includes(t)) S.added = S.added.filter(x => x !== t); else S.removed.add(t);
      update(); addInput.focus({ preventScroll: true });
    } } }, '×'))));
  }
  function add() {
    const t = C.words(addInput.value).slice(0, 6).map(w => w.t).join(' ');
    if (t) { S.added = [t, ...S.added.filter(x => x !== t)].slice(0, 9); S.removed.delete(t); addInput.value = ''; update(); }
    addInput.focus();
  }

  async function start() {
    update();
    const me = ++turn, list = [...S.terms];
    outSection.hidden = false; out.replaceChildren();
    if (list.length < 3) { live.textContent = T.few; go.disabled = false; return; }
    live.textContent = T.busy; go.disabled = true;
    try {
      const r = await find(box.value, list, S.scope);
      if (me !== turn) return;
      live.textContent = r.list.length ? fill(T.found, { n: num(r.n), j: num(r.list.length) }) : T.none;
      if (r.list.length) out.replaceChildren(h('div', { className: 'ps-group' }, r.n < 15 ? h('p', { className: 'ps-text' }, T.weak) : null,
        r.topics.length ? h('p', { className: 'ps-text' }, fill(T.topics, { t: r.topics.map(t => t.name).join('; ') })) : null, h('p', { className: 'ys-help' }, T.order)), view(r.list));
    } catch (e) {
      if (me !== turn) return;
      live.textContent = T[e.message] || T.fail;
    }
    go.disabled = false;
    outSection.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function view(list) {
    const ol = h('ol', { className: 'js-list' }), more = h('button', { type: 'button', className: 'ys-btn', on: { click: next } }, T.more);
    let at = 0;
    function next() { list.slice(at, at + STEP).forEach(j => ol.append(journal(j))); at += STEP; more.hidden = at >= list.length; }
    next();
    return h('div', { className: 'ps-examples' }, ol, more);
  }
  function fee(s) {
    const n = s.apc_usd ? num(Math.round(s.apc_usd / 10) * 10) : 0;
    if (s.is_oa || s.is_in_doaj) return s.apc_usd === 0 ? T.free : n ? fill(T.oaFee, { n }) : T.oa;
    return n ? fill(T.hybrid, { n }) : T.unknown;
  }
  function journal({ src: s, works, topical }) {
    const cites = s.summary_stats && s.summary_stats['2yr_mean_citedness'], tags = Object.keys(T.lists).filter(k => (s.listed_in || []).includes(k));
    const facts = [fill(T.similar, { n: works.length }).replace(/^1 similar articles/, '1 similar article'), topical ? fill(T.topical, { n: num(topical), y: RECENT }) : '', cites ? fill(T.cited, { n: (Math.round(cites * 10) / 10).toLocaleString(L) }) : ''].filter(Boolean);
    return h('li', {}, h('div', { className: 'js-body' },
      h('h3', { className: 'js-name' }, ext(/^https?:\/\//.test(s.homepage_url || '') ? s.homepage_url : s.id, s.display_name)),
      s.host_organization_name ? h('p', { className: 'js-pub' }, s.host_organization_name) : null,
      h('p', { className: 'js-facts' }, facts.join(' · ')), h('p', { className: 'js-facts' }, fee(s)),
      tags.length ? h('div', { className: 'js-tags' }, ...tags.map(k => h('span', {}, T.lists[k]))) : null,
      h('details', {}, h('summary', {}, T.show), h('ul', {}, ...works.slice(0, 10).map(r => article(r.w))))));
  }
  function article(w) {
    const a = (w.authorships || []).map(x => x.author && x.author.display_name).filter(Boolean);
    const who = !a.length ? T.noAuthor : a.length > 2 ? `${a[0]} ${T.etal}` : a.join(', ');
    return h('li', { className: 'ps-ref' }, `${who} (${w.publication_year || '?'}). `, ext(/^https:\/\/doi\.org\//.test(w.doi || '') ? w.doi : w.id, (w.title || T.open).replace(/<[^>]*>/g, '')));
  }
  update();
})();
