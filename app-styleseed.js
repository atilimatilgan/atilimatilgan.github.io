/* StyleSeed: metindeki üslup işaretlerini renkli gösterir, seçilenleri yapay zekâya verilecek prompta çevirir.
   Kurallar: app-styleseed-rules.js, metinler: app-styleseed-content.js, ortak stiller: app-yourseed.css */
(() => {
  const L = document.documentElement.lang === 'tr' ? 'tr' : 'en';
  const C = window.SS_CONTENT[L], U = C.ui, P = C.prompt, R = window.SS_RULES, D = window.SS_READ;
  const W = C.whole, Y = window.YS_RULES[L];
  const KEY = 'styleseed:v1', UNDER = ['very', 'long', 'rhythm', 'hard'];

  const blank = () => ({ text: '', lang: 'auto', limit: 0, off: ['passive'], skip: [], hard: [], sort: 'text', metric: 'flesch', reader: 'paper', before: null, mode: 'full', task: 'marks', fields: {}, view: false });
  let S = blank();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved === 'object') S = { ...S, ...saved, off: saved.hard ? saved.off : [...(saved.off || []), 'passive'] }; // edilgen türü eski kayıtlarda kapalı başlar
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
  function run() { result = R.analyze(S.text, { lang: S.lang, limit: S.limit, reader: S.reader }); current = null; readParagraphs(); }

  /* ---------- Paragraflar ---------- */
  let pars = [];
  function readParagraphs() {
    const seen = {};
    pars = result.blocks.filter(b => !b.heading).map(b => {
      const ss = result.sentences.filter(s => s.block === b), sc = ss.length ? D.scores(ss, result.lang) : null;
      const k = S.text.slice(b.s, b.e).replace(/\s+/g, ' ').slice(0, 80);
      seen[k] = (seen[k] || 0) + 1;
      return { s: b.s, e: b.e, sc, key: `${k}|${seen[k]}` };
    }).filter(p => p.sc);
    addHard();
  }
  // Listeden seçilen paragraflar da öteki işaretler gibi davranır
  function addHard() {
    result.marks = result.marks.filter(m => m.cat !== 'hard').concat(pars.filter(p => S.hard.includes(p.key)).map(p => ({ cat: 'hard', why: 'hard', ranges: [[p.s, p.e]], wps: Math.round(p.sc.wps), key: `hard|${p.key}`, par: p })));
    result.marks.sort((a, b) => a.ranges[0][0] - b.ranges[0][0] || b.ranges[0][1] - a.ranges[0][1]);
  }
  function togglePar(p) {
    S.hard = S.hard.includes(p.key) ? S.hard.filter(k => k !== p.key) : [...S.hard, p.key];
    if (current && current.cat === 'hard') current = null;
    addHard();
    save(); drawView(); drawBar(); drawPars(); drawPrompt();
  }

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
    const correct = S.task === 'correct', plain = S.reader === 'patient', skills = val('skills'), target = val('target');
    const marks = correct ? [] : chosen(), list = markList(marks);
    const map = { dil: target || W.sameLang, tur: val('type') || U.types[S.reader] || U.typeDefault, kaynak: val('refs') || U.refsDefault };
    const trEn = !correct && !skills && result.lang === 'tr' && toEnglish();
    return [
      W.head, correct ? '' : fillY(plain ? W.plainIntro : W.intro, map), plain && S.task === 'rewrite' ? W.plainRewrite : W[S.task], correct ? '' : P.reader[S.reader], skills ? fillY(W.skills, { b: skills }) : '',
      W.content, Y.meaning,
      skills || correct ? '' : W.style + '\n\n' + (plain ? W.plainStyle : fillY(Y.style, map)), termBlock(), trEn ? Y.trEn : '',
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
    const out = [part ? P.outPart : P.outList[0], P.editor, ...P.outList.slice(1), ...(S.off.includes('term') ? [] : [P.terms])];
    return [
      P.head, P.intro + (part ? ' ' + P.introPart : ''),
      P.rules, [...P.list, ...(P.reader[S.reader] ? [P.reader[S.reader]] : [])].map(r => '- ' + fill(r, { dil: C.langName[result.lang] })).join('\n'),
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
      const under = on.find(m => m.cat === 'very') || on.find(m => m.cat === 'long') || on.find(m => m.cat === 'rhythm') || on.find(m => m.cat === 'hard');
      const size = m => Math.min(...m.ranges.map(([a, z]) => z - a));
      const fills = on.filter(m => !UNDER.includes(m.cat)).sort((a, b) => size(a) - size(b));
      const top = fills[0] || under || live[0];
      const el = h('span', { className: 'ss-m' + (fills[0] ? ` ss-m--fill ss-c-${fills[0].cat}` : '') + (under ? ' ss-m--under' : '') + (on.length ? '' : ' ss-m--off') + (on.some(m => m.cat === 'hard') ? ' ss-m--hard' : '') }, text);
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
  /* Yapay zekâdan dönen metin yapıştırılınca önceki sürümle karşılaştırılır */
  const vocab = t => new Set(t.toLowerCase().match(/\p{L}{4,}/gu) || []);
  function related(a, b) {
    const x = vocab(a), y = vocab(b), small = Math.min(x.size, y.size);
    return small > 4 && [...x].filter(w => y.has(w)).length / small >= 0.5 && Math.max(x.size, y.size) < 2.5 * small;
  }
  function measure(text) {
    const r = R.analyze(text, { lang: S.lang, limit: S.limit, reader: S.reader }), sc = D.scores(r.sentences, r.lang);
    return { lang: r.lang, marks: r.marks.filter(m => !S.off.includes(m.cat)).length, hard: r.sentences.filter(s => s.hard).length, score: sc ? (r.lang === 'tr' ? sc.atesman : sc.flesch) : null };
  }
  const change = h('p', { className: 'ys-notice', role: 'status' });
  function drawChange() {
    const a = S.before ? measure(S.before) : null, b = a && measure(S.text);
    change.hidden = !a || a.lang !== b.lang;
    if (change.hidden) return;
    const pair = (t, k) => fill(t, { a: a[k], b: b[k] }), parts = [pair(U.changeMarks, 'marks'), pair(U.changeHard, 'hard')];
    if (a.score !== null && b.score !== null) parts.push(fill(U.changeScore, { s: U.scores[a.lang === 'tr' ? 'atesman' : 'flesch'], a: num(a.score), b: num(b.score) }));
    change.replaceChildren(h('strong', {}, U.change), ' ' + parts.join(', ') + '.');
  }
  let opened = S.text; // düzenlemeye başlarkenki metin
  function check() {
    if (!S.text.trim()) { toast(U.empty); input.focus(); return; }
    if (opened.trim() && opened !== S.text) S.before = related(opened, S.text) ? opened : null;
    opened = S.text;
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
    const cats = R.CATS.filter(c => c !== 'passive' || result.lang === 'en');
    filters.replaceChildren(...cats.map(cat => h('button', {
      type: 'button', className: `ss-filter ss-c-${cat}`, 'aria-pressed': String(!S.off.includes(cat)),
      on: { click: () => {
        S.off = S.off.includes(cat) ? S.off.filter(x => x !== cat) : [...S.off, cat];
        if (current && S.off.includes(current.cat)) current = null;
        all();
        filters.children[cats.indexOf(cat)].focus();
      } }
    }, h('span', { className: 'ss-key' + (UNDER.includes(cat) ? ' ss-key--under' : '') }), C.cats[cat], h('b', {}, String(result.marks.filter(m => m.cat === cat).length)))));
  }
  const filterBox = h('div', { className: 'ys-field' }, h('small', {}, U.filterHelp), filters);
  const summary = h('p', { className: 'ys-progress' });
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
  const readerRow = choice(U.reader, Object.entries(U.readers), () => S.reader, v => { S.reader = v; rerun(); });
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
  const typeBox = fieldBox.querySelector('#ss-f-type');
  function drawFields() {
    typeBox.placeholder = U.types[S.reader] || U.typeDefault;
    fieldBox.hidden = S.task === 'marks'; inputs.forEach(f => f()); }
  const ysBtn = button(U.fromYs, () => { if (bring()) { input.value = S.text; run(); all(); toast(U.moved); } });

  const checkBtn = button(U.check, check, true), editBtn = button(U.edit, edit);
  const sampleBtn = button(U.sample, () => { S.text = input.value = C.sample; check(); });
  let sure = 0;
  const clearBtn = button(U.clear, () => {
    if (!sure) { clearBtn.textContent = U.clearSure; sure = setTimeout(() => { sure = 0; clearBtn.textContent = U.clear; }, 4000); return; }
    clearTimeout(sure);
    sure = 0;
    clearBtn.textContent = U.clear;
    S = { ...S, text: '', skip: [], hard: [], before: null, view: false };
    opened = '';
    run();
    edit();
    toast(U.cleared);
  });
  /* Dosya: .docx içinden yalnızca paragraf metni alınır, dosya tarayıcıdan çıkmaz */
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
  const fileBtn = button(U.upload, () => picker.click());
  const saveBtn = button(U.save, () => {
    const url = URL.createObjectURL(new Blob([S.text], { type: 'text/plain;charset=utf-8' }));
    h('a', { href: url, download: 'styleseed.txt' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  function tools() {
    input.hidden = checkBtn.hidden = S.view;
    summary.hidden = !S.view || !result.sentences.length;
    if (!S.view) change.hidden = true;
    view.hidden = filterBox.hidden = editBtn.hidden = info.hidden = !S.view;
    sampleBtn.hidden = S.view || Boolean(S.text.trim());
    ysBtn.hidden = S.view || Boolean(S.text.trim()) || !leftover();
    fileBtn.hidden = S.view;
    saveBtn.hidden = clearBtn.hidden = !S.text;
    reading.hidden = !S.view || !pars.length;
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
      const long = s.hard, text = S.text.slice(s.s, s.e).replace(/\s+/g, ' ');
      const label = `${U.sentence} ${i + 1}: ${ns[i]} ${U.words}${long ? ` (${C.cats[long === 2 ? 'very' : 'long'].toLocaleLowerCase(L)})` : ''}`;
      const say = () => { caption.textContent = `${label}. ${text.length > 90 ? text.slice(0, 90) + '…' : text}`; };
      const bar = h('i');
      bar.style.height = `${(ns[i] / top) * 100}%`;
      return h('button', { type: 'button', className: 'ss-bar' + (long ? ` ss-bar--${long === 2 ? 'very' : 'long'}` : ''), 'aria-label': label, tabIndex: i ? -1 : 0, on: { pointerenter: say, focus: say, click: () => goSentence(s) } }, bar);
    }));
  }
  bars.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) { e.preventDefault(); bars.children[[...bars.children].indexOf(document.activeElement) + step]?.focus(); }
  });
  /* ---------- Okunabilirlik ---------- */
  const num = (v, d = 0) => v.toLocaleString(L, { minimumFractionDigits: d, maximumFractionDigits: d });
  const scoreTable = h('table', { className: 'ys-counts ss-scores' }), parList = h('div', { className: 'ss-pars' });
  const metricId = () => (result.lang === 'tr' ? 'atesman' : S.metric);
  function drawReading() {
    const r = D.scores(result.sentences, result.lang);
    if (!r) return;
    const ease = k => [U.scores[k], num(r[k]), fill(U.ease, { l: U.levels[D.LEVEL[k](r[k])] })], rows = [];
    if (result.lang === 'tr') rows.push(ease('atesman'), [U.spw, num(r.spw, 1), '']);
    else {
      const passive = result.sentences.filter(s => result.marks.some(m => m.cat === 'passive' && m.ranges[0][0] >= s.s && m.ranges[0][0] < s.e)).length;
      rows.push(ease('flesch'), [U.scores.fk, num(r.fk, 1), U.grade], [U.scores.fog, num(r.fog, 1), U.grade], [U.scores.smog, r.smog ? num(r.smog, 1) : '–', r.smog ? U.grade : U.smogMin], [U.scores.dc, num(r.dc, 1), U.dcHelp],
        [U.hardWords, `%${num(r.hard)}`, U.hardWordsHelp], [U.passiveShare, `%${num(100 * passive / r.sents)}`, S.off.includes('passive') ? U.passiveHelp : '']);
    }
    const time = rate => (r.words < rate ? U.under : fill(U.minutes, { n: num(r.words / rate) }));
    rows.push([U.silent, time(200), fill(U.rate, { n: 200 })], [U.aloud, time(130), fill(U.rate, { n: 130 })]);
    rows.push([U.cpw, num(r.cpw, 1), '']);
    scoreTable.replaceChildren(h('tbody', {}, ...rows.map(([a, b, c]) => h('tr', {}, h('th', { scope: 'row' }, a), h('td', {}, L === 'en' ? b.replace(/^%(.*)/, '$1%') : b), h('td', {}, c)))));
    drawPars();
  }
  function drawPars() {
    const k = metricId(), up = D.HARDER_UP[k] ? -1 : 1;
    metricRow.el.hidden = result.lang === 'tr';
    const list = S.sort === 'hard' ? [...pars].sort((a, b) => up * (a.sc[k] - b.sc[k])) : pars;
    parList.replaceChildren(...list.map(p => {
      const text = S.text.slice(p.s, p.e).replace(/\s+/g, ' '), on = S.hard.includes(p.key);
      const short = text.length > 110 ? text.slice(0, 110).replace(/\s\S*$/, '') + '…' : text;
      const add = h('button', { type: 'button', className: 'ys-chip', 'aria-pressed': String(on), on: { click: () => { togglePar(p); [...parList.children].find(x => x.par === p)?.querySelector('.ys-chip').focus(); } } }, on ? U.hasPar : U.addPar);
      const row = h('div', { className: 'ss-par' },
        h('button', { type: 'button', className: 'ss-par__text', on: { click: () => goSentence(p) } }, short, h('small', {}, fill(U.parMeta, { s: p.sc.sents, w: p.sc.words }))),
        h('strong', { className: 'ss-par__score', title: U.scores[k] }, num(p.sc[k], D.HARDER_UP[k] ? 1 : 0)), add);
      row.par = p;
      return row;
    }));
  }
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
    if (current.cat === 'hard') return togglePar(current.par);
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
    preview.textContent = text || (S.view ? U.none : U.nothing);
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
  const sortRow = choice(U.sortBy, Object.entries(U.sorts), () => S.sort, v => { S.sort = v; });
  const metricRow = choice(U.metric, ['flesch', 'fk', 'fog', 'dc'].map(k => [k, U.scores[k]]), () => S.metric, v => { S.metric = v; });
  const reading = section('read', U.read, h('p', { className: 'ys-help' }, U.readHelp), scoreTable,
    h('div', { className: 'ys-field' }, h('span', {}, U.pars), h('small', {}, U.parsHelp)), sortRow.el, metricRow.el, parList);
  const rhythm = section('rhythm', U.rhythm, stats, bars, caption);
  function all() {
    save();
    tools();
    langRow.draw(); readerRow.draw(); limitRow.draw(); modeRow.draw(); taskRow.draw();
    modeRow.el.hidden = S.task !== 'marks';
    drawFields();
    if (S.view) { drawFilters(); drawView(); drawRhythm(); drawChange(); summary.textContent = fill(U.summary, { t: result.sentences.length, v: result.sentences.filter(s => s.hard === 2).length, h: result.sentences.filter(s => s.hard === 1).length }); sortRow.draw(); metricRow.draw(); drawReading(); info.textContent = result.cut ? U.cut : ''; info.hidden = !result.cut; }
    drawBar();
    drawPrompt();
  }
  const app = document.getElementById('ys-app');
  app.classList.add('ss-app');
  app.replaceChildren(
    h('p', { className: 'ys-notice' }, U.limits),
    section('text', U.text, change, summary, filterBox, input, view, info, h('div', { className: 'ys-actions' }, checkBtn, editBtn, fileBtn, sampleBtn, ysBtn, saveBtn, clearBtn), picker, note, readerRow.el, langRow.el, limitRow.el),
    rhythm,
    reading,
    section('prompt', U.prompt, taskRow.el, modeRow.el, fieldBox, count, h('p', { className: 'ys-help' }, U.promptHelp), preview, h('div', { className: 'ys-actions' }, copyBtn))
  );
  document.body.append(bar, toastBox);
  if (S.view && S.text.trim()) run(); else S.view = false;
  all();
  if (broughtNow) toast(U.moved);
})();
