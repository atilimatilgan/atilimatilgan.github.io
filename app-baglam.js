/* Bağlam: arayüz. Bütün veri tarayıcıda (localStorage) kalır. */
{
const $ = id => document.getElementById(id), KEY = 'baglam:v1';
/* h('button.primary', {onclick}, 'metin', çocuk...) : metin her zaman textContent olarak eklenir */
const h = (sel, props, ...kids) => {
  const [tag, ...cls] = sel.split('.'), e = document.createElement(tag); if (cls.length) e.className = cls.join(' ');
  if (props && (props.nodeType || typeof props !== 'object' || Array.isArray(props))) { kids.unshift(props); props = null; }
  for (const [k, v] of Object.entries(props || {})) if (v != null && v !== false) k in e && !k.includes('-') ? e[k] = v : e.setAttribute(k, v);
  e.append(...kids.flat(9).filter(k => k != null && k !== false)); return e;
};
const btn = (label, onclick, cls = '', props) => h('button' + cls, { type: 'button', onclick, ...props }, label);
const num = n => n.toLocaleString('tr-TR');
let tt; const toast = (m, ms = 3600) => { const t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, ms); };

/* ---------- veri ---------- */
const DEF = { packs: 1, limit: 60, front: 'mix', auto: false, level: 'B1' };
let W = new Map(), ST = [], LOG = {}, S = { ...DEF }, DAY = null, saveBad = false;
const pool = () => { const a = [...W.values()].filter(w => w.tr); if (a.length < 12) for (const w of SAMPLE.words) if (!W.has(w.id)) a.push(w); return a; };
const SAMPLE = Core.parsePack(ORNEK_PAKET);
function dump() { return { app: 'baglam', v: 1, words: [...W.values()], stories: ST, log: LOG, set: S, day: DAY }; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(dump())); saveBad = false; } catch { if (!saveBad) toast('Tarayıcı kaydetmeye izin vermiyor. Sekmeyi kapatmadan önce Ayarlar’dan yedek al.', 8000); saveBad = true; } }
function restore(d) { W = new Map((d.words || []).filter(w => w && w.id && w.en).map(w => [w.id, w])); ST = d.stories || []; LOG = d.log || {}; S = { ...DEF, ...d.set }; DAY = d.day || null; }
function addPack(p, sample) {
  let nw = 0, ns = 0;
  for (const w of p.words) { const o = W.get(w.id); if (!o) { W.set(w.id, { ...w, st: 'wait', added: Date.now(), ...(sample && { sample: 1 }) }); nw++; } else { if (!o.tr || o.sample && !sample) o.tr = w.tr; o.pos = w.pos || o.pos; if (w.ex.length) o.ex = w.ex; if (!sample) delete o.sample; } }
  for (const s of p.stories) if (!ST.some(x => x.id === s.id)) { ST.push({ ...s, ...(sample && { sample: 1 }) }); ns++; }
  return [nw, ns];
}
try { const d = JSON.parse(localStorage.getItem(KEY)); d ? restore(d) : addPack(SAMPLE, true); } catch { if (!W.size) addPack(SAMPLE, true); }
const log = (k, n = 1) => { const d = LOG[Core.dayKey()] ||= {}; d[k] = (d[k] || 0) + n; };

/* ---------- günün planı ---------- */
/* Sıra: kullanıcının parçaları, sonra Türkçesi yazılı kendi kelimeleri, en son örnekler. */
const looseWords = () => [...W.values()].filter(w => w.st === 'wait' && w.tr && !w.sample && !ST.some(s => s.targets.includes(w.id)));
const nextStories = () => { const l = ST.filter(s => !s.read), own = l.filter(s => !s.sample); return own.length ? own : looseWords().length ? [] : l; };
function plan() {
  const k = Core.dayKey(); if (DAY && DAY.k === k && DAY.stories.every(id => ST.some(s => s.id === id))) return DAY;
  DAY = { k, stories: nextStories().slice(0, S.packs).map(s => s.id), loose: [], done: {} };
  if (!DAY.stories.length) DAY.loose = looseWords().slice(0, 6 * S.packs).map(w => w.id);
  save(); return DAY;
}
const dayStories = () => plan().stories.map(id => ST.find(s => s.id === id)).filter(Boolean);
const dayWords = () => [...new Set([...dayStories().flatMap(s => s.targets), ...plan().loose])].map(id => W.get(id)).filter(w => w && w.tr);
const newWords = () => dayWords().filter(w => w.st === 'wait');
const due = () => { const left = Math.max(0, S.limit - ((LOG[Core.dayKey()] || {}).rev || 0)); return [...W.values()].filter(w => w.st === 'learn' && Core.isDue(w.card)).sort((a, b) => a.card.due - b.card.due).slice(0, left); };
function steps() {
  const d = plan(), rv = due(), nw = newWords(), rd = dayStories().filter(s => !s.read), learned = [...W.values()].filter(w => w.st === 'learn'), t = LOG[d.k] || {};
  return [
    { id: 'rev', name: 'Tekrar', done: !rv.length, info: rv.length ? `${rv.length} kart, yaklaşık ${Math.max(1, Math.round(rv.length / 6))} dakika` : t.rev ? `${t.rev} kart tekrar edildi` : 'Bugün zamanı gelen kart yok', go: review },
    { id: 'new', name: 'Yeni kelimeler', done: !nw.length, info: nw.length ? nw.map(w => w.en).join(', ') : t.new ? `${t.new} kelime eklendi` : 'Bekleyen yeni kelime yok', go: intro },
    { id: 'read', name: 'Okuma ve soruları', done: !rd.length, info: rd.length ? rd.map(s => s.title).join(', ') : dayStories().length ? 'Okundu' : 'Hazır okuma kalmadı. Yükle sayfasından yenisini üretebilirsin.', go: () => read(rd[0]) },
    { id: 'test', name: 'Kapanış testi', done: !!d.done.test || !learned.length && !nw.length, info: d.done.test ? `${d.done.test[0]} / ${d.done.test[1]} doğru` : learned.length || nw.length ? 'Günün kelimeleri ve zorlandıkların, 10 soru' : 'Test için önce kelime öğren', go: closing }
  ];
}
function streak() { let n = 0, t = Date.now(); const on = x => LOG[Core.dayKey(x)]; if (!on(t)) t -= Core.DAY; while (on(t)) { n++; t -= Core.DAY; } return n; }

/* ---------- ortak parçalar ---------- */
const marked = (text, blank) => Core.parts(text).map(p => p.id ? blank ? h('span.gap', { 'aria-label': 'boşluk' }) : h('mark', p.t) : p.t);
const canSay = 'speechSynthesis' in window;
function say(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .92; speechSynthesis.speak(u); } catch {} }
const sayBtn = t => canSay && btn(h('span', { innerHTML: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18.300 6.500a8 8 0 0 1 0 11"/></svg>' }), () => say(t), '.icon', { 'aria-label': `Dinle: ${t}` });
const examples = w => w.ex?.length ? h('div.ex', w.ex.map(e => h('div', { lang: 'en' }, marked(e.en), e.tr && h('small', { lang: 'tr' }, e.tr)))) : null;
const nextDue = w => { const d = Math.round((Core.dayStart(w.card.due) - Core.dayStart()) / Core.DAY); return d <= 0 ? 'bugün' : d === 1 ? 'yarın' : d < 60 ? `${d} gün sonra` : `${Math.round(d / 30)} ay sonra`; };
async function copy(t) { try { await navigator.clipboard.writeText(t); toast('Kopyalandı.'); return true; } catch { toast('Kopyalanamadı. Metni elle seçip kopyala.'); return false; } }

/* ---------- çalışma ekranı ---------- */
let keys = null, inFocus = false;
function focusOn(body, { at = 0, of = 0, extra, cls = '' } = {}) {
  inFocus = true; const f = $('focus'); f.hidden = false; $('app').inert = true; document.body.style.overflow = 'hidden'; closeGloss();
  f.replaceChildren(h('div.fbar', btn('✕', leave, '.icon', { 'aria-label': 'Çalışmadan çık' }), h('div.bar', h('i', { style: `width:${of ? at / of * 100 : at ? 100 : 0}%` })), of ? h('span', `${Math.min(at + 1, of)} / ${of}`) : null, extra || null), h('div.fbody' + cls, body)); f.scrollTop = 0;
}
function leave() { keys = null; inFocus = false; closeGloss(); $('focus').hidden = true; $('focus').replaceChildren(); $('app').inert = false; document.body.style.overflow = ''; if (canSay) speechSynthesis.cancel(); render(); }
function finish(title, text, list) {
  const nx = steps().find(s => !s.done); keys = e => { if (e.key === 'Enter') { e.preventDefault(); nx ? nx.go() : leave(); } };
  focusOn([h('div.card', h('h1', title), h('p.mean', text), list || null, !nx && h('p.soft', 'Bugünün programı tamam. Yarın görüşürüz.')), h('div.acts', nx && btn('Bugün sayfası', leave), nx ? btn(`Sıradaki: ${nx.name}`, nx.go, '.primary') : btn('Bitir', leave, '.primary'))], { at: 1, of: 0 });
}

function review() {
  const q = due().map(w => ({ w })), total = q.length; let done = 0, undo = null; if (!total) return leave();
  const next = () => { if (!q.length) { save(); return finish('Tekrar bitti', `${total} kart tekrar ettin.`); } show(q[0], false); };
  const show = (it, open) => {
    const { w } = it, exs = (w.ex || []).filter(e => Core.parts(e.en).some(p => p.id === w.id)), ex = exs[w.card.n % (exs.length || 1)];
    let f = S.front === 'mix' ? ['cumle', 'en', 'tr'][w.card.n % 3] : S.front; if (f === 'cumle' && !ex) f = 'en';
    const flip = () => { show(it, true); if (S.auto) say(w.en); };
    const grade = g => {
      undo = { it, card: { ...w.card }, q: [...q], done, log: it.again ? 0 : 1 }; q.shift();
      if (!it.again) { w.card = Core.rate(w.card, g); log('rev'); if (g > 1) log('ok'); }
      if (g === 1) q.splice(Math.min(4, q.length), 0, { w, again: true }); else done++; // unutulan kart aynı oturumda geri gelir
      save(); next();
    };
    const back = () => { const u = undo; undo = null; u.it.w.card = u.card; if (u.log) log('rev', -1); q.splice(0, q.length, ...u.q); done = u.done; save(); show(u.it, true); };
    const iv = it.again ? null : Core.preview(w.card), G = ['Unuttum', 'Zor', 'İyi', 'Kolay'];
    focusOn([h('div.card',
      f === 'cumle' ? h('p.sent', { lang: 'en' }, marked(ex.en)) : f === 'en' ? h('div.row', h('p.big', { lang: 'en' }, w.en), sayBtn(w.en)) : h('p.big.tr', w.tr),
      !open ? h('p.soft', f === 'tr' ? 'İngilizcesi ne?' : f === 'cumle' ? 'İşaretli kelime burada ne anlama geliyor?' : 'Anlamı ne?')
        : [h('div', f === 'en' ? null : h('div.row', h('b.big.tr', { lang: 'en' }, w.en), sayBtn(w.en)), h('p.mean', w.tr), w.pos && h('p.soft', w.pos)), examples(w)]),
      h('div.acts', open ? (it.again ? [0, 2] : [0, 1, 2, 3]).map(i => btn([h('span', G[i]), h('small', it.again ? i ? 'hatırladım' : 'yine sor' : i ? `${iv[i]} gün` : 'yine sor')], () => grade(i + 1), `.grade.g${i + 1}`)) : btn('Cevabı göster', flip, '.primary'))],
      { at: done, of: total, extra: undo && btn('Geri al', back, '.link') });
    keys = e => { if (!open && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); flip(); } else if (open && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); grade(3); } else if (open && (it.again ? '13' : '1234').includes(e.key)) grade(+e.key); };
  };
  next();
}

function learn(w) { if (w.st !== 'learn') { w.st = 'learn'; w.card = Core.newCard(); log('new'); } }
function intro() {
  const ws = newWords(); let i = 0; if (!ws.length) return leave();
  const show = () => {
    if (i >= ws.length) return finish('Yeni kelimeler tanıtıldı', 'Yarın kart olarak karşına çıkacaklar.', h('p.sent', { lang: 'en' }, ws.filter(w => w.st === 'learn').map(w => w.en).join(', ')));
    const w = ws[i], go = known => { if (known) { w.st = 'known'; log('new', 0); } else learn(w); i++; save(); show(); };
    focusOn([h('div.card', h('div.row', h('p.big', { lang: 'en' }, w.en), sayBtn(w.en)), h('div', h('p.mean', w.tr), w.pos && h('p.soft', w.pos)), examples(w)),
      h('div.acts', btn('Zaten biliyorum', () => go(true)), btn('Öğreneceğim', () => go(false), '.primary'))], { at: i, of: ws.length });
    if (S.auto) say(w.en); keys = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); go(false); } };
  };
  show();
}

/* Testte yanlış yapılan kelimenin kartı yarına çekilir; doğru cevap takvimi değiştirmez. */
const slip = id => { const w = W.get(id); if (w?.st === 'learn') { w.miss = (w.miss || 0) + 1; w.card.due = Math.min(w.card.due, Core.dayStart(Date.now(), 1)); } };

function runTest(qs, end) {
  let i = 0, ok = 0; const wrong = []; if (!qs.length) { toast('Bu türde soru için yeterli kelime yok.'); return leave(); }
  const show = picked => {
    if (i >= qs.length) { save(); return end(ok, qs.length, wrong); }
    const q = qs[i], w = W.get(q.id), en = q.type === 'tr2en' || q.type === 'cloze', ans = picked != null;
    const pick = k => { if (ans) return; if (k === q.a) ok++; else { slip(q.id); wrong.push(w); } log('test'); save(); show(k); }, go = () => { i++; show(); };
    focusOn([h('div.card', { style: 'justify-content:flex-start' }, h('p.soft', { en2tr: 'Bu kelimenin Türkçesi hangisi?', tr2en: 'Bunun İngilizcesi hangisi?', infer: 'İşaretli kelime bu cümlede ne anlama geliyor?', cloze: 'Boşluğa hangisi gelir? Seçenekler yalın hâlde.' }[q.type]),
      q.type === 'en2tr' ? h('p.big', { lang: 'en' }, w.en) : q.type === 'tr2en' ? h('p.big.tr', w.tr) : h('p.sent', { lang: 'en' }, marked(q.ex.en, q.type === 'cloze' && !ans)),
      h('div.opts', q.opts.map((o, k) => btn(o, () => pick(k), '.opt' + (ans ? k === q.a ? '.r' : k === picked ? '.w' : '' : ''), { disabled: ans, lang: en ? 'en' : 'tr' }))),
      ans && h('div.note' + (picked === q.a ? '.good' : '.warn'), { role: 'status' }, h('b', picked === q.a ? 'Doğru. ' : 'Yanlış. '), h('span', { lang: 'en' }, w.en), `: ${w.tr}`, q.ex?.tr && h('p.soft', q.ex.tr))),
      h('div.acts', ans ? btn(i + 1 < qs.length ? 'Devam' : 'Sonucu gör', go, '.primary') : null)], { at: i + (ans ? 1 : 0), of: qs.length });
    keys = e => { if (ans && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(); } else if (!ans && +e.key >= 1 && +e.key <= q.opts.length) pick(+e.key - 1); };
  };
  show();
}
const wrongList = ws => ws.length ? h('div.ex', h('p.soft', 'Bunların kartı yarına alındı:'), [...new Set(ws)].map(w => h('div', { lang: 'en' }, w.en, h('small', { lang: 'tr' }, w.tr)))) : null;
function closing() {
  const now = dayWords().filter(w => w.st !== 'known'), weak = [...W.values()].filter(w => w.st === 'learn' && w.tr && !now.includes(w)).sort((a, b) => (b.miss || 0) + b.card.l - (a.miss || 0) - a.card.l).slice(0, 6);
  runTest(Core.quiz([...now, ...weak], pool(), 10), (ok, n, wrong) => { DAY.done.test = [ok, n]; save(); finish(ok === n ? 'Hepsi doğru' : 'Test bitti', `${n} sorudan ${ok} doğru.`, wrongList(wrong)); });
}

/* ---------- okuma ---------- */
function closeGloss() { $('gloss')?.remove(); }
function gloss(raw, id) {
  closeGloss(); const f = id ? [id] : Core.forms(Core.norm(raw)), w = f.map(x => W.get(x)).find(Boolean), base = w ? w.en : f[0];
  const add = () => { W.set(base, { id: base, en: base, tr: '', pos: '', ex: [], st: 'wait', added: Date.now() }); save(); closeGloss(); toast(`“${base}” öğrenilecekler listesine eklendi.`); };
  const g = h('div', { id: 'gloss', role: 'status' }, sayBtn(raw), h('div', h('b', { lang: 'en' }, base), h('br'), w ? w.tr || (w.st === 'known' ? 'Bildiğin kelimeler arasında' : 'Listende, içerik bekliyor') : 'Listende yok'), !w && !Core.BASIC.has(base) && btn('Listeme ekle', add), btn('Kapat', closeGloss)); $('focus').append(g);
}
function read(s) {
  if (!s) return leave(); keys = e => { if (e.key === 'Escape') closeGloss(); };
  const known = new Set([...W.values()].filter(w => w.st !== 'wait').map(w => w.id)), kn = [...W.values()].filter(w => w.st === 'known').length;
  const tap = (el, raw, id) => { el.tabIndex = id ? 0 : -1; if (id) el.setAttribute('role', 'button'); el.onclick = () => gloss(raw, id); el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); gloss(raw, id); } }; return el; };
  const paras = s.text.split(/\n+/).filter(p => p.trim()).map(p => h('p', Core.parts(p).map(x => x.id ? tap(h('mark', x.t), x.t, x.id) : x.t.split(/([A-Za-z][A-Za-z'’-]*)/).map((t, i) => i % 2 ? tap(h('span.t', t), t) : t))));
  let left = s.qs.length, ok = 0; const wrong = [], end = h('div.acts');
  const close = () => { const first = !s.read; s.read = Date.now(); if (s.qs.length) s.score = [ok, s.qs.length]; for (const id of s.targets) { const w = W.get(id); if (w?.tr && w.st === 'wait') learn(w); } if (first) log('read'); save(); finish('Okuma bitti', s.qs.length ? `${s.qs.length} sorudan ${ok} doğru.` : 'Parçayı okudun.', wrongList(wrong)); };
  const ready = () => end.replaceChildren(btn('Okumayı tamamla', close, '.primary', { disabled: left > 0 }));
  const quiz = s.qs.map((q, n) => {
    const box = h('div.opts'), why = h('div'), set = pick => {
      box.replaceChildren(...q.opts.map((o, k) => btn(o, () => { left--; if (k === q.a) ok++; else if (q.word) { slip(q.word); const w = W.get(q.word); if (w?.st === 'learn') wrong.push(w); } set(k); ready(); }, '.opt' + (pick != null ? k === q.a ? '.r' : k === pick ? '.w' : '' : ''), { disabled: pick != null, lang: 'en' })));
      if (pick != null) why.replaceChildren(h('div.note' + (pick === q.a ? '.good' : '.warn'), { role: 'status' }, h('b', pick === q.a ? 'Doğru. ' : 'Yanlış. '), q.why)); };
    set(); return h('fieldset.q', h('legend', { lang: 'en' }, `${n + 1}. ${q.q}`), box, why);
  }); ready();
  const cov = kn >= 200 && Math.round(Core.coverage(s.text, known, s.targets) * 100);
  focusOn([h('div', h('h1', { lang: 'en' }, s.title), h('p.soft', { style: 'margin-top:8px' }, `${s.targets.length} hedef kelime işaretli. Önce anlamını cümleden tahmin et, sonra dokunup kontrol et.`, cov ? ` Diğer kelimelerin yaklaşık %${cov} kadarı bildiklerin arasında.` : '')),
    canSay && h('div.row', btn('Parçayı dinle', () => say(Core.plain(s.text))), btn('Durdur', () => speechSynthesis.cancel(), '.link')), h('div.text', { lang: 'en' }, paras), quiz.length ? h('h2', 'Kısa test') : null, quiz, end], { cls: '.reading' });
}

/* ---------- sayfalar ---------- */
const P = {};
P.bugun = () => {
  const st = steps(), nx = st.find(s => !s.done), n = streak(), s0 = dayStories().find(s => !s.read) || dayStories()[0], own = [...W.values()].some(w => !w.sample), more = nextStories().some(s => !DAY.stories.includes(s.id));
  const ws = dayWords(), src = s0 ? Core.plain(s0.text) && s0.text.split(/(?<=[.!?]["”]?)\s+/).filter(x => Core.parts(x).some(p => p.id)).sort((a, b) => Math.abs(Core.plain(a).length - 95) - Math.abs(Core.plain(b).length - 95))[0] : ws.find(w => w.ex?.length)?.ex[0].en;
  const wk = [...Array(7)].map((_, i) => { const t = Date.now() - (6 - i) * Core.DAY; return h('i' + (LOG[Core.dayKey(t)] ? '.on' : '') + (i === 6 ? '.now' : ''), new Date(t - 4 * 36e5).toLocaleDateString('tr-TR', { weekday: 'short' })); });
  const typ = new Set(Object.keys(Core.TYPES));
  const free = () => { const ws = [...W.values()].filter(w => w.tr && w.st === 'learn'); if (ws.length < 1) return toast('Önce birkaç yeni kelime öğren, sonra buradan test çözebilirsin.'); if (!typ.size) return toast('En az bir soru türü seç.'); runTest(Core.quiz(ws, pool(), 15, [...typ]), (ok, n, wrong) => finish('Test bitti', `${n} sorudan ${ok} doğru.`, wrongList(wrong))); };
  return [
    h('section.band.hero', h('div.in', src ? h('p.quote', { lang: 'en' }, marked(src)) : h('p.quote', 'Kelimeler en iyi cümle içinde öğrenilir.'),
      h('div', h('h1', nx ? 'Bugünün programı' : 'Bugünlük bu kadar'), h('p', nx ? `${st.filter(s => !s.done).length} adım kaldı.${n > 1 ? ` ${n} gündür aralıksız çalışıyorsun.` : ''}` : n > 1 ? `${n} gündür aralıksız çalışıyorsun.` : 'Kartlar yarın yeniden gelecek.'),
        nx ? btn(LOG[DAY.k] ? `Devam et: ${nx.name}` : `Başla: ${nx.name}`, nx.go, '.dark') : more ? btn('Bir paket daha al', () => { DAY.stories.push(nextStories().find(s => !DAY.stories.includes(s.id)).id); delete DAY.done.test; save(); render(); }, '.dark') : h('a.btn.dark', { href: '#yukle' }, 'Yeni paket üret'),
        h('div.week', { 'aria-label': 'Son yedi gün' }, wk)))),
    h('section.band', h('div.in.two', h('ol.steps', st.map(s => h('li' + (s.done ? '.done' : s === nx ? '.next' : ''), h('span.dot', { 'aria-hidden': 'true' }, s.done ? '✓' : ''), h('div', h('h3', s.name), h('p.soft', s.info)), !s.done && s !== nx ? btn('Aç', s.go) : null))),
      h('div.stackv', { style: 'align-content:start' }, h('h2', 'Serbest test'), h('p.soft', 'Öğrendiğin kelimelerden 15 soru. İstediğin türleri seç.'),
        h('div.chips', Object.entries(Core.TYPES).map(([k, v]) => btn(v, e => { typ.has(k) ? typ.delete(k) : typ.add(k); e.currentTarget.setAttribute('aria-pressed', typ.has(k)); }, '.chip', { 'aria-pressed': 'true' }))), h('div', btn('Testi başlat', free)),
        !own && h('div.note', h('b', 'Şu an örnek kelimelerle açık.'), h('p.soft', { style: 'margin:4px 0 10px' }, 'Bildiğin ve öğrenmek istediğin kelimeleri txt dosyası olarak yükle, okuma parçaları onlara göre hazırlansın.'), h('a.btn', { href: '#yukle' }, 'Kendi listemi yükle')))))];
};
P.okuma = () => {
  const list = [...ST].sort((a, b) => !!a.read - !!b.read || (a.sample || 0) - (b.sample || 0));
  return h('section.band', h('div.in.stackv', h('h1', { style: 'font-size:38px' }, 'Okuma parçaları'), h('p.soft', 'Her parça altı kadar hedef kelimeyi bildiğin kelimelerin arasına yerleştirir. Okuduklarını istediğin zaman yeniden açabilirsin.'),
    list.length ? h('ul.list', list.map(s => h('li', btn([h('b', { lang: 'en' }, s.title), h('span.soft', { lang: 'en' }, s.targets.join(', ')), h('em', s.read ? s.score ? `Okundu, ${s.score[0]}/${s.score[1]}` : 'Okundu' : s.sample ? 'Örnek' : 'Yeni')], () => read(s), '.story')))) : h('div.note', 'Henüz okuma parçası yok.'), h('div', h('a.btn', { href: '#yukle' }, 'Yeni parça üret'))));
};
let wf = 'all', wq = '', wn = 100;
P.kelimeler = () => {
  const all = [...W.values()], c = { known: 0, learn: 0, wait: 0 }; all.forEach(w => c[w.st]++); const NAME = { all: 'Tümü', learn: 'Öğreniliyor', wait: 'Bekliyor', known: 'Biliniyor' }, box = h('div');
  const draw = () => { const q = Core.norm(wq), l = all.filter(w => (wf === 'all' || w.st === wf) && (!q || w.id.includes(q) || Core.norm(w.tr).includes(q))).sort((a, b) => a.id.localeCompare(b.id, 'en'));
    box.replaceChildren(l.length ? h('ul.list', l.slice(0, wn).map(w => h('li', btn([h('b', { lang: 'en' }, w.en), h('span', w.tr || ''), h('span', w.st === 'learn' ? nextDue(w) : w.st === 'known' ? 'biliniyor' : w.tr ? 'sırada' : 'içerik bekliyor')], () => edit(w), '.word')))) : h('p.note', 'Bu süzgeçle eşleşen kelime yok.'), l.length > wn ? h('p', { style: 'padding-top:14px' }, btn(`Daha fazla göster (${num(l.length - wn)})`, () => { wn += 200; draw(); })) : ''); };
  const inp = h('input', { id: 'wq', type: 'search', placeholder: 'İngilizce ya da Türkçe ara', value: wq, 'aria-label': 'Kelime ara', oninput: e => { wq = e.target.value; wn = 100; draw(); } }); draw();
  return h('section.band', h('div.in.stackv', h('h1', { style: 'font-size:38px' }, `${num(all.length)} kelime`),
    h('div', h('div.split', { 'aria-hidden': 'true' }, ['known', 'learn', 'wait'].map((k, i) => c[k] ? h('i.k' + (i + 1), { style: `flex:${c[k]}` }) : null)), h('div.key', [['Biliniyor', c.known, 'var(--ink)'], ['Öğreniliyor', c.learn, 'var(--act)'], ['Bekliyor', c.wait, 'var(--mark)']].map(([a, b, k]) => h('span', { style: `--c:${k}` }, `${a}: ${num(b)}`)))),
    h('div.row', h('div', { style: 'flex:1 1 220px' }, inp), btn('Kelime ekle', () => edit(null))), h('div.chips', Object.entries(NAME).map(([k, v]) => btn(v, () => { wf = k; wn = 100; render(); }, '.chip', { 'aria-pressed': String(wf === k) }))), box));
};
function modal(...k) { const d = $('dlg'); d.replaceChildren(h('div.stackv', k)); if (!d.open) d.showModal(); }
const shut = () => $('dlg').close();
$('dlg').addEventListener('click', e => { if (e.target === $('dlg')) shut(); });
function edit(w) {
  const en = h('input', { id: 'eEn', value: w?.en || '', disabled: !!w, lang: 'en', autocapitalize: 'off' }), tr = h('input', { id: 'eTr', value: w?.tr || '' }), st = h('select', { id: 'eSt' }, [['wait', 'Bekliyor (yeni kelime olarak sıraya gir)'], ['learn', 'Öğreniliyor (kartlarda)'], ['known', 'Biliniyor']].map(([v, t]) => h('option', { value: v, selected: v === (w?.st || 'wait') }, t)));
  const ex = h('textarea', { id: 'eEx', style: 'min-height:84px', lang: 'en', value: (w?.ex || []).map(e => e.en + (e.tr ? ' = ' + e.tr : '')).join('\n') });
  const ok = () => {
    const id = w?.id || Core.norm(en.value); if (!id) return toast('Kelimeyi yaz.'); if (!w && W.has(id)) return toast('Bu kelime zaten listende.'); if (st.value === 'learn' && !tr.value.trim()) return toast('Kartlara girmesi için Türkçe anlamını yaz.');
    const o = w || { id, en: en.value.trim(), pos: '', added: Date.now(), st: 'wait' }; o.tr = tr.value.trim(); o.ex = Core.parsePack({ kelimeler: [{ en: id, tr: '-', ornekler: ex.value.split('\n').filter(l => l.trim()).map(l => { const i = l.indexOf(' = '); return i < 0 ? { en: l, tr: '' } : { en: l.slice(0, i), tr: l.slice(i + 3) }; }) }] }).words[0].ex; delete o.sample;
    W.set(id, o); if (st.value === 'learn') { if (o.st !== 'learn') { o.st = 'learn'; o.card ||= Core.newCard(); } } else o.st = st.value; save(); shut(); render();
  };
  modal(h('h2', w ? w.en : 'Kelime ekle'), !w && h('label', 'İngilizce', en), h('label', 'Türkçe anlamı', tr), h('label', 'Örnek cümleler', ex, h('small.soft', { style: 'font-weight:400' }, 'Her satıra bir cümle. Çevirisini “ = ” ile ayırarak yazabilirsin.')), h('label', 'Durum', st),
    h('div.row', btn('Kaydet', ok, '.primary'), btn('Vazgeç', shut), w && btn('Sil', () => { W.delete(w.id); save(); shut(); render(); toast(`“${w.en}” silindi.`); }, '.link')));
}

/* ---------- yükleme ve komut ---------- */
let kind = 'wait', np = 1, topic = '';
P.yukle = () => {
  /* 1: liste */
  const ta = h('textarea', { id: 'lst', placeholder: 'abandon - terk etmek\nreluctant - isteksiz\nthrive', 'aria-label': 'Kelime listesi', spellcheck: false }), out = h('div'); let comma = 'auto', pend = null;
  const look = () => {
    pend = null; out.replaceChildren(); if (!ta.value.trim()) return; const r = Core.parseList(ta.value, comma), l = r.items; pend = l; const t = l.filter(x => x.tr).length;
    out.replaceChildren(h('div.note.stackv', h('b', `${num(l.length)} kelime bulundu${t ? `, ${num(t)} tanesinin Türkçesi var` : ''}.`), h('p.soft', l.slice(0, 6).map(x => x.tr ? `${x.en} = ${x.tr}` : x.en).join(' · ') + (l.length > 6 ? ' …' : '')),
      r.hasComma && h('div.chips', [['list', 'Virgül kelimeleri ayırıyor'], ['pair', 'Virgülden sonrası Türkçesi']].map(([k, v]) => btn(v, () => { comma = k; look(); }, '.chip', { 'aria-pressed': String(r.comma === k) }))),
      h('div', btn(kind === 'known' ? 'Bildiklerime ekle' : 'Öğreneceklerime ekle', addList, '.primary', { disabled: !l.length }))));
  };
  const addList = () => {
    let n = 0, skip = 0; for (const x of pend) { const id = Core.norm(x.en), o = W.get(id);
      if (!o) { W.set(id, { id, en: x.en, tr: x.tr, pos: '', ex: [], st: kind, added: Date.now() }); n++; }
      else if (kind === 'known') { if (o.st !== 'known') n++; o.st = 'known'; delete o.sample; if (x.tr) o.tr = x.tr; }
      else if (o.st === 'known') skip++; else { if (o.sample) n++; delete o.sample; if (x.tr) o.tr = x.tr; } }
    DAY = null; save(); render(); toast(`${num(n)} kelime eklendi.${skip ? ` ${num(skip)} kelime zaten bildiklerin arasında, atlandı.` : ''}`, 5000);
  };
  const fromFile = (inp, then) => h('input', { type: 'file', id: inp, accept: '.txt,.csv,.tsv,.json,.md,text/plain,application/json', hidden: true, onchange: async e => { const f = e.target.files[0]; e.target.value = ''; if (f) then(await readFile(f)); } });
  const dropTo = (el, then) => { el.ondragover = e => { e.preventDefault(); el.classList.add('over'); }; el.ondragleave = () => el.classList.remove('over'); el.ondrop = async e => { e.preventDefault(); el.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) then(await readFile(f)); }; return el; };
  const gotList = t => { if (/^\s*\{/.test(t)) return takeJson(t); ta.value = t; comma = 'auto'; look(); };
  ta.oninput = look; const f1 = fromFile('f1', gotList);
  /* 2: komut */
  const need = [...W.values()].filter(w => w.st === 'wait' && !w.sample && !ST.some(s => s.targets.includes(w.id))), weak = [...W.values()].filter(w => w.st === 'learn' && !w.sample && w.miss).slice(0, 6);
  const demo = !need.length, src = demo ? weak.length >= 4 ? weak : [] : need, knownAll = [...W.values()].filter(w => w.st === 'known').map(w => w.en), pr = h('pre', { tabIndex: 0, 'aria-label': 'Komut metni' });
  const bk = Core.shuffle(knownAll).slice(0, 250).sort(); let prompt = '';
  const mk = () => { const g = []; for (let i = 0; i < np; i++) { const x = src.slice(i * 6, i * 6 + 6); if (x.length) g.push(x); } prompt = g.length ? Core.buildPrompt({ groups: g, known: bk, level: S.level, topic }) : ''; pr.textContent = prompt; }; mk();
  const lv = h('select', { id: 'lv', onchange: e => { S.level = e.target.value; save(); mk(); } }, ['A2', 'B1', 'B2', 'C1'].map(x => h('option', { selected: x === S.level }, x)));
  const cn = h('select', { id: 'cn', onchange: e => { np = +e.target.value; mk(); } }, [1, 2, 3, 4].map(x => h('option', { value: x, selected: x === np }, `${x} parça (${x * 6} kelime)`)));
  const tp = h('input', { id: 'tp', value: topic, placeholder: 'örn. seyahat, müzik, odyoloji', oninput: e => { topic = e.target.value.trim(); mk(); } });
  const res = h('textarea', { id: 'res', placeholder: '{ "kelimeler": [ … ], "okumalar": [ … ] }', 'aria-label': 'Yapay zekânın yanıtı', spellcheck: false }), msg = h('div');
  const take = t => { try { takeJson(t); } catch (e) { msg.replaceChildren(h('p.note.warn', { role: 'alert' }, e.message)); } }, f2 = fromFile('f2', take);
  const samples = ST.some(s => s.sample) || [...W.values()].some(w => w.sample);
  return [h('section.band', h('div.in.two', h('div.stackv', { style: 'align-content:start' }, h('h1', { style: 'font-size:38px' }, 'Kelimelerini yükle'), h('p.soft', 'Her satıra bir kelime yeter. Türkçesini de yazdıysan tire, iki nokta, eşittir, sekme ya da virgülle ayrılmış hâlini tanır.'), h('p.soft', 'Listelerin yalnızca bu tarayıcıda durur, hiçbir yere gönderilmez.'),
      samples && h('div', btn('Örnek kelimeleri ve parçaları kaldır', () => { for (const w of [...W.values()]) if (w.sample) W.delete(w.id); ST = ST.filter(s => !s.sample); DAY = null; save(); render(); toast('Örnekler kaldırıldı.'); }, '.link'))),
    dropTo(h('div.drop', h('div.seg', [['wait', 'Öğreneceğim kelimeler'], ['known', 'Bildiğim kelimeler']].map(([k, v]) => btn(v, e => { kind = k; e.currentTarget.parentNode.childNodes.forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget)); look(); }, '.chip', { 'aria-pressed': String(kind === k) }))), ta, h('div.row', btn('Txt dosyası seç', () => f1.click()), f1, h('span.soft', 'ya da buraya sürükle')), out), gotList))),
  h('section.band.alt', h('div.in.stackv', h('h2', 'Yapay zekâ ile okuma parçası üret'), h('p.soft', { style: 'max-width:68ch' }, 'Komutu kopyala, kullandığın yapay zekâ uygulamasına (Claude, ChatGPT, Gemini) yapıştır, gelen yanıtı aşağıya geri yapıştır. Komut altışar kelimelik paketler ister: her paket bir günlük çalışma olur.'),
    prompt ? [h('div.fields', h('label', 'Parça sayısı', cn), h('label', 'Metnin düzeyi', lv), h('label', 'Konu (isteğe bağlı)', tp)), h('p', demo ? 'Bekleyen kelimen yok. Komut, testlerde zorlandığın kelimelerle hazırlandı.' : `Sırada içerik bekleyen ${num(need.length)} kelime var.${knownAll.length ? ` Komuta bildiğin kelimelerden ${bk.length} tanesi de eklendi.` : ' Bildiğin kelimeleri de yüklersen metinler sana daha uygun olur.'}`), h('div', btn('Komutu kopyala', () => copy(prompt), '.primary')), pr]
      : h('div.note', 'Komut, öğreneceğin kelimelerle hazırlanır. Önce yukarıdan en az bir kelime ekle.'),
    h('h3', { style: 'margin-top:12px' }, 'Yanıtı buraya yapıştır'), dropTo(h('div.stackv', res, msg, h('div.row', btn('İçeri al', () => take(res.value), '.primary'), btn('Dosyadan seç', () => f2.click()), f2)), take)))];
};
async function readFile(f) { const b = await f.arrayBuffer(); try { const u = new Uint8Array(b); if (u[0] === 255 && u[1] === 254) return new TextDecoder('utf-16le').decode(b); return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1254').decode(b); } }
function takeJson(t) {
  const o = Core.parseJson(t); if (!o) throw new Error('Burada JSON bulunamadı. Yapay zekânın verdiği yanıtın tamamını yapıştır.');
  if (o.app === 'baglam') return ask('Yedek geri yüklensin mi?', `Yedekte ${num((o.words || []).length)} kelime var. Bu tarayıcıdaki kelimelerin ve ilerlemenin yerine geçer.`, 'Geri yükle', () => { restore(o); save(); location.hash = '#bugun'; render(); toast('Yedek geri yüklendi.'); });
  const p = Core.parsePack(o);
  for (const id of o.bilinenler ? o.bilinenler.map(Core.norm).filter(Boolean) : []) if (!W.has(id)) W.set(id, { id, en: id, tr: '', pos: '', ex: [], st: 'known', added: Date.now() });
  const [nw, ns] = addPack(p); if (DAY && ns && dayStories().every(s => s.sample && !s.read)) DAY = null; save(); render();
  modal(h('h2', 'İçeri alındı'), h('p', `${p.words.length} kelime kartı (${nw} yeni) ve ${ns} okuma parçası eklendi.`), p.warn.length ? h('div.note.warn', h('b', 'Dikkat edilecekler'), h('ul', { style: 'margin:6px 0 0;padding-left:20px' }, p.warn.slice(0, 12).map(w => h('li', w)))) : null, h('div.row', btn('Bugün sayfasına git', () => { shut(); location.hash = '#bugun'; }, '.primary'), btn('Kapat', shut)));
}
function ask(t, p, y, f) { modal(h('h2', t), h('p', p), h('div.row', btn(y, () => { shut(); f(); }, '.primary'), btn('Vazgeç', shut))); }

/* ---------- ayarlar ---------- */
function settings() {
  const sel = (id, k, o) => h('select', { id, onchange: e => { S[k] = typeof DEF[k] === 'number' ? +e.target.value : e.target.value; if (k === 'packs' && DAY && DAY.stories.length < S.packs) nextStories().filter(s => !DAY.stories.includes(s.id)).slice(0, S.packs - DAY.stories.length).forEach(s => DAY.stories.push(s.id)); save(); render(); } }, o.map(([v, t]) => h('option', { value: v, selected: v === S[k] }, t)));
  const down = () => { const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(dump())], { type: 'application/json' })), download: `baglam-yedek-${Core.dayKey()}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  modal(h('h2', 'Ayarlar'), h('label', 'Günlük yeni paket', sel('sPacks', 'packs', [[1, '1 paket (6 kelime)'], [2, '2 paket (12 kelime)'], [3, '3 paket (18 kelime)']])), h('label', 'Günde en fazla tekrar', sel('sLimit', 'limit', [[30, '30 kart'], [60, '60 kart'], [100, '100 kart'], [9999, 'Sınırsız']])),
    h('label', 'Kartın ön yüzü', sel('sFront', 'front', [['mix', 'Karışık'], ['cumle', 'Cümle içinde'], ['en', 'İngilizce kelime'], ['tr', 'Türkçe anlam']])), canSay && h('label.check', h('input', { type: 'checkbox', id: 'sAuto', checked: S.auto, onchange: e => { S.auto = e.target.checked; save(); } }), 'Kelimeyi otomatik seslendir'),
    h('h3', 'Yedek'), h('p.soft', 'Kayıtlar bu tarayıcıda durur. Başka cihaza geçmek için yedeği al ve orada Yükle sayfasından geri ver.'), h('div.row', self === top && btn('Yedeği indir', down), btn('Yedeği kopyala', () => copy(JSON.stringify(dump())))),
    h('div.row', btn('Kapat', shut, '.primary'), btn('Her şeyi sil', () => ask('Her şey silinsin mi?', 'Bütün kelimelerin, parçaların ve ilerlemen bu tarayıcıdan silinir, örnek kelimeler geri gelir. Geri alınamaz.', 'Hepsini sil', () => { restore({}); addPack(SAMPLE, true); save(); render(); }), '.link')));
}
$('setBtn').onclick = settings;

/* ---------- yönlendirme ---------- */
let was = '';
function render() {
  if (inFocus) return; const k = P[location.hash.slice(1)] ? location.hash.slice(1) : 'bugun'; $('main').replaceChildren(...[P[k]()].flat().filter(Boolean));
  document.querySelectorAll('#tabs a').forEach(a => a.hash === '#' + k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); if (was && was !== k) scrollTo(0, 0); was = k;
}
addEventListener('hashchange', () => { if (inFocus) leave(); else render(); });
addEventListener('keydown', e => { if (!inFocus || $('dlg').open || e.ctrlKey || e.metaKey || e.altKey) return; if (e.target.closest?.('button,mark,[role=button]') && (e.key === 'Enter' || e.key === ' ')) return; keys?.(e); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && DAY?.k !== Core.dayKey()) render(); });
addEventListener('storage', e => { if (e.key === KEY && e.newValue && !inFocus) { try { restore(JSON.parse(e.newValue)); render(); } catch {} } });
render();
}
