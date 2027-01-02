/* PhraseSeed: bir ifadenin makale özetlerinde nasıl kullanıldığını gösterir.
   Veri: OpenAlex API (tarayıcıdan doğrudan). Metinler: app-phraseseed-content.js, ortak stiller: app-yourseed.css */
(() => {
  const L = document.documentElement.lang === 'tr' ? 'tr' : 'en', T = window.PS_CONTENT[L];
  const API = 'https://api.openalex.org/works', KEY = 'phraseseed:key', COST = 0.001;
  const SELECT = 'id,doi,title,publication_year,abstract_inverted_index,authorships,primary_location';
  const FIELDS = { all: '', health: ',primary_topic.domain.id:4', hearing: ',primary_topic.subfield.id:3616' };
  const SORTS = { rel: '', cited: '&sort=cited_by_count:desc', recent: '&sort=publication_date:desc' };
  const LONG = 12, PART = 4, STEP = 10;

  /* ---------- Metin ---------- */
  const WORD = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;
  const fold = s => s.replace(/[İIı]/g, 'i').toLowerCase().replace(/’/g, "'");
  const tokens = s => [...s.matchAll(WORD)].map(m => ({ t: fold(m[0]), raw: m[0], s: m.index, e: m.index + m[0].length }));
  const clean = s => tokens(s).map(t => t.raw.toLocaleLowerCase(/[çğışöüİ]/i.test(s) ? 'tr' : 'en').replace(/’/g, "'")).join(' ');
  const fill = (s, map) => s.replace(/{(\w+)}/g, (_, k) => map[k] ?? '');
  const num = n => n.toLocaleString(L);

  function abstract(w) {
    const words = [];
    for (const [k, at] of Object.entries(w.abstract_inverted_index || {})) for (const i of at) words[i] = k;
    return Array.from(words, x => x || '').join(' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function sentences(text) {
    const out = [], end = /[.!?]["”)\]]*\s+(?=["“(\[]?[\p{Lu}\p{N}])/gu;
    let from = 0;
    for (const m of text.matchAll(end)) {
      if (/(?:\b(?:et al|vs|e\.g|i\.e|cf|approx|no|fig|dr|prof|ve ark|örn|bkz)|\b\p{Lu})\.$/iu.test(text.slice(from, m.index + 1)) && !/\p{Ll}{3}\.$/u.test(text.slice(from, m.index + 1).replace(/(?:et al|approx|prof|ark|örn|bkz|fig)\.$/i, '.'))) continue;
      out.push(text.slice(from, m.index + m[0].length).trim());
      from = m.index + m[0].length;
    }
    out.push(text.slice(from).trim());
    return out.filter(Boolean);
  }
  // Çekim farkını kabul eden gevşek karşılaştırma
  const alike = (a, b) => {
    if (a === b) return true;
    const n = Math.min(a.length, b.length);
    if (n < 4) return false;
    let i = 0;
    while (i < n && a[i] === b[i]) i++;
    return i >= Math.max(4, n - 3);
  };
  // want: ifadenin sözcükleri; '*' bir veya iki sözcük tutar
  function match(toks, want, loose) {
    const eq = loose ? alike : (a, b) => a === b;
    for (let i = 0; i < toks.length; i++) {
      for (const gap of want.includes('*') ? [1, 2] : [0]) {
        let j = i, g = null, ok = true;
        for (const w of want) {
          if (w === '*') { g = [j, j + gap]; j += gap; } else if (!toks[j] || !eq(toks[j].t, w)) { ok = false; break; } else j++;
        }
        if (ok && j <= toks.length) return { i, j, g };
      }
    }
    return null;
  }
  // Cümlenin girilen cümleyle ortak olan, en az üç sözcüklük parçaları
  function shared(toks, want) {
    const runs = [];
    for (let i = 0; i < toks.length;) {
      let best = 0, at = 0;
      for (let k = 0; k < want.length; k++) {
        let n = 0;
        while (toks[i + n] && want[k + n] && toks[i + n].t === want[k + n]) n++;
        if (n > best) { best = n; at = k; }
      }
      if (best >= 3) { runs.push({ i, j: i + best, at, n: best }); i += best; } else i++;
    }
    return runs;
  }

  /* ---------- OpenAlex ---------- */
  let apiKey = '', left = null;
  try { apiKey = localStorage.getItem(KEY) || ''; } catch { /* depolama kapalı */ }
  const cache = new Map();
  async function ask(search, { field = 'all', n = 50, extra = '', stem = false } = {}) {
    const url = `${API}?filter=abstract.search${stem ? '' : '.exact'}:${encodeURIComponent(search)}${FIELDS[field]},is_retracted:false&per-page=${n}&select=${SELECT}${extra}`;
    if (cache.has(url)) return cache.get(url);
    let r;
    try { r = await fetch(url, apiKey ? { headers: { Authorization: `Bearer ${apiKey}` } } : {}); } catch { throw new Error('fail'); }
    const rest = parseFloat(r.headers.get('X-RateLimit-Remaining-USD'));
    if (!Number.isNaN(rest)) { left = Math.floor(rest / COST + 1e-6); showLeft(); }
    if (r.status === 429) throw new Error('limit');
    if (apiKey && (r.status === 401 || r.status === 403)) throw new Error('badKey');
    if (!r.ok) throw new Error('fail');
    const d = await r.json(), out = { count: d.meta.count, works: d.results };
    cache.set(url, out);
    return out;
  }

  /* ---------- Arama ---------- */
  function collect(works, test) {
    const seen = new Set(), out = [];
    for (const w of works) {
      for (const s of sentences(abstract(w))) {
        const toks = tokens(s), hit = test(toks, s);
        if (!hit) continue;
        const id = toks.map(t => t.t).join(' ');
        if (!seen.has(id)) { seen.add(id); out.push({ w, s, toks, ...hit }); }
        break;
      }
    }
    return out;
  }
  const joined = (s, toks, i, j) => { // parça içinde cümle bölünmesi olmasın
    for (let k = i; k < j - 1; k++) if (/[.;:!?]/.test(s.slice(toks[k].e, toks[k + 1].s))) return false;
    return true;
  };
  const phraseTest = (want, loose) => (toks, s) => {
    const m = match(toks, want, loose);
    return m && joined(s, toks, m.i, m.j) ? { marks: [[m.i, m.j]], gap: m.g } : null;
  };
  function tally(rows, pick) {
    const c = new Map();
    for (const r of rows) { const k = pick(r); if (k) c.set(k, (c.get(k) || 0) + 1); }
    return [...c].sort((a, b) => b[1] - a[1]);
  }
  const words = (r, i, j) => (i < 0 || j > r.toks.length || i >= j || !joined(r.s, r.toks, i, j) ? '' : r.toks.slice(i, j).map(t => t.raw.toLocaleLowerCase(L === 'tr' && /[çğışöüİ]/i.test(r.s) ? 'tr' : 'en')).join(' '));

  async function find(text, field, sort) {
    const extra = SORTS[sort], stars = (text.match(/\*+/g) || []).length;
    if (stars) {
      const sides = text.split(/\*+/).map(clean);
      const all = sides.join(' ').trim(), n = all ? all.split(' ').length : 0;
      if (stars > 1 || n < 2) return { error: 'star' };
      const inner = sides[0] && sides[1];
      const d = await ask(inner ? `"${all}"~2 NOT "${all}"` : `"${all}"`, { field, n: 100, extra: '&sample=100&seed=1' });
      const want = [...tokens(sides[0]).map(t => t.t), '*', ...tokens(sides[1]).map(t => t.t)];
      const rows = collect(d.works, phraseTest(want)).filter(r => joined(r.s, r.toks, r.marks[0][0], r.marks[0][1]));
      // Uçtaki yıldız tek sözcükle sayılır
      const chips = tally(rows, r => words(r, r.gap[0], r.gap[1]));
      return { kind: 'gap', rows, chips: chips.map(([k, c]) => [k, c, [sides[0], k, sides[1]].filter(Boolean).join(' ')]), query: text };
    }
    const q = clean(text), want = tokens(q).map(t => t.t);
    if (want.length < 2) return { error: 'noText' };
    if (want.length <= LONG) {
      let loose = false, d = await ask(`"${q}"`, { field, extra });
      if (!d.count) { d = await ask(`"${q}"`, { field, extra, stem: true }); loose = true; }
      if (d.count) {
        const rows = collect(d.works, phraseTest(want, loose));
        const side = (pick, join) => tally(rows, pick).filter(x => x[1] > 1).map(([k, c]) => [k, c, join(k)]);
        return {
          kind: 'phrase', loose, count: d.count, rows, query: q,
          before: side(r => words(r, r.marks[0][0] - 1, r.marks[0][0]), k => `${k} ${q}`), after: side(r => words(r, r.marks[0][1], r.marks[0][1] + 1), k => `${q} ${k}`)
        };
      }
      if (want.length <= PART) return { kind: 'phrase', count: 0, rows: [], query: q };
    }
    // Uzun cümle: en çok altı örtüşen parça, tek istekte
    const list = q.split(' '), lastAt = list.length - PART, k = Math.min(6, lastAt + 1);
    const at = [...new Set(Array.from({ length: k }, (_, i) => Math.round(k > 1 ? i * lastAt / (k - 1) : 0)))];
    const d = await ask(at.map(i => `"${list.slice(i, i + PART).join(' ')}"`).join(' OR '), { field, n: 100, extra });
    const rows = collect(d.works, (toks, s) => {
      const runs = shared(toks, want).filter(r => joined(s, toks, r.i, r.j));
      return runs.some(r => r.n >= PART) ? { marks: runs.map(r => [r.i, r.j]), runs, score: runs.reduce((a, r) => a + r.n * r.n, 0) } : null;
    }).sort((a, b) => b.score - a.score);
    const c = new Map();
    rows.forEach(r => r.runs.forEach(x => { const p = list.slice(x.at, x.at + x.n).join(' '); c.set(p, (c.get(p) || 0) + 1); }));
    return { kind: 'parts', long: want.length > LONG, rows, chips: [...c].sort((a, b) => b[1] - a[1]).map(([p, n]) => [p, n, p]), query: q };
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
  const S = { tab: 'find', field: 'all', sort: 'rel' };
  let turn = 0;
  const scholar = q => h('a', { className: 'ps-out', href: `https://scholar.google.com/scholar?q=${encodeURIComponent(`"${q}"`)}`, target: '_blank', rel: 'noopener' }, T.scholar + ' ↗');
  const section = (id, label, ...kids) => h('section', { className: 'pub-year', 'aria-labelledby': `ps-${id}` },
    h('header', { className: 'pub-year__header' }, h('h2', { className: 'pub-year__label', id: `ps-${id}` }, label)),
    h('div', { className: 'pub-year__items ys-body' }, ...kids));
  const chipRow = (list, now, act) => h('div', { className: 'ys-chips' }, ...Object.entries(list).map(([k, v]) =>
    h('button', { type: 'button', className: 'ys-chip', 'aria-pressed': String(k === now), on: { click: e => { [...e.target.parentNode.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.target))); act(k); } } }, v)));
  const input = (id, ph) => h('input', { id, type: 'text', placeholder: ph, autocomplete: 'off', autocapitalize: 'none', spellcheck: false });

  const box = h('textarea', { id: 'ps-q', rows: 2, placeholder: T.ph, autocapitalize: 'none', on: { keydown: e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); start(); } } } });
  const one = input('ps-a', T.pa), two = input('ps-b', T.pb);
  const go = h('button', { type: 'submit', className: 'ys-btn ys-btn--main' }, T.go);
  const leftNote = h('p', { className: 'ys-help', hidden: true });
  function showLeft() { leftNote.hidden = left === null || left > 2000; leftNote.textContent = fill(T.left, { n: num(left || 0) }); }
  const tries = h('div', { className: 'ps-tries' });
  const sortBox = h('div', { className: 'ps-opt' }, h('span', {}, T.sort), chipRow(T.sorts, S.sort, k => { S.sort = k; again(); }));
  const findPane = h('div', { className: 'ps-pane' }, h('label', { className: 'ys-q__text', htmlFor: 'ps-q' }, T.find), box, h('p', { className: 'ys-help' }, T.findHelp));
  const comparePane = h('div', { className: 'ps-pane', hidden: true },
    h('div', { className: 'ys-fields' }, h('label', { className: 'ys-field' }, T.a, one), h('label', { className: 'ys-field' }, T.b, two)), h('p', { className: 'ys-help' }, T.compareHelp));
  const form = h('form', { className: 'ps-form', on: { submit: e => { e.preventDefault(); start(); } } }, findPane, comparePane, tries,
    h('div', { className: 'ps-opt' }, h('span', {}, T.field), chipRow(T.fields, S.field, k => { S.field = k; again(); })), sortBox,
    h('div', { className: 'ys-actions' }, go), h('p', { className: 'ys-help' }, T.privacy), leftNote);
  const tabs = chipRow(T.tabs, S.tab, setTab);
  const out = h('div', { className: 'ps-out-box' }), live = h('p', { className: 'ps-live', role: 'status' });
  const outSection = section('results', T.results, live, out);
  outSection.hidden = true;

  const keyInput = h('input', { type: 'password', value: apiKey, autocomplete: 'off', on: { change: () => {
    apiKey = keyInput.value.trim(); left = null; showLeft();
    try { if (apiKey) localStorage.setItem(KEY, apiKey); else localStorage.removeItem(KEY); } catch { /* yalnızca bu oturumda geçerli */ }
  } } });
  const about = section('about', T.about, ...T.aboutText.map(t => h('p', { className: 'ps-text' }, t)),
    h('div', { className: 'ys-field' }, h('label', {}, T.key, keyInput), h('small', {}, T.keyHelp + ' ', h('a', { href: 'https://openalex.org/settings/api', target: '_blank', rel: 'noopener' }, T.keyLink + ' ↗'))));
  document.getElementById('ys-app').replaceChildren(tabs, section('search', T.search, form), outSection, about);

  function setTab(k) {
    S.tab = k; turn++;
    [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(T.tabs)[i] === k)));
    findPane.hidden = sortBox.hidden = k !== 'find';
    comparePane.hidden = k === 'find';
    go.textContent = k === 'find' ? T.go : T.goCompare; go.disabled = false;
    outSection.hidden = true;
    tries.replaceChildren(h('span', {}, T.examples), ...(k === 'find' ? T.samples.map(s => pill(s, () => run(s))) : T.pairs.map(p => pill(p.join(' / '), () => { [one.value, two.value] = p; start(); }))));
  }
  const pill = (text, click, n) => h('button', { type: 'button', className: 'ps-pill', on: { click } }, text, n ? h('b', {}, num(n)) : null);
  function run(text) { if (S.tab !== 'find') setTab('find'); box.value = text; start(); }
  function again() { if (!outSection.hidden) start(); }

  async function start() {
    const me = ++turn;
    outSection.hidden = false;
    out.replaceChildren(); live.textContent = T.busy; go.disabled = true;
    try {
      const view = S.tab === 'find' ? showFind(await find(box.value.trim(), S.field, S.sort)) : await compare();
      if (me !== turn) return;
      live.textContent = view.say; out.replaceChildren(...view.nodes.filter(Boolean));
    } catch (e) {
      if (me !== turn) return;
      live.textContent = T[e.message] || T.fail;
    }
    go.disabled = false;
    const top = outSection.getBoundingClientRect().top;
    if (top > innerHeight * 0.6 || top < 0) outSection.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  const group = (label, help, chips) => (chips && chips.length ? h('div', { className: 'ps-group' }, h('h3', {}, label), help ? h('p', { className: 'ys-help' }, help) : null,
    h('div', { className: 'ps-pills' }, ...chips.slice(0, 12).map(([k, n, q]) => pill(k, () => run(q), n)))) : null);

  function showFind(r) {
    if (r.error) return { say: T[r.error], nodes: [] };
    const n = r.rows.length;
    if (r.kind === 'phrase' && r.count) return {
      say: fill(r.loose ? T.countStem : T.count, { n: num(r.count) }),
      nodes: [scholar(r.query), n ? group(T.after, fill(T.sideHelp, { n }), r.after) : null, n ? group(T.before, r.after.length ? '' : fill(T.sideHelp, { n }), r.before) : null, n ? examples(r.rows) : h('p', { className: 'ps-text' }, T.noExamples)]
    };
    if (!n) return { say: T.none, nodes: [scholar(r.query)] };
    if (r.kind === 'gap') return { say: '', nodes: [group(T.gap, fill(T.gapHelp, { n }), r.chips), scholar(r.query), examples(r.rows)] };
    return { say: r.long ? T.partsLong : T.parts, nodes: [group(T.partsLabel, T.partsHelp, r.chips), examples(r.rows)] };
  }

  function examples(rows) {
    const list = h('ol', { className: 'ps-list' }), more = h('button', { type: 'button', className: 'ys-btn', on: { click: add } }, T.more);
    let at = 0;
    function add() { rows.slice(at, at + STEP).forEach(r => list.append(example(r))); at += STEP; more.hidden = at >= rows.length; }
    add();
    return h('div', { className: 'ps-examples' }, list, more);
  }
  function example({ w, s, toks, marks }) {
    const first = toks[marks[0][0]].s, last = toks[marks[marks.length - 1][1] - 1].e, p = h('p', { className: 'ps-sentence' });
    // Çok uzun cümlede yalnızca ifadenin çevresi gösterilir
    let from = 0, to = s.length;
    if (s.length > 420) { from = first > 200 ? s.indexOf(' ', first - 180) + 1 : 0; if (s.length - last > 200) { to = s.indexOf(' ', last + 160); if (to < 0) to = s.length; } }
    if (from) p.append('… ');
    let at = from;
    for (const [i, j] of marks) { p.append(s.slice(at, toks[i].s), h('mark', {}, s.slice(toks[i].s, toks[j - 1].e))); at = toks[j - 1].e; }
    p.append(s.slice(at, to), to < s.length ? ' …' : '');
    const a = (w.authorships || []).map(x => x.author && x.author.display_name).filter(Boolean);
    const who = !a.length ? T.noAuthor : a.length > 2 ? `${a[0]} ${T.etal}` : a.join(', ');
    const place = w.primary_location && w.primary_location.source && w.primary_location.source.display_name;
    const href = /^https:\/\/doi\.org\//.test(w.doi || '') ? w.doi : w.id;
    return h('li', {}, p, h('p', { className: 'ps-ref' }, `${who} (${w.publication_year || '?'}). `,
      h('a', { href, target: '_blank', rel: 'noopener' }, (w.title || T.open).replace(/<[^>]*>/g, '')), place ? h('span', {}, `. ${place}`) : null));
  }

  async function compare() {
    const qs = [clean(one.value), clean(two.value)];
    if (qs.some(q => !q)) return { say: T.two, nodes: [] };
    const field = S.field, res = await Promise.all(qs.map(q => ask(`"${q}"`, { field })));
    const [a, b] = res.map(r => r.count), hi = a >= b ? 0 : 1, max = Math.max(a, b), min = Math.min(a, b), ratio = max / (min || 1);
    const say = !max ? T.neither : !min ? fill(T.only, { a: qs[hi] }) : ratio < 1.15 ? T.same : fill(T.times, { a: qs[hi], x: (ratio < 10 ? Math.round(ratio * 10) / 10 : Math.round(ratio)).toLocaleString(L) });
    return { say, nodes: [max ? h('p', { className: 'ys-help' }, T.compareNote) : null, ...qs.map((q, i) => h('div', { className: 'ps-side' },
      h('h3', {}, q), h('div', { className: 'ps-meter' }, h('i', { style: `width:${max ? Math.max(res[i].count / max * 100, res[i].count ? 0.5 : 0) : 0}%` })),
      h('p', { className: 'ps-text' }, fill(T.count, { n: num(res[i].count) })),
      h('ol', { className: 'ps-list' }, ...collect(res[i].works, phraseTest(tokens(q).map(t => t.t))).slice(0, 3).map(example)),
      h('div', { className: 'ys-actions' }, res[i].count ? h('button', { type: 'button', className: 'ys-btn', on: { click: () => run(q) } }, T.see) : null, scholar(q))))] };
  }
  setTab('find');
})();
