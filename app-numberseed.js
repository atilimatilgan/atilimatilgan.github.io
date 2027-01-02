/* NumberSeed: makaledeki sayı uyumsuzluklarını gösterir, kalanını denetletmek için prompt verir.
   Hesaplar: app-numberseed-rules.js, metinler: app-numberseed-content.js, ortak stiller: app-yourseed.css */
(() => {
  const L = document.documentElement.lang === 'tr' ? 'tr' : 'en';
  const C = window.NS_CONTENT[L], U = C.ui, P = C.prompt, R = window.NS_RULES, KEY = 'numberseed:v1', CATS = Object.keys(C.cats), ORDER = Object.keys(C.groups);
  let S = { text: '', off: [], skip: [], mode: 'full', view: false };
  try {
    const o = JSON.parse(localStorage.getItem(KEY));
    if (o && typeof o === 'object') S = { ...S, ...o };
  } catch { /* bozuk kayıt: boş başla */ }
  function save() {
    let ok = true;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { ok = false; }
    note.textContent = ok ? U.privacy : U.saveFail;
  }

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
  const fill = (t, map) => t.replace(/{(\w+)}/g, (_, k) => map[k] ?? '');
  const button = (text, click, main) => h('button', { type: 'button', className: 'ys-btn' + (main ? ' ys-btn--main' : ''), on: { click } }, text);
  const calm = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

  /* ---------- Bulgular ---------- */
  let result = { items: [], abstracts: [] }, current = null;
  const open = new Set();
  const num = (x, d) => x.toLocaleString(L, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false });
  const pct = t => (L === 'en' ? String(t).replace(/^%(.*)/, '$1%') : t);
  function detail(i) {
    const v = { ...i.v };
    if (['statFlip', 'stat', 'statAdj', 'oneTail', 'statOk'].includes(i.type)) v.calc = v.calc < 0.001 ? `p < ${num(0.001, 3)}` : `p = ${num(v.calc, 3)}`;
    else if (i.type.startsWith('eta')) v.calc = num(v.calc, v.d);
    else if (i.type.startsWith('pct') && v.calc !== undefined) v.calc = num(v.calc, Math.max(v.d, Math.abs(v.calc - Math.round(v.calc)) < 1e-9 ? 0 : Math.min(v.d + 1, 2)));
    if (v.top) v.top = num(v.top, 1);
    if (i.cat === 'abs') { v.n = pct(v.n); v.near = pct(v.near); }
    return fill(i.level === 'ok' ? C.oks[i.type] : C.kinds[i.type][1], v);
  }
  const findings = () => result.items.filter(i => i.level !== 'ok'), shown = () => findings().filter(i => !S.off.includes(i.cat));
  const skipped = i => S.skip.includes(i.key), chosen = () => shown().filter(i => !skipped(i));
  // Bulgunun iki yanından biraz metin
  function around(i, room = 32) {
    const t = S.text, flat = x => x.replace(/\s+/g, ' ');
    let a = Math.max(0, i.s - room), z = Math.min(t.length, i.e + room / 2);
    const gapA = t.lastIndexOf('\n', i.s - 1), gapZ = t.indexOf('\n', i.e);
    if (gapA >= a) a = gapA + 1; else if (a) a += t.slice(a, i.s).search(/\s|$/);
    if (gapZ >= 0 && gapZ < z) z = gapZ; else if (z < t.length) z = i.e + Math.max(0, t.slice(i.e, z).search(/\s\S*$/));
    const mid = flat(t.slice(i.s, i.e));
    return [(a > 0 && gapA < a - 1 ? '…' : '') + flat(t.slice(a, i.s)), mid.length > 170 ? `${mid.slice(0, 100)} … ${mid.slice(-60)}` : mid, flat(t.slice(i.e, z)) + (z < t.length && z !== gapZ ? '…' : '')];
  }

  /* ---------- Metin ---------- */
  const view = h('div', { className: 'ns-view', tabIndex: 0, role: 'region', 'aria-label': U.text });
  function drawView() {
    const marks = shown(), cuts = [...new Set([0, S.text.length, ...marks.flatMap(i => [i.s, i.e])])].sort((a, b) => a - b), frag = document.createDocumentFragment();
    let live = [], k = 0;
    for (let n = 0; n < cuts.length - 1; n++) {
      live = live.filter(i => i.e > cuts[n]);
      while (k < marks.length && marks[k].s <= cuts[n]) live.push(marks[k++]);
      const text = S.text.slice(cuts[n], cuts[n + 1]);
      if (!live.length) { frag.append(text); continue; }
      const on = live.filter(i => !skipped(i)).sort((a, b) => (a.level === b.level ? a.e - a.s - (b.e - b.s) : a.level === 'bad' ? -1 : 1));
      const el = h('span', { className: `ns-m ${on.length ? `ns-${on[0].level}` : 'ns-m--off'}` }, text);
      el.items = [...on, ...live.filter(skipped)];
      frag.append(el);
    }
    view.replaceChildren(frag);
    outline();
  }
  function outline() { for (const el of view.children) el.classList.toggle('ns-m--now', Boolean(current && el.items.includes(current))); }
  function goText(i) {
    current = i;
    outline();
    const el = [...view.children].find(x => x.items.includes(i));
    if (!el) return;
    view.scrollTo({ top: el.offsetTop - view.clientHeight / 3 });
    view.scrollIntoView({ block: 'center', behavior: calm() });
  }
  view.addEventListener('click', e => {
    const el = e.target.closest('.ns-m');
    if (!el || !getSelection().isCollapsed) return;
    const at = el.items.indexOf(current);
    current = el.items[(at + 1) % el.items.length];
    outline();
    open.add(C.kinds[current.type][0]);
    drawFindings();
    const row = [...groups.querySelectorAll('.ns-row')].find(r => r.item === current);
    if (row) { row.scrollIntoView({ block: 'center', behavior: calm() }); row.firstChild.focus({ preventScroll: true }); }
  });

  const input = h('textarea', { className: 'ns-input', placeholder: U.ph, spellcheck: false, 'aria-label': U.text, on: {
    input: () => { S.text = input.value; save(); tools(); },
    paste: () => { const fresh = !input.value.trim(); setTimeout(() => { S.text = input.value; if (fresh && S.text.trim()) check(); }, 0); }
  } });
  input.value = S.text;
  function check() {
    if (!S.text.trim()) { toast(U.empty); input.focus(); return; }
    S.view = true;
    current = null;
    open.clear();
    result = R.analyze(S.text);
    const keys = new Set(result.items.map(i => i.key));
    S.skip = S.skip.filter(k => keys.has(k));
    all();
  }
  function edit() {
    S.view = false;
    input.value = S.text;
    all();
    input.focus({ preventScroll: true });
  }
  let sure = 0;
  const checkBtn = button(U.check, check, true), editBtn = button(U.edit, edit), fileBtn = button(U.upload, () => picker.click());
  const sampleBtn = button(U.sample, () => { S.text = input.value = C.sample; check(); });
  const clearBtn = button(U.clear, () => {
    if (!sure) { clearBtn.textContent = U.clearSure; sure = setTimeout(() => { sure = 0; clearBtn.textContent = U.clear; }, 4000); return; }
    clearTimeout(sure);
    sure = 0;
    clearBtn.textContent = U.clear;
    S = { ...S, text: '', skip: [] };
    result = { items: [], abstracts: [] };
    edit();
    toast(U.cleared);
  });
  function tools() {
    input.hidden = checkBtn.hidden = fileBtn.hidden = S.view;
    view.hidden = editBtn.hidden = !S.view;
    sampleBtn.hidden = S.view || Boolean(S.text.trim());
    clearBtn.hidden = !S.text;
  }

  /* Dosya: .docx içinden paragraflar ve tablo satırları alınır, dosya tarayıcıdan çıkmaz */
  const picker = h('input', { type: 'file', accept: '.docx,.txt,.md,text/plain', hidden: true, on: { change: async () => {
    const file = picker.files[0];
    picker.value = '';
    if (!file) return;
    try {
      const text = /\.docx$/i.test(file.name) ? await readDocx(file) : /\.(txt|md|markdown)$/i.test(file.name) || file.type === 'text/plain' ? await file.text() : null;
      if (text === null) return toast(U.fileBad);
      if (!text.trim()) return toast(U.fileEmpty);
      S.text = input.value = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
      check();
    } catch { toast(U.fileBad); }
  } } });
  async function readDocx(file) {
    if (!window.JSZip) await new Promise((res, rej) => document.head.append(h('script', { src: 'app-okuyucu-jszip.min.js', on: { load: res, error: rej } })));
    const zip = await window.JSZip.loadAsync(file);
    const xml = new DOMParser().parseFromString(await zip.file('word/document.xml').async('string'), 'application/xml');
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const kids = (el, name) => [...el.children].filter(x => x.namespaceURI === W && x.localName === name);
    function inline(el) {
      let out = '';
      for (const x of el.children) {
        if (['Fallback', 'del', 'pPr', 'rPr', 'instrText', 'moveFrom'].includes(x.localName)) continue; // silinmiş metin alınmaz
        if (x.localName === 't') out += x.textContent;
        else if (x.localName === 'tab') out += ' ';
        else if (x.localName === 'br' || x.localName === 'cr') out += '\n';
        else if (x.localName === 'noBreakHyphen') out += '-';
        else out += inline(x);
      }
      return out;
    }
    function blocks(el, out) {
      for (const x of el.children) {
        if (x.namespaceURI !== W) continue;
        if (x.localName === 'p') out.push(inline(x).trim());
        else if (x.localName === 'tbl') out.push(kids(x, 'tr').map(r => kids(r, 'tc').map(c => blocks(c, []).filter(Boolean).join(' ').replace(/\s+/g, ' ')).join('\t')).join('\n'));
        else if (['sdt', 'sdtContent', 'ins'].includes(x.localName)) blocks(x, out);
      }
      return out;
    }
    return blocks(xml.getElementsByTagNameNS(W, 'body')[0], []).filter(Boolean).join('\n\n');
  }

  /* ---------- Bulgu listesi ---------- */
  const summary = h('p', { className: 'ys-progress', role: 'status' }), extra = h('p', { className: 'ys-help' }), groups = h('div', { className: 'ns-groups' }), filters = h('div', { className: 'ys-chips', role: 'group', 'aria-label': U.filter });
  const filterBox = h('div', { className: 'ys-field' }, h('small', {}, U.filterHelp), filters);
  const quote = i => { const [a, b, c] = around(i); return h('q', {}, a, h('b', {}, b), c); };
  function row(i) {
    const off = skipped(i);
    const el = h('li', { className: 'ns-row' + (off ? ' ns-row--off' : '') },
      h('button', { type: 'button', className: 'ns-row__text', title: U.go, on: { click: () => goText(i) } }, quote(i), h('span', {}, detail(i))),
      h('button', { type: 'button', className: 'ys-chip', 'aria-pressed': String(off), on: { click: () => {
        S.skip = off ? S.skip.filter(k => k !== i.key) : [...S.skip, i.key];
        save(); drawView(); drawFindings(); drawPrompt();
        [...groups.querySelectorAll('.ns-row')].find(r => r.item === i)?.querySelector('.ys-chip').focus({ preventScroll: true });
      } } }, off ? U.undo : U.done));
    el.item = i;
    return el;
  }
  function drawFindings() {
    const by = new Map();
    for (const i of shown()) { const g = C.kinds[i.type][0]; by.set(g, [...(by.get(g) || []), i]); }
    const level = is => (is.some(i => i.level === 'bad') ? 0 : 1);
    const list = [...by].sort((a, b) => level(a[1]) - level(b[1]) || ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]));
    groups.replaceChildren(...list.map(([g, is]) => {
      const lev = level(is) ? 'look' : 'bad', few = open.has(g) || is.length <= 6 ? is : is.slice(0, 5);
      return h('div', { className: `ns-group ns-${lev}` },
        h('h3', {}, h('span', { className: 'ns-key', role: 'img', 'aria-label': U[lev], title: U[lev] }), C.groups[g][0]), h('p', {}, C.groups[g][1]),
        h('ul', { className: 'ns-rows' }, ...few.map(row)),
        few.length < is.length ? h('button', { type: 'button', className: 'ys-link', on: { click: () => { open.add(g); drawFindings(); } } }, fill(U.more, { n: is.length - few.length })) : null);
    }));
  }
  const okList = h('ul', { className: 'ns-rows' }), okTitle = h('summary', {}), okMore = h('p', { className: 'ys-help' }, fill(U.okMore, { n: 200 }));
  const okBox = h('details', { className: 'ns-ok', on: { toggle: () => { if (okBox.open) drawOk(); } } }, okTitle, h('p', { className: 'ys-help' }, U.okHelp), okList, okMore);
  const fine = () => result.items.filter(i => i.level === 'ok');
  function drawOk() {
    okList.replaceChildren(...fine().slice(0, 200).map(i => h('li', { className: 'ns-row' }, h('div', { className: 'ns-row__text' }, quote(i), h('span', {}, detail(i))))));
    okMore.hidden = fine().length <= 200;
  }
  function drawSummary() {
    const f = findings(), n = l => f.filter(i => i.level === l).length, ok = fine().length;
    summary.textContent = !S.view ? U.idle : f.length ? fill(U.summary, { b: n('bad'), l: n('look'), o: ok }) : ok ? fill(U.clean, { o: ok }) : U.nothing;
    const seen = result.abstracts.reduce((a, x) => a + x.seen, 0), miss = result.abstracts.reduce((a, x) => a + x.missing, 0);
    const lines = !S.view ? [] : [seen ? fill(miss ? U.absSome : U.absOk, { n: seen, m: miss }) : result.hasAbstract ? (result.abstracts.length ? '' : U.shortBody) : U.noAbs, result.refs ? U.refs : ''];
    extra.textContent = lines.filter(Boolean).join(' ');
    extra.hidden = !extra.textContent;
    const cats = CATS.filter(c => f.some(i => i.cat === c));
    filterBox.hidden = !S.view || cats.length < 2;
    filters.replaceChildren(...cats.map((cat, k) => h('button', { type: 'button', className: 'ns-filter', 'aria-pressed': String(!S.off.includes(cat)), on: { click: () => {
      S.off = S.off.includes(cat) ? S.off.filter(x => x !== cat) : [...S.off, cat];
      all();
      filters.children[k].focus();
    } } }, C.cats[cat], h('b', {}, String(f.filter(i => i.cat === cat).length)))));
    okBox.hidden = !S.view || !ok;
    okTitle.textContent = fill(U.okTitle, { n: ok });
    if (okBox.open) drawOk();
  }

  /* ---------- Prompt ---------- */
  function buildPrompt() {
    if (!S.view || !S.text.trim()) return '';
    const is = chosen(), full = S.mode === 'full';
    if (!full && !is.length) return '';
    const list = is.map((i, n) => { const [g] = C.kinds[i.type], d = detail(i); return `${n + 1}. "${around(i, 60).join('')}"\n   ${C.groups[g][0]}.${d ? ` ${d}` : ''}`; }).join('\n');
    const jobs = [...(is.length ? [P.jobFound] : []), ...(full ? P.jobFull : [])];
    return [P.head, P.intro, P.found, list || P.none, P.job, jobs.map((j, n) => `${n + 1}. ${j}`).join('\n'), P.rules, P.list.map(x => `- ${x}`).join('\n'), P.out, P.outText,
      ...(full ? [P.text, P.note, '=====', S.text.trim(), '====='] : [])].join('\n\n') + '\n';
  }
  const preview = h('pre', { className: 'ys-preview', tabIndex: 0, 'aria-label': U.prompt }), count = h('p', { className: 'ys-progress' }), copyBtn = button(U.copy, copy, true);
  const modes = h('div', { className: 'ys-chips', role: 'group', 'aria-label': U.mode }, ...[['full', U.full], ['part', U.part]].map(([v, t]) => h('button', { type: 'button', className: 'ys-chip', value: v, on: { click: () => { S.mode = v; save(); drawPrompt(); } } }, t)));
  function drawPrompt() {
    const text = buildPrompt();
    for (const b of modes.children) b.setAttribute('aria-pressed', String(b.value === S.mode));
    preview.textContent = text || U.noPrompt;
    count.hidden = !S.view;
    count.textContent = fill(U.selected, { n: chosen().length });
    copyBtn.disabled = !text;
  }
  async function copy() {
    let ok = true;
    try { await navigator.clipboard.writeText(buildPrompt()); }
    catch {
      const range = document.createRange();
      range.selectNodeContents(preview);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      ok = document.execCommand('copy');
    }
    toast(ok ? U.copied : U.copyFail);
  }
  const toastBox = h('div', { className: 'ys-toast', role: 'status', hidden: true });
  let toastTimer = 0;
  function toast(text) {
    toastBox.textContent = text;
    toastBox.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastBox.hidden = true; }, 2600);
  }

  /* ---------- Sayfa ---------- */
  const note = h('p', { className: 'ys-help' }, U.privacy);
  const section = (id, label, ...kids) => h('section', { className: 'pub-year', 'aria-labelledby': `ns-${id}` },
    h('header', { className: 'pub-year__header' }, h('h2', { className: 'pub-year__label', id: `ns-${id}` }, label)), h('div', { className: 'ys-body' }, ...kids));
  function all() {
    save(); tools(); drawSummary(); drawPrompt();
    groups.hidden = !S.view;
    if (S.view) { drawView(); drawFindings(); }
  }
  const app = document.getElementById('ys-app');
  app.classList.add('ns-app');
  app.replaceChildren(
    h('p', { className: 'ys-notice' }, U.limits),
    section('text', U.text, input, view, h('div', { className: 'ys-actions' }, checkBtn, editBtn, fileBtn, sampleBtn, clearBtn), picker, note),
    section('found', U.found, summary, extra, filterBox, groups, okBox),
    section('prompt', U.prompt, h('div', { className: 'ys-field' }, h('span', {}, U.mode), modes), count, h('p', { className: 'ys-help' }, U.promptHelp), preview, h('div', { className: 'ys-actions' }, copyBtn))
  );
  document.body.append(toastBox);
  if (S.view && S.text.trim()) check(); else { S.view = false; all(); }
})();
