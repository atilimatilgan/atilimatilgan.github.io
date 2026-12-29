'use strict';
const $ = id => document.getElementById(id);
function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && !k.includes('-') && k !== 'list') e[k] = v; else e.setAttribute(k, v); }
  e.append(...kids.flat().filter(k => k != null && k !== false)); return e;
}
let toastT; function toast(m) { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('toast').hidden = true, 4500); }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- depo: her şey bu tarayıcıda kalır ---------- */
const DB = (() => {
  let p; const open = () => p ||= new Promise((ok, no) => { const r = indexedDB.open('okuyucu', 2);
    r.onupgradeneeded = () => { for (const s of ['books', 'files', 'words', 'notes']) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, { keyPath: 'id' }); };
    r.onblocked = () => toast('Güncelleme için Okuyucu açık olan diğer sekmeleri kapatın.');
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); p = null; }; ok(r.result); }; r.onerror = () => no(r.error); });
  const run = async (s, mode, f) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction(s, mode), r = f(t.objectStore(s)); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }); };
  return { get: (s, k) => run(s, 'readonly', o => o.get(k)), all: s => run(s, 'readonly', o => o.getAll()), put: (s, v) => run(s, 'readwrite', o => o.put(v)), del: (s, k) => run(s, 'readwrite', o => o.delete(k)) };
})();
const DEF = { wpm: 250, theme: 'cream', font: 'Georgia, serif', fs: 21, lh: 1.65, measure: 34, unit: 'group', group: 3, dim: true, chunk: 1, shift: 0, smart: true, split: true, hover: true };
const S = { ...DEF }; try { Object.assign(S, JSON.parse(localStorage.getItem('okuyucu:ayar') || '{}')); } catch {}
const saveS = () => { try { localStorage.setItem('okuyucu:ayar', JSON.stringify(S)); } catch {} };
function applyS() { const r = document.documentElement; r.dataset.theme = S.theme; r.style.setProperty('--fs', S.fs + 'px'); r.style.setProperty('--fsbig', Math.round(S.fs * 1.2) + 'px'); r.style.setProperty('--lh', S.lh); r.style.setProperty('--ff', S.font); r.style.setProperty('--measure', S.measure + 'em'); }

/* ---------- çeviri: Chrome'un cihazdaki çevirisi ---------- */
const Tr = (() => {
  let inst = null, making = null, state = 'Translator' in self ? 'idle' : 'none', pct = 0; const cache = new Map();
  const opt = { sourceLanguage: 'en', targetLanguage: 'tr' };
  /* force: indirme gerekiyorsa yalnızca tıklama/tuş anında çağrılabilir */
  async function ready(force) {
    if (inst) return inst; if (state === 'none') return null; if (making) return making;
    let av; try { av = await Translator.availability(opt); } catch { av = 'unavailable'; }
    if (inst) return inst; if (making) return making;
    if (av === 'unavailable') { state = 'unavailable'; return null; }
    if (av !== 'available' && !(force && navigator.userActivation?.isActive)) { state = 'need'; return null; }
    state = 'loading'; pct = 0;
    making = Translator.create({ ...opt, monitor(m) { m.addEventListener('downloadprogress', e => { pct = Math.round(e.loaded * 100); Pop.progress(); }); } })
      .then(t => { inst = t; state = 'ready'; return t; }, () => { state = 'need'; return null; }).finally(() => making = null);
    return making;
  }
  async function tr(text) {
    if (cache.has(text)) return cache.get(text);
    const t = await ready(false); if (!t) return null;
    try { const r = (await t.translate(text)).trim(); if (cache.size > 3000) cache.clear(); cache.set(text, r); return r; } catch { return null; }
  }
  return { ready, tr, get state() { return state; }, get pct() { return pct; } };
})();

/* ---------- kelime defteri ---------- */
let WORDS = new Map();
const wkey = t => Core.norm(t);
async function toggleWord(text, tr, sentence) {
  const id = wkey(text); if (!id) return false;
  if (WORDS.has(id)) { WORDS.delete(id); await DB.del('words', id); markSaved(); return false; }
  const w = { id, text: Core.strip(text), tr: tr || '', sentence, sentenceTr: '', book: R.book ? R.book.title : '', added: Date.now(), box: 0, due: 0 };
  WORDS.set(id, w); await DB.put('words', w); markSaved();
  Tr.tr(sentence).then(s => { const c = WORDS.get(id); if (s && c && c.added === w.added) { c.sentenceTr = s; DB.put('words', c); } });
  return true;
}
function markSaved() {
  const singles = new Set([...WORDS.keys()].filter(k => !k.includes(' ')));
  const on = R.lang === 'en'; document.querySelectorAll('.w').forEach(e => { const w = R.words[e.dataset.i]; e.classList.toggle('saved', !!(on && w && singles.has(w.n))); });
  const phrases = [...WORDS.keys()].filter(k => k.includes(' ')).map(k => k.split(' '));
  if (on && phrases.length) R.words.forEach((w, i) => { for (const p of phrases) if (p[0] === w.n && p.every((x, j) => R.words[i + j] && R.words[i + j].n === x)) for (let j = 0; j < p.length; j++) els(i + j).forEach(e => e.classList.add('saved')); });
}

/* ---------- yer imleri, vurgular, notlar ---------- */
let NOTES = new Map();
const bookNotes = (id = R.book && R.book.id) => [...NOTES.values()].filter(n => n.book === id);
function labelAt(c, a) {
  const e = c === R.c && els(a)[0]; let l = '';
  for (const t of R.book.toc) { if (t.c > c) continue; if (t.c === c && t.id && e) { const x = content.querySelector('[id="user-content-' + CSS.escape(t.id) + '"]'); if (x && !x.contains(e) && !(x.compareDocumentPosition(e) & 4)) continue; } l = t.label; }
  return l;
}
const noteErr = () => toast('Kaydedilemedi. Tarayıcının depolama alanı dolmuş olabilir.');
async function putNote(n) { NOTES.set(n.id, n); paintNotes(); await DB.put('notes', n).catch(noteErr); }
async function delNote(n) { NOTES.delete(n.id); paintNotes(); await DB.del('notes', n.id).catch(noteErr); }
const newNote = (type, a, b, text, note = '') => ({ id: crypto.randomUUID(), book: R.book.id, title: R.book.title, author: R.book.author || '', type, c: R.c, a, b, text, note, chapter: labelAt(R.c, a), added: Date.now() });
const rangeText = (a, b) => R.words.slice(a, b + 1).map(w => w.t).join(' ');
/* bu bölümdeki kayıtların kelime aralıkları */
let SPOTS = [];
function paintNotes() {
  if (!R.book) return; SPOTS = [];
  document.querySelectorAll('.w.hl').forEach(e => e.classList.remove('hl', 'noted'));
  for (const n of bookNotes()) {
    if (n.c !== R.c) continue; const a = Core.anchor(R.words, n.a, n.text); if (a < 0) continue; const b = a + n.text.split(' ').length - 1; SPOTS.push({ n, a, b });
    if (n.type === 'hl') for (const box of [content, $('context')]) nodesFor(box, a, b).forEach(e => { e.classList.add('hl'); if (n.note) e.classList.add('noted'); });
  }
  $('noteCount').textContent = bookNotes().length || ''; markUi(); if (!$('notePanel').hidden) drawNotes();
}
const spotAt = i => SPOTS.filter(s => s.n.type === 'hl' && s.a <= i && i <= s.b).sort((x, y) => (x.b - x.a) - (y.b - y.a))[0];
function marksHere() {
  if (!R.words.length) return []; const m = SPOTS.filter(s => s.n.type === 'mark'); if (!m.length) return m;
  if (R.mode !== 'rsvp') return m.filter(s => pageOf(s.a) === R.page);
  const [a, b] = Core.sentenceRange(R.words, R.i); return m.filter(s => s.a >= a && s.a <= b);
}
function markUi() { const on = R.words.length > 0 && marksHere().length > 0; $('markBtn').setAttribute('aria-pressed', on); $('markBtn').title = on ? 'Yer imini kaldır (B)' : 'Yer imi (B)'; }
async function toggleMark() {
  if (!R.words.length) return toast('Bu sayfada metin yok.');
  const here = marksHere(); if (here.length) { for (const s of here) await delNote(s.n); return toast('Yer imi kaldırıldı.'); }
  let a = R.i; if (R.mode === 'rsvp' || R.playing) a = Core.sentenceStart(R.words, a);
  if (R.mode !== 'rsvp' && pageOf(a) !== R.page) a = R.i;
  let z = a; while (z < a + 11 && z < R.words.length - 1 && !R.words[z].end) z++;
  await putNote(newNote('mark', a, a, rangeText(a, z))); toast('Yer imi eklendi.');
}
let noteFilter = 'all';
const FILTERS = { all: ['Hepsi', () => true], note: ['Notlar', n => !!n.note], hl: ['Vurgular', n => n.type === 'hl'], mark: ['Yer imleri', n => n.type === 'mark'] };
const shown = () => bookNotes().filter(FILTERS[noteFilter][1]);
async function copyNotes(text, html) {
  try { if (html && window.ClipboardItem) await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([text], { type: 'text/plain' }), 'text/html': new Blob([html], { type: 'text/html' }) })]); else await navigator.clipboard.writeText(text); return true; }
  catch { toast('Tarayıcı kopyalamaya izin vermedi. Dosya olarak indirebilirsiniz.'); return false; }
}
function saveFile(name, text, type) { const u = URL.createObjectURL(new Blob([text], { type })); h('a', { href: u, download: name }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
function drawNotes() {
  const p = $('notePanel'), all = bookNotes(), list = shown(), top = p.scrollTop, B = { title: R.book.title, author: R.book.author };
  if (!all.length) return p.replaceChildren(h('h2', {}, 'Notlar'), h('p', { className: 'hint' }, 'Bu kitapta henüz not yok. Metni sürükleyerek seçin, sonra “Vurgula” ya da “Not ekle”ye basın. Yer imi için B tuşunu kullanın.'));
  const item = n => {
    const box = h('div', { className: 'note' + (n.type === 'mark' ? ' mark' : '') });
    const view = () => box.replaceChildren(h('button', { className: 'go', title: 'Kitapta göster', onclick: () => goNote(n) }, h('span', {}, n.type === 'mark' ? n.text + '…' : n.text)), n.note ? h('div', { className: 'txt' }, n.note) : '',
      h('div', { className: 'row' }, h('button', { className: 'link', onclick: edit }, n.note ? 'Notu düzenle' : 'Not ekle'), h('button', { className: 'link', onclick: async () => { if (await copyNotes(Core.noteText(n))) toast('Kopyalandı.'); } }, 'Kopyala'), confirmBtn('Sil', 'Emin misiniz?', '', () => delNote(n))));
    const edit = () => { const t = h('textarea', { value: n.note, 'aria-label': 'Not' }); box.lastChild.replaceWith(t, h('div', { className: 'row' }, h('button', { className: 'primary', onclick: () => putNote({ ...n, note: t.value.trim() }) }, 'Kaydet'), h('button', { onclick: view }, 'Vazgeç'))); box.querySelector('.txt')?.remove(); t.focus(); };
    view(); return box;
  };
  p.replaceChildren(h('h2', {}, 'Notlar'), h('div', { className: 'row' },
    h('select', { 'aria-label': 'Gösterilen', onchange: e => { noteFilter = Object.keys(FILTERS)[e.target.selectedIndex]; drawNotes(); } }, Object.entries(FILTERS).map(([k, [l, f]]) => h('option', { selected: k === noteFilter }, `${l} (${all.filter(f).length})`))),
    h('button', { className: 'primary', disabled: !list.length, onclick: async () => { if (await copyNotes(Core.notesText(B, list), Core.notesHtml(B, list))) toast(`${list.length} kayıt kopyalandı.`); } }, 'Tümünü kopyala'),
    h('button', { disabled: !list.length, onclick: () => saveFile(`${R.book.title.replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 80) || 'kitap'} - notlar.md`, Core.notesText(B, list), 'text/markdown') }, 'İndir')),
    ...(list.length ? Core.noteGroups(list).flatMap(g => [h('h3', {}, g.label), ...g.items.map(item)]) : [h('p', { className: 'hint' }, 'Bu türde kayıt yok.')])); p.scrollTop = top;
}
async function goNote(n) {
  closePanels(); const from = { c: R.c, i: R.i }; if (n.c !== R.c) await loadChapter(n.c, n.a); else pause();
  const s = SPOTS.find(s => s.n.id === n.id); if (!s) return toast('Bu kaydın yeri kitapta bulunamadı.');
  R.i = s.a; R.resume = false; if (R.mode === 'rsvp') renderRsvp(); else { show(pageOf(R.i), false); if (R.mode === 'guide') paintGuide(); } save(); status();
  R.from = from; $('returnBtn').hidden = false;
}
function toggleNotes() { const p = $('notePanel'), was = p.hidden; closePanels(); if (was) { pause(); Pop.hide(); p.hidden = false; drawNotes(); } }

/* ---------- okuyucu ---------- */
const R = { book: null, epub: null, c: 0, i: 0, words: [], lang: 'en', page: 0, pages: 1, mode: 'page', playing: false, timer: 0, ramp: 0, from: null, gen: 0 };
const view = $('view'), content = $('content'), GAP = 60;
const els = i => R.words[i] ? R.words[i].els : [];
const BLOCK = /^(P|DIV|H[1-6]|LI|BLOCKQUOTE|TD|TH|DT|DD|FIGCAPTION|PRE|SECTION|ARTICLE|ASIDE|HEADER|FOOTER|UL|OL|DL|TABLE|TR|FIGURE|HR|MAIN|NAV)$/;

function wrapWords(root) {
  const words = []; let cur = null; const close = () => { cur = null; };
  const endBlock = () => { close(); if (words.length) words[words.length - 1].end = true; };
  (function walk(n) {
    for (const k of [...n.childNodes]) {
      if (k.nodeType === 3) {
        const parts = k.data.split(/(\s+|(?<=\p{L}[”"’)]?[—–])(?=\p{L}))/u).filter(Boolean);
        if (parts.length === 1 && !parts[0].trim()) { close(); continue; }
        const f = document.createDocumentFragment();
        for (const p of parts) {
          if (!p.trim()) { close(); f.append(p); continue; }
          if (!cur) { if (!Core.LET.test(p) && p.length < 2 && !/[“"‘'(\[]/.test(p) && !(words.length && !words[words.length - 1].end && /[.,;:!?…”"’)\]]/.test(p))) { f.append(p); continue; } cur = { t: '', els: [] }; words.push(cur); }
          const s = document.createElement('span'); s.className = 'w'; s.dataset.i = words.length - 1; s.textContent = p; cur.t += p; cur.els.push(s); f.append(s);
          if (/\p{L}[”"’)]?[—–]$/u.test(p)) close();
        }
        k.replaceWith(f);
      } else if (k.nodeType === 1) {
        if (k.tagName === 'BR') { close(); continue; }
        if (k.tagName === 'SUP' && /^[\s\[(]*[\d*†‡§]+[\s\])]*$/.test(k.textContent)) continue;
        const b = BLOCK.test(k.tagName); if (b) endBlock(); walk(k); if (b) endBlock();
      }
    }
  })(root);
  endBlock(); words.forEach(w => w.n = Core.norm(w.t)); return words;
}

async function openBook(id) {
  const b = await DB.get('books', id), f = await DB.get('files', id);
  if (!b || !f) return toast('Kitap bulunamadı.');
  try { R.epub = await Epub.open(f.blob); } catch (e) { return problem([[b.title, why(e)]]); }
  problem([]); R.book = b; b.opened = Date.now(); R.from = null; $('returnBtn').hidden = true;
  $('home').hidden = true; $('reader').hidden = false; document.title = b.title;
  setMode('page');
  try { await loadChapter(b.pos ? b.pos.c : 0, b.pos ? b.pos.i : 0); } catch (e) { console.warn(e); await closeBook(); problem([[b.title, 'Kitabın bölümleri açılamadı. Dosya bozuk olabilir.']]); }
}
async function loadChapter(c, i = 0, anchor = '') {
  pause(); Pop.hide(); clearSel(); const g = ++R.gen; c = clamp(c, 0, R.epub.spine.length - 1);
  const { box, lang } = await R.epub.chapter(c); if (g !== R.gen) return;
  R.c = c; R.lang = Core.detectLang(box.textContent, lang); content.lang = $('context').lang = R.lang;
  R.words = Core.annotate(wrapWords(box), R.lang);
  content.classList.remove('anim'); content.replaceChildren(...box.childNodes);
  await Promise.all([...content.querySelectorAll('img')].map(m => m.decode().catch(() => {}))); if (g !== R.gen) return;
  if (i === 'end') i = R.words.length - 1;
  const a = anchor && content.querySelector('[id="user-content-' + CSS.escape(anchor) + '"]');
  if (a) { const w = R.words.findIndex(w => a.contains(w.els[0]) || a.compareDocumentPosition(w.els[0]) & 4); if (w >= 0) i = w; }
  R.i = clamp(i, 0, Math.max(0, R.words.length - 1));
  markSaved(); layout(); paintNotes(); if (R.mode === 'rsvp') renderRsvp(); if (R.mode === 'guide') paintGuide();
  if (R.lang === 'en') Tr.ready(true);
  save();
}
function layout() {
  if (!R.book) return; const w = view.clientWidth, ph = view.clientHeight;
  content.style.setProperty('--ph', ph + 'px'); content.style.columnWidth = w + 'px'; content.style.columnGap = GAP + 'px';
  R.pages = Math.max(1, Math.round((content.scrollWidth + GAP) / (w + GAP))); show(R.words.length ? pageOf(R.i) : 0, false);
}
function pageOf(i) { const e = els(i)[0]; if (!e) return 0; const r = e.getClientRects()[0] || e.getBoundingClientRect(); return clamp(Math.floor((r.left - content.getBoundingClientRect().left + 2) / (view.clientWidth + GAP)), 0, R.pages - 1); }
function show(p, anim = true) { R.page = clamp(p, 0, R.pages - 1); content.classList.toggle('anim', anim); content.style.transform = `translateX(${-R.page * (view.clientWidth + GAP)}px)`; status(); }
function firstOn(p) { let a = 0, b = R.words.length - 1; while (a < b) { const m = (a + b) >> 1; pageOf(m) < p ? a = m + 1 : b = m; } return a; }
async function turn(d) {
  Pop.hide(); clearSel(); const p = R.page + d;
  if (p < 0) { if (R.c > 0) await loadChapter(R.c - 1, 'end'); return; }
  if (p >= R.pages) { if (R.c < R.epub.spine.length - 1) await loadChapter(R.c + 1); else toast('Kitabın sonuna geldiniz.'); return; }
  content.classList.remove('anim'); if (R.words.length) { const f = firstOn(p); R.i = pageOf(f) === p ? f : R.i; } show(p); if (R.mode === 'guide') paintGuide(false); save();
}
function progress() {
  const z = R.book.sizes, tot = z.reduce((a, b) => a + b, 0); let done = 0; for (let k = 0; k < R.c; k++) done += z[k];
  const last = R.page === R.pages - 1 && R.c === z.length - 1 && R.mode === 'page';
  return last ? 1 : (done + z[R.c] * (R.words.length ? R.i / R.words.length : 0)) / tot;
}
function status() {
  if (!R.book) return; markUi(); const left = Math.max(1, Math.round((R.words.length - R.i) / S.wpm));
  const t = R.book.toc.filter(t => t.c <= R.c).pop(); $('tocBtn').textContent = '☰  ' + (t ? t.label : R.book.title);
  $('status').textContent = (R.mode === 'page' ? `Sayfa ${R.page + 1}/${R.pages} · ` : '') + `bölümde ~${left} dk kaldı · kitapta %${Math.round(progress() * 100)}`;
}
let saveT; function save(now) { clearTimeout(saveT); if (!R.book) return; const go = () => { if (!R.book) return; R.book.pos = { c: R.c, i: R.i }; R.book.progress = progress(); return DB.put('books', R.book); }; if (now) return go(); saveT = setTimeout(go, 400); }
async function closeBook() { if (document.fullscreenElement) document.exitFullscreen(); pause(); Pop.hide(); await save(true); R.gen++; R.epub.close(); R.book = R.epub = null; R.words = []; content.replaceChildren(); $('context').replaceChildren(); $('reader').hidden = true; $('home').hidden = false; closePanels(); document.title = 'Okuyucu'; tab('books'); }

/* ---------- modlar ve akış ---------- */
function setMode(m) {
  pause(); Pop.hide(); clearSel(); R.mode = m; document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
  $('rsvp').hidden = m !== 'rsvp'; $('playbar').hidden = m === 'page'; $('prev').hidden = $('next').hidden = m === 'rsvp';
  content.classList.toggle('dim', m === 'guide' && S.dim); clearNow();
  if (R.words.length) { show(pageOf(R.i), false); if (m === 'guide') paintGuide(); if (m === 'rsvp') renderRsvp(); }
  playUi();
}
function playUi() { $('playBtn').textContent = R.playing ? 'Durdur' : 'Başlat'; $('rsvp').classList.toggle('playing', R.playing); $('wpm').textContent = S.wpm + ' kelime/dk'; }
function speed(d) { S.wpm = clamp(S.wpm + d, 80, 900); saveS(); playUi(); status(); }
function play() {
  if (R.playing || R.mode === 'page' || !R.words.length) return; Pop.hide(); clearSel();
  if (R.resume) R.i = Math.max(Core.sentenceStart(R.words, R.i), R.i - 4); R.resume = true;
  R.playing = true; R.ramp = 0; playUi(); step();
}
function pause() { if (!R.playing) return; R.playing = false; clearTimeout(R.timer); playUi(); if (R.mode === 'rsvp') renderRsvp(); save(); status(); }
const toggle = () => R.playing ? pause() : play();
const wait = (ms, f) => { R.timer = setTimeout(() => R.playing && f(), ms); };
/* ilk 8 kelimede yavaş başla */
const rampF = (n = 1) => { const f = R.ramp < 8 ? 1 + .7 * (1 - R.ramp / 8) / Math.max(1, n / 4) : 1; R.ramp += n; return f; };
const dur = i => Core.duration(R.words[i], S.wpm, R.words.avg, S.smart);
async function advance(n) {
  if (n < R.words.length) { R.i = n; if (n % 10 < 4) { status(); save(); } return step(); }
  if (R.c < R.epub.spine.length - 1) { let c = R.c; do { await loadChapter(++c); } while (!R.words.length && c < R.epub.spine.length - 1); R.resume = false; toast('Bölüm bitti. Sürdürmek için Space.'); }
  else { pause(); toast('Kitabın sonuna geldiniz.'); }
}
function step() {
  if (R.mode === 'guide') { const [a, b] = paintGuide(); let t = 0; for (let k = a; k <= b; k++) t += dur(k); return wait(t * rampF(b - a + 1), () => advance(b + 1)); }
  const [a, b] = chunk(R.i), last = R.words[b];
  if (a === b) {
    const parts = S.split ? Core.splitLong(R.words[a].t, R.lang) : [R.words[a].t], d = dur(a) * rampF(); let k = 0;
    const each = Math.max(d / parts.length, parts.length > 1 ? 40000 / S.wpm : 0);
    const go = () => { drawWord(parts[k++]); wait(k < parts.length || !last.end ? each : each * .7, k < parts.length ? go : fin); }; const fin = () => { if (last.end) { drawWord(''); wait(Math.min(260, 20000 / S.wpm + 60), () => advance(b + 1)); } else advance(b + 1); };
    go();
  } else { let t = 0; for (let k = a; k <= b; k++) t += dur(k); drawWord(R.words.slice(a, b + 1).map(w => w.t).join(' '), true); wait(t * rampF(b - a + 1), () => advance(b + 1)); }
}
/* noktalama ve paragraf sınırını aşmayan kelime grubu */
function chunk(i, n = S.chunk) { let b = i; while (b - i + 1 < n && b < R.words.length - 1 && !R.words[b].k) b++; return [i, b]; }
function lineOf(i) {
  const y = k => { const r = els(k)[0].getClientRects()[0]; return r; }, r0 = y(i); let a = i, b = i;
  const same = k => { const r = y(k); return r && Math.abs(r.bottom - r0.bottom) < r0.height * .5 && Math.abs(r.left - r0.left) < view.clientWidth; };
  while (a > 0 && same(a - 1)) a--; while (b < R.words.length - 1 && same(b + 1)) b++; return [a, b];
}
let nowEls = []; const clearNow = () => { nowEls.forEach(e => e.classList.remove('now')); nowEls = []; };
function paintGuide(move = true) {
  clearNow(); if (!R.words.length) return [0, 0]; if (move) { const p = pageOf(R.i); if (p !== R.page) show(p, false); }
  let [a, b] = S.unit === 'line' ? lineOf(R.i) : chunk(R.i, S.group);
  for (let k = a; k <= b; k++) for (const e of els(k)) { e.classList.add('now'); nowEls.push(e); } return [S.unit === 'line' ? R.i : a, b];
}
function drawWord(t, multi) {
  const w = $('word'), f = $('focus'); f.classList.toggle('multi', !!multi); w.style.transform = ''; const W = f.clientWidth;
  if (multi) { w.textContent = t; const s = Math.min(1, (W - 30) / w.offsetWidth); w.style.transform = `translate(${(W - w.offsetWidth * s) / 2}px,-50%) scale(${s})`; return; }
  const c = [...t], o = Core.orp(t, S.shift), b = h('b', {}, c[o] || ''); w.replaceChildren(c.slice(0, o).join(''), b, c.slice(o + 1).join(''));
  const x = W * .38, mid = b.offsetLeft + b.offsetWidth / 2, s = Math.min(1, (W - x - 10) / Math.max(1, w.offsetWidth - mid), (x - 10) / Math.max(1, mid)); w.style.transform = `translate(${x - mid * s}px,-50%) scale(${s})`;
}
function renderRsvp() {
  if (!R.words.length) { drawWord(''); $('context').textContent = 'Bu bölümde metin yok.'; return; }
  const [a, b] = chunk(R.i); drawWord(R.words.slice(a, b + 1).map(w => w.t).join(' '), a !== b); if (R.playing) return;
  const [p, q] = Core.paragraphRange(R.words, R.i), f = []; for (let k = p; k <= q; k++) f.push(h('span', { className: 'w' + (k >= a && k <= b ? ' now' : '') + ['saved', 'hl', 'noted'].map(c => els(k)[0].classList.contains(c) ? ' ' + c : '').join(''), 'data-i': k }, R.words[k].t), ' ');
  $('context').replaceChildren(...f); $('context').querySelector('.now')?.scrollIntoView({ block: 'center' });
}
function moveTo(i) { const was = R.playing; clearTimeout(R.timer); R.playing = false; R.i = clamp(i, 0, R.words.length - 1); R.resume = false; if (was) { play(); } else if (R.mode === 'rsvp') renderRsvp(); else if (R.mode === 'guide') paintGuide(); save(); status(); }
function sentence(d) {
  if (!R.words.length) return; const [a, b] = Core.sentenceRange(R.words, R.i);
  if (d > 0) return moveTo(b + 1 < R.words.length ? b + 1 : a);
  moveTo(R.i - a > 2 || a === 0 ? a : Core.sentenceStart(R.words, a - 1));
}

/* ---------- üzerinde bekle / sürükle ---------- */
const Pop = (() => {
  const pop = $('pop'); let cur = null, hideT, n = 0;
  function place(rects) {
    const r = rects[0], w = pop.offsetWidth, hh = pop.offsetHeight, bot = rects[rects.length - 1].bottom; let y = r.top - hh - 8; if (y < 6) y = Math.min(bot + 8, innerHeight - hh - 6);
    pop.style.left = clamp(r.left + r.width / 2 - w / 2, 12, innerWidth - w - 12) + 'px'; pop.style.top = y + 'px';
  }
  async function open(a, b, nodes, sticky, rec) {
    commit();
    const text = R.words.slice(a, b + 1).map(w => w.t).join(' '), show = Core.strip(text); if (!show) return;
    clearTimeout(hideT); const me = ++n, [s] = Core.sentenceRange(R.words, a), e = Core.sentenceRange(R.words, b)[1];
    cur = { a, b, show, nodes, sticky, rec, c: R.c, text: rangeText(a, b), tr: null, sentence: R.words.slice(s, e + 1).map(w => w.t).join(' ') };
    if (rec || R.lang !== 'en') return draw('');
    const saved = WORDS.get(wkey(show)); draw(saved && saved.tr ? saved.tr : '…');
    const key = a === b && !/^(I|[A-Z]{2,})$/.test(show) && R.words[a].s === a ? show[0].toLowerCase() + show.slice(1) : show;
    const t = await Tr.tr(key); if (me !== n || !cur) return; cur.tr = t || (saved && saved.tr); if (!cur.edit) draw(cur.tr);
  }
  /* yazılmakta olan not, baloncuk başka bir yere tıklanarak kapanırsa da saklanır */
  function commit() {
    const c = cur; if (!c || !c.edit) return; const v = c.edit.value.trim(); c.edit = null;
    if (c.rec) { if (v !== c.rec.note) putNote({ ...c.rec, note: v }); } else if (v) putNote({ ...newNote('hl', c.a, c.b, c.text, v), c: c.c });
  }
  function edit() {
    const t = h('textarea', { value: cur.rec ? cur.rec.note : '', placeholder: 'Notunuz', 'aria-label': 'Not', onkeydown: e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); hide(); clearSel(); } } }); cur.edit = t; cur.sticky = true;
    pop.className = 'wide'; pop.replaceChildren(h('div', { className: 'o' }, short()), t, h('div', { className: 'acts' }, h('button', { onclick: () => { hide(); clearSel(); } }, 'Kaydet'), h('button', { onclick: () => { hide(true); clearSel(); } }, 'Vazgeç')));
    place(cur.nodes.flatMap(x => [...x.getClientRects()])); t.focus();
  }
  const short = () => cur.show.length > 90 ? cur.show.slice(0, 90) + '…' : cur.show;
  function noteActs() {
    const c = cur, done = () => { hide(true); clearSel(); };
    return h('div', { className: 'acts' }, c.rec ? null : h('button', { onclick: async () => { const n = newNote('hl', c.a, c.b, c.text); done(); await putNote(n); } }, 'Vurgula'), h('button', { onclick: edit }, c.rec && c.rec.note ? 'Notu düzenle' : 'Not ekle'),
      h('button', { onclick: async () => { const ok = await copyNotes(c.rec ? Core.noteText(c.rec) : c.text); if (ok) { done(); toast('Kopyalandı.'); } } }, 'Kopyala'), c.rec ? h('button', { onclick: async () => { done(); await delNote(c.rec); } }, 'Vurguyu kaldır') : null);
  }
  function draw(msg) {
    pop.className = '';
    if (cur.rec || R.lang !== 'en') { pop.className = 'wide'; pop.replaceChildren(h('div', { className: 'o' }, short()), cur.rec && cur.rec.note ? h('div', { className: 'm', style: 'white-space:pre-wrap' }, cur.rec.note) : '', noteActs()); pop.hidden = false; return place(cur.nodes.flatMap(x => [...x.getClientRects()])); }
    const st = Tr.state, kids = []; let body = msg;
    if (msg == null) body = st === 'none' ? 'Bu tarayıcıda çeviri yok. Bilgisayarda Chrome ile açın.' : st === 'unavailable' ? 'Chrome bu cihazda İngilizce-Türkçe çeviriyi sunmuyor.' : st === 'loading' ? 'Çeviri paketi indiriliyor…' : st === 'need' ? 'Çeviri paketi bir kez indirilecek.' : 'Çevrilemedi.';
    kids.push(h('div', {}, h('div', { className: 'o' }, short()), h('div', { className: 'm', lang: 'tr' }, body), cur.sticky ? noteActs() : null));
    if (msg == null && st === 'need') kids.push(h('button', { onclick: async () => { const c = cur; const p = Tr.ready(true); draw(null); await p; if (cur === c) open(c.a, c.b, c.nodes, true); } }, 'İndir'));
    if ('speechSynthesis' in self) kids.push(h('button', { 'aria-label': 'Seslendir', title: 'Seslendir', onclick: () => speak(cur.show) }, '▸))'));
    const on = WORDS.has(wkey(cur.show)); if (cur.b - cur.a < 12) kids.push(h('button', { className: 'star' + (on ? ' on' : ''), 'aria-pressed': on, 'aria-label': on ? 'Defterden çıkar' : 'Deftere kaydet', title: on ? 'Defterden çıkar' : 'Deftere kaydet', onclick: star }, on ? '★' : '☆'));
    pop.replaceChildren(...kids); pop.hidden = false; place(cur.nodes.flatMap(x => [...x.getClientRects()]));
  }
  async function star() { const c = cur; await toggleWord(c.show, c.tr, c.sentence); if (cur === c) draw(c.tr); }
  const hide = drop => { if (drop !== true) commit(); clearTimeout(hideT); n++; cur = null; pop.hidden = true; };
  const later = () => { clearTimeout(hideT); if (cur && !cur.sticky) hideT = setTimeout(() => { hide(); unmark(); }, 260); };
  pop.addEventListener('mouseenter', () => clearTimeout(hideT)); pop.addEventListener('mouseleave', later);
  return { open, hide, later, keep: () => clearTimeout(hideT), get cur() { return cur; }, progress() { if (!cur) return; const m = pop.querySelector('.m'); if (Tr.state === 'loading' && cur.tr == null && m) m.textContent = `Çeviri paketi indiriliyor… %${Tr.pct}`; } };
})();
function speak(t) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .9; speechSynthesis.speak(u); }

let hovT, hovI = -1, drag = null, touch = false; addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; }, true);
const unmark = () => document.querySelectorAll('.w.hov').forEach(e => e.classList.remove('hov'));
const clearHov = () => { hovI = -1; unmark(); };
const clearSel = () => { document.querySelectorAll('.w.sel').forEach(e => e.classList.remove('sel')); };
const wordAt = e => { const t = e.target.closest?.('.w'); return t ? +t.dataset.i : -1; };
const nodesFor = (box, a, b) => { const o = []; if (box === content) for (let k = a; k <= b; k++) o.push(...els(k)); else o.push(...[...box.querySelectorAll('.w')].filter(e => +e.dataset.i >= a && +e.dataset.i <= b)); return o; };
for (const box of [content, $('context')]) {
  box.addEventListener('mouseover', e => {
    if (R.playing || !S.hover || R.lang !== 'en' || drag || (Pop.cur && Pop.cur.sticky)) return;
    const i = wordAt(e); if (i < 0) { clearTimeout(hovT); hovI = -1; Pop.later(); return; }
    if (i === hovI) { Pop.keep(); return; } hovI = i; clearTimeout(hovT); Pop.later();
    hovT = setTimeout(() => { if (hovI !== i || drag || R.playing) return; clearHov(); hovI = i; const ns = nodesFor(box, i, i); ns.forEach(x => x.classList.add('hov')); Pop.open(i, i, ns, false); }, 350);
  });
  box.addEventListener('mouseleave', () => { clearTimeout(hovT); hovI = -1; Pop.later(); });
  box.addEventListener('mousedown', e => {
    if (e.button || R.playing) return; if (e.target.closest('a')) return; clearSel(); clearTimeout(hovT); clearHov(); Pop.hide();
    const i = wordAt(e); if (i >= 0) { drag = { box, a: i, b: i, moved: false }; e.preventDefault(); document.activeElement?.blur?.(); }
  });
  box.addEventListener('mousemove', e => {
    if (!drag || drag.box !== box) return; const i = wordAt(e); if (i < 0 || (i === drag.b)) return; drag.b = i; drag.moved = true; clearSel(); nodesFor(box, Math.min(drag.a, i), Math.max(drag.a, i)).forEach(x => x.classList.add('sel'));
  });
}
addEventListener('mouseup', () => {
  if (!drag) return; const d = drag; drag = null; const a = Math.min(d.a, d.b), b = Math.max(d.a, d.b);
  if (d.moved) { Pop.open(a, b, nodesFor(d.box, a, b), true); if (a === b) nodesFor(d.box, a, b).forEach(x => x.classList.add('sel')); return; }
  const sp = spotAt(a); if (sp) Pop.open(sp.a, sp.b, nodesFor(d.box, sp.a, sp.b), true, sp.n); else if (touch && R.lang === 'en') { nodesFor(d.box, a, a).forEach(x => x.classList.add('sel')); Pop.open(a, a, nodesFor(d.box, a, a), true); }
  if (R.mode === 'rsvp' && (touch || sp)) return;
  if (R.mode !== 'page') moveTo(a); else { R.i = a; save(); status(); }
});
addEventListener('mousedown', e => { if (!e.target.closest('#pop,#content .w,#context .w')) { Pop.hide(); clearSel(); } if (!e.target.closest('.panel,#tocBtn,#setBtn,#noteBtn')) closePanels(); });
document.addEventListener('copy', e => { const s = [...document.querySelectorAll('.w.sel')]; if (!s.length) return; const ids = [...new Set(s.map(x => +x.dataset.i))]; e.clipboardData.setData('text/plain', ids.map(i => R.words[i].t).join(' ')); e.preventDefault(); });
/* kitap içi bağlantılar */
content.addEventListener('click', async e => { const a = e.target.closest('a[data-c]'); if (!a) { if (e.target.closest('a[href="#"]')) e.preventDefault(); return; } e.preventDefault(); const from = { c: R.c, i: R.i }; await loadChapter(+a.dataset.c, 0, a.dataset.id); R.from = from; $('returnBtn').hidden = false; });
$('returnBtn').onclick = async () => { const f = R.from; R.from = null; $('returnBtn').hidden = true; if (f) await loadChapter(f.c, f.i); };

/* ---------- paneller ---------- */
function closePanels() { document.querySelectorAll('.panel').forEach(p => p.hidden = true); }
$('markBtn').onclick = () => { toggleMark(); $('markBtn').blur(); }; $('noteBtn').onclick = toggleNotes;
$('tocBtn').onclick = () => {
  const p = $('tocPanel'), was = p.hidden; closePanels(); if (!was) return; const cur = R.book.toc.filter(t => t.c <= R.c).pop();
  p.replaceChildren(...R.book.toc.map(t => h('button', { style: `padding-left:${12 + t.depth * 16}px`, 'aria-current': t === cur ? 'true' : null, onclick: () => { closePanels(); loadChapter(t.c, 0, t.id); } }, t.label))); p.hidden = false; p.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' });
};
$('setBtn').onclick = () => { const p = $('setPanel'), was = p.hidden; closePanels(); if (was) { drawSettings(); p.hidden = false; } };
function drawSettings() {
  const upd = (k, v) => { S[k] = v; saveS(); applyS(); if (['fs', 'lh', 'measure', 'font'].includes(k)) layout(); content.classList.toggle('dim', R.mode === 'guide' && S.dim); if (!R.playing) { if (R.mode === 'guide') paintGuide(); if (R.mode === 'rsvp') renderRsvp(); } };
  const row = (l, c) => h('label', { className: 'set' }, h('span', {}, l), c);
  const range = (l, k, a, b, st) => row(l, h('input', { type: 'range', min: a, max: b, step: st, value: S[k], oninput: e => upd(k, +e.target.value) }));
  const check = (l, k) => row(l, h('input', { type: 'checkbox', checked: S[k], onchange: e => upd(k, e.target.checked) }));
  const sel = (l, k, o) => row(l, h('select', { onchange: e => { const v = o[e.target.selectedIndex][0]; upd(k, v); } }, o.map(([v, t]) => h('option', { selected: S[k] === v }, t))));
  $('setPanel').replaceChildren(h('h2', {}, 'Görünüm'), sel('Zemin', 'theme', [['cream', 'Krem'], ['white', 'Beyaz'], ['dark', 'Koyu']]),
    sel('Yazı tipi', 'font', [['Georgia, serif', 'Georgia'], ['"Iowan Old Style", Georgia, serif', 'Iowan Old Style'], ['Charter, Georgia, serif', 'Charter'], ['system-ui, sans-serif', 'Düz (sistem)']]),
    range('Yazı boyu', 'fs', 15, 34, 1), range('Satır aralığı', 'lh', 1.35, 2.1, .05), range('Satır uzunluğu', 'measure', 22, 46, 1),
    h('h2', {}, 'Rehberli okuma'), sel('Vurgulanan', 'unit', [['group', 'Kelime grubu'], ['line', 'Satır']]), sel('Gruptaki kelime', 'group', [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']]), check('Kalan metni soluklaştır', 'dim'),
    h('h2', {}, 'RSVP'), sel('Bir seferde', 'chunk', [[1, '1 kelime'], [2, '2 kelime'], [3, '3 kelime']]), sel('Kırmızı harf', 'shift', [[-1, 'Bir harf solda'], [0, 'Standart'], [1, 'Bir harf sağda']]), check('Uzun Türkçe kelimeleri böl', 'split'), check('Noktalamada duraksa', 'smart'),
    h('h2', {}, 'Çeviri'), check('Üzerinde bekleyince çevir', 'hover'),
    h('h2', {}, 'Tuşlar'), h('dl', { className: 'keys' }, [['R / G', 'RSVP / rehberli okuma aç, kapa'], ['Space', 'Durdur, başlat (sayfada: ilerle)'], ['← →', 'Sayfa çevir; akışta cümle başı, sonraki cümle'], ['↑ ↓', 'Hızlandır, yavaşlat'], ['B / N', 'Yer imi koy, kaldır / notları aç'], ['F', 'Tam ekran aç, kapa'], ['Esc', 'Tam ekrandan çık; sayfa görünümüne dön']].flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])));
}
$('backBtn').onclick = closeBook; $('prev').onclick = () => turn(-1); $('next').onclick = () => turn(1); $('playBtn').onclick = toggle; $('sentBtn').onclick = () => sentence(-1); $('slower').onclick = () => speed(-10); $('faster').onclick = () => speed(10);
document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { setMode(b.dataset.mode); b.blur(); });

/* ---------- tam ekran ---------- */
const root = document.documentElement; let barT;
const isFull = () => root.classList.contains('full');
function bars() { if (!isFull()) return; root.classList.add('bars'); clearTimeout(barT); barT = setTimeout(() => { if (document.querySelector('.panel:not([hidden])') || Pop.cur || document.querySelector('.rtop:hover,footer:hover')) return bars(); root.classList.remove('bars'); }, 1800); }
async function full() { try { if (document.fullscreenElement) await document.exitFullscreen(); else await root.requestFullscreen({ navigationUI: 'hide' }); } catch { toast('Tarayıcı tam ekrana izin vermedi.'); } }
document.addEventListener('fullscreenchange', () => { const on = !!document.fullscreenElement; root.classList.toggle('full', on); $('fullBtn').setAttribute('aria-pressed', on); $('fullBtn').title = on ? 'Tam ekrandan çık (F veya Esc)' : 'Tam ekran (F)'; $('fullBtn').querySelector('.lbl').textContent = on ? ' Küçült' : ' Tam ekran'; document.activeElement?.blur?.(); Pop.hide(); on ? bars() : root.classList.remove('bars'); });
$('fullBtn').hidden = !document.fullscreenEnabled; $('fullBtn').onclick = full;
let mx = 0, my = 0; addEventListener('mousemove', e => { if (Math.abs(e.clientX - mx) + Math.abs(e.clientY - my) > 3) { mx = e.clientX; my = e.clientY; bars(); } }); addEventListener('pointerdown', bars);
let wheelAt = 0; $('stage').addEventListener('wheel', e => { if (R.mode === 'rsvp' || !R.book) return; const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; const now = Date.now(), fresh = now - wheelAt > 180; if (Math.abs(d) < 8) return; wheelAt = now; if (fresh && !R.playing) turn(Math.sign(d)); }, { passive: true });
let rsT; new ResizeObserver(() => { clearTimeout(rsT); rsT = setTimeout(() => { if (R.book && R.words.length) { layout(); if (R.mode === 'rsvp' && !R.playing) renderRsvp(); } }, 80); }).observe($('stage'));

addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const tag = e.target.tagName; const field = /^(INPUT|SELECT|TEXTAREA)$/.test(tag);
  if (!R.book) { if (Study.on) Study.key(e, field); return; }
  if (e.key === 'Escape') { if (document.querySelector('.panel:not([hidden])')) return closePanels(); if (Pop.cur) { Pop.hide(true); return clearSel(); } if (R.mode !== 'page') setMode('page'); return; }
  if (field || (tag === 'BUTTON' && (e.key === ' ' || e.key === 'Enter'))) return;
  const k = e.key.toLowerCase(), flow = R.mode !== 'page'; let hit = true;
  if (k === 'r') setMode(R.mode === 'rsvp' ? 'page' : 'rsvp'); else if (k === 'g') setMode(R.mode === 'guide' ? 'page' : 'guide');
  else if (k === 'b') { if (!e.repeat) toggleMark(); } else if (k === 'n') toggleNotes(); else if (k === 'f') { if (!e.repeat) full(); } else if (k === ' ') flow ? toggle() : turn(e.shiftKey ? -1 : 1);
  else if (k === 'arrowleft') flow ? sentence(-1) : turn(-1); else if (k === 'arrowright') flow ? sentence(1) : turn(1);
  else if (k === 'pageup') turn(-1); else if (k === 'pagedown') turn(1);
  else if (k === 'arrowup' && flow) speed(10); else if (k === 'arrowdown' && flow) speed(-10); else hit = false;
  if (hit) { e.preventDefault(); if (R.lang === 'en' && Tr.state === 'need') Tr.ready(true); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); save(true); } }); addEventListener('pagehide', () => save(true));

/* ---------- kitaplık ---------- */
async function hash(buf) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join(''); }
/* bırakılan klasördeki bütün dosyalar (Apple Kitaplar'ın .epub klasörü) */
async function readDir(dir) {
  const out = [], walk = async (d, path) => {
    const r = d.createReader(); for (;;) {
      const es = await new Promise((ok, no) => r.readEntries(ok, no)); if (!es.length) break;
      for (const e of es) e.isDirectory ? await walk(e, path + e.name + '/') : out.push([path + e.name, new Uint8Array(await (await new Promise((ok, no) => e.file(ok, no))).arrayBuffer())]);
    }
  }; await walk(dir, ''); return out;
}
const why = e => e && /NotReadable|NotFound|Security/.test(e.name) ? 'Dosya okunamadı. iCloud’daysa önce Finder’da bilgisayara indirin, sonra yeniden deneyin.' : (e && e.message) || 'Dosya açılamadı.';
function problem(items) {
  $('problem')?.remove(); if (!items.length) return;
  $('home').querySelector('.top').after(h('div', { id: 'problem', role: 'alert' }, h('div', {}, items.map(([n, m]) => h('p', {}, h('strong', {}, n), ' ' + m))), h('button', { onclick: () => $('problem').remove() }, 'Kapat')));
}
/* dosya ya da bırakılan klasör */
async function addFiles(files) {
  let last = null, n = 0; const bad = []; problem([]); if (files.length) busy('Kitap ekleniyor…');
  for (const f of files) {
    if (!f.isDirectory && /\.ibooks(\.zip)?$/i.test(f.name)) { bad.push([f.name, 'Apple’a özgü .ibooks biçimi açılamıyor, EPUB gerekir.']); continue; }
    if (!f.isDirectory && !/\.(epub|zip)$/i.test(f.name)) { bad.push([f.name, 'Yalnızca EPUB açılıyor.']); continue; }
    try { last = await addBook(f.isDirectory ? await Epub.pack(await readDir(f)) : await Epub.normalize(await f.arrayBuffer())); n++; } catch (e) { console.warn(e); bad.push([f.name, why(e)]); }
  }
  $('toast').hidden = true;
  if (n) { navigator.storage?.persist?.(); await drawBooks(); }
  if (bad.length) problem(bad); else if (n === 1) openBook(last);
}
function busy(m) { clearTimeout(toastT); $('toast').textContent = m; $('toast').hidden = false; }
async function addBook(buf) {
  const id = await hash(buf); if (await DB.get('books', id)) return id;
  const e = await Epub.open(buf), sizes = await e.sizes();
  await DB.put('files', { id, blob: new Blob([buf]) }); await DB.put('books', { id, title: e.title, author: e.author, toc: e.toc, sizes, cover: e.cover, added: Date.now(), opened: Date.now(), pos: null, progress: 0 }); e.close(); return id;
}
let covers = [];
async function drawBooks() {
  const bs = (await DB.all('books')).sort((a, b) => b.opened - a.opened); covers.forEach(URL.revokeObjectURL); covers = [];
  if (!bs.length) return $('books').replaceChildren(h('div', { className: 'empty' }, h('h1', {}, 'İlk kitabınızı ekleyin'), h('p', {}, 'EPUB dosyasını bu pencereye sürükleyin ya da seçin. Kitaplarınız ve kelimeleriniz yalnızca bu tarayıcıda durur, hiçbir yere yüklenmez.'), h('div', { className: 'row', style: 'justify-content:center' }, h('button', { className: 'primary', onclick: () => $('file').click() }, 'EPUB seç'), h('button', { onclick: async () => openBook(await addBook(await sampleBook())) }, 'Örnek metinle dene'))));
  $('books').replaceChildren(h('div', { className: 'grid' }, bs.map(b => {
    let c = b.title; if (b.cover) { const u = URL.createObjectURL(b.cover); covers.push(u); c = h('img', { src: u, alt: '' }); }
    return h('div', { className: 'book' }, h('button', { className: 'open', onclick: () => openBook(b.id) }, h('div', { className: 'cover' }, c), h('div', { className: 'bt' }, b.title), h('div', { className: 'ba' }, b.author || '\u00a0'), h('div', { className: 'bar', title: '%' + Math.round((b.progress || 0) * 100) }, h('i', { style: `width:${(b.progress || 0) * 100}%` }))),
      bookNotes(b.id).length ? h('button', { className: 'link del', style: 'margin-right:8px', onclick: async () => { await openBook(b.id); if (R.book) toggleNotes(); } }, `Notlar (${bookNotes(b.id).length})`) : null,
      confirmBtn('Kaldır', 'Kaldırmak için yeniden tıklayın', 'del', async () => { await DB.del('files', b.id); await DB.del('books', b.id); drawBooks(); }));
  })));
}
function confirmBtn(l, l2, cls, f) { let t = 0; const b = h('button', { className: 'link ' + cls, onclick: () => { if (t) { clearTimeout(t); return f(); } b.textContent = l2; b.classList.add('bad'); t = setTimeout(() => { t = 0; b.textContent = l; b.classList.remove('bad'); }, 3500); } }, l); return b; }
async function sampleBook() {
  JSZip.defaults.date = new Date(2026, 0, 1); /* aynı içerik, aynı kimlik */ const z = new JSZip(), X = (t, l, b) => `<html xmlns="http://www.w3.org/1999/xhtml" lang="${l}"><head><title>${t}</title></head><body><h1>${t}</h1>${b.map(p => `<p>${p}</p>`).join('')}</body></html>`;
  z.file('mimetype', 'application/epub+zip'); z.file('META-INF/container.xml', '<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="b.opf"/></rootfiles></container>');
  z.file('b.opf', '<package xmlns="http://www.idpf.org/2007/opf"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Örnek metin</dc:title><dc:creator>Okuyucu</dc:creator><dc:language>en</dc:language></metadata><manifest><item id="n" href="n.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="a" href="a.xhtml" media-type="application/xhtml+xml"/><item id="b" href="b.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="a"/><itemref idref="b"/></spine></package>');
  z.file('n.xhtml', '<html xmlns="http://www.w3.org/1999/xhtml"><body><nav><ol><li><a href="a.xhtml">The Listening Room</a></li><li><a href="b.xhtml">Dinleme Odası</a></li></ol></nav></body></html>');
  z.file('a.xhtml', X('The Listening Room', 'en', ['When Dr. Hale first opened the door, the room seemed to swallow every sound. There were no windows, and the walls were covered with thick grey foam. She sat down, put on the headphones, and waited.', '“Tell me when you hear something,” said the voice, “even if you are not sure.”', 'At first there was only silence. Then, little by little, she began to notice things she had always ignored: her own breath, the faint rustle of her sleeve, the slow beat of her heart. It turned out that silence was never empty. It was full of small sounds that ordinary life had covered up.', 'She came across the same idea years later, in a letter written by an old teacher. We do not listen with our ears alone, he had written; we listen with what we expect to hear. She carried out a hundred tests in that room, but she never forgot the first one.']));
  z.file('b.xhtml', X('Dinleme Odası', 'tr', ['Dr. Hale kapıyı ilk açtığında oda bütün sesleri yutmuş gibiydi. Pencere yoktu, duvarlar kalın gri süngerle kaplıydı. Oturdu, kulaklığı taktı ve bekledi.', '“Bir şey duyduğunuzda söyleyin,” dedi ses, “emin olmasanız bile.”', 'Başta yalnızca sessizlik vardı. Sonra yavaş yavaş, her zaman görmezden geldiği şeyleri fark etmeye başladı: kendi nefesini, kolunun hafif hışırtısını, kalbinin ağır atışını. Sessizliğin hiçbir zaman boş olmadığını, alışkanlıklarımızdan uzaklaştırılamayacağını düşündü.']));
  return z.generateAsync({ type: 'arraybuffer' });
}
$('addBtn').onclick = () => $('file').click(); $('file').onchange = e => { addFiles([...e.target.files]); e.target.value = ''; };
addEventListener('dragover', e => { e.preventDefault(); if (e.dataTransfer.types.includes('Files')) $('drop').hidden = false; }); addEventListener('dragleave', e => { if (!e.relatedTarget) $('drop').hidden = true; });
addEventListener('drop', async e => { e.preventDefault(); $('drop').hidden = true; const f = [...e.dataTransfer.items].filter(i => i.kind === 'file').map(i => { const en = i.webkitGetAsEntry?.(); return en && en.isDirectory ? en : i.getAsFile(); }).filter(Boolean); if (!f.length) return; if (R.book) await closeBook(); addFiles(f); });

/* ---------- kelimeler ve çalışma ---------- */
function tab(t) { Study.on = false; $('books').hidden = t !== 'books'; $('words').hidden = t !== 'words'; $('tabBooks').setAttribute('aria-selected', t === 'books'); $('tabWords').setAttribute('aria-selected', t === 'words'); badge(); t === 'books' ? drawBooks() : drawWords(); }
const due = () => [...WORDS.values()].filter(w => Core.isDue(w));
function badge() { const n = due().length; $('dueBadge').textContent = n; $('dueBadge').hidden = !n; }
$('tabBooks').onclick = () => tab('books'); $('tabWords').onclick = () => tab('words');
const marked = w => { const c = Core.cloze(w.sentence, w.text); return c ? [c[0], h('mark', {}, c[1]), c[2]] : [w.sentence]; };
const whenTxt = w => { const d = Math.ceil(((w.due || 0) - Date.now()) / Core.DAY); return !w.seen ? 'yeni' : d <= 0 ? 'bugün' : d === 1 ? 'yarın' : `${d} gün sonra`; };
function drawWords(q = '') {
  const all = [...WORDS.values()].sort((a, b) => b.added - a.added), n = due().length;
  if (!all.length) return $('words').replaceChildren(h('div', { className: 'empty' }, h('h1', {}, 'Defteriniz boş'), h('p', {}, 'İngilizce okurken bir kelimenin üzerinde bekleyin ya da öbeği sürükleyerek seçin, sonra baloncuktaki yıldıza basın. Kelime, geçtiği cümleyle buraya gelir.'), h('div', { className: 'row', style: 'justify-content:center' }, NOTES.size ? h('button', { onclick: backup }, 'Notları yedekle') : null, h('button', { onclick: restore }, 'Yedekten geri yükle'))));
  const list = h('div'); const fill = s => { s = s.toLocaleLowerCase('tr'); list.replaceChildren(...all.filter(w => !s || (w.text + ' ' + w.tr).toLocaleLowerCase('tr').includes(s)).map(w => h('div', { className: 'item' }, h('span', { className: 'en', lang: 'en' }, w.text),
    h('input', { type: 'text', value: w.tr, placeholder: 'Anlamını yazın', 'aria-label': w.text + ' anlamı', onchange: e => { w.tr = e.target.value.trim(); DB.put('words', w); } }), h('span', { className: 'when' }, whenTxt(w)), confirmBtn('Sil', 'Emin misiniz?', '', async () => { WORDS.delete(w.id); await DB.del('words', w.id); badge(); drawWords(); }), h('div', { className: 'sent', lang: 'en' }, marked(w))))); };
  $('words').replaceChildren(h('section', { className: 'study' }, h('div', {}, h('h2', {}, n ? `Bugün ${n} kelime var` : 'Bugünlük bitti'), h('p', {}, n ? 'Bildikleriniz seyrekleşir, bilemedikleriniz geri gelir.' : 'İsterseniz ek çalışma yapın; tekrar tarihleri değişmez.')), h('div', { className: 'row' }, h('button', { className: 'primary', onclick: () => Study.start('card') }, 'Kartlarla çalış'), h('button', { onclick: () => Study.start('cloze') }, 'Boşluk doldur'))),
    h('div', { className: 'row tools' }, h('input', { type: 'search', placeholder: `${all.length} kelimede ara`, 'aria-label': 'Kelimelerde ara', oninput: e => fill(e.target.value) }), h('button', { onclick: backup, title: 'Kelimeler, notlar ve yer imleri' }, 'Yedekle'), h('button', { onclick: restore }, 'Geri yükle')), list); fill(q);
}
function backup() { saveFile(`okuyucu-yedek-${new Date().toLocaleDateString('sv')}.json`, JSON.stringify({ okuyucu: 1, words: [...WORDS.values()], notes: [...NOTES.values()] }, null, 1), 'application/json'); }
function restore() { const i = h('input', { type: 'file', accept: '.json', onchange: async () => { try { const d = JSON.parse(await i.files[0].text()); if (!d.okuyucu || !Array.isArray(d.words)) throw 0; const str = v => typeof v === 'string' ? v : '', num = v => Number.isFinite(v) ? v : 0; let n = 0, m = 0; for (const x of d.words) { const id = typeof x.text === 'string' && wkey(x.text); if (!id || WORDS.has(id)) continue; const w = { id, text: x.text, tr: str(x.tr), sentence: str(x.sentence), sentenceTr: str(x.sentenceTr), book: str(x.book), added: num(x.added), box: num(x.box), due: num(x.due), seen: num(x.seen), miss: num(x.miss), last: num(x.last) }; await DB.put('words', w); WORDS.set(id, w); n++; } for (const x of Array.isArray(d.notes) ? d.notes : []) { if (!str(x.id) || !str(x.book) || !str(x.text) || NOTES.has(x.id)) continue; const r = { id: x.id, book: x.book, title: str(x.title), author: str(x.author), type: x.type === 'mark' ? 'mark' : 'hl', c: num(x.c), a: num(x.a), b: num(x.b), text: x.text, note: str(x.note), chapter: str(x.chapter), added: num(x.added) }; await DB.put('notes', r); NOTES.set(r.id, r); m++; } toast(`${n} kelime, ${m} not ve yer imi eklendi.`); badge(); drawWords(); } catch { toast('Bu dosya bir Okuyucu yedeği değil.'); } } }); i.click(); }

const Study = {
  on: false, q: [], kind: 'card', open: false, extra: false, total: 0, ok: 0,
  start(kind) { let q = due(); this.extra = !q.length; if (this.extra) q = [...WORDS.values()]; q = q.map(w => [Math.random(), w]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, 30); Object.assign(this, { on: true, q, kind, open: false, total: q.length, ok: 0, missed: new Set() }); this.draw(); },
  draw(ans) {
    const w = this.q[0], M = $('words');
    if (!w) { this.on = false; badge(); const more = !this.extra && due().length; return M.replaceChildren(h('div', { className: 'empty' }, h('h1', {}, 'Tur bitti'), h('p', {}, `${this.total} kelimeden ${this.total - this.missed.size} tanesini ilk seferde bildiniz.`), h('div', { className: 'row', style: 'justify-content:center' }, more ? h('button', { className: 'primary', onclick: () => this.start(this.kind) }, `Kalan ${more} kelimeyle sürdür`) : null, h('button', { onclick: () => drawWords() }, 'Deftere dön')))); }
    const top = h('div', { className: 'count' }, h('span', {}, `${this.q.length} kart kaldı`), h('button', { className: 'link', onclick: () => { this.on = false; badge(); drawWords(); } }, 'Bitir'));
    const say = 'speechSynthesis' in self ? h('button', { onclick: () => speak(w.text) }, 'Seslendir') : null, grades = h('div', { className: 'row acts' }, h('button', { onclick: () => this.grade(0) }, 'Bilemedim (1)'), h('button', { onclick: () => this.grade(1) }, 'Zorlandım (2)'), h('button', { className: 'primary', onclick: () => this.grade(2) }, 'Bildim (3)'));
    const full = [h('div', { className: 's', lang: 'en' }, marked(w))], back = [h('div', { className: 'a' }, w.tr || 'Anlam kaydedilmemiş; defterden ekleyebilirsiniz.'), w.sentenceTr ? h('div', { className: 'st' }, w.sentenceTr) : null];
    const cz = this.kind === 'cloze' && Core.cloze(w.sentence, w.text); let kids;
    if (this.kind === 'card') kids = [h('div', { className: 'q', lang: 'en' }, w.text), ...full, ...(this.open ? [...back, grades] : [h('div', { className: 'row acts' }, say, h('button', { className: 'primary', onclick: () => this.reveal() }, 'Anlamı göster (Space)'))])];
    else if (!this.open) kids = [h('div', { className: 'a' }, w.tr || '(anlam yok)'), h('div', { className: 's', lang: 'en' }, cz ? [cz[0], '_____', cz[2]] : 'İngilizcesini yazın'), h('input', { type: 'text', autocomplete: 'off', spellcheck: false, 'aria-label': 'İngilizcesi', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); this.check(e.target.value); } } }), h('div', { className: 'row acts' }, h('button', { className: 'primary', onclick: () => this.check(M.querySelector('input').value) }, 'Denetle (Enter)'))];
    else kids = [h('div', { className: 'q', lang: 'en' }, w.text), h('div', { className: ans ? 'good' : 'bad' }, ans ? 'Doğru' : 'Doğrusu bu; birazdan yeniden gelecek'), ...full, ...back, h('div', { className: 'row acts' }, say, h('button', { className: 'primary', onclick: () => this.grade(ans ? 2 : 0) }, 'Sıradaki (Enter)'))];
    this.ans = ans; M.replaceChildren(h('div', { className: 'card' }, top, kids)); M.querySelector('.card input')?.focus();
  },
  reveal() { this.open = true; this.draw(); },
  check(v) { this.open = true; this.draw(!!v.trim() && Core.norm(v) === this.q[0].id); },
  grade(g) {
    const w = this.q.shift(); this.open = false; if (g === 0) { this.missed.add(w.id); this.q.splice(Math.min(3, this.q.length), 0, w); }
    /* bu turda bilinemeyen kelime, sonra bilinse de yarın yeniden gelir */
    if (!this.extra) { const n = Core.grade(w, g === 2 && this.missed.has(w.id) ? 1 : g); if (WORDS.has(w.id)) { Object.assign(w, n); DB.put('words', w); } } this.draw();
  },
  key(e, field) {
    if (field) return; const k = e.key; if (e.target.tagName === 'BUTTON' && (k === ' ' || k === 'Enter')) return;
    if (this.kind === 'card') { if (!this.open && (k === ' ' || k === 'Enter')) { e.preventDefault(); this.reveal(); } else if (this.open && '123'.includes(k)) this.grade(+k - 1); }
    else if (this.open && k === 'Enter') { e.preventDefault(); this.grade(this.ans ? 2 : 0); }
  }
};
applyS();
(async () => { try { WORDS = new Map((await DB.all('words')).map(w => [w.id, w])); NOTES = new Map((await DB.all('notes')).map(n => [n.id, n])); tab('books'); } catch { $('books').replaceChildren(h('div', { className: 'empty' }, h('h1', {}, 'Depolama açılamadı'), h('p', {}, 'Tarayıcı bu sayfanın veri saklamasına izin vermiyor. Gizli pencerede olabilirsiniz.'))); } })();
