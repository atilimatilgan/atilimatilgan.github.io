/* EthicsSeed: yanıtlardan etik kurul belgeleri için yapay zekâya verilecek promptu kuran uygulama.
   Sorular ve arayüz metni: app-ethicsseed-content.js, belge kuralları: app-ethicsseed-rules.js.
   Dikte (app-yourseed-mic.js) ve stiller (app-yourseed.css) YourSeed ile ortaktır. */
(() => {
  const L = document.documentElement.lang === 'tr' ? 'tr' : 'en';
  const C = window.ES_CONTENT[L], R = window.ES_RULES[L], U = C.ui, P = C.prompt;
  const KEY = 'ethicsseed:v1';
  const SPEECH = [['tr-TR', 'Türkçe'], ['en-US', 'English (US)'], ['en-GB', 'English (UK)'], ['de-DE', 'Deutsch'], ['fr-FR', 'Français'], ['es-ES', 'Español'], ['it-IT', 'Italiano'], ['pt-BR', 'Português (BR)'], ['nl-NL', 'Nederlands'], ['pl-PL', 'Polski'], ['ru-RU', 'Русский'], ['ar-SA', 'العربية'], ['hi-IN', 'हिन्दी'], ['zh-CN', '中文'], ['ja-JP', '日本語'], ['ko-KR', '한국어']];
  const QUESTIONS = C.questions.flatMap(s => s.items.map(([id, text, hint]) => ({ id, text, hint, section: s.label })));
  const MIC_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';

  /* ---------- Durum ---------- */
  const blank = () => ({ answers: {}, status: {}, fields: {}, tools: [], docs: ['core', 'adult', 'permit'], speech: L === 'tr' ? 'tr-TR' : 'en-US', consent: false, local: false });
  let S = blank();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved === 'object') S = { ...S, ...saved };
  } catch { /* bozuk kayıt: boş başla */ }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); note.textContent = U.saved; }
    catch { note.textContent = U.saveFail; }
  }

  /* ---------- Küçük yardımcılar ---------- */
  function h(tag, props = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'html') el.innerHTML = v; // yalnızca sabit ikonlar
      else if (k === 'on') Object.entries(v).forEach(([e, f]) => el.addEventListener(e, f));
      else if (k in el && !k.startsWith('aria')) el[k] = v;
      else el.setAttribute(k, v);
    }
    el.append(...kids.filter(k => k != null));
    return el;
  }
  const fill = (text, map) => text.replace(/{{(\w+)}}/g, (_, k) => map[k] ?? '');
  const val = id => (S.fields[id] || '').trim();
  const answer = id => (S.answers[id] || '').trim();
  const press = (btn, on) => btn.setAttribute('aria-pressed', String(on));
  const inTurkiye = () => /t[uü]rk[iı]?y|turkey/i.test(val('country') || U.countryDefault);

  /* ---------- Prompt ---------- */
  const join = parts => parts.filter(Boolean).join('\n\n');

  function toolBlock() {
    const tools = C.tools.filter(([id]) => S.tools.includes(id)), other = val('otherTools');
    return join([
      P.tools,
      tools.length || other ? join([
        tools.length ? P.toolsIntro + '\n' + tools.map(t => `- ${t[1]}: ${t[2]}`).join('\n') : '',
        other ? `${P.toolsOther}: ${other}.` : '', P.toolsRule
      ]) : P.noTools
    ]);
  }

  function buildPrompt() {
    const lang = val('lang') || U.langDefault, skills = val('skills');
    const docs = C.docs.filter(([id]) => S.docs.includes(id));
    const has = (...ids) => ids.some(id => S.docs.includes(id));
    const info = [[P.lCountry, val('country') || U.countryDefault || P.none], [P.lLang, lang], [P.lField, val('field') || P.none], [P.lKind, val('kind') || P.none], [P.lDocs, docs.map(d => d[1]).join(', ') || P.none]];
    const answers = C.questions.map(s => join([`### ${s.label}`, ...s.items.map(([id, q]) => {
      const text = answer(id), status = S.status[id] ? U[S.status[id]] : '';
      const body = text ? text + (status ? `\n${P.state}: ${status}` : '') : status || P.blank;
      return `${P.q}: ${q}\n${P.a}: ${body}`;
    })]));

    return join([
      P.head, P.role,
      P.info, info.map(([k, v]) => `- ${k}: ${v}`).join('\n'),
      P.board, P.boardText, P.boardRule,
      P.how, P.steps.map((s, i) => `${i + 1}. ${s}`).join('\n'), fill(P.talk, { dil: lang }),
      toolBlock(),
      skills ? join([P.skills, fill(P.skillsText, { b: skills })]) : '',
      P.rules, R.content, R.consistency, R.vulnerable, R.records, inTurkiye() ? R.turkiye : R.elsewhere,
      P.docs, has('adult', 'parent', 'child', 'privacy', 'invite') ? R.plain : '', has('core', 'permit', 'scale') ? R.official : '',
      ...docs.map(([id]) => R.docs[id]), R.finish,
      P.answers, P.answersNote, ...answers,
      '---', P.start
    ]) + '\n';
  }

  /* ---------- Arayüz parçaları ---------- */
  const note = h('p', { className: 'ys-help' });
  const boxes = {}, syncers = [];
  const sync = () => syncers.forEach(f => f());
  function changed() { save(); sync(); }

  function section(id, label, ...kids) {
    const el = h('section', { className: 'pub-year', 'aria-labelledby': `ys-${id}` },
      h('header', { className: 'pub-year__header' }, h('h2', { className: 'pub-year__label', id: `ys-${id}` }, label)),
      h('div', { className: 'ys-body' }, ...kids));
    return el;
  }
  function field(id, label, placeholder, opts = {}) {
    const input = h('input', { type: 'text', id: `f-${id}`, placeholder: placeholder || '', autocomplete: 'off', on: { input: e => { S.fields[id] = e.target.value; changed(); } } });
    syncers.push(() => { if (input.value !== (S.fields[id] || '')) input.value = S.fields[id] || ''; });
    const help = opts.help ? h('small', {}, opts.help) : null;
    return h('label', { className: 'ys-field' + (opts.wide ? ' ys-field--wide' : '') }, h('span', {}, label), input, help);
  }
  function chips(label, options, isOn, toggle) {
    return h('div', { className: 'ys-chips', role: 'group', 'aria-label': label }, ...options.map(([id, text]) => {
      const btn = h('button', { type: 'button', className: 'ys-chip', on: { click: () => { toggle(id); changed(); } } }, text);
      syncers.push(() => press(btn, isOn(id)));
      return btn;
    }));
  }
  const toggleIn = key => id => { S[key] = S[key].includes(id) ? S[key].filter(x => x !== id) : [...S[key], id]; };

  function question({ id, text, hint }) {
    const area = h('textarea', {
      id: `q-${id}`, rows: 3, placeholder: U.answerPh,
      on: {
        input: e => { S.answers[id] = e.target.value; grow(area); changed(); },
        focus: () => choose(id)
      }
    });
    const interim = h('p', { className: 'ys-interim', hidden: true });
    const micBtn = h('button', { type: 'button', className: 'ys-mic', title: U.micHere, 'aria-label': U.micHere, html: MIC_ICON, on: { click: () => (mic.on && mic.target === id ? mic.stop() : listen(id)) } });
    micBtn.hidden = !mic.supported;
    const box = h('div', { className: 'ys-q' },
      h('label', { className: 'ys-q__text', htmlFor: area.id }, text),
      hint ? h('p', { className: 'ys-help' }, hint) : null,
      h('div', { className: 'ys-answer' }, area, micBtn), interim,
      chips(text, [['unknown', U.unknown], ['notyet', U.notyet]], s => S.status[id] === s, s => { S.status[id] = S.status[id] === s ? '' : s; }));
    boxes[id] = { box, area, interim, micBtn };
    syncers.push(() => { if (area.value !== (S.answers[id] || '')) { area.value = S.answers[id] || ''; grow(area); } });
    return box;
  }
  function grow(area) {
    if (!area.offsetParent) return;
    const y = window.scrollY;
    area.style.height = 'auto';
    area.style.height = `${area.scrollHeight + 2}px`;
    if (window.scrollY !== y) window.scrollTo(0, y);
  }

  /* ---------- Mikrofon ---------- */
  let current = '';
  const mic = window.YSMic({
    final(id, text) {
      const said = text.trim(), b = boxes[id];
      if (!said || !b) return;
      const before = S.answers[id] || '';
      const fresh = !before.trim() || /[.!?\n]\s*$/.test(before);
      const first = fresh ? said.charAt(0).toLocaleUpperCase(S.speech) + said.slice(1) : said;
      const { selectionStart: a, selectionEnd: z } = b.area, atEnd = a === before.length;
      S.answers[id] = before + (before && !/\s$/.test(before) ? ' ' : '') + first;
      changed();
      if (document.activeElement === b.area && !atEnd) b.area.setSelectionRange(a, z);
    },
    interim(id, text) {
      const b = boxes[id];
      if (!b) return;
      b.interim.textContent = text;
      b.interim.hidden = !text;
      barText.textContent = text || questionLabel();
    },
    state(state, message) { micMessage = message ? U[message] : ''; paintMic(); }
  });
  let micMessage = '';
  const pageTitle = document.title;

  function questionLabel() {
    const q = QUESTIONS.find(x => x.id === (mic.on ? mic.target : current));
    return q ? q.text : '';
  }
  function defaultTarget() {
    if (QUESTIONS.some(q => q.id === current)) return current;
    return (QUESTIONS.find(q => !answer(q.id) && !S.status[q.id]) || QUESTIONS[0]).id;
  }
  function choose(id) {
    current = id;
    if (mic.on) mic.move(id);
    paintMic();
  }
  function goTo(id) {
    const b = boxes[id];
    choose(id);
    // Dokunmatik ekranda odak klavyeyi açar; orada yalnızca soruya kaydır
    if (!matchMedia('(pointer: coarse)').matches) b.area.focus({ preventScroll: true });
    b.box.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  async function listen(id) {
    if (!S.consent) return askConsent(id);
    mic.setLang(S.speech);
    mic.setLocal(S.local);
    mic.start(id);
    goTo(id);
  }
  function paintMic() {
    const state = mic.state, on = mic.on;
    bar.dataset.state = state;
    barState.textContent = { off: U.micIdle, starting: U.micStarting, on: U.micOn, paused: U.micPaused }[state];
    barText.textContent = micMessage || questionLabel();
    bar.classList.toggle('ys-bar--message', Boolean(micMessage));
    barMic.setAttribute('aria-label', on ? U.micStop : U.micStart);
    barMic.title = on ? U.micStop : U.micStart;
    press(barMic, on);
    document.title = state === 'on' ? `${U.titleOn} - EthicsSeed` : pageTitle;
    for (const [id, b] of Object.entries(boxes)) {
      const here = on && mic.target === id;
      b.box.classList.toggle('ys-q--live', here);
      press(b.micBtn, here);
      b.micBtn.title = here ? U.micStop : U.micHere;
      b.micBtn.setAttribute('aria-label', b.micBtn.title);
    }
  }

  /* İlk açılışta sesin nereye gittiğini anlat */
  const dialog = h('dialog', { className: 'ys-dialog', 'aria-labelledby': 'ys-consent' });
  async function askConsent(id) {
    const localBox = h('input', { type: 'checkbox', checked: S.local });
    const localRow = h('label', { className: 'ys-check', hidden: true }, localBox, h('span', {}, U.local, h('small', {}, U.localHelp)));
    const ok = h('button', { type: 'button', className: 'ys-btn ys-btn--main' }, U.consentOk);
    ok.addEventListener('click', async () => {
      if (localBox.checked && !localRow.hidden) {
        ok.disabled = true;
        ok.textContent = U.localLoading;
        const ready = await mic.installLocal(S.speech);
        if (!dialog.open) return;
        if (!ready) { ok.disabled = false; ok.textContent = U.consentOk; fail.hidden = false; localBox.checked = false; return; }
      }
      S.local = localBox.checked && !localRow.hidden;
      S.consent = true;
      changed();
      dialog.close();
      listen(id);
    });
    const fail = h('p', { className: 'ys-help', role: 'alert', hidden: true }, U.errLocal);
    dialog.replaceChildren(
      h('h2', { id: 'ys-consent' }, U.consentTitle), ...C.ui.consent.map(t => h('p', {}, t)), localRow, fail,
      h('div', { className: 'ys-actions' }, ok, h('button', { type: 'button', className: 'ys-btn', on: { click: () => dialog.close() } }, U.cancel)));
    dialog.showModal();
    const status = await mic.localStatus(S.speech);
    localRow.hidden = status === 'unavailable';
  }

  /* ---------- Alt çubuk ---------- */
  const barMic = h('button', { type: 'button', className: 'ys-bar__mic', html: MIC_ICON, on: { click: () => (mic.on ? mic.stop() : listen(defaultTarget())) } });
  const barState = h('strong', { role: 'status' });
  const barText = h('span', { className: 'ys-bar__text' });
  const speech = h('select', { 'aria-label': U.micLang, title: U.micLang, on: { change: e => {
    S.speech = e.target.value;
    // Cihazda tanıma dile bağlıdır: yeni dil için yeniden sor
    if (S.local) { S.local = false; S.consent = false; mic.stop(); }
    changed();
    mic.setLang(S.speech);
  } } }, ...SPEECH.map(([code, name]) => h('option', { value: code }, name)));
  const nextBtn = h('button', { type: 'button', className: 'ys-btn ys-bar__next', on: { click: () => {
    const i = QUESTIONS.findIndex(q => q.id === (mic.on ? mic.target : current));
    goTo(QUESTIONS[(i + 1) % QUESTIONS.length].id);
  } } }, U.next);
  const copyBtn = h('button', { type: 'button', className: 'ys-btn ys-btn--main ys-bar__copy' }, U.copy);
  const bar = h('div', { className: 'ys-bar' }, h('div', { className: 'ys-bar__in' },
    barMic, h('div', { className: 'ys-bar__info' }, barState, barText), speech, nextBtn, copyBtn));
  if (!mic.supported) { barMic.hidden = speech.hidden = barState.hidden = true; }
  syncers.push(() => { speech.value = S.speech; });

  async function copy() {
    const text = buildPrompt();
    let ok = true;
    try { await navigator.clipboard.writeText(text); }
    catch {
      const range = document.createRange();
      range.selectNodeContents(preview);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      ok = document.execCommand('copy');
    }
    toast(ok ? U.copied : U.copyFail);
  }
  copyBtn.addEventListener('click', copy);

  const toastBox = h('div', { className: 'ys-toast', role: 'status', hidden: true });
  let toastTimer = 0;
  function toast(text) {
    toastBox.textContent = text;
    toastBox.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastBox.hidden = true; }, 2600);
  }

  /* ---------- Prompt bölümü ---------- */
  const preview = h('pre', { className: 'ys-preview', tabIndex: 0, 'aria-label': U.promptLabel });
  const progress = h('p', { className: 'ys-progress' });
  let previewTimer = 0;
  syncers.push(() => {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => { preview.textContent = buildPrompt(); }, 120);
    const done = QUESTIONS.filter(q => answer(q.id) || S.status[q.id]).length;
    progress.textContent = fill(U.progress, { n: String(done), t: String(QUESTIONS.length) });
  });
  function download() {
    const url = URL.createObjectURL(new Blob([buildPrompt()], { type: 'text/markdown;charset=utf-8' }));
    h('a', { href: url, download: 'ethicsseed-prompt.md' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  let sure = 0;
  const clearBtn = h('button', { type: 'button', className: 'ys-btn', on: { click: () => {
    if (!sure) {
      clearBtn.textContent = U.clearSure;
      sure = setTimeout(() => { sure = 0; clearBtn.textContent = U.clear; }, 4000);
      return;
    }
    clearTimeout(sure);
    sure = 0;
    clearBtn.textContent = U.clear;
    mic.stop();
    S = { ...blank(), speech: S.speech, consent: S.consent, local: S.local };
    changed();
    toast(U.cleared);
  } } }, U.clear);

  /* ---------- Sayfa ---------- */
  const app = document.getElementById('ys-app');
  app.replaceChildren(
    mic.supported ? '' : h('p', { className: 'ys-notice' }, U.unsupported),
    h('p', { className: 'ys-notice' }, h('strong', {}, `${U.boardTitle}. `), U.board),
    section('setup', U.setup,
      h('div', { className: 'ys-field' }, h('span', {}, U.docsLabel), h('small', {}, U.docsHelp), chips(U.docsLabel, C.docs, id => S.docs.includes(id), toggleIn('docs'))),
      h('div', { className: 'ys-fields' },
        field('country', U.country, U.countryDefault || U.countryPh), field('lang', U.lang, U.langDefault),
        field('field', U.field, U.fieldPh), field('kind', U.kind, U.kindPh))),
    ...C.questions.map(s => section(s.id, s.label, ...s.items.map(([id, text, hint]) => question({ id, text, hint })))),
    section('tools', U.toolsLabel,
      h('div', { className: 'ys-field' }, h('small', {}, U.toolsHelp), chips(U.toolsLabel, C.tools, id => S.tools.includes(id), toggleIn('tools'))),
      h('div', { className: 'ys-fields' }, field('otherTools', U.otherTools, U.otherToolsPh, { wide: true }), field('skills', U.skills, U.skillsPh, { wide: true, help: U.skillsHelp }))),
    section('prompt', U.promptLabel,
      progress, h('p', { className: 'ys-help' }, U.promptHelp), preview,
      h('div', { className: 'ys-actions' },
        h('button', { type: 'button', className: 'ys-btn ys-btn--main', on: { click: copy } }, U.copy),
        h('button', { type: 'button', className: 'ys-btn', on: { click: download } }, U.download), clearBtn),
      note)
  );
  document.body.append(bar, dialog, toastBox);

  mic.setLang(S.speech);
  note.textContent = U.saved;
  sync();
  const growAll = () => Object.values(boxes).forEach(b => grow(b.area));
  growAll();
  window.addEventListener('resize', growAll);
  paintMic();
})();
