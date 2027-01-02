/* YourSeed: yanıtlardan yapay zekâya verilecek promptu kuran uygulama.
   Sorular ve arayüz metni: app-yourseed-content.js, yazım kuralları: app-yourseed-rules.js, dikte: app-yourseed-mic.js,
   gönderim kontrolü: app-yourseed-check.js, raporlama rehberleri: app-yourseed-guides.js */
(() => {
  const L = document.documentElement.lang === 'tr' ? 'tr' : 'en';
  const C = window.YS_CONTENT[L], R = window.YS_RULES[L], U = C.ui, P = C.prompt;
  const KEY = 'yourseed:v1';
  const SPEECH = [['tr-TR', 'Türkçe'], ['en-US', 'English (US)'], ['en-GB', 'English (UK)'], ['de-DE', 'Deutsch'], ['fr-FR', 'Français'], ['es-ES', 'Español'], ['it-IT', 'Italiano'], ['pt-BR', 'Português (BR)'], ['nl-NL', 'Nederlands'], ['pl-PL', 'Polski'], ['ru-RU', 'Русский'], ['ar-SA', 'العربية'], ['hi-IN', 'हिन्दी'], ['zh-CN', '中文'], ['ja-JP', '日本語'], ['ko-KR', '한국어']];
  const LETTER = 'review.letter';
  const CHECK = 'check.text';
  const EXPECT = ['abstract', 'keywords', 'intro', 'methods', 'results', 'discussion', 'references', 'ethics', 'funding', 'conflict'];
  const flat = sections => sections.flatMap(s => s.items.map(([id, text, hint]) => ({ id, text, hint })));
  const ARTICLE = flat(C.questions), PLAN = flat(C.plan), PROMO = flat(C.promo), REVIEW = flat([{ items: C.review }]);
  const MIC_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';

  /* ---------- Durum ---------- */
  const blank = () => ({ mode: 'article', planTarget: 'project', promoOut: C.promoOut.map(o => o[0]), pkgOut: C.pkgOut.map(o => o[0]), guide: '', answers: {}, status: {}, fields: {}, tools: [], comments: [], split: '', nextComment: 1, write: C.write.map(w => w[0]), expect: EXPECT, speech: L === 'tr' ? 'tr-TR' : 'en-US', consent: false, local: false });
  let S = blank();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved === 'object') S = { ...S, ...saved };
  } catch { /* bozuk kayıt: boş başla */ }
  // Metin düzeltme sekmesi StyleSeed'e taşındı; orada kalan metni StyleSeed kendisi alır
  const MODES = ['plan', 'article', 'check', 'pkg', 'review', 'promo'];
  const moved = S.mode === 'tone' || Boolean((S.answers['tone.text'] || '').trim());
  if (!MODES.includes(S.mode)) S.mode = 'article';

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); note.textContent = U.saved; }
    catch { note.textContent = U.saveFail; if (S.mode === 'check') toast(U.saveFailCheck); }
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
  // Hakem yorumları: S.comments = [{ id, who, text }]; düşünce S.answers[id], tutum S.status[id] içindedir
  const commentLabel = c => {
    const same = S.comments.filter(x => x.who.trim() === c.who.trim());
    return `${c.who.trim() || U.who + ' ?'}, ${U.comment} ${same.indexOf(c) + 1}`;
  };
  const pkgSections = () => C.pkg.filter(s => !s.out || S.pkgOut.includes(s.out));
  // Mikrofonun gezdiği sorular, açık sekmeye göre
  function questions() {
    if (S.mode === 'article') return ARTICLE;
    if (S.mode === 'plan') return PLAN;
    if (S.mode === 'promo') return PROMO;
    if (S.mode === 'pkg') return flat(pkgSections());
    if (S.mode === 'review') return [...S.comments.map(c => ({ id: c.id, text: commentLabel(c) })), ...REVIEW];
    return [{ id: CHECK, text: U.checkQ }];
  }
  const handled = q => Boolean(answer(q.id) || S.status[q.id]);
  const isAudiology = () => /odyolo|audiolog/i.test(val('field'));

  /* ---------- Prompt ---------- */
  function termBlock() {
    const terms = val('terms');
    if (isAudiology()) return R.audiology + (terms ? '\n' + fill(P.extraTerms, { t: terms }) : '');
    if (!val('field') && !terms) return '';
    return fill(P.fieldTerms, { alan: val('field') || P.none, terimler: terms ? fill(P.useTerms, { t: terms }) : '' });
  }
  function turkishToEnglish(text, lang = val('lang')) {
    const source = L === 'tr' || /[ğışİ]/.test(text);
    return source && /^(en|ing|İng)/i.test(lang || U.langDefault) ? R.trEn : '';
  }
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
  const otherSkills = id => (val(id) ? join([P.skills, fill(P.skillsOther, { b: val(id) })]) : '');
  const infoList = info => info.map(([k, v]) => `- ${k}: ${v}`).join('\n');
  function answerBlock([id, q]) {
    const text = answer(id), status = S.status[id] ? U[S.status[id]] : '';
    const body = text ? text + (status ? `\n${P.state}: ${status}` : '') : status || P.blank;
    return `${P.q}: ${q}\n${P.a}: ${body}`;
  }
  const answerSections = sections => sections.map(s => join([`### ${s.label}`, ...s.items.map(answerBlock)]));

  function planPrompt() {
    const duet = S.planTarget === 'duet';
    const info = [[P.lProject, val('projectName') || P.none], [P.lField, val('field') || P.none], [P.lDocLang, val('docLang') || U.docLangDefault], [P.lDeadline, val('deadline') || P.none]];
    if (val('terms')) info.push([P.lTerms, val('terms')]);
    return join([
      P.head, duet ? P.duetRole : P.planRole, P.planInfo, infoList(info),
      P.how, duet ? R.duetSteps : R.planSteps, fill(P.planTalk, { dil: val('docLang') || U.docLangDefault }),
      toolBlock(), otherSkills('planSkills'),
      P.planRules, R.planCheck, ...(duet ? [P.duetRules, R.duetCheck] : []), P.planFiles, R.planFiles,
      P.answers, P.answersNote, ...answerSections(C.plan), '---', P.start
    ]) + '\n';
  }

  function reviewPrompt() {
    const info = [[P.lMs, val('msTitle')], [P.lRevJournal, val('revJournal')], [P.lField, val('field')], [P.lDecision, val('decision')], [P.lRevDeadline, val('revDeadline')]];
    const letter = answer(LETTER), comments = S.comments.filter(c => c.text.trim() || handled(c));
    const blocks = comments.map(c => join([
      `### ${commentLabel(c)}`, `${P.revComment}:\n${c.text.trim() || P.blank}`,
      `${P.revStance}: ${S.status[c.id] ? U[S.status[c.id]] : P.revNone}\n${P.revThought}: ${answer(c.id) || P.revBlank}`
    ]));
    // Ayrılmış liste mektubun güncel halini karşılıyorsa mektubu yineleme
    const full = !comments.length || (letter && letter !== S.split);
    return join([
      P.head, P.revRole, P.revInfo, infoList(info.map(([k, v]) => [k, v || P.revNone])),
      P.how, R.reviewSteps, P.revTalk,
      toolBlock(), otherSkills('reviewSkills'),
      P.revRules, R.reviewCheck, P.revOutput, R.reviewOutput,
      P.revComments, P.revNote, '=====', ...blocks,
      full ? join([P.revLetter, comments.length ? P.revStale : '', letter || P.revLetterEmpty]) : '',
      P.revGeneral, ...C.review.map(answerBlock), '=====', P.start
    ]) + '\n';
  }

  function promoPrompt() {
    const dil = val('promoLang') || U.langDefault, out = C.promoOut.filter(([id]) => S.promoOut.includes(id));
    const info = [[P.lPromoRef, val('promoRef') || P.none], [P.lField, val('field') || P.none], [P.lPromoLang, dil], [P.lPromoOut, out.map(o => o[1]).join(', ') || P.none]];
    return join([
      P.head, P.promoRole, P.promoInfo, infoList(info),
      P.how, R.promoSteps, fill(P.promoTalk, { dil }), otherSkills('promoSkills'),
      P.fidelity, R.promoFidelity, R.meaning,
      P.promoVoice, R.promoVoice, termBlock(), turkishToEnglish(PROMO.map(q => answer(q.id)).join(' '), dil),
      out.length ? P.promoFormat : '', ...out.map(([id]) => ({ post: R.promoPost, longform: R.promoLongform }[id])),
      P.answers, P.answersNote, ...answerSections(C.promo), '---', P.start
    ]) + '\n';
  }

  function pkgPrompt() {
    const dil = val('lang') || U.langDefault, out = C.pkgOut.filter(([id]) => S.pkgOut.includes(id));
    const info = [[P.lMs, val('pkgTitle') || P.none], [P.lJournal, val('journal') || P.none], [P.lPkgType, val('pkgType') || P.none], [P.lPkgEditor, val('pkgEditor') || P.revNone], [P.lPkgLang, dil], [P.lPkgOut, out.map(o => o[1]).join(', ') || P.none]];
    const rules = { cover: R.pkgCover, highlights: R.pkgHighlights, contrib: R.pkgContrib, ai: R.pkgAi };
    return join([
      P.head, P.pkgRole, P.pkgInfo, infoList(info),
      P.how, R.pkgSteps, fill(P.pkgTalk, { dil }), otherSkills('pkgSkills'),
      P.fidelity, R.pkgFidelity, R.meaning,
      out.length ? P.pkgDocs : '', ...out.map(([id]) => fill(rules[id], { sinir: val('pkgLimit') || P.pkgLimitNone })),
      P.answers, P.answersNote, ...answerSections(pkgSections()), '---', P.start
    ]) + '\n';
  }

  // Raporlama rehberi promptu gönderim kontrolü sekmesindedir; makale metnini içermez
  const GUIDES = window.YS_GUIDES;
  function guidePrompt() {
    const g = GUIDES.find(x => x.id === S.guide), ad = g ? g.name : val('guideName') || P.guideNoName;
    return join([
      P.head, g ? fill(P.guideRole, { ad, tur: g[L] }) : fill(P.guideRoleOther, { ad }), g ? fill(P.guideSource, { url: g.url }) : '',
      P.how, R.guideSteps, P.guideTalk,
      P.guideRules, R.guideCheck,
      ...(g ? [fill(P.guideItems, { ad }), P.guideItemsNote, g.items.map(i => `- ${i.n}: ${i[L]}`).join('\n')] : [P.guideNoItems]),
      '---', P.start
    ]) + '\n';
  }

  function articlePrompt() {
    const map = { dil: val('lang') || U.langDefault, kaynak: val('refs') || U.refsDefault, ozet: val('abs') || P.absNone };
    const skills = val('skills');
    const write = C.write.filter(([id]) => S.write.includes(id));
    const info = [[P.lField, val('field') || P.none], [P.lJournal, val('journal') || P.none], [P.lLang, map.dil], [P.lRefs, map.kaynak], [P.lAbs, map.ozet], [P.lWrite, write.map(w => w[1]).join(', ') || P.none]];
    const gaps = R.shared.split('\n\n');
    const all = ARTICLE.map(q => answer(q.id)).join(' ');

    return join([
      P.head, P.role,
      P.info, infoList(info),
      P.how, P.steps.map((s, i) => `${i + 1}. ${s}`).join('\n'), fill(P.talk, map),
      toolBlock(),
      skills ? join([P.skills, fill(P.skillsText, { b: skills })]) : '',
      P.fidelity, R.meaning, gaps[1],
      P.structure, P.structureIntro, gaps[0],
      skills ? '' : join(write.map(([id]) => fill(R[id], map))),
      P.style, skills ? '' : fill(R.style, map), termBlock(), skills ? '' : turkishToEnglish(all),
      P.answers, P.answersNote, ...answerSections(C.questions),
      '---', P.start
    ]).replace(`${P.style}\n\n${P.answers}`, P.answers) + '\n';
  }

  const buildPrompt = () => ({ plan: planPrompt, review: reviewPrompt, promo: promoPrompt, pkg: pkgPrompt }[S.mode] || articlePrompt)();

  /* ---------- Arayüz parçaları ---------- */
  const note = h('p', { className: 'ys-help' });
  const boxes = {}, syncers = [];
  let cardSyncers = [], building = syncers; // yorum kutuları yeniden kurulunca yalnızca onlarınki yenilenir
  const onSync = f => building.push(f);
  const sync = () => [...syncers, ...cardSyncers].forEach(f => f());
  function changed() { save(); sync(); }

  function section(id, label, mode, ...kids) {
    const el = h('section', { className: 'pub-year', 'aria-labelledby': `ys-${id}` },
      h('header', { className: 'pub-year__header' }, h('h2', { className: 'pub-year__label', id: `ys-${id}` }, label)),
      h('div', { className: 'ys-body' }, ...kids));
    if (mode) syncers.push(() => { el.hidden = S.mode !== mode; });
    return el;
  }
  function field(id, label, placeholder, opts = {}) {
    const input = h('input', { type: 'text', id: `f-${id}-${opts.mode || 'all'}`, placeholder: placeholder || '', autocomplete: 'off', on: { input: e => { S.fields[id] = e.target.value; changed(); } } });
    syncers.push(() => { if (input.value !== (S.fields[id] || '')) input.value = S.fields[id] || ''; });
    const help = opts.help ? h('small', {}, opts.help) : null;
    if (help && opts.when) syncers.push(() => { help.hidden = !opts.when(); });
    return h('label', { className: 'ys-field' + (opts.wide ? ' ys-field--wide' : '') }, h('span', {}, label), input, help);
  }
  function chips(label, options, isOn, toggle) {
    return h('div', { className: 'ys-chips', role: 'group', 'aria-label': label }, ...options.map(([id, text]) => {
      const btn = h('button', { type: 'button', className: 'ys-chip', on: { click: () => { toggle(id); changed(); } } }, text);
      onSync(() => press(btn, isOn(id)));
      return btn;
    }));
  }
  const toggleIn = key => id => { S[key] = S[key].includes(id) ? S[key].filter(x => x !== id) : [...S[key], id]; };

  const ANSWER_STATUS = [['unknown', U.unknown], ['notyet', U.notyet]];
  const PLAN_STATUS = [['unknown', U.unknown], ['undecided', U.undecided]];
  const PROMO_STATUS = [['inpaper', U.inpaper], ['unknown', U.unknown]];
  const STANCES = ['agree', 'partly', 'disagree', 'unsure'].map(k => [k, U[k]]);

  function question({ id, text, hint }, statuses = ANSWER_STATUS) {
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
      statuses ? chips(text, statuses, s => S.status[id] === s, s => { S.status[id] = S.status[id] === s ? '' : s; }) : null);
    boxes[id] = { box, area, interim, micBtn };
    onSync(() => { if (area.value !== (S.answers[id] || '')) { area.value = S.answers[id] || ''; grow(area); } });
    return box;
  }
  function grow(area) {
    if (!area.offsetParent) return;
    const y = window.scrollY;
    area.style.height = 'auto';
    area.style.height = `${area.scrollHeight + 2}px`;
    if (window.scrollY !== y) window.scrollTo(0, y);
  }

  /* ---------- Hakem yorumları ---------- */
  /* Mektubu yorumlara ayırır. Hakem başlıkları ve numaralı maddeler sınırdır; numara yoksa her paragraf bir yorumdur.
     Yalnızca "Major comments" gibi ara başlıklar atılır, başka metin kaybolmaz. */
  function splitLetter(text) {
    const HEAD = /^[\s*#=_-]*(?:(?:comments?|remarks|report)\s+(?:from|of|by)\s+(?:the\s+)?)?((?:(?:associate|academic|handling|section|guest)\s+)?editor|(?:\d+\s*\.\s*)?(?:reviewer|referee|hakem)|edit[öo]r)(?![\p{L}'’])\s*[:#.]*\s*(?:no\.?\s*)?(\d{1,2}|[A-D](?![\p{L}]))?([^.?!]{0,40})[\s*#=_:.-]*$/iu;
    const LABEL = /^[\s*#=_-]*(?:(?:major|minor|general|specific|other|additional|genel|özel|majör|minör|büyük|küçük|diğer)\s+(?:comments?|points?|issues?|concerns?|remarks|revisions?|yorumlar|noktalar|düzeltmeler|konular)|comments?\s+(?:to|for)\s+(?:the\s+)?authors?|yazar(?:lar)?a\s+(?:yorumlar|notlar))[\s*#=_:.-]*$/iu;
    const NUMBER = /^\s*(?:(?:comment|point|yorum|madde|q|c)\s*#?\s*)?\(?\d{1,2}(?:\.\d{1,2})*\s?[.):-]\s*(?=[^\d\s])/iu;
    const PLACE = /^\s*(?:Page|Pages|Line|Lines|Sayfa|Satır)\s*\d+/u;
    const BULLET = /^\s*[•●▪*–-]\s+/u;
    const blocks = [{ who: '', lines: [] }];
    for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
      const m = line.trim().length < 90 && !LABEL.test(line) && line.match(HEAD);
      if (m) {
        const lead = m[1].match(/^\d+/), n = m[2] || (lead && lead[0]);
        const isEditor = /edit/i.test(m[1]);
        const base = isEditor ? U.whoEditor : U.whoDefault.replace(/\s*\d+$/, '');
        blocks.push({ who: n ? `${base} ${n.toUpperCase()}` : base, lines: [] });
      } else blocks[blocks.length - 1].lines.push(LABEL.test(line) ? null : line);
    }
    const out = [];
    blocks.forEach((b, i) => {
      if (i === 0 && blocks.length > 1) { // ilk hakemden önceki metin editörün mektubudur
        const body = b.lines.filter(l => l !== null).join('\n').trim();
        if (body) out.push({ who: U.whoEditor, text: body });
        return;
      }
      const numbered = b.lines.some(l => l && NUMBER.test(l));
      const bullets = !numbered && b.lines.some(l => l && BULLET.test(l));
      let item = null, gap = true, open = false; // open: numaralı maddenin içindeyiz
      for (const line of b.lines) {
        if (line === null) { item = null; open = false; gap = true; continue; }
        if (!line.trim()) { gap = true; if (item) item.text += '\n'; continue; }
        const starts = numbered ? NUMBER.test(line) || PLACE.test(line) : bullets && BULLET.test(line);
        if (starts || !item || (gap && !open)) {
          item = { who: b.who || U.whoDefault, text: line.trim() };
          open = starts;
          out.push(item);
        } else item.text += '\n' + line.trimEnd();
        gap = false;
      }
    });
    return out.map(c => ({ who: c.who, text: c.text.replace(/\n{3,}/g, '\n\n').trim() }));
  }
  const newComment = c => ({ id: `comment.${S.nextComment++}`, who: c.who, text: c.text });
  function splitNow() {
    const found = splitLetter(answer(LETTER));
    if (!found.length) return toast(U.splitNone);
    mic.stop();
    const old = [...S.comments];
    const next = found.map(c => {
      const i = old.findIndex(o => o.text.trim() === c.text);
      return i < 0 ? newComment(c) : old.splice(i, 1)[0];
    });
    // Üzerine düşünce yazılmış yorum mektupta bulunamasa da silinmez
    S.comments = [...next, ...old.filter(handled)];
    S.split = answer(LETTER);
    renderCards();
    toast(fill(U.splitDone, { n: String(S.comments.length) }));
  }
  const cards = h('div', { className: 'ys-cards' });
  function card(c) {
    const title = h('strong', {});
    onSync(() => { title.textContent = commentLabel(c); });
    const who = h('input', { type: 'text', value: c.who, 'aria-label': U.who, title: U.who, autocomplete: 'off', on: { input: e => { c.who = e.target.value; changed(); } } });
    const text = h('textarea', { rows: 2, value: c.text, 'aria-label': U.commentText, placeholder: U.commentText, on: { input: e => { c.text = e.target.value; grow(text); changed(); } } });
    let timer = 0;
    const remove = h('button', { type: 'button', className: 'ys-link', on: { click: () => {
      if (handled(c) && !timer) {
        remove.textContent = U.removeSure;
        timer = setTimeout(() => { timer = 0; remove.textContent = U.remove; }, 4000);
        return;
      }
      clearTimeout(timer);
      if (mic.on) mic.stop();
      S.comments = S.comments.filter(x => x !== c);
      delete S.answers[c.id];
      delete S.status[c.id];
      renderCards();
    } } }, U.remove);
    const ask = question({ id: c.id, text: U.thought }, STANCES);
    boxes[c.id].extra = text;
    return h('div', { className: 'ys-card' }, h('div', { className: 'ys-card__top' }, title, who, remove), text, ask);
  }
  function renderCards() {
    for (const id of Object.keys(boxes)) if (id.startsWith('comment.')) delete boxes[id];
    building = cardSyncers = [];
    cards.replaceChildren(...S.comments.map(card));
    building = syncers;
    changed();
    growAll();
    paintMic();
  }
  function addComment() {
    const last = S.comments[S.comments.length - 1];
    S.comments.push(newComment({ who: last ? last.who : U.whoDefault, text: '' }));
    renderCards();
    boxes[S.comments[S.comments.length - 1].id].extra.focus();
  }
  const letterArea = h('textarea', { id: 'q-letter', rows: 8, on: { input: e => { S.answers[LETTER] = e.target.value; grow(letterArea); changed(); } } });
  onSync(() => { if (letterArea.value !== (S.answers[LETTER] || '')) { letterArea.value = S.answers[LETTER] || ''; grow(letterArea); } });
  const stale = h('p', { className: 'ys-help', role: 'status' }, U.splitStale);
  const noCards = h('p', { className: 'ys-help' }, U.commentsEmpty);
  onSync(() => {
    stale.hidden = !S.comments.length || !answer(LETTER) || answer(LETTER) === S.split;
    noCards.hidden = S.comments.length > 0;
  });
  const growAll = () => { grow(letterArea); Object.values(boxes).forEach(b => { grow(b.area); if (b.extra) grow(b.extra); }); };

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
    const q = questions().find(x => x.id === (mic.on ? mic.target : current));
    return q ? q.text : '';
  }
  function defaultTarget() {
    const list = questions();
    if (list.some(q => q.id === current)) return current;
    return (list.find(q => !handled(q)) || list[0]).id;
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
    document.title = state === 'on' ? `${U.titleOn} - YourSeed` : pageTitle;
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
    const list = questions(), i = list.findIndex(q => q.id === (mic.on ? mic.target : current));
    goTo(list[(i + 1) % list.length].id);
  } } }, U.next);
  const copyBtn = h('button', { type: 'button', className: 'ys-btn ys-btn--main ys-bar__copy' }, U.copy);
  const bar = h('div', { className: 'ys-bar' }, h('div', { className: 'ys-bar__in' },
    barMic, h('div', { className: 'ys-bar__info' }, barState, barText), speech, nextBtn, copyBtn));
  if (!mic.supported) { barMic.hidden = speech.hidden = barState.hidden = true; }
  syncers.push(() => { speech.value = S.speech; bar.hidden = S.mode === 'check'; });

  async function copy(text, source) {
    let ok = true;
    try { await navigator.clipboard.writeText(text); }
    catch {
      const range = document.createRange();
      range.selectNodeContents(source);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      ok = document.execCommand('copy');
    }
    toast(ok ? U.copied : U.copyFail);
  }
  const copyPrompt = () => copy(buildPrompt(), preview);
  copyBtn.addEventListener('click', copyPrompt);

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
  const promptHelp = h('p', { className: 'ys-help' });
  let previewTimer = 0;
  syncers.push(() => {
    clearTimeout(previewTimer);
    if (S.mode !== 'check') previewTimer = setTimeout(() => { preview.textContent = buildPrompt(); }, 120);
    const review = S.mode === 'review', list = review ? S.comments : questions();
    progress.textContent = fill(review ? U.progressReview : U.progress, { n: String(list.filter(handled).length), t: String(list.length) });
    progress.hidden = !list.length;
    promptHelp.textContent = S.mode === 'promo' ? U.promoPromptHelp : S.mode === 'pkg' ? U.pkgPromptHelp : S.mode !== 'plan' ? U.promptHelp : S.planTarget === 'duet' ? U.duetPromptHelp : U.planPromptHelp;
  });
  function download() {
    const url = URL.createObjectURL(new Blob([buildPrompt()], { type: 'text/markdown;charset=utf-8' }));
    h('a', { href: url, download: 'yourseed-prompt.md' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function clearButton(label) {
    let sure = 0;
    const clearBtn = h('button', { type: 'button', className: 'ys-btn', on: { click: () => {
      if (!sure) {
        clearBtn.textContent = U.clearSure;
        sure = setTimeout(() => { sure = 0; clearBtn.textContent = label; }, 4000);
        return;
      }
      clearTimeout(sure);
      sure = 0;
      clearBtn.textContent = label;
      mic.stop();
      // Yalnızca açık sekme silinir; alan, dil ve araç seçimi gibi ortak tercihler kalır
      for (const { id } of questions()) { delete S.answers[id]; delete S.status[id]; }
      const own = { article: ['journal', 'abs'], plan: ['projectName', 'docLang', 'deadline', 'planSkills'], review: ['msTitle', 'revJournal', 'decision', 'revDeadline', 'reviewSkills'], promo: ['promoRef', 'promoLang', 'promoSkills'], pkg: ['pkgTitle', 'journal', 'pkgType', 'pkgEditor', 'pkgLimit', 'pkgSkills'], check: ['limitMain', 'limitAbs', 'limitItems', 'guideName'] };
      for (const id of own[S.mode]) delete S.fields[id];
      if (S.mode === 'review') { delete S.answers[LETTER]; S.comments = []; S.split = ''; renderCards(); }
      if (S.mode === 'check') { S.expect = EXPECT; S.guide = ''; }
      if (S.mode === 'pkg') for (const { id } of flat(C.pkg)) { delete S.answers[id]; delete S.status[id]; } // gizli bölümler de
      changed();
      toast(U.cleared);
    } } }, label);
    return clearBtn;
  }

  /* ---------- Gönderim kontrolü ---------- */
  // "3.500", "3 500 kelime", "200-250" -> en büyük sayı; sayı yoksa 0
  const limit = id => Math.max(0, ...(val(id).match(/\d{1,3}(?:[.,\s]\d{3})+(?!\d)|\d+/g) || []).map(n => +n.replace(/\D/g, '')));
  const num = n => n.toLocaleString(L);
  const checkArea = h('textarea', { id: 'q-check', rows: 12, placeholder: U.checkPh, 'aria-describedby': 'ys-check-help', on: { input: e => { S.answers[CHECK] = e.target.value; changed(); } } });
  const checkOut = h('div', { className: 'ys-result' });
  const checkActions = h('div', { className: 'ys-actions' },
    h('button', { type: 'button', className: 'ys-btn ys-btn--main', on: { click: () => copy(checkReport(), checkOut) } }, U.copyResult), clearButton(U.clearCheck));
  function findings() {
    const r = window.YSCheck(answer(CHECK)), issues = [], rows = [];
    const add = (text, help) => issues.push([text, help]);
    const limits = { main: limit('limitMain'), abs: limit('limitAbs'), items: limit('limitItems') };
    const count = (label, n, max) => rows.push([label, fill(U.nWords, { n: num(n) }), max ? fill(U.ofLimit, { n: num(max) }) : max === 0 ? U.noLimit : '', max > 0 && n > max]);
    const list = a => a.join(', ');
    if (r.longAbstract) add(U.iLongAbstract);
    else if (r.noHeads) add(U.iNoHeads);
    if (limits.main && r.main > limits.main) add(fill(U.iMain, { n: num(r.main - limits.main) }));
    const abstracts = r.abstracts.map(a => ({ words: a.words, title: a.title || U.cAbs }));
    for (const a of abstracts) if (limits.abs && a.words > limits.abs) add(fill(U.iAbs, { t: a.title, n: num(a.words - limits.abs) }));
    const items = r.tables + r.figures;
    if (limits.items && items > limits.items) add(fill(U.iItems, { n: num(items - limits.items) }));
    const missing = Object.keys(U.parts).filter(id => S.expect.includes(id) && !r.has(id) && !(id === 'intro' && r.untitledIntro));
    if (missing.length && !r.noHeads) add(fill(U.iMissing, { l: list(missing.map(id => U.parts[id])) }), U.iMissingHelp);
    if (r.untitledIntro && S.expect.includes('intro')) add(U.iUntitled);
    if (r.empty.length) add(fill(U.iEmpty, { l: list(r.empty) }));
    if (r.unmentioned.length) add(fill(U.iUnmentioned, { l: list(r.unmentioned) }));
    if (r.uncaptioned.length) add(fill(U.iUncaptioned, { l: list(r.uncaptioned) }), U.iUncaptionedHelp);

    count(U.cMain, r.main, limits.main);
    if (abstracts.length) abstracts.forEach(a => count(a.title, a.words, limits.abs));
    else rows.push([U.cAbs, U.notFound, '', false]);
    const over = limits.items > 0 && items > limits.items, itemLimit = limits.items ? fill(U.ofLimit, { n: num(limits.items) }) : U.noLimit;
    rows.push([`${U.cTables} + ${U.cFigures}`, `${num(r.tables)} + ${num(r.figures)}`, itemLimit, over]);
    count(U.cTotal, r.total);
    return { issues, rows, segments: r.segments.map(s => [s.title || U.segIntro, num(s.words)]) };
  }
  const issueTitle = f => (f.issues.length ? fill(U.issuesN, { n: num(f.issues.length) }) : U.issuesNone);
  function checkReport() {
    const f = findings();
    return join([
      [issueTitle(f), ...f.issues.map(([t]) => `- ${t}`)].join('\n'),
      f.rows.map(([k, v, l]) => `${k}: ${v}${l ? ` (${l})` : ''}`).join('\n'),
      f.segments.length ? [U.segLabel, ...f.segments.map(([k, v]) => `- ${k}: ${v}`)].join('\n') : ''
    ]) + '\n';
  }
  function paintCheck() {
    const empty = !answer(CHECK);
    checkActions.hidden = empty;
    if (empty) return checkOut.replaceChildren(h('p', { className: 'ys-help' }, U.checkEmpty));
    const f = findings();
    checkOut.replaceChildren(
      h('p', { className: 'ys-progress' }, issueTitle(f)),
      f.issues.length ? h('ul', { className: 'ys-issues' }, ...f.issues.map(([t, help]) => h('li', {}, t, help ? h('small', {}, help) : null))) : '',
      h('table', { className: 'ys-counts' }, h('tbody', {}, ...f.rows.map(([k, v, l, over]) => h('tr', { className: over ? 'ys-over' : '' }, h('th', { scope: 'row' }, k), h('td', {}, v), h('td', {}, l))))),
      f.segments.length ? h('div', {}, h('p', { className: 'ys-progress' }, U.segLabel),
        h('table', { className: 'ys-counts' }, h('tbody', {}, ...f.segments.map(([k, v]) => h('tr', {}, h('th', { scope: 'row' }, k), h('td', {}, v)))))) : '',
      h('p', { className: 'ys-help' }, U.checkNote));
  }
  let checkTimer = 0;
  syncers.push(() => {
    clearTimeout(checkTimer);
    if (S.mode !== 'check') return;
    if (checkArea.value !== (S.answers[CHECK] || '')) checkArea.value = S.answers[CHECK] || '';
    checkTimer = setTimeout(paintCheck, 150);
  });
  const limitField = (id, label) => field(id, label, '', { mode: 'check', help: U.limitBad, when: () => val(id) && !limit(id) });

  function toolsSection(mode, skillsId, placeholder, help) {
    return section(`${mode}-tools`, U.toolsLabel, mode,
      h('div', { className: 'ys-field' }, h('small', {}, U.toolsHelp), chips(U.toolsLabel, C.tools, id => S.tools.includes(id), toggleIn('tools'))),
      h('div', { className: 'ys-fields' }, field('otherTools', U.otherTools, U.otherToolsPh, { wide: true, mode }), field(skillsId, U.skills, placeholder, { wide: true, help, mode })));
  }

  /* ---------- Raporlama rehberi ---------- */
  const guidePreview = h('pre', { className: 'ys-preview', tabIndex: 0, 'aria-label': U.guideLabel });
  const guideLink = h('a', { target: '_blank', rel: 'noopener' });
  const guideName = h('div', { className: 'ys-fields' }, field('guideName', U.guideName, U.guideNamePh, { wide: true, mode: 'check' }));
  const guideOut = h('div', { className: 'ys-result' },
    h('p', {}, guideLink), guidePreview,
    h('div', { className: 'ys-actions' }, h('button', { type: 'button', className: 'ys-btn ys-btn--main', on: { click: () => copy(guidePrompt(), guidePreview) } }, U.copy)),
    h('p', { className: 'ys-help' }, U.guideNote));
  syncers.push(() => {
    const g = GUIDES.find(x => x.id === S.guide);
    guideOut.hidden = !S.guide;
    guideName.hidden = S.guide !== 'other';
    if (!S.guide || S.mode !== 'check') return;
    guideLink.href = g ? g.url : 'https://www.equator-network.org/';
    guideLink.textContent = g ? `${U.guideLink}: ${g.name}` : U.guideFind;
    guidePreview.textContent = guidePrompt();
  });

  /* ---------- Sayfa ---------- */
  const promptSection = section('prompt', U.promptLabel, '',
    progress, promptHelp, preview,
    h('div', { className: 'ys-actions' },
      h('button', { type: 'button', className: 'ys-btn ys-btn--main', on: { click: copyPrompt } }, U.copy),
      h('button', { type: 'button', className: 'ys-btn', on: { click: download } }, U.download), clearButton(U.clear)),
    note);
  syncers.push(() => { promptSection.hidden = S.mode === 'check'; });
  const app = document.getElementById('ys-app');
  app.replaceChildren(
    chips('YourSeed', [['plan', U.modePlan], ['article', U.modeArticle], ['check', U.modeCheck], ['pkg', U.modePkg], ['review', U.modeReview], ['promo', U.modePromo]], m => S.mode === m, m => { if (S.mode !== m) { mic.stop(); S.mode = m; current = ''; } }),
    moved ? h('p', { className: 'ys-notice' }, U.toneMoved, ' ', h('a', { href: `app-styleseed-${L}.html` }, U.toneLink)) : '',
    mic.supported ? '' : h('p', { className: 'ys-notice' }, U.unsupported),
    section('setup', U.setup, 'article',
      h('div', { className: 'ys-fields' },
        field('field', U.field, U.fieldPh, { help: U.audiologyOn, when: isAudiology }), field('terms', U.terms, U.termsPh),
        field('journal', U.journal, U.journalPh), field('abs', U.abs, U.absPh),
        field('lang', U.lang, U.langDefault), field('refs', U.refs, U.refsDefault)),
      h('div', { className: 'ys-field' }, h('span', {}, U.writeLabel), chips(U.writeLabel, C.write, id => S.write.includes(id), toggleIn('write')))),
    ...C.questions.map(s => section(s.id, s.label, 'article', ...s.items.map(([id, text, hint]) => question({ id, text, hint })))),
    toolsSection('article', 'skills', U.skillsPh, U.skillsHelp),
    section('plan-setup', U.setup, 'plan',
      h('div', { className: 'ys-field' }, h('span', {}, U.planTarget), chips(U.planTarget, [['project', U.targetProject], ['duet', U.targetDuet]], t => S.planTarget === t, t => { S.planTarget = t; })),
      h('div', { className: 'ys-fields' },
        field('projectName', U.projectName, U.projectNamePh), field('deadline', U.deadline, U.deadlinePh),
        field('field', U.field, U.fieldPh, { mode: 'plan' }), field('terms', U.terms, U.termsPh, { mode: 'plan' }),
        field('docLang', U.docLang, U.docLangDefault))),
    ...C.plan.map(s => section(s.id, s.label, 'plan', ...s.items.map(([id, text, hint]) => question({ id, text, hint }, PLAN_STATUS)))),
    toolsSection('plan', 'planSkills', U.skillsOtherPh, U.skillsOtherHelp),
    section('review-setup', U.setup, 'review',
      h('div', { className: 'ys-fields' },
        field('msTitle', U.msTitle, U.optional), field('revJournal', U.revJournal, U.optional),
        field('decision', U.decision, U.decisionPh), field('revDeadline', U.revDeadline, U.revDeadlinePh),
        field('field', U.field, U.fieldPh, { mode: 'review' }))),
    section('letter', U.letterLabel, 'review',
      h('div', { className: 'ys-q' },
        h('label', { className: 'ys-q__text', htmlFor: letterArea.id }, U.letterQ), h('p', { className: 'ys-help' }, U.letterHelp),
        h('div', { className: 'ys-answer ys-answer--plain' }, letterArea),
        h('div', { className: 'ys-actions' },
          h('button', { type: 'button', className: 'ys-btn ys-btn--main', on: { click: splitNow } }, U.split)), stale)),
    section('comments', U.commentsLabel, 'review', noCards, cards,
      h('div', { className: 'ys-actions' }, h('button', { type: 'button', className: 'ys-btn', on: { click: addComment } }, U.addComment))),
    section('review-general', U.generalLabel, 'review', ...C.review.map(([id, text, hint]) => question({ id, text, hint }, null))),
    toolsSection('review', 'reviewSkills', U.skillsOtherPh, U.skillsOtherHelp),
    section('promo-setup', U.setup, 'promo',
      h('div', { className: 'ys-field' }, h('span', {}, U.promoOutLabel), chips(U.promoOutLabel, C.promoOut, id => S.promoOut.includes(id), toggleIn('promoOut'))),
      h('div', { className: 'ys-fields' },
        field('promoRef', U.promoRef, U.promoRefPh, { wide: true }),
        field('field', U.field, U.fieldPh, { mode: 'promo', help: U.audiologyOn, when: isAudiology }), field('promoLang', U.promoLang, U.langDefault),
        field('promoSkills', U.skills, U.optional, { wide: true, help: U.skillsOtherHelp }))),
    ...C.promo.map(s => section(s.id, s.label, 'promo', ...s.items.map(([id, text, hint]) => question({ id, text, hint }, id === 'promo.voice' ? null : PROMO_STATUS)))),
    section('check-text', U.textLabel, 'check',
      h('div', { className: 'ys-q' },
        h('label', { className: 'ys-q__text', htmlFor: checkArea.id }, U.checkQ), h('p', { className: 'ys-help', id: 'ys-check-help' }, U.checkHelp),
        h('div', { className: 'ys-answer ys-answer--plain' }, checkArea))),
    section('check-rules', U.rulesLabel, 'check',
      h('p', { className: 'ys-help' }, U.rulesHelp),
      h('div', { className: 'ys-fields' }, limitField('limitMain', U.limitMain), limitField('limitAbs', U.limitAbs), limitField('limitItems', U.limitItems)),
      h('div', { className: 'ys-field' }, h('span', {}, U.expect), chips(U.expect, Object.entries(U.parts), id => S.expect.includes(id), toggleIn('expect')))),
    section('check-result', U.resultLabel, 'check', checkOut, checkActions),
    section('check-guide', U.guideLabel, 'check',
      h('div', { className: 'ys-field' }, h('small', {}, U.guideHelp),
        chips(U.guideTypes, [...GUIDES.map(g => [g.id, `${g[L]} (${g.name})`]), ['other', U.guideOther]], id => S.guide === id, id => { S.guide = S.guide === id ? '' : id; })),
      guideName, guideOut),
    section('pkg-setup', U.setup, 'pkg',
      h('div', { className: 'ys-field' }, h('span', {}, U.pkgOutLabel), chips(U.pkgOutLabel, C.pkgOut, id => S.pkgOut.includes(id), toggleIn('pkgOut'))),
      h('div', { className: 'ys-fields' },
        field('pkgTitle', U.pkgTitle, '', { wide: true }),
        field('journal', U.journal, '', { mode: 'pkg' }), field('pkgType', U.pkgType, U.pkgTypePh),
        field('pkgEditor', U.pkgEditor, U.optional), field('lang', U.pkgLang, U.langDefault, { mode: 'pkg' }),
        field('pkgLimit', U.pkgLimit, U.pkgLimitPh), field('pkgSkills', U.skills, U.optional, { help: U.skillsOtherHelp }))),
    ...C.pkg.map(s => {
      const el = section(s.id, s.label, 'pkg', ...s.items.map(([id, text, hint]) => question({ id, text, hint }, PROMO_STATUS)));
      syncers.push(() => { if (!pkgSections().includes(s)) el.hidden = true; });
      return el;
    }),
    promptSection
  );
  document.body.append(bar, dialog, toastBox);

  mic.setLang(S.speech);
  renderCards();
  note.textContent = U.saved;
  syncers.push(() => { const view = S.mode + S.pkgOut; if (growAll.view !== view) { growAll.view = view; growAll(); } });
  growAll();
  window.addEventListener('resize', growAll);
  paintMic();
})();
