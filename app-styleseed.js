/* StyleSeed: metindeki üslup işaretlerini renkli gösterir, seçilenleri yapay zekâya verilecek prompta çevirir.
   Kurallar: app-styleseed-rules.js, metinler: app-styleseed-content.js, ortak stiller: app-yourseed.css */
(() => {
  const L = document.documentElement.lang === 'tr' ? 'tr' : 'en';
  const C = window.SS_CONTENT[L], U = C.ui, P = C.prompt, R = window.SS_RULES;
  const W = C.whole, Y = window.YS_RULES[L];
  const KEY = 'styleseed:v1', UNDER = ['long', 'rhythm'];

  const blank = () => ({ text: '', lang: 'auto', limit: 0, off: [], skip: [], mode: 'full', task: 'marks', fields: {}, view: false });
  let S = blank();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved === 'object') S = { ...S, ...saved };
  } catch { /* bozuk kayıt: boş başla */ }
  // YourSeed'in kaldırılan metin düzeltme sekmesinde kalan metin
  const YS_KEY = 'yourseed:v1';
  function leftover() {
    try { const o = JSON.parse(localStorage.getItem(YS_KEY)); return o && o.answers && (o.answers['tone.text'] || '').trim() ? o : null; } catch { return null; }
  }
  function bring() {
    const o = leftover();
    if (!o) return false;
    const f = o.fields || {}, pickField = k => (typeof f[k] === 'string' ? f[k] : '');
    S.text = o.answers['tone.text'];
    S.task = ['rewrite', 'correct', 'shorten'].includes(o.task) ? o.task : 'rewrite';
    S.fields = { ...Object.fromEntries(['type', 'field', 'terms', 'refs', 'skills'].map(k => [k, pickField(k)])), target: pickField('lang') || C.langName.en };
    S.view = true;
    try { // yeni kayıt yazılmadan eskisini silme
      localStorage.setItem(KEY, JSON.stringify(S));
      delete o.answers['tone.text'];
      localStorage.setItem(YS_KEY, JSON.stringify(o));
    } catch { /* kaydedilemezse metin iki yerde de kalır */ }
    return true;
  }
  const broughtNow = !S.text.trim() && bring();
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
  const fillY = (text, map) => text.replace(/{{(\w+)}}/g, (_, k) => map[k] ?? '');
  const val = id => (S.fields[id] || '').trim();
  // Hazır odyoloji terimleri İngilizcedir; yalnızca çıkacak metin İngilizceyse eklenir
  const toEnglish = () => (S.task !== 'correct' && val('target') ? /^(en|ing|İng)/i.test(val('target')) : result.lang === 'en');
  const isAudiology = () => toEnglish() && /odyolo|audiolog/i.test(val('field'));
  const button = (text, click, main) => h('button', { type: 'button', className: 'ys-btn' + (main ? ' ys-btn--main' : ''), on: { click } }, text);

  /* ---------- Durum ---------- */
  let result = { lang: L, limit: 0, sentences: [], marks: [], blocks: [] }, current = null;
  const shown = () => result.marks.filter(m => !S.off.includes(m.cat));
  const skipped = m => S.skip.includes(m.key);
  const chosen = () => shown().filter(m => !skipped(m));
  function run() { result = R.analyze(S.text, { lang: S.lang, limit: S.limit }); current = null; }

  /* ---------- Prompt ---------- */
  function markList(marks) {
    marks.forEach((m, i) => { m.no = i + 1; });
    const byWhy = new Map();
    for (const m of marks) byWhy.set(m.why, [...(byWhy.get(m.why) || []), m]);
    return [...byWhy].map(([why, ms]) => `- ${ms.map(m => m.no + (m.sug ? ` (${P.suggestion}: ${m.sug})` : '')).join(', ')}: ${C.why[why][1]}`).join('\n');
  }
  function termBlock() {
    const terms = val('terms');
    if (isAudiology()) return Y.audiology + (terms ? '\n' + fillY(W.extraTerms, { t: terms }) : '');
    if (!val('field') && !terms) return '';
    return fillY(W.fieldTerms, { alan: val('field') || W.none, terimler: terms ? fillY(W.useTerms, { t: terms }) : '' });
  }
  // Metnin tamamı: baştan yaz, kısalt, yalnızca düzelt
  function wholePrompt() {
    const correct = S.task === 'correct', skills = val('skills'), target = val('target');
    const marks = correct ? [] : chosen(), list = markList(marks);
    const map = { dil: target || W.sameLang, tur: val('type') || U.typeDefault, kaynak: val('refs') || U.refsDefault };
    const trEn = !correct && !skills && result.lang === 'tr' && toEnglish();
    return [
      W.head, correct ? '' : fillY(W.intro, map), W[S.task], skills ? fillY(W.skills, { b: skills }) : '',
      W.content, Y.meaning,
      skills || correct ? '' : W.style + '\n\n' + fillY(Y.style, map), termBlock(), trEn ? Y.trEn : '',
      list ? [W.marks, W.marksText, list].join('\n\n') : '',
      W.delivery, W.text, W.note, '=====', R.tagged(S.text, marks, 0, S.text.length).trim(), '====='
    ].filter(Boolean).join('\n\n') + '\n';
  }
  function buildPrompt() {
    if (!S.text.trim()) return '';
    return S.task === 'marks' ? marksPrompt() : wholePrompt();
  }
  function marksPrompt() {
    const marks = chosen();
    if (!marks.length) return '';
    const list = markList(marks);
    const part = S.mode === 'part';
    const body = part
      ? R.passages(result, marks).map(p => R.tagged(S.text, marks, p.s, p.e)).join('\n\n[...]\n\n')
      : R.tagged(S.text, marks, 0, S.text.length).trim();
    const out = part ? [P.outPart, ...P.outList.slice(1)] : P.outList;
    return [
      P.head, P.intro + (part ? ' ' + P.introPart : ''),
      P.rules, P.list.map(r => '- ' + fill(r, { dil: C.langName[result.lang] })).join('\n'),
      P.marks, list,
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
  const taskRow = choice(U.task, Object.entries(U.tasks), () => S.task, v => { S.task = v; });
  const modeRow = choice(U.mode, [['full', U.full], ['part', U.part]], () => S.mode, v => { S.mode = v; });

  const inputs = [];
  function field(id, label, ph, opts = {}) {
    const box = h('input', { type: 'text', id: `ss-f-${id}`, placeholder: ph, autocomplete: 'off', on: { input: e => { S.fields[id] = e.target.value; save(); drawFields(); drawPrompt(); } } });
    const help = opts.help ? h('small', {}, opts.help) : null;
    const el = h('label', { className: 'ys-field' + (opts.wide ? ' ys-field--wide' : '') }, h('span', {}, label), box, help);
    inputs.push(() => {
      if (box.value !== (S.fields[id] || '')) box.value = S.fields[id] || '';
      el.hidden = S.task === 'correct' && !opts.always;
      if (help && opts.when) help.hidden = !opts.when();
    });
    return el;
  }
  const fieldBox = h('div', { className: 'ys-fields' },
    field('target', U.target, U.targetPh), field('type', U.type, U.typeDefault),
    field('field', U.field, U.fieldPh, { always: true, help: U.audiologyOn, when: isAudiology }), field('terms', U.terms, U.termsPh, { always: true }),
    field('refs', U.refs, U.refsDefault), field('skills', U.skills, U.skillsPh, { always: true, help: U.skillsHelp, when: () => S.task !== 'correct' }));
  function drawFields() { fieldBox.hidden = S.task === 'marks'; inputs.forEach(f => f()); }
  const ysBtn = button(U.fromYs, () => { if (bring()) { input.value = S.text; run(); all(); toast(U.moved); } });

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
    ysBtn.hidden = S.view || Boolean(S.text.trim()) || !leftover();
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
    barMain.disabled = S.view ? !buildPrompt() : !S.text.trim();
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
    count.hidden = !S.view || S.task === 'correct';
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
    langRow.draw(); limitRow.draw(); modeRow.draw(); taskRow.draw();
    modeRow.el.hidden = S.task !== 'marks';
    drawFields();
    if (S.view) { drawFilters(); drawView(); drawRhythm(); info.textContent = result.cut ? U.cut : ''; info.hidden = !result.cut; }
    drawBar();
    drawPrompt();
  }
  const app = document.getElementById('ys-app');
  app.classList.add('ss-app');
  app.replaceChildren(
    h('p', { className: 'ys-notice' }, U.limits),
    section('text', U.text, filterBox, input, view, info, h('div', { className: 'ys-actions' }, checkBtn, editBtn, sampleBtn, ysBtn, clearBtn), note, langRow.el, limitRow.el),
    rhythm,
    section('prompt', U.prompt, taskRow.el, modeRow.el, fieldBox, count, h('p', { className: 'ys-help' }, U.promptHelp), preview, h('div', { className: 'ys-actions' }, copyBtn))
  );
  document.body.append(bar, toastBox);
  if (S.view && S.text.trim()) run(); else S.view = false;
  all();
  if (broughtNow) toast(U.moved);
})();
