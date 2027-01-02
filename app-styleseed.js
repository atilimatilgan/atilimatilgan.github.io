/* StyleSeed: metindeki üslup işaretlerini renkli gösterir, seçilenleri yapay zekâya verilecek prompta çevirir.
   Kurallar: app-styleseed-rules.js, metinler: app-styleseed-content.js, ortak stiller: app-yourseed.css */
(() => {
  const L = document.documentElement.lang === 'tr' ? 'tr' : 'en';
  const C = window.SS_CONTENT[L], U = C.ui, P = C.prompt, R = window.SS_RULES;
  const KEY = 'styleseed:v1', UNDER = ['long', 'rhythm'];

  const blank = () => ({ text: '', lang: 'auto', limit: 0, off: [], skip: [], mode: 'full', view: false });
  let S = blank();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved === 'object') S = { ...S, ...saved };
  } catch { /* bozuk kayıt: boş başla */ }
  let saveOk = true;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); saveOk = true; } catch { saveOk = false; }
    note.textContent = saveOk ? U.privacy : U.saveFail;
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
  const fill = (text, map) => text.replace(/{(\w+)}/g, (_, k) => map[k] ?? '');
  const button = (text, click, main) => h('button', { type: 'button', className: 'ys-btn' + (main ? ' ys-btn--main' : ''), on: { click } }, text);

  /* ---------- Durum ---------- */
  let result = { lang: L, limit: 0, sentences: [], marks: [], blocks: [] }, current = null;
  const shown = () => result.marks.filter(m => !S.off.includes(m.cat));
  const skipped = m => S.skip.includes(m.key);
  const chosen = () => shown().filter(m => !skipped(m));
  function run() { result = R.analyze(S.text, { lang: S.lang, limit: S.limit }); current = null; }

  /* ---------- Prompt ---------- */
  function buildPrompt() {
    const marks = chosen();
    if (!marks.length) return '';
    marks.forEach((m, i) => { m.no = i + 1; });
    const byWhy = new Map();
    for (const m of marks) byWhy.set(m.why, [...(byWhy.get(m.why) || []), m]);
    const list = [...byWhy].map(([why, ms]) => `- ${ms.map(m => m.no + (m.sug ? ` (${P.suggestion}: ${m.sug})` : '')).join(', ')}: ${C.why[why][1]}`);
    const part = S.mode === 'part';
    const body = part
      ? R.passages(result, marks).map(p => R.tagged(S.text, marks, p.s, p.e)).join('\n\n[...]\n\n')
      : R.tagged(S.text, marks, 0, S.text.length).trim();
    const out = part ? [P.outPart, ...P.outList.slice(1)] : P.outList;
    return [
      P.head, P.intro + (part ? ' ' + P.introPart : ''),
      P.rules, P.list.map(r => '- ' + fill(r, { dil: C.langName[result.lang] })).join('\n'),
      P.marks, list.join('\n'),
      P.out, out.map((r, i) => `${i + 1}. ${r}`).join('\n'),
      P.text, P.textNote, body
    ].join('\n\n') + '\n';
  }

  /* ---------- İşaretli görünüm ---------- */
  const view = h('div', { className: 'ss-view', role: 'group', 'aria-label': U.text });
  function drawView() {
    const marks = shown(), cuts = new Set([0, S.text.length]);
    if (result.cut) cuts.add(result.cut);
    const starts = new Map(), ends = new Map();
    const put = (map, at, m) => map.set(at, [...(map.get(at) || []), m]);
    for (const m of marks) for (const [a, z] of m.ranges) { cuts.add(a); cuts.add(z); put(starts, a, m); put(ends, z, m); }
    const at = [...cuts].sort((a, b) => a - b), frag = document.createDocumentFragment();
    let live = [];
    const named = new Set();
    for (let i = 0; i < at.length - 1; i++) {
      for (const m of ends.get(at[i]) || []) live.splice(live.indexOf(m), 1);
      live = [...live, ...(starts.get(at[i]) || [])];
      const text = S.text.slice(at[i], at[i + 1]);
      if (!live.length) { frag.append(result.cut && at[i] >= result.cut ? h('span', { className: 'ss-cut' }, text) : text); continue; }
      const on = live.filter(m => !skipped(m));
      const under = on.find(m => m.cat === 'long') || on.find(m => m.cat === 'rhythm');
      const size = m => Math.min(...m.ranges.map(([a, z]) => z - a));
      const fills = on.filter(m => !UNDER.includes(m.cat)).sort((a, b) => size(a) - size(b));
      const top = fills[0] || under || live[0];
      const el = h('span', { className: 'ss-m' + (fills[0] ? ` ss-m--fill ss-c-${fills[0].cat}` : '') + (under ? ' ss-m--under' : '') + (on.length ? '' : ' ss-m--off') }, text);
      if (under) el.style.setProperty('--u', `var(--${under.cat})`);
      el.marks = [...new Set([...fills, ...live])];
      if (!named.has(top)) {
        named.add(top);
        el.tabIndex = 0;
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', `${text.trim()} (${C.cats[top.cat]})`);
      }
      frag.append(el);
    }
    view.replaceChildren(frag);
    outline();
  }
  const spans = m => [...view.children].filter(el => el.marks && el.marks.includes(m));
  function outline() { for (const el of view.children) el.classList.toggle('ss-m--now', Boolean(current && el.marks && el.marks.includes(current))); }
  const calm = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  function pick(m, scroll) {
    current = m;
    outline();
    drawBar();
    if (scroll && m) spans(m)[0]?.scrollIntoView({ block: 'center', behavior: calm() });
  }
  function hit(el) {
    if (!el || !el.marks) return;
    // Aynı yerde birden çok işaret varsa her dokunuş sıradakine geçer
    const i = el.marks.indexOf(current);
    pick(el.marks[(i + 1) % el.marks.length]);
  }
  view.addEventListener('click', e => { if (getSelection().isCollapsed) hit(e.target.closest('.ss-m')); });
  view.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(e.target.closest('.ss-m')); } });

  /* ---------- Metin bölümü ---------- */
  const input = h('textarea', { className: 'ss-input', id: 'ss-input', placeholder: U.ph, spellcheck: false, 'aria-label': U.text, on: {
    input: () => { S.text = input.value; save(); drawBar(); tools(); },
    paste: () => { const fresh = !input.value.trim(); setTimeout(() => { S.text = input.value; if (fresh && S.text.trim()) check(); }, 0); }
  } });
  input.value = S.text;
  function check() {
    if (!S.text.trim()) { toast(U.empty); input.focus(); return; }
    S.view = true;
    run();
    all();
  }
  function edit() {
    S.view = false;
    current = null;
    input.value = S.text;
    all();
    input.focus({ preventScroll: true });
  }
  const filters = h('div', { className: 'ys-chips', role: 'group', 'aria-label': U.filter });
  function drawFilters() {
    filters.replaceChildren(...R.CATS.map(cat => h('button', {
      type: 'button', className: `ss-filter ss-c-${cat}`, 'aria-pressed': String(!S.off.includes(cat)),
      on: { click: () => {
        S.off = S.off.includes(cat) ? S.off.filter(x => x !== cat) : [...S.off, cat];
        if (current && S.off.includes(current.cat)) current = null;
        all();
        filters.children[R.CATS.indexOf(cat)].focus();
      } }
    }, h('span', { className: 'ss-key' + (UNDER.includes(cat) ? ' ss-key--under' : '') }), C.cats[cat], h('b', {}, String(result.marks.filter(m => m.cat === cat).length)))));
  }
  const filterBox = h('div', { className: 'ys-field' }, h('small', {}, U.filterHelp), filters);
  const info = h('p', { className: 'ys-help', role: 'status' });
  const note = h('p', { className: 'ys-help' }, U.privacy);

  const choice = (label, options, get, set) => {
    const row = h('div', { className: 'ys-chips', role: 'group', 'aria-label': label });
    const draw = () => [...row.children].forEach((b, i) => b.setAttribute('aria-pressed', String(get() === options[i][0])));
    row.append(...options.map(([v, text]) => h('button', { type: 'button', className: 'ys-chip', on: { click: () => { set(v); all(); } } }, text)));
    return { el: h('div', { className: 'ys-field' }, h('span', {}, label), row), draw };
  };
  const rerun = () => { if (S.view) run(); };
  const langRow = choice(U.textLang, [['auto', U.auto], ['tr', 'Türkçe'], ['en', 'English']], () => S.lang, v => { S.lang = v; rerun(); });
  const limitRow = choice(`${U.limit} (${U.words})`, [[0, U.auto], [20, '20'], [25, '25'], [30, '30'], [35, '35'], [40, '40']], () => S.limit, v => { S.limit = v; rerun(); });
  const modeRow = choice(U.mode, [['full', U.full], ['part', U.part]], () => S.mode, v => { S.mode = v; });

  const checkBtn = button(U.check, check, true), editBtn = button(U.edit, edit);
  const sampleBtn = button(U.sample, () => { S.text = input.value = C.sample; check(); });
  let sure = 0;
  const clearBtn = button(U.clear, () => {
    if (!sure) { clearBtn.textContent = U.clearSure; sure = setTimeout(() => { sure = 0; clearBtn.textContent = U.clear; }, 4000); return; }
    clearTimeout(sure);
    sure = 0;
    clearBtn.textContent = U.clear;
    S = { ...S, text: '', skip: [], view: false };
    run();
    edit();
    toast(U.cleared);
  });
  function tools() {
    input.hidden = checkBtn.hidden = S.view;
    view.hidden = filterBox.hidden = editBtn.hidden = info.hidden = !S.view;
    sampleBtn.hidden = S.view || Boolean(S.text.trim());
    clearBtn.hidden = !S.text;
    rhythm.hidden = !S.view || !result.sentences.length;
  }

  /* ---------- Ritim ---------- */
  const stats = h('div', { className: 'ss-stats' }), bars = h('div', { className: 'ss-bars' }), caption = h('p', { className: 'ss-caption', role: 'status' });
  function drawRhythm() {
    const ns = result.sentences.map(s => s.words.length);
    if (!ns.length) return;
    const top = Math.max(...ns, result.limit), stat = (b, t) => h('span', {}, h('b', {}, b), t);
    stats.replaceChildren(stat(String(ns.length), U.sentences), stat(String(Math.round(ns.reduce((a, b) => a + b, 0) / ns.length)), U.mean), stat(`${Math.min(...ns)}-${Math.max(...ns)}`, U.range));
    caption.textContent = U.rhythmHelp;
    bars.replaceChildren(...result.sentences.map((s, i) => {
      const long = ns[i] > result.limit, text = S.text.slice(s.s, s.e).replace(/\s+/g, ' ');
      const label = `${U.sentence} ${i + 1}: ${ns[i]} ${U.words}${long ? ` (${U.over})` : ''}`;
      const say = () => { caption.textContent = `${label}. ${text.length > 90 ? text.slice(0, 90) + '…' : text}`; };
      const bar = h('i');
      bar.style.height = `${(ns[i] / top) * 100}%`;
      return h('button', { type: 'button', className: 'ss-bar' + (long ? ' ss-bar--long' : ''), 'aria-label': label, tabIndex: i ? -1 : 0, on: { pointerenter: say, focus: say, click: () => goSentence(s) } }, bar);
    }));
  }
  bars.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) { e.preventDefault(); bars.children[[...bars.children].indexOf(document.activeElement) + step]?.focus(); }
  });
  function goSentence(s) {
    const range = document.createRange(), walk = document.createTreeWalker(view, NodeFilter.SHOW_TEXT);
    let pos = 0, node, open = false;
    while ((node = walk.nextNode())) {
      if (!open && s.s < pos + node.length) { range.setStart(node, s.s - pos); open = true; }
      if (open && s.e <= pos + node.length) { range.setEnd(node, s.e - pos); break; }
      pos += node.length;
    }
    window.scrollTo({ top: range.getBoundingClientRect().top + scrollY - innerHeight / 3, behavior: calm() });
    getSelection().removeAllRanges();
    getSelection().addRange(range);
  }

  /* ---------- Alt çubuk ---------- */
  const barTitle = h('strong', { role: 'status' }), barText = h('span', { className: 'ys-bar__text' });
  const move = step => {
    const ms = shown(), i = ms.indexOf(current);
    if (ms.length) pick(ms[current ? (i + step + ms.length) % ms.length : step > 0 ? 0 : ms.length - 1], true);
  };
  const prev = h('button', { type: 'button', className: 'ss-nav', 'aria-label': U.prev, title: U.prev, on: { click: () => move(-1) } }, '‹');
  const next = h('button', { type: 'button', className: 'ss-nav', 'aria-label': U.next, title: U.next, on: { click: () => move(1) } }, '›');
  const skipBtn = button('', () => {
    const k = current.key;
    S.skip = skipped(current) ? S.skip.filter(x => x !== k) : [...S.skip, k];
    save(); drawView(); drawBar(); drawPrompt();
  });
  const barMain = button('', () => (S.view ? copy() : check()), true);
  const bar = h('div', { className: 'ys-bar ys-bar--message ss-bottom ss-app' }, h('div', { className: 'ys-bar__in' }, prev, next, h('div', { className: 'ys-bar__info' }, barTitle, barText), skipBtn, barMain));
  function drawBar() {
    const ms = shown(), m = current;
    prev.hidden = next.hidden = !S.view || !ms.length;
    skipBtn.hidden = !m;
    barMain.textContent = S.view ? U.copy : U.check;
    barMain.disabled = S.view ? !chosen().length : !S.text.trim();
    if (!m) {
      barTitle.textContent = !S.view ? U.editing : ms.length ? U.idle : result.marks.length ? U.noneOn : U.none;
      barText.textContent = S.view && ms.length ? U.idleText : '';
      return;
    }
    barTitle.replaceChildren(h('span', { className: `ss-bar-key ss-c-${m.cat}` }), `${C.cats[m.cat]} (${ms.indexOf(m) + 1}/${ms.length})`);
    barText.textContent = fill(C.why[m.why][0], m) + (m.sug ? ` ${U.sug}: ${m.sug}` : '') + (skipped(m) ? ` ${U.skipped}.` : '');
    skipBtn.textContent = skipped(m) ? U.keep : U.skip;
  }

  /* ---------- Prompt bölümü ---------- */
  const preview = h('pre', { className: 'ys-preview', tabIndex: 0, 'aria-label': U.prompt }), count = h('p', { className: 'ys-progress' });
  const copyBtn = button(U.copy, copy, true);
  function drawPrompt() {
    const text = S.view ? buildPrompt() : '';
    preview.textContent = text || U.nothing;
    count.textContent = S.view ? fill(U.selected, { n: chosen().length }) : '';
    count.hidden = !S.view;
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
  function section(id, label, ...kids) {
    return h('section', { className: 'pub-year', 'aria-labelledby': `ss-${id}` },
      h('header', { className: 'pub-year__header' }, h('h2', { className: 'pub-year__label', id: `ss-${id}` }, label)),
      h('div', { className: 'ys-body' }, ...kids));
  }
  const rhythm = section('rhythm', U.rhythm, stats, bars, caption);
  function all() {
    save();
    tools();
    langRow.draw(); limitRow.draw(); modeRow.draw();
    if (S.view) { drawFilters(); drawView(); drawRhythm(); info.textContent = result.cut ? U.cut : ''; info.hidden = !result.cut; }
    drawBar();
    drawPrompt();
  }
  const app = document.getElementById('ys-app');
  app.classList.add('ss-app');
  app.replaceChildren(
    h('p', { className: 'ys-notice' }, U.limits),
    section('text', U.text, filterBox, input, view, info, h('div', { className: 'ys-actions' }, checkBtn, editBtn, sampleBtn, clearBtn), note, langRow.el, limitRow.el),
    rhythm,
    section('prompt', U.prompt, modeRow.el, count, h('p', { className: 'ys-help' }, U.promptHelp), preview, h('div', { className: 'ys-actions' }, copyBtn))
  );
  document.body.append(bar, toastBox);
  if (S.view && S.text.trim()) run(); else S.view = false;
  all();
})();
