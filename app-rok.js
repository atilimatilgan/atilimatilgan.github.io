/* Rok: arayüz ve çalışma düzeni. Bütün ilerleme tarayıcıda (localStorage) kalır, hiçbir yere gönderilmez. */
import { Chess } from './app-rok-chess.js';
import { Tahta } from './app-rok-tahta.js';
import { dusun } from './app-rok-motor.js';
import A1 from './app-rok-acilis-1.js';
import A2 from './app-rok-acilis-2.js';
import STRATEJI from './app-rok-strateji.js';
import OYUNSONU from './app-rok-oyunsonu.js';
import { TUZAK, SAPMA } from './app-rok-tuzak.js';
import { SIKLIK, HAMLE } from './app-rok-tuzak-veri.js';

const ACILIS = [...A1, ...A2];
for (const a of ACILIS) { a.t = [...a.t, ...TUZAK.filter(t => t[0] === a.id).map(t => t.slice(1))]; a.y = SAPMA.filter(t => t[0] === a.id).map(t => t.slice(1)); }
const GRUP = { e5: '1.e4 e5: açık oyunlar', sic: '1.e4 c5: Sicilya', yari: '1.e4: öteki savunmalar', d5: '1.d4 d5: kapalı oyunlar', hint: '1.d4: Hint savunmaları ve diğerleri', sistem: '1.d4: sistemler', kanat: 'Kanat açılışları' };
const OGRUP = { piyon: 'Piyon', kale: 'Kale', fil: 'Fil ve at', vezir: 'Vezir', mat: 'Temel matlar' };
/* Günlük programdaki sıra: önce 1.e4 ana silahları ve Vezir Gambiti, sonra savunmalar. */
const YOL = ['italyan', 'iki-at', 'ispanyol', 'vgr', 'caro-kann', 'fransiz', 'slav', 'iskoc', 'petrov', 'najdorf', 'alapin', 'vgk', 'sah-hint', 'nimzo', 'iskandinav', 'londra', 'ejder', 'rossolimo', 'pirc', 'philidor', 'viyana', 'yari-slav', 'grunfeld', 'svesnikov', 'taymanov'];
const KONU = { fork: 'Çatal', pin: 'Açmaz', skewer: 'Şiş', discoveredAttack: 'Açarak saldırı', doubleCheck: 'Çifte şah', deflection: 'Saptırma', attraction: 'Çekme', capturingDefender: 'Savunanı yok etme', intermezzo: 'Ara hamle', xRayAttack: 'Röntgen', interference: 'Hat kesme', clearance: 'Hat açma', trappedPiece: 'Kapana kısılan taş', hangingPiece: 'Korumasız taş', backRankMate: 'Son yatay matı', smotheredMate: 'Boğmaca mat', kingsideAttack: 'Şah kanadı hücumu', sacrifice: 'Feda', quietMove: 'Sessiz hamle', defensiveMove: 'Savunma', zugzwang: 'Zugzwang', advancedPawn: 'İlerlemiş piyon', mateIn2: 'İki hamlede mat', mateIn3: 'Üç hamlede mat', pawnEndgame: 'Piyon oyunsonu', rookEndgame: 'Kale oyunsonu', bishopEndgame: 'Fil oyunsonu', knightEndgame: 'At oyunsonu', queenEndgame: 'Vezir oyunsonu' };
const OSKONU = ['pawnEndgame', 'rookEndgame', 'bishopEndgame', 'knightEndgame', 'queenEndgame'];

/* ---------- kayıt ---------- */
const KEY = 'rok', GUN = 864e5;
const bos = () => ({ v: 1, kart: {}, puan: 1700, konu: {}, gun: {}, bitti: {}, firtina: 0, cozulen: 0 });
let D = bos();
const gecerli = d => d && typeof d === 'object' && d.v === 1 && ['kart', 'konu', 'gun', 'bitti'].every(k => d[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) && Number.isFinite(d.puan);
try { const d = JSON.parse(localStorage.getItem(KEY)); if (gecerli(d)) D = { ...bos(), ...d }; } catch {}
let kayitUyari = false;
const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { if (!kayitUyari) toast('Tarayıcı kaydetmeye izin vermiyor. İlerlemen bu sekme kapanınca silinir.'); kayitUyari = true; } };
const gunNo = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const isle = tur => { const g = D.gun[gunNo()] ||= {}; g[tur] = (g[tur] || 0) + 1; kaydet(); };
const bugun = tur => D.gun[gunNo()]?.[tur] || 0;

/* aralıklı tekrar (FSRS) */
const plan = FSRS.fsrs({ request_retention: .9, enable_short_term: false, maximum_interval: 365 });
const tam = c => Object.assign(FSRS.createEmptyCard(new Date(c.due)), { stability: c.s, difficulty: c.d, reps: c.n, lapses: c.l, state: c.st, scheduled_days: c.iv, last_review: c.last ? new Date(c.last) : undefined });
/** not: 1 bilemedim, 2 zor, 3 iyi. ek: bulmaca satırı gibi kartla saklanacak veri. */
function puanla(k, not, ek) {
  const eski = D.kart[k], x = plan.next(eski ? tam(eski) : FSRS.createEmptyCard(new Date()), new Date(), not).card;
  D.kart[k] = { due: +x.due, s: x.stability, d: x.difficulty, n: x.reps, l: x.lapses, st: x.state, iv: x.scheduled_days, last: Date.now(), ...(ek || eski?.ek ? { ek: ek || eski.ek } : {}) };
  kaydet();
}
const zamani = () => { const son = new Date().setHours(24, 0, 0, 0); return Object.keys(D.kart).filter(k => D.kart[k].due < son && gorevYap(k)).sort((a, b) => D.kart[a].due - D.kart[b].due); };

/* ---------- yardımcılar ---------- */
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const main = $('#main');
const kac = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FIG = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘' };
const nota = s => s.replace(/[KQRBN]/g, c => FIG[c] + '\uFE0E');
/* Düz metindeki Nf3, Bxh7+ gibi hamleleri taş simgesiyle yaz. */
const metin = s => kac(s).replace(/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])([KQRBN][a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?)(?![A-Za-z0-9])/g, (_, a, b) => a + nota(b));
const slug = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâ]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a' }[c])).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const kar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ozut = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
let toastZ; function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastZ); toastZ = setTimeout(() => t.hidden = true, 4500); }
const BEYAZ = { w: 'Beyaz', b: 'Siyah' }, ters = r => r === 'w' ? 'b' : 'w';

/* Ekran numarası: kullanıcı başka ekrana geçince bekleyen işler sessizce düşer. */
let ekran = 0, temizle = [];
const bekle = ms => { const e = ekran; return new Promise(ok => setTimeout(() => e === ekran && ok(), ms)); };

/** "e4 e5 {yorum} Nf3! ..." metnini hamle listesine çevir. */
const cozCache = new Map();
function coz(str, fen0) {
  const k = (fen0 || '') + str; if (cozCache.has(k)) return cozCache.get(k);
  const c = new Chess(fen0), l = []; l.fen0 = c.fen();
  for (const t of str.match(/\{[^}]*\}|\S+/g) || []) {
    if (t[0] === '{') { if (l.length) l.at(-1).yorum = t.slice(1, -1); continue; }
    const isaret = /[!?~]$/.test(t) ? t.at(-1) : '', no = c.moveNumber(), m = c.move(isaret ? t.slice(0, -1) : t);
    l.push({ san: m.san, from: m.from, to: m.to, uci: m.lan, renk: m.color, no, fen: c.fen(), isaret, yorum: '' });
  }
  cozCache.set(k, l); return l;
}
const epd = fen => fen.split(' ').slice(0, 4).join(' ');
const epdYumusak = fen => fen.split(' ').slice(0, 3).join(' ');
/* Çalışılan hamle dışında kabul edilen hamleler (motorla önceden hesaplandı). "v " ile başlayanlar tuzağa düşebilecek tarafındır. */
const iyiler = new Map(Object.entries(HAMLE).map(([k, h]) => [k.replace(/ \S+$/, ''), h]));
const iyiMi = (fen, uci) => (iyiler.get(epdYumusak(fen)) || '').split(' ').includes(uci);
/* Kütüphanedeki her konum -> hangi hatlarda geçiyor (hamle sırası farkını yakalamak için). */
let konumlar;
const konumDizini = () => { if (!konumlar) { konumlar = new Map(); for (const a of ACILIS) for (const [ad, h] of a.h) for (const m of coz(h)) { const k = epdYumusak(m.fen); if (!konumlar.has(k)) konumlar.set(k, []); konumlar.get(k).push({ a, ad }); } } return konumlar; };

/* ---------- bulmaca verisi ---------- */
let bulm, bulmAc, KOD;
const satir = s => { const [fen, h, r, k, ac] = s.split('|'); return { s, fen: fen + ' 0 1', h: h.split(' '), r: +r, k: [...k].map(c => KOD[c]), ac }; };
async function bulmacalar() { if (!bulm) { const m = await import('./app-rok-bulmaca.js'); KOD = m.KOD; bulm = m.default.split('\n').map(satir); } return bulm; }
async function acilisBulmaca(id) { await bulmacalar(); bulmAc ||= (await import('./app-rok-bulmaca-acilis.js')).default.split('\n').map(satir); return bulmAc.filter(b => b.ac === id); }
const gorulen = new Set();
/** Puana yakın, bu oturumda görülmemiş bulmaca seç. */
function sec(l, puan) {
  const y = l.filter(b => !gorulen.has(b.s) && !D.kart['p:' + ozut(b.s)]), h = (y.length ? y : l).map(b => [Math.abs(b.r - puan) + Math.random() * 160, b]).sort((a, b) => a[0] - b[0]);
  const b = h[0][1]; gorulen.add(b.s); return b;
}

/* ---------- çalışma ekranı iskeleti ---------- */
let T;
function calisma({ geri, geriAd, baslik, alt = '' }) {
  main.innerHTML = `<a class="geri" href="${geri}">← ${kac(geriAd)}</a><h1>${kac(baslik)}</h1><p class="lead" id="alt">${alt}</p>
  <div class="calis"><div class="sol"><div id="t"></div><div class="altbar" id="altbar"></div></div><div class="stack" id="sag"></div></div>`;
  T = new Tahta($('#t'), m => T.oynandi?.(m));
  return $('#sag');
}
const altbar = (h = '') => {
  $('#altbar').innerHTML = `${h}<button class="btn" type="button" id="cevir" aria-label="Tahtayı çevir">⇅</button><span class="sirasi" id="sirasi"></span>`;
  $('#cevir').onclick = () => T.goster(T.fen, { son: T.son, oynar: T.oynar, yon: ters(T.yon) });
};
const sirasi = s => { const e = $('#sirasi'); if (e) e.textContent = s; };

/* ---------- 1. hat izleme (yorumlu gezinti, isteğe bağlı "tahmin et") ---------- */
function izle(sag, l, { yon = 'w', tahmin = false, son = '', dugmeler = '', acilis = 0 } = {}) {
  let i = acilis, sorulan = -1, denemeSay = 0; const bilinen = new Set();
  sag.innerHTML = `<div class="kutu yorum" id="yorum" aria-live="polite"></div><div class="hamleler" id="hl">${hamleListesi(l)}</div>${dugmeler}`;
  altbar(`<button class="btn" type="button" data-g="bas" aria-label="Başa dön">⏮</button><button class="btn" type="button" data-g="geri" aria-label="Önceki hamle">◀</button><button class="btn main" type="button" data-g="ileri" aria-label="Sonraki hamle">▶</button>`);
  const goster = () => {
    const m = l[i - 1], s = l[i];
    const sor = tahmin && s && s.isaret === '!' && !bilinen.has(i);
    if (!sor) sorulan = -1; else if (sorulan !== i) { sorulan = i; denemeSay = 0; }
    T.goster(m ? m.fen : l.fen0, { son: m, yon: T.fen ? T.yon : yon, oynar: sor ? s.renk : null });
    const y = $('#yorum');
    if (sor) { y.className = 'kutu sor yorum'; y.innerHTML = `<strong>Sen olsan ne oynardın?</strong> ${BEYAZ[s.renk]} için hamleni tahtada yap. ${m?.yorum ? '<br>' + metin(m.yorum) : ''}<br><button class="btn text" type="button" data-g="goster">Göster</button>`; }
    else { y.className = 'kutu yorum'; y.innerHTML = m ? `<strong>${m.no}${m.renk === 'w' ? '.' : '...'}${nota(m.san)}</strong> ${metin(m.yorum || '')}${i === l.length && son ? '<br>' + metin(son) : ''}` : 'İleri düğmesine ya da klavyede sağ ok tuşuna bas.'; }
    $$('#hl button').forEach((b, j) => { if (j === i - 1) { b.setAttribute('aria-current', 'true'); const h = $('#hl'); h.scrollTop = b.offsetTop - h.clientHeight / 2; } else b.removeAttribute('aria-current'); b.hidden = tahmin && j >= i && l.slice(i, j + 1).some((x, n) => x.isaret === '!' && !bilinen.has(i + n)); });
    $$('#hl span').forEach(x => x.hidden = x.nextElementSibling.hidden);
    $('[data-g=ileri]').disabled = i >= l.length || sor; $('[data-g=geri]').disabled = $('[data-g=bas]').disabled = i <= 0;
  };
  const git = n => { i = Math.max(0, Math.min(l.length, n)); goster(); };
  T.oynandi = m => {
    const s = l[i];
    if (m.lan === s.uci) { bilinen.add(i); return git(i + 1); }
    T.goster(T.fen, { son: T.son, oynar: s.renk, oklar: ++denemeSay > 1 ? [s] : [] });
    const y = $('#yorum'); y.className = 'kutu kotu yorum';
    y.innerHTML = `Partide ${nota(m.san)} değil, başka bir hamle oynandı. ${denemeSay > 1 ? 'Ok doğru hamleyi gösteriyor.' : 'Bir daha dene.'}`;
  };
  const tik = e => {
    const g = e.target.closest('[data-g]')?.dataset.g, n = e.target.closest('[data-i]')?.dataset.i;
    if (g === 'bas') git(0); else if (g === 'geri') git(i - 1); else if (g === 'ileri') git(i + 1); else if (g === 'goster') { bilinen.add(i); git(i + 1); } else if (n !== undefined) git(+n + 1);
  };
  main.addEventListener('click', tik);
  const ok = e => { if (e.target.matches('input,textarea') || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight' && !$('[data-g=ileri]').disabled) git(i + 1); else if (e.key === 'ArrowLeft') git(i - 1); else return; e.preventDefault(); };
  document.addEventListener('keydown', ok);
  const kapat = () => { main.removeEventListener('click', tik); document.removeEventListener('keydown', ok); };
  temizle.push(kapat); goster(); return kapat;
}
const hamleListesi = l => l.map((m, j) => (m.renk === 'w' || !j ? `<span>${m.no}${m.renk === 'w' ? '.' : '...'}</span>` : '') + `<button type="button" data-i="${j}" class="${m.yorum || m.isaret ? 'not' : ''}">${nota(m.san)}${m.isaret === '?' ? '?' : ''}</button>`).join('');

/* ---------- 2. hattı ezberden oynama ---------- */
/** renk tarafını kullanıcı oynar. basla: soruların başladığı hamle. bitti(hataSayisi) */
function ezber(sag, l, { renk, basla = 0, giris = '', bitti }) {
  let i = 0, hata = 0, buHamle = 0;
  sag.innerHTML = `<div class="kutu sor yorum" id="yorum" aria-live="polite">${giris}</div><div class="hamleler" id="hl"></div>
    <div class="row"><button class="btn" type="button" id="ipucu">İpucu</button></div>`;
  altbar();
  const y = (c, h) => { const e = $('#yorum'); e.className = 'kutu yorum ' + c; e.innerHTML = h; };
  const liste = () => { $('#hl').innerHTML = hamleListesi(l.slice(0, i)); $('#hl').scrollTop = 1e6; };
  const goster = (oynar, oklar) => T.goster(i ? l[i - 1].fen : l.fen0, { son: l[i - 1], oynar, oklar, yon: renk });
  async function ilerle() {
    liste();
    if (i >= l.length) { goster(null); $('#ipucu').disabled = true; await bekle(350); return bitti(hata); }
    const s = l[i];
    if (s.renk === renk && i >= basla) { buHamle = 0; goster(renk); sirasi('Sıra sende'); return; }
    goster(null); sirasi('');
    await bekle(i < basla ? 300 : 420);
    i++; const m = l[i - 1];
    if (m.isaret === '~') y('sor', `<strong>Rakip ${nota(m.san)} oynadı.</strong> Ana yoldan çıktı. Planını bul.`);
    else if (m.isaret === '?') y('sor', `<strong>Rakip ${nota(m.san)} oynadı.</strong> Bu bir hata. Cezalandır.`);
    else if (m.yorum && i > basla) y('', `<strong>${nota(m.san)}</strong> ${metin(m.yorum)}`);
    ilerle();
  }
  T.oynandi = m => {
    const s = l[i];
    if (m.lan === s.uci) { i++; if (s.yorum) y('iyi', `<strong>${nota(s.san)}</strong> ${metin(s.yorum)}`); else y('iyi', `<strong>${nota(s.san)}</strong> Doğru.`); return ilerle(); }
    if (iyiMi(m.before, m.lan)) { goster(renk); return y('sor', `${nota(m.san)} de iyi bir hamle. Bu çalışma başka bir hamleyle sürüyor, onu da bul.`); }
    const baska = konumDizini().get(epdYumusak(m.after));
    if (baska) { goster(renk); return y('sor', `${nota(m.san)} de oynanır: <strong>${kac(baska[0].a.ad)}, ${kac(baska[0].ad)}</strong>. Burada çalıştığın hat başka bir hamleyle sürüyor.`); }
    if (!buHamle++) hata++;
    goster(renk, buHamle > 1 ? [s] : []);
    y('kotu', `${nota(m.san)} bu hattın hamlesi değil. ${buHamle > 1 ? 'Ok doğru hamleyi gösteriyor.' : 'Bir daha dene.'}`);
  };
  $('#ipucu').onclick = () => { const s = l[i]; if (!s || s.renk !== renk || i < basla) return; if (!buHamle++) hata++; goster(renk, buHamle > 1 ? [s] : []); y('sor', buHamle > 1 ? 'Ok doğru hamleyi gösteriyor.' : `İpucu: ${s.san.startsWith('O') ? 'rok zamanı' : ({ K: 'şahını', Q: 'vezirini', R: 'kaleni', B: 'filini', N: 'atını' }[s.san[0]] || 'bir piyonunu') + ' oyna'}.`); };
  ilerle();
}

/* ---------- 3. çoktan seçmeli soru ---------- */
function sikli(sag, { soru, siklar, dogru, aciklama, l, yon = 'w' }, bitti) {
  const s = kar(siklar.map((t, i) => ({ t, d: i === dogru })));
  altbar(); T.oynandi = null;
  T.goster(l.length ? l.at(-1).fen : l.fen0, { son: l.at(-1), yon });
  sirasi(`${BEYAZ[T.oyun.turn()]} oynayacak`);
  sag.innerHTML = `<h3>${metin(soru)}</h3><div class="siklar">${s.map((x, i) => `<button type="button" data-n="${i}">${metin(x.t)}</button>`).join('')}</div><div id="cevap" aria-live="polite" class="stack"></div>`;
  $('.siklar').onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const iyi = s[b.dataset.n].d;
    $$('.siklar button').forEach((x, i) => { x.disabled = true; if (s[i].d) x.classList.add('dogru'); });
    if (!iyi) b.classList.add('yanlis');
    $('#cevap').innerHTML = `<div class="kutu ${iyi ? 'iyi' : 'kotu'}"><strong>${iyi ? 'Doğru.' : 'Yanlış.'}</strong> ${metin(aciklama)}</div>`;
    bitti(iyi);
  };
}

/* ---------- 4. bulmaca ---------- */
function bulmaca(sag, b, bitti, { hizli = false } = {}) {
  const c = new Chess(b.fen, { skipValidation: true }), ben = ters(c.turn());
  let i = 0, hata = false, kapandi = false;
  if (!hizli) {
    altbar();
    sag.innerHTML = `<div class="kutu sor yorum" id="yorum" aria-live="polite"><strong>${BEYAZ[ben]} oynar.</strong> En iyi devamı bul.</div><div class="row" id="bdug"><button class="btn" type="button" id="cozum">Çözümü göster</button></div><p class="soft small" id="bbilgi"></p>`;
    $('#cozum').onclick = () => { if (!kapandi) { hata = true; cozumuOyna(); } };
  }
  const y = (cl, h) => { const e = $('#yorum'); if (e && !hizli) { e.className = 'kutu yorum ' + cl; e.innerHTML = h; } };
  const son = u => ({ from: u.slice(0, 2), to: u.slice(2, 4) });
  const oyna = u => { c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); };
  const goster = (oynar, oklar) => T.goster(c.fen(), { son: i ? son(b.h[i - 1]) : null, oynar, oklar, yon: ben });
  const kapa = iyi => {
    kapandi = true; goster(null); sirasi('');
    if (!hizli) { $('#cozum').disabled = true; $('#bbilgi').textContent = `Zorluk ${b.r}. ${b.k.map(k => KONU[k]).filter(Boolean).join(', ')}`; }
    bitti(iyi);
  };
  async function rakip() { await bekle(i ? 320 : 480); oyna(b.h[i++]); goster(ben); sirasi('Sıra sende'); }
  async function cozumuOyna() {
    kapandi = true; y('kotu', 'Çözüm tahtada oynanıyor. Bu bulmaca tekrar listene girdi.');
    while (i < b.h.length) { goster(null, i % 2 ? [son(b.h[i])] : []); await bekle(i % 2 ? 900 : 500); oyna(b.h[i++]); }
    kapa(false);
  }
  T.oynandi = m => {
    if (kapandi) return;
    const s = b.h[i], mat = new Chess(m.after, { skipValidation: true }).isCheckmate();
    if (m.lan === s || mat) {
      c.move(m.san); b.h[i] === m.lan || (b = { ...b, h: [...b.h.slice(0, i), m.lan] }); i++;
      if (i >= b.h.length || mat) { y('iyi', hata ? 'Çözüldü. İlk denemede olmadığı için tekrar listene girdi.' : '<strong>Doğru.</strong> Tek seferde.'); return kapa(!hata); }
      goster(null); y('iyi', 'Doğru, devam et.'); return rakip();
    }
    if (hizli) return kapa(false);
    hata = true; goster(ben); y('kotu', `${nota(m.san)} değil. Rakibin en iyi cevabını düşünüp yeniden dene.`);
  };
  goster(null); rakip();
}
/** Bulmaca sonucunu puana, konu istatistiğine ve tekrar listesine işle. */
function bulmacaSonuc(b, iyi, puanli = true) {
  const k = 'p:' + ozut(b.s);
  if (puanli) { const bek = 1 / (1 + 10 ** ((b.r - D.puan) / 400)); D.puan = Math.round(Math.max(600, Math.min(3000, D.puan + 20 * ((iyi ? 1 : 0) - bek)))); }
  for (const t of b.k) { const s = D.konu[t] ||= [0, 0]; s[1]++; if (iyi) s[0]++; }
  D.cozulen++;
  if (!iyi || D.kart[k]) puanla(k, iyi ? 3 : 1, b.s);
  isle('taktik');
}

/* ---------- 5. motora karşı oyun ---------- */
function motorla(sag, [ad, fen, renk, hedef], { mat = false, bitti }) {
  let c = new Chess(fen), hamle = 0, oyunda = true, onceki = null;
  const deger = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const fark = () => c.board().flat().reduce((t, s) => t + (s ? (s.color === renk ? 1 : -1) * deger[s.type] : 0), 0);
  const ciplak = () => c.board().flat().filter(s => s && s.color !== renk).length === 1;
  const agir = () => c.board().flat().some(s => s && s.color === renk && 'qr'.includes(s.type));
  const bas = fark();
  sag.innerHTML = `<h3>${kac(ad)}</h3><div class="kutu sor yorum" id="yorum" aria-live="polite"></div><div class="row"><button class="btn" type="button" id="geriAl">Hamleyi geri al</button><button class="btn" type="button" id="bastan">Baştan</button></div>`;
  altbar();
  const y = (cl, h) => { const e = $('#yorum'); e.className = 'kutu yorum ' + cl; e.innerHTML = h; };
  const goster = o => { const s = c.history({ verbose: true }).at(-1); T.goster(c.fen(), { son: s, oynar: o, yon: renk }); sirasi(o ? 'Sıra sende' : oyunda ? 'Motor düşünüyor' : ''); };
  const son = (iyi, m) => { oyunda = false; goster(null); y(iyi ? 'iyi' : 'kotu', m); if (iyi) bitti(); };
  const baslik = hedef === 'kazan' ? `<strong>Hedef: kazan.</strong> ${mat ? 'Mat et.' : 'Piyonu vezir yap ya da kesin üstünlüğe ulaş.'}` : '<strong>Hedef: beraberlik.</strong> 25 hamle dayan ya da oyunu beraberliğe bağla.';
  function bittiMi() {
    if (c.isCheckmate()) { const ben = c.turn() !== renk; son(ben, ben ? '<strong>Mat.</strong> Hedefe ulaştın.' : 'Mat oldun. Hamleyi geri alıp nerede kaydığını bul.'); return true; }
    if (c.isDraw() || c.isThreefoldRepetition()) { son(hedef === 'berabere', hedef === 'berabere' ? '<strong>Berabere.</strong> Savunma tuttu.' : 'Berabere bitti, oysa konum kazançtı. Geri al ve başka bir yol dene.'); return true; }
    return false;
  }
  async function motor() {
    const e = ekran, anahtar = c.fen(); goster(null);
    let r; try { r = await dusun(c.fen(), 450); } catch { if (e === ekran) son(false, 'Motor yüklenemedi. Bağlantını kontrol edip Baştan düğmesine bas.'); return; }
    if (e !== ekran || anahtar !== c.fen() || !oyunda) return;
    c.move({ from: r.uci.slice(0, 2), to: r.uci.slice(2, 4), promotion: r.uci[4] });
    const ben = -r.cp;
    if (bittiMi()) return;
    if (hedef === 'kazan' && !mat && hamle && ((ciplak() && agir()) || fark() >= bas + 4) && ben > 500) return son(true, '<strong>Kazanç kesin.</strong> Gerisi teknik. Hedefe ulaştın.');
    if (hedef === 'berabere' && hamle >= 25 && ben > -300) return son(true, '<strong>25 hamle dayandın.</strong> Konum tutuluyor.');
    goster(renk);
    if (!hamle) y('sor', baslik);
    else if (hedef === 'kazan' && onceki !== null && onceki > 200 && ben < 60) y('kotu', 'Son hamlen kazancı kaçırdı gibi görünüyor. Geri alıp başka bir hamle dene.');
    else if (hedef === 'berabere' && onceki !== null && onceki > -250 && ben < -500) y('kotu', 'Son hamlen savunmayı bozdu. Geri alıp başka bir hamle dene.');
    else y('sor', baslik + `<br>${hamle}. hamle`);
    onceki = ben;
  }
  T.oynandi = m => { c.move(m.san); hamle++; if (!bittiMi()) motor(); };
  $('#geriAl').onclick = () => { if (!oyunda || c.turn() === renk) { if (hamle < 1) return; c.undo(); if (c.turn() !== renk) c.undo(); hamle--; oyunda = true; onceki = null; y('sor', baslik); goster(renk); } };
  $('#bastan').onclick = () => { c = new Chess(fen); hamle = 0; oyunda = true; onceki = null; basla(); };
  const basla = () => { y('sor', baslik); if (c.turn() === renk) goster(renk); else motor(); };
  basla();
}

/* ---------- görevler: tekrar listesi ve karma test aynı görevleri kullanır ---------- */
const aBul = id => ACILIS.find(a => a.id === id);
/** Kart anahtarından görev üret: h:açılış:hat:renk, t:açılış:tuzak, d:açılış:tuzak (düşmeme), y:açılış:sapma, q:açılış:soru, s:ders:soru, p:bulmaca */
function gorevYap(k) {
  const [t, id, x, r] = k.split(':');
  if (t === 'p') return D.kart[k]?.ek ? { k, tur: 'Bulmaca' } : null;
  if (t === 's') { const d = STRATEJI.find(d => d.id === id), q = d?.q.find(q => slug(q[0]) === x); return q && { k, tur: 'Strateji', ad: d.ad, soru: sSoru(d, q) }; }
  const a = aBul(id); if (!a) return null;
  if (t === 'h') { const h = a.h.find(h => slug(h[0]) === x); return h && { k, tur: 'Açılış', ad: `${a.ad}: ${h[0]}`, a, h, renk: r }; }
  if (t === 't') { const h = a.t.find(h => slug(h[0]) === x); return h && { k, tur: 'Tuzak', ad: `${a.ad}: ${h[0]}`, a, tuzak: h }; }
  if (t === 'd') { const h = a.t.find(h => slug(h[0]) === x); return h && savunulur(h) && { k, tur: 'Tuzağa düşme', ad: a.ad, a, savun: h }; }
  if (t === 'y') { const h = a.y.find(h => slug(h[0]) === x); return h && { k, tur: 'Yoldan çıkınca', ad: `${a.ad}: ${h[0]}`, a, sapma: h }; }
  if (t === 'q') { const q = a.q.find(q => slug(q[0]) === x); return q && { k, tur: 'Açılış', ad: a.ad, soru: aSoru(a, q) }; }
  return null;
}
const aSoru = (a, q) => ({ soru: q[0], siklar: q[1], dogru: q[2], aciklama: q[3], l: coz(q[4]), yon: a.yon });
function sSoru(d, q) { const t = coz(d.parti), l = t.slice(0, q[4]); l.fen0 = t.fen0; return { soru: q[0], siklar: q[1], dogru: q[2], aciklama: q[3], l, yon: ['kalite', 'kisitlama'].includes(d.id) ? 'b' : 'w' }; }
const hataNot = h => h === 0 ? 3 : h === 1 ? 2 : 1;
async function gorevCalistir(sag, g, bitti) {
  if (g.soru) return sikli(sag, g.soru, iyi => { if (!g.uretim && (!iyi || D.kart[g.k])) puanla(g.k, iyi ? 3 : 1); bitti(iyi); });
  if (g.h) { const l = coz(g.h[1]); return ezber(sag, l, { renk: g.renk, giris: `<strong>${kac(g.ad)}</strong><br>${BEYAZ[g.renk]} taşlarla hattı oyna.`, bitti: h => { puanla(g.k, hataNot(h)); $('#yorum').className = 'kutu yorum ' + (h ? 'kotu' : 'iyi'); $('#yorum').innerHTML = h ? `Hat bitti, ${h} hamlede takıldın.` : '<strong>Hatasız.</strong>'; bitti(!h); } }); }
  if (g.tuzak || g.sapma) return tuzakOyna(sag, g, bitti);
  if (g.savun) return savun(sag, g, bitti);
  await bulmacalar(); const b = g.b || satir(D.kart[g.k].ek);
  bulmaca(sag, b, iyi => { if (g.b) bulmacaSonuc(b, iyi); else puanla(g.k, iyi ? 3 : 1); bitti(iyi); });
}
const siklik = k => SIKLIK[k.replace(/^d/, 't')];
const siklikYazi = (k, ne) => { const s = siklik(k); return s ? ` <span class="soft">Blitzde bu konumda ${ne} oynanma oranı %${s[0]}.</span>` : ''; };
function tuzakOyna(sag, g, bitti) {
  const h = g.tuzak || g.sapma, l = coz(h[2]), n = l.findIndex(m => m.isaret === '?' || m.isaret === '~') + 1;
  ezber(sag, l, { renk: h[1], basla: n, giris: `<strong>${kac(h[0])}</strong><br>${g.sapma ? 'Hamleleri izle. Rakip ana yoldan çıkınca sıra sende.' : 'Hamleleri izle, rakibin hatasını yakala.'}`, bitti: ht => { puanla(g.k, hataNot(ht)); const y = $('#yorum'); y.className = 'kutu yorum ' + (ht ? 'kotu' : 'iyi'); y.innerHTML = `<strong>${ht ? 'Bitti.' : 'Kusursuz.'}</strong> ${metin(h[3])}${siklikYazi(g.k, nota(l[n - 1].san))}`; bitti(!ht); } });
}
/* Tuzağın öbür tarafı: hatanın yapıldığı konumda sağlam bir hamle bulunur. */
const tuzakAni = t => { const l = coz(t[2]), n = l.findIndex(m => m.isaret === '?'); return { l, n, fen: n ? l[n - 1].fen : l.fen0 }; };
const savunulur = t => iyiler.has('v ' + epdYumusak(tuzakAni(t).fen));
function savun(sag, g, bitti) {
  const { l, n, fen } = tuzakAni(g.savun), renk = l[n].renk, [iyi, idare] = iyiler.get('v ' + epdYumusak(fen)).split('|').map(x => x.split(' ').filter(Boolean));
  const en = iyi[0], ok = { from: en.slice(0, 2), to: en.slice(2, 4) }, sanla = u => nota(new Chess(fen).move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san);
  let deneme = 0;
  sag.innerHTML = `<div class="kutu sor yorum" id="yorum" aria-live="polite"><strong>${kac(g.a.ad)}</strong><br>Bu konumda çok oyuncu hata yapar. Sağlam bir hamle bul.</div><div class="hamleler" id="hl"></div><div class="row"><button class="btn" type="button" id="ipucu">Göster</button></div>`;
  altbar();
  const y = (c, h) => { const e = $('#yorum'); e.className = 'kutu yorum ' + c; e.innerHTML = h; };
  const goster = (i, oynar, oklar) => { T.goster(i ? l[i - 1].fen : l.fen0, { son: l[i - 1], oynar, oklar, yon: renk }); $('#hl').innerHTML = hamleListesi(l.slice(0, i)).replaceAll('?</button>', '</button>'); };
  const kapa = (basari, c, h) => { T.oynandi = null; $('#ipucu').disabled = true; sirasi(''); y(c, h); puanla(g.k, basari ? 3 : 1); bitti(basari); };
  const ders = () => `<br>Tuzağın adı: ${metin(g.savun[0])}. ${metin(g.savun[3])}${siklikYazi(g.k, nota(l[n].san))}`;
  async function basla() { for (let i = 0; i < n; i++) { goster(i, null); await bekle(260); } goster(n, renk); sirasi('Sıra sende'); }
  async function ceza() {
    T.oynandi = null; $('#ipucu').disabled = true; sirasi(''); y('kotu', `<strong>${nota(l[n].san)} tuzağa düştü.</strong> Cezasını izle.`);
    for (let i = n + 1; i <= l.length; i++) { goster(i, null); await bekle(900); }
    kapa(false, 'kotu', `<strong>${nota(l[n].san)} hataydı.</strong> Doğrusu ${sanla(en)}.${ders()}`);
  }
  T.oynandi = m => {
    if (m.lan === l[n].uci) return ceza();
    const guzel = iyi.includes(m.lan);
    if (guzel || idare.includes(m.lan)) { T.goster(m.after, { son: m, yon: renk }); return kapa(!deneme, 'iyi', `<strong>Tuzağa düşmedin.</strong> ${guzel ? '' : `En iyisi ${sanla(en)} idi, ama bu da oynanır. `}Hata ${nota(l[n].san)} olurdu.${ders()}`); }
    goster(n, renk, deneme++ ? [ok] : []);
    y('kotu', `${nota(m.san)} bu tuzağın hamlesi değil ama konumunu zayıflatır. ${deneme > 1 ? 'Ok sağlam hamleyi gösteriyor.' : 'Bir daha dene.'}`);
  };
  $('#ipucu').onclick = () => { if (T.oynar === renk) { goster(n, null, [ok]); kapa(false, 'kotu', `Sağlam hamle ${sanla(en)}. Hata ${nota(l[n].san)} olurdu.${ders()}`); } };
  basla();
}
/** Görevleri art arda çalıştır. */
function dizi(sag, gorevler, { bos, bitis }) {
  let i = 0, iyiS = 0;
  const kap = document.createElement('div'); sag.replaceChildren(kap); kap.className = 'stack';
  const adim = () => {
    if (i >= gorevler.length) {
      altbar(); T.goster(new Chess().fen(), {}); 
      kap.innerHTML = `<div class="kutu iyi"><strong>${gorevler.length ? `Bitti: ${gorevler.length} sorudan ${iyiS} tanesi ilk denemede doğru.` : bos}</strong> ${gorevler.length ? 'Yanlışların tekrar listende.' : ''}</div><div class="row">${bitis || '<a class="btn main" href="#bugun">Bugüne dön</a>'}</div>`;
      return;
    }
    const g = gorevler[i];
    kap.innerHTML = `<p class="soft small">${i + 1} / ${gorevler.length} · ${g.tur}</p><div class="cubuk"><i style="width:${i / gorevler.length * 100}%"></i></div><div class="stack" id="ic"></div><div id="sonraki"></div>`;
    gorevCalistir($('#ic'), g, iyi => { if (iyi) iyiS++; i++; $('#sonraki').innerHTML = `<button class="btn main" type="button">${i < gorevler.length ? 'Sonraki' : 'Bitir'}</button>`; const b = $('#sonraki button'); b.onclick = adim; b.focus({ preventScroll: true }); });
  };
  adim();
}

/* ---------- ekranlar ---------- */
const hAnahtar = (a, h, r = a.yon) => `h:${a.id}:${slug(h[0])}:${r}`, tAnahtar = (a, t) => `t:${a.id}:${slug(t[0])}`, dAnahtar = (a, t) => `d:${a.id}:${slug(t[0])}`, yAnahtar = (a, t) => `y:${a.id}:${slug(t[0])}`;
const biliyor = k => D.kart[k] && D.kart[k].st === 2;
const calisildi = a => a.h.filter(h => D.kart[hAnahtar(a, h, 'w')] || D.kart[hAnahtar(a, h, 'b')]).length;
const siradakiHat = () => { for (const id of [...YOL, ...ACILIS.map(a => a.id)]) { const a = aBul(id); for (const h of a.h) if (!D.kart[hAnahtar(a, h, 'w')] && !D.kart[hAnahtar(a, h, 'b')]) return { a, h }; } return null; };
const siradakiDers = (l, on) => l.find(d => !D.bitti[on + d.id]) || l[new Date().getDate() % l.length];
const zayifKonu = () => Object.entries(D.konu).filter(([k, [, n]]) => KONU[k] && n >= 8).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])[0]?.[0];

function vBugun() {
  const t = zamani().length, h = siradakiHat(), s = siradakiDers(STRATEJI, 's:'), o = siradakiDers(OYUNSONU, 'o:'), z = zayifKonu(), tk = bugun('taktik');
  const satirlar = [
    ['Tekrar', t ? `${t} soru seni bekliyor` : 'Bugün tekrarın yok', t ? 'Zamanı gelen hatlar, tuzaklar ve kaçırdığın bulmacalar' : 'Yanlış yaptıkların zamanı gelince burada çıkar', '#tekrar', t ? 'Başla' : '', !t && bugun('tekrar')],
    h ? ['Açılış', `${h.a.ad}: ${h.h[0]}`, 'Önce yorumlarıyla izle, sonra ezberden oyna', `#acilis/${h.a.id}/h/${slug(h.h[0])}`, 'Çalış', bugun('acilis')] : ['Açılış', 'Bütün hatları gördün', 'Karma testle diri tut', '#karma', 'Test', bugun('acilis')],
    ['Taktik', tk ? `Bugün ${tk} bulmaca çözdün` : 'Puanına göre 15 bulmaca', z ? `En çok zorlandığın konu: ${KONU[z]}` : 'Zorluk sana göre ayarlanır', '#taktik/karisik', 'Çöz', tk >= 15],
    ['Tuzak', 'Altı konum: kur, düşme, yoldan çıkanı karşıla', 'Blitzde en sık görülenlerden başlar', '#tuzaklar/bugun', 'Çalış', bugun('tuzak')],
    ['Strateji', s.ad, s.ozet, '#strateji/' + s.id, 'Derse gir', bugun('strateji')],
    ['Oyunsonu', o.ad, o.ozet, '#oyunsonu/' + o.id, 'Derse gir', bugun('oyunsonu')],
    ['Hız', 'Üç dakika', D.firtina ? `En iyi sonucun ${D.firtina}` : 'Üç dakikada kaç bulmaca çözebilirsin?', '#firtina', 'Başlat', bugun('firtina')],
  ];
  const ilk = satirlar.findIndex(s => s[4] && !s[5]);
  const gunler = [...Array(7)].map((_, i) => { const d = new Date(Date.now() - (6 - i) * GUN); return `<span class="${D.gun[gunNo(d)] ? 'dolu ' : ''}${i === 6 ? 'bu' : ''}"><i></i>${d.toLocaleDateString('tr', { weekday: 'short' })}</span>`; }).join('');
  main.innerHTML = `<h1>Bugünün çalışması</h1><p class="lead">Sırayla git ya da istediğinden başla. Blitz için taktik ve açılış, uzun tempo için strateji ve oyunsonu. Oynadığın partilerden önce kısa bir tur iyi ısınmadır.</p>
  <div class="hafta" role="img" aria-label="Son yedi günde ${[...Array(7)].filter((_, i) => D.gun[gunNo(Date.now() - i * GUN)]).length} gün çalıştın">${gunler}</div>
  <ul class="liste">${satirlar.map((s, i) => `<li><span class="et ${s[5] ? 'bitti' : ''}">${s[0]}${s[5] ? ' ✓' : ''}</span><div><h3>${kac(s[1])}</h3><p>${metin(s[2])}</p></div>${s[4] ? `<a class="btn ${i === ilk ? 'main' : ''}" href="${s[3]}">${s[4]}</a>` : '<span></span>'}</li>`).join('')}</ul>`;
}

function vAcilis() {
  const hatS = ACILIS.reduce((t, a) => t + a.h.length, 0), tuzS = ACILIS.reduce((t, a) => t + a.t.length, 0);
  main.innerHTML = `<h1>Açılış kütüphanesi</h1><p class="lead">${ACILIS.length} açılış, ${hatS} hat ve ${tuzS} tuzak. Her açılışta önce fikri oku, hattı izle, sonra ezberden oyna. Bütün adlandırılmış devam yolları için gezgini kullan.</p>
  <div class="row" style="margin-top:18px"><a class="btn main" href="#karma">Karma test</a><a class="btn" href="#tuzaklar">Tuzaklar</a><a class="btn" href="#gezgin">Açılış gezgini</a><input class="ara push" type="search" id="ara" placeholder="Açılış ara" aria-label="Açılış ara"></div>
  <div id="al"></div>`;
  const ciz = f => {
    const n = slug(f || '');
    const u = Object.entries(GRUP).map(([g, ad]) => { const l = ACILIS.filter(a => a.gr === g && (!n || slug(a.ad + ' ' + a.eco + ' ' + a.h.map(h => h[0]).join(' ')).includes(n))); return l.length ? `<h2>${ad}</h2><ul class="liste iki">${l.map(a => { const c = calisildi(a); return `<li><div><h3><a href="#acilis/${a.id}">${kac(a.ad)}</a></h3><p>${a.eco}, ${a.h.length} hat${a.t.length ? `, ${a.t.length} tuzak` : ''}${a.y.length ? `, ${a.y.length} sapma` : ''}</p></div><span class="durum ${c === a.h.length ? 'tam' : ''}">${c ? `${c}/${a.h.length}` : ''}</span></li>`; }).join('')}</ul>` : ''; }).join('');
    $('#al').innerHTML = u || '<p class="lead">Bu adla açılış bulunamadı. Gezginde daha fazla ad var.</p>';
  };
  $('#ara').oninput = e => ciz(e.target.value); ciz();
}

function vAcilisDetay(id) {
  const a = aBul(id); if (!a) return git('#acilis');
  tuzakGeri = null;
  const l = coz(a.h[0][1]), n = Math.min(l.length, 8);
  const dr = k => biliyor(k) ? '<span class="durum tam">öğrenildi</span>' : D.kart[k] ? '<span class="durum">çalışılıyor</span>' : '';
  const taraf = h => D.kart[hAnahtar(a, h, ters(a.yon))] && !D.kart[hAnahtar(a, h)] ? ters(a.yon) : a.yon;
  main.innerHTML = `<a class="geri" href="#acilis">← Açılışlar</a><h1>${kac(a.ad)}</h1><p class="lead">${metin(a.fikir)}</p>
  <div class="planlar"><div><h3>Beyazın planları</h3><ul class="ilke">${a.b.map(x => `<li>${metin(x)}</li>`).join('')}</ul></div><div><h3>Siyahın planları</h3><ul class="ilke">${a.s.map(x => `<li>${metin(x)}</li>`).join('')}</ul></div></div>
  <h2>Hatlar</h2><ul class="liste">${a.h.map(h => { const c = coz(h[1]); return `<li><span class="et">${c.length >> 1} hamle</span><div><h3>${metin(h[0])}</h3><p>${c.slice(0, 10).map(m => (m.renk === 'w' ? m.no + '.' : '') + nota(m.san)).join(' ')}…</p>${dr(hAnahtar(a, h, taraf(h)))}</div><a class="btn" href="#acilis/${a.id}/h/${slug(h[0])}">Çalış</a></li>`; }).join('')}</ul>
  ${a.t.length ? `<h2>Tuzaklar</h2><ul class="liste">${a.t.map(t => `<li><span class="et">${BEYAZ[t[1]]} kurar</span><div><h3>${metin(t[0])}</h3>${dr(tAnahtar(a, t))}</div><a class="btn" href="#acilis/${a.id}/t/${slug(t[0])}">Yakala</a></li>`).join('')}</ul>` : ''}
  ${a.y.length ? `<h2>Rakip yoldan çıkınca</h2><ul class="liste">${a.y.map(t => `<li><span class="et">${BEYAZ[t[1]]} için</span><div><h3>${metin(t[0])}</h3>${dr(yAnahtar(a, t))}</div><a class="btn" href="#acilis/${a.id}/y/${slug(t[0])}">Karşıla</a></li>`).join('')}</ul>` : ''}
  <h2>Testler</h2><ul class="liste"><li><span class="et">Kavrama</span><div><h3>Plan soruları</h3><p>${a.q.length} soru</p></div><a class="btn" href="#acilis/${a.id}/sorular">Çöz</a></li>
  <li><span class="et">Taktik</span><div><h3>Bu açılıştan bulmacalar</h3><p>Gerçek partilerden 36 konum</p></div><a class="btn" href="#acilis/${a.id}/bulmaca">Çöz</a></li></ul>`;
}

function vHat(a, h) {
  const l = coz(h[1]);
  let renk = a.yon, kapat;
  const sag = calisma({ geri: '#acilis/' + a.id, geriAd: a.ad, baslik: h[0].match(/^\d/) ? `${a.ad}, ${h[0]}` : h[0], alt: '' });
  const izleme = () => {
    T.oynandi = null; $('#alt').textContent = 'Önce yorumlarıyla izle, sonra ezberden oyna.';
    kapat = izle(sag, l, { yon: renk, dugmeler: `<div class="row"><button class="btn main" type="button" id="oyna">Ezberden oyna</button><div class="chips" role="group" aria-label="Taraf"><button class="chip" type="button" data-r="w" aria-pressed="${renk === 'w'}">Beyaz</button><button class="chip" type="button" data-r="b" aria-pressed="${renk === 'b'}">Siyah</button></div></div>` });
    $('#oyna').onclick = () => { kapat(); calis(); };
    $$('[data-r]').forEach(b => b.onclick = () => { renk = b.dataset.r; $$('[data-r]').forEach(x => x.setAttribute('aria-pressed', x === b)); T.goster(T.fen, { son: T.son, yon: renk }); });
  };
  const calis = () => {
    $('#alt').textContent = `${BEYAZ[renk]} taşlar sende. Rakip kendi hamlelerini oynar.`;
    ezber(sag, l, { renk, giris: 'Hattı baştan sona ezberden oyna.', bitti: ht => {
      puanla(hAnahtar(a, h, renk), hataNot(ht)); isle('acilis');
      const i = a.h.indexOf(h), s = a.h[i + 1], y = $('#yorum'); y.className = 'kutu yorum ' + (ht ? 'kotu' : 'iyi');
      y.innerHTML = (ht ? `Hat bitti, ${ht} hamlede takıldın.` : '<strong>Hatasız.</strong>') + ' Tekrar zamanı geldiğinde karşına çıkacak.';
      $('#ipucu').parentElement.innerHTML = `${ht ? '<button class="btn main" type="button" id="bir">Bir daha oyna</button>' : ''}<button class="btn" type="button" id="iz">Yorumlara dön</button><a class="btn ${ht ? '' : 'main'}" href="#acilis/${a.id}${s ? '/h/' + slug(s[0]) : ''}">${s ? 'Sonraki hat' : 'Açılışa dön'}</a>`;
      if (ht) $('#bir').onclick = calis; $('#iz').onclick = izleme;
    } });
  };
  izleme();
}

let tuzakGeri = null;
/** tur: t tuzağı kur, d tuzağa düşme, y yoldan çıkanı karşıla */
function vTuzak(a, t, tur) {
  const g = gorevYap(`${tur}:${a.id}:${slug(t[0])}`); if (!g) return git('#acilis/' + a.id);
  const ben = tur === 'd' ? ters(t[1]) : t[1];
  const sag = calisma({ geri: tuzakGeri || '#acilis/' + a.id, geriAd: tuzakGeri ? 'Tuzaklar' : a.ad, baslik: tur === 'd' ? 'Tuzağa düşme' : t[0], alt: `${kac(a.ad)}. ${BEYAZ[ben]} taşlar sende.` });
  const basla = () => gorevCalistir(sag, g, () => {
    isle('tuzak');
    const oteki = tur === 't' && savunulur(t) ? ['d', 'Karşı taraftan dene'] : tur === 'd' ? ['t', 'Tuzağı sen kur'] : null;
    $('#ipucu').parentElement.innerHTML = `<button class="btn" type="button" id="bir">Bir daha</button><button class="btn" type="button" id="iz">Hamleleri gez</button>${oteki ? `<a class="btn main" href="#acilis/${a.id}/${oteki[0]}/${slug(t[0])}">${oteki[1]}</a>` : `<a class="btn main" href="${tuzakGeri || '#acilis/' + a.id}">Listeye dön</a>`}`;
    $('#bir').onclick = basla;
    $('#iz').onclick = () => { T.oynandi = null; const l = coz(t[2]), kapat = izle(sag, l, { yon: ben, son: t[3], acilis: l.length, dugmeler: '<div class="row"><button class="btn" type="button" id="bir">Bir daha</button></div>' }); $('#bir').onclick = () => { kapat(); basla(); }; };
  });
  basla();
}

let tuzSuz = { r: '', sira: 'sik', ara: '' };
function vTuzaklar() {
  tuzakGeri = '#tuzaklar';
  const T1 = ACILIS.flatMap(a => a.t.map(t => ({ a, t, k: tAnahtar(a, t), tur: 't' }))), Y1 = ACILIS.flatMap(a => a.y.map(t => ({ a, t, k: yAnahtar(a, t), tur: 'y' })));
  main.innerHTML = `<h1>Açılış tuzakları</h1><p class="lead">${T1.length} tuzak ve rakibin ana yoldan çıktığı ${Y1.length} konum. Oranlar, 1600-2100 puan arasındaki yaklaşık bir milyon blitz partisinden gelir.</p>
  <ul class="liste"><li><span class="et">Kur</span><div><h3>Hatayı cezalandır</h3><p>Rakip tuzağa düşer, kazanan devamı sen bulursun.</p></div><a class="btn main" href="#tuzaklar/kur">10 konum</a></li>
  <li><span class="et">Düşme</span><div><h3>Tuzağa düşme</h3><p>Çok kişinin yanıldığı konumda sağlam hamleyi bul. Yanılırsan cezayı tahtada görürsün.</p></div><a class="btn" href="#tuzaklar/dusme">10 konum</a></li>
  <li><span class="et">Karşıla</span><div><h3>Yoldan çıkınca</h3><p>Rakip bildiğin hattı bozar, hamlesi kötü olmayabilir. Basit ve sağlam planı bul.</p></div><a class="btn" href="#tuzaklar/sapma">10 konum</a></li></ul>
  <div class="row" style="margin-top:28px"><div class="chips" role="group" aria-label="Taraf">${[['', 'Hepsi'], ['w', 'Beyaz için'], ['b', 'Siyah için']].map(([v, ad]) => `<button class="chip" type="button" data-r="${v}">${ad}</button>`).join('')}</div>
  <div class="chips" role="group" aria-label="Sıralama">${[['sik', 'En sık'], ['ac', 'Açılışa göre']].map(([v, ad]) => `<button class="chip" type="button" data-s="${v}">${ad}</button>`).join('')}</div><input class="ara push" type="search" id="ara" placeholder="Tuzak ya da açılış ara" aria-label="Tuzak ya da açılış ara"></div><div id="al"></div>`;
  const satirlar = (l, ne) => {
    const n = slug(tuzSuz.ara); l = l.filter(x => (!tuzSuz.r || x.t[1] === tuzSuz.r) && (!n || slug(x.a.ad + ' ' + x.t[0]).includes(n)));
    if (tuzSuz.sira === 'sik') l = [...l].sort((x, z) => (siklik(z.k)?.[1] || 0) - (siklik(x.k)?.[1] || 0));
    return l.length ? `<h2>${ne} (${l.length})</h2><ul class="liste iki">${l.map(x => { const o = siklik(x.k), d = D.kart[x.k]; return `<li><div><h3><a href="#acilis/${x.a.id}/${x.tur}/${slug(x.t[0])}">${metin(x.t[0])}</a></h3><p>${kac(x.a.ad)}, ${BEYAZ[x.t[1]].toLocaleLowerCase('tr')} için${o ? `, blitzde %${o[0]}` : ''}</p></div><span class="durum ${d?.st === 2 && !d.l ? 'tam' : ''}">${d ? '✓' : ''}</span></li>`; }).join('')}</ul>` : '';
  };
  const ciz = () => {
    $$('[data-r]').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === tuzSuz.r)); $$('[data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === tuzSuz.sira));
    $('#al').innerHTML = satirlar(T1, 'Tuzaklar') + satirlar(Y1, 'Yoldan çıkınca') || '<p class="lead">Aramana uyan tuzak yok.</p>';
  };
  $('#ara').value = tuzSuz.ara; $('#ara').oninput = e => { tuzSuz.ara = e.target.value; ciz(); };
  $$('[data-r]').forEach(b => b.onclick = () => { tuzSuz.r = b.dataset.r; ciz(); }); $$('[data-s]').forEach(b => b.onclick = () => { tuzSuz.sira = b.dataset.s; ciz(); });
  ciz();
}
/** Çalışılmamış konumlar önce gelir; aralarında blitzde sık görülenler öne alınır. */
function tuzakSec(tur, n) {
  const l = ACILIS.flatMap(a => (tur === 'y' ? a.y : a.t).map(t => gorevYap(`${tur}:${a.id}:${slug(t[0])}`))).filter(Boolean);
  const p = new Map(l.map(g => [g, (D.kart[g.k] ? -100 : 0) + Math.log(1 + (siklik(g.k)?.[1] || 0)) + Math.random() * 2.5]));
  return l.sort((x, y) => p.get(y) - p.get(x)).slice(0, n);
}
const TUZAKTEST = {
  kur: ['Hatayı cezalandır', 'Rakip hata yaptığında durur, cezayı sen bulursun.', () => tuzakSec('t', 10)],
  dusme: ['Tuzağa düşme', 'Sıra sende. Çekici görünen hamle tuzak olabilir.', () => tuzakSec('d', 10)],
  sapma: ['Yoldan çıkınca', 'Rakip bildiğin hattı bozar. Sağlam planı bul.', () => tuzakSec('y', 10)],
  bugun: ['Günün tuzakları', 'İki tuzak kur, iki tuzaktan kaç, iki sapmayı karşıla.', () => kar([...tuzakSec('t', 2), ...tuzakSec('d', 2), ...tuzakSec('y', 2)])],
};

const testSayfa = (gor, o) => { const sag = calisma(o); T.goster(new Chess().fen(), {}); dizi(sag, gor, { bos: o.bos || 'Soru yok.', bitis: o.bitis }); };
/* Kütüphaneden rastgele "bu hangi açılış?" ve "sıradaki hamle?" soruları üret. */
function uretilen(tur) {
  const a = ACILIS[Math.random() * ACILIS.length | 0], h = a.h[Math.random() * a.h.length | 0], l = coz(h[1]);
  if (tur === 'ad') {
    const n = Math.min(l.length, 8 + (Math.random() * 4 | 0)), p = l.slice(0, n); p.fen0 = l.fen0;
    const yan = kar(ACILIS.filter(x => x !== a && !(konumDizini().get(epdYumusak(p.at(-1).fen)) || []).some(k => k.a === x))).sort((x, y) => (y.gr === a.gr) - (x.gr === a.gr)).slice(0, 3);
    return { k: 'yok', tur: 'Açılışı tanı', soru: { soru: 'Bu hangi açılış?', siklar: [a.ad, ...yan.map(x => x.ad)], dogru: 0, aciklama: `${a.ad}: ${h[0]}. ${a.fikir.split('. ')[0].replace(/\.$/, '')}.`, l: p, yon: a.yon }, uretim: true };
  }
  return { k: hAnahtar(a, h), tur: 'Hat', ad: `${a.ad}: ${h[0]}`, a, h, renk: a.yon };
}
function karmaGorev() {
  const q = kar(ACILIS.flatMap(a => a.q.map(q => gorevYap(`q:${a.id}:${slug(q[0])}`)))), t = kar(ACILIS.flatMap(a => a.t.map(t => gorevYap(tAnahtar(a, t)))));
  return kar([...q.slice(0, 4), ...t.slice(0, 3), ...[1, 2, 3, 4].map(() => uretilen('ad')), uretilen('hat')]);
}

async function vGezgin() {
  const e = ekran;
  const sag = calisma({ geri: '#acilis', geriAd: 'Açılışlar', baslik: 'Açılış gezgini', alt: 'Tahtada istediğin hamleyi oyna. Konumun adını, bilinen devam yollarını ve motorun görüşünü gör.' });
  altbar('<button class="btn" type="button" id="gb" aria-label="Başa dön">⏮</button><button class="btn" type="button" id="gg" aria-label="Hamleyi geri al">◀</button>');
  sag.innerHTML = '<div class="kutu sor" id="ad" aria-live="polite">Yükleniyor…</div><div class="hamleler" id="hl"></div><div class="row"><button class="btn" type="button" id="motor">Motora sor</button><span id="mc" class="soft"></span></div><div><h3>Devam yolları</h3><div class="devam" id="dv"></div></div><div id="kt"></div>';
  const { default: ham } = await import('./app-rok-gezgin.js'); if (e !== ekran) return;
  const L = ham.split('\n').map(s => { const [eco, ad, h] = s.split('|'); return { eco, ad, h }; }), tam = new Map(L.map(x => [x.h, x]));
  const c = new Chess();
  const ciz = () => {
    const g = c.history(), y = g.join(' '), v = c.history({ verbose: true });
    T.goster(c.fen(), { son: v.at(-1), oynar: c.isGameOver() ? null : c.turn() });
    let ad; for (let n = g.length; n && !ad; n--) ad = tam.get(g.slice(0, n).join(' '));
    $('#ad').innerHTML = ad ? `<strong>${kac(ad.ad)}</strong><br><span class="soft">${ad.eco}</span>` : 'Başlangıç konumu. Bir hamle oyna ya da listeden seç.';
    $('#hl').innerHTML = v.map((m, j) => (m.color === 'w' ? `<span>${(j >> 1) + 1}.</span>` : '') + `<button type="button" tabindex="-1">${nota(m.san)}</button>`).join('');
    const on = y ? y + ' ' : '', d = new Map();
    for (const x of L) if (x.h.startsWith(on) && x.h !== y) { const m = x.h.slice(on.length).split(' ')[0]; const o = d.get(m) || { n: 0, ad: '' }; o.n++; if (!o.ad || x.h === on + m) o.ad = x.h === on + m ? x.ad : o.ad || x.ad; d.set(m, o); }
    $('#dv').innerHTML = [...d].sort((a, b) => b[1].n - a[1].n).map(([m, o]) => `<button type="button" data-m="${m}"><b>${nota(m)}</b><span>${kac(o.ad)}${o.n > 1 ? ` <span class="soft small">ve ${o.n - 1} devam daha</span>` : ''}</span></button>`).join('') || '<p class="soft small">Bu konumdan sonra adlandırılmış devam yok.</p>';
    const k = g.length > 3 && konumDizini().get(epdYumusak(c.fen()));
    $('#kt').innerHTML = k ? `<h3>Kütüphanede</h3>${[...new Map(k.map(x => [x.a.id + x.ad, x])).values()].slice(0, 5).map(x => `<p><a class="geri" style="margin:0" href="#acilis/${x.a.id}/h/${slug(x.ad)}">${kac(x.a.ad)}: ${metin(x.ad)}</a></p>`).join('')}` : '';
    $('#mc').textContent = ''; $('#gg').disabled = $('#gb').disabled = !g.length;
  };
  T.oynandi = m => { c.move(m.san); ciz(); };
  $('#gg').onclick = () => { c.undo(); ciz(); }; $('#gb').onclick = () => { c.reset(); ciz(); };
  $('#dv').onclick = ev => { const m = ev.target.closest('[data-m]')?.dataset.m; if (m) { c.move(m); ciz(); } };
  $('#motor').onclick = async () => {
    const f = c.fen(), t = c.turn(); $('#mc').textContent = 'Düşünüyor…';
    try { const r = await dusun(f, 1200); if (e !== ekran || f !== c.fen()) return; const p = t === 'w' ? r.cp : -r.cp, d = new Chess(f), s = []; for (const u of r.pv.slice(0, 5)) s.push(nota(d.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san)); $('#mc').textContent = `${Math.abs(p) > 9000 ? 'Mat' : (p > 0 ? '+' : '') + (p / 100).toFixed(1)}  ${s.join(' ')}`; }
    catch { if (e === ekran) $('#mc').textContent = 'Motor yüklenemedi.'; }
  };
  ciz();
}

function konuListe(l, on) { return `<ul class="liste iki">${l.map(k => { const s = D.konu[k]; return `<li><div><h3><a href="#${on}/${k}">${KONU[k]}</a></h3></div><span class="durum">${s ? `%${Math.round(s[0] / s[1] * 100)} (${s[1]})` : ''}</span></li>`; }).join('')}</ul>`; }
function vTaktik() {
  main.innerHTML = `<h1>Taktik</h1><p class="lead">Gerçek partilerden seçilmiş bulmacalar. Karışık çalışmada konu söylenmez, tıpkı partideki gibi. Kaçırdığın her bulmaca tekrar listene girer.</p>
  <div class="ozet"><p><b>${D.puan}</b>bulmaca puanın</p><p><b>${D.cozulen}</b>çözülen</p><p><b>${D.firtina}</b>üç dakika rekorun</p></div>
  <div class="row" style="margin-top:18px"><a class="btn main" href="#taktik/karisik">Karışık çöz</a><a class="btn" href="#firtina">Üç dakika</a></div>
  <h2>Konuya göre</h2>${konuListe(Object.keys(KONU).filter(k => !OSKONU.includes(k)), 'taktik')}`;
}
async function vBulmaca({ geri, geriAd, baslik, liste, puanli = true }) {
  const e = ekran, sag = calisma({ geri, geriAd, baslik }); T.goster(new Chess().fen(), {}); altbar();
  let hepsi; try { hepsi = await liste(); } catch { sag.innerHTML = '<div class="kutu kotu">Bulmacalar yüklenemedi. Sayfayı yenile.</div>'; return; }
  if (e !== ekran) return;
  let n = 0, iyiS = 0;
  const yeni = () => {
    const b = sec(hepsi, D.puan), once = D.puan;
    $('#alt').textContent = `Puanın ${D.puan}. Bu turda ${n} bulmaca, ${iyiS} doğru.`;
    bulmaca(sag, b, iyi => {
      n++; if (iyi) iyiS++; bulmacaSonuc(b, iyi, puanli);
      const f = D.puan - once; $('#alt').textContent = `Puanın ${D.puan}${f ? ` (${f > 0 ? '+' : '−'}${Math.abs(f)})` : ''}. Bu turda ${n} bulmaca, ${iyiS} doğru.`;
      $('#bdug').innerHTML = '<button class="btn main" type="button" id="yeni">Sonraki bulmaca</button>'; $('#yeni').onclick = yeni; $('#yeni').focus({ preventScroll: true });
    });
  };
  yeni();
}
async function vFirtina() {
  const e = ekran, sag = calisma({ geri: '#taktik', geriAd: 'Taktik', baslik: 'Üç dakika', alt: 'Kolaydan zora gider. Yanlış hamle bulmacayı kapatır ve 10 saniye götürür.' });
  T.goster(new Chess().fen(), {}); altbar();
  sag.innerHTML = `<div class="ozet" style="margin:0"><p><b class="sayac" id="sure">3:00</b>kalan süre</p><p><b class="sayac" id="skor">0</b>doğru</p><p><b class="sayac">${D.firtina}</b>rekor</p></div><div class="row"><button class="btn main" type="button" id="bas">Başlat</button></div><div id="snc" aria-live="polite"></div>`;
  const hepsi = (await bulmacalar()).filter(b => b.h.length <= 6 && b.r < 2300).sort((a, b) => a.r - b.r); if (e !== ekran) return;
  $('#bas').onclick = () => {
    let bit = Date.now() + 18e4, skor = 0, r = 950, acik = true; const hatali = []; $('#bas').hidden = true; $('#snc').innerHTML = '';
    const z = setInterval(() => { const k = Math.max(0, Math.ceil((bit - Date.now()) / 1000)); if ($('#sure')) $('#sure').textContent = `${k / 60 | 0}:${String(k % 60).padStart(2, '0')}`; if (!k) son(); }, 200);
    temizle.push(() => clearInterval(z));
    const son = () => {
      if (!acik) return; acik = false; clearInterval(z); T.oynandi = null; T.goster(T.fen, { son: T.son });
      const rekor = skor > D.firtina; if (rekor) D.firtina = skor; isle('firtina');
      $('#snc').innerHTML = `<div class="kutu iyi"><strong>${skor} doğru.</strong> ${rekor ? 'Yeni rekor.' : ''} ${hatali.length ? `Kaçırdığın ${hatali.length} bulmaca tekrar listende.` : ''}</div>`;
      $('#bas').hidden = false; $('#bas').textContent = 'Yeniden';
    };
    const yeni = () => {
      if (!acik) return; const b = sec(hepsi.filter(b => Math.abs(b.r - r) < 140), r);
      bulmaca(sag, b, async iyi => { if (!acik) return; if (iyi) { skor++; r = Math.min(2150, r + 38); $('#skor').textContent = skor; } else { bit -= 1e4; hatali.push(b); puanla('p:' + ozut(b.s), 1, b.s); } await bekle(260); yeni(); }, { hizli: true });
    };
    yeni();
  };
}

const dersListe = (l, on, tab) => `<ul class="liste iki">${l.map(d => `<li><div><h3><a href="#${tab}/${d.id}">${kac(d.ad)}</a></h3><p>${metin(d.ozet)}</p></div><span class="durum tam">${D.bitti[on + d.id] ? '✓' : ''}</span></li>`).join('')}</ul>`;
function vStrateji() {
  main.innerHTML = `<h1>Strateji</h1><p class="lead">Her derste bir fikir, onu gösteren ünlü bir parti ve kısa bir test var. Partide kritik anlarda durur, hamleyi sen bulursun.</p>${dersListe(STRATEJI, 's:', 'strateji')}
  <h2>Stratejiye yakın bulmacalar</h2>${konuListe(['quietMove', 'defensiveMove', 'trappedPiece', 'advancedPawn', 'kingsideAttack', 'zugzwang'], 'taktik')}`;
}
function vStratejiDers(id) {
  const d = STRATEJI.find(d => d.id === id); if (!d) return git('#strateji');
  const l = coz(d.parti), b = l.find(m => m.isaret === '!')?.renk || 'w';
  const sag = calisma({ geri: '#strateji', geriAd: 'Strateji', baslik: d.ad, alt: metin(d.ozet) });
  izle(sag, l, { yon: b, tahmin: true, dugmeler: `<div class="row"><a class="btn main" href="#strateji/${d.id}/test">Teste geç</a></div><div><h3 style="margin-bottom:6px">Aklında kalsın</h3><ul class="ilke">${d.ilke.map(x => `<li>${metin(x)}</li>`).join('')}</ul></div>` });
  sag.insertAdjacentHTML('afterbegin', `<h3>${kac(d.baslik)}</h3>`);
}
function vStratejiTest(id) {
  const d = STRATEJI.find(d => d.id === id); if (!d) return git('#strateji');
  const i = STRATEJI.indexOf(d), s = STRATEJI[i + 1]; D.bitti['s:' + id] = 1; isle('strateji');
  testSayfa(d.q.map(q => gorevYap(`s:${d.id}:${slug(q[0])}`)), { geri: '#strateji/' + id, geriAd: d.ad, baslik: 'Test: ' + d.ad, bitis: s ? `<a class="btn main" href="#strateji/${s.id}">Sonraki ders: ${kac(s.ad)}</a>` : '<a class="btn main" href="#strateji">Derslere dön</a>' });
}
function vOyunsonu() {
  main.innerHTML = `<h1>Oyunsonu</h1><p class="lead">Önce yöntemi izle, sonra aynı konumu motora karşı oyna. Kazanman gerekeni kazan, tutman gerekeni tut.</p>
  ${Object.entries(OGRUP).map(([g, ad]) => `<h2>${ad}</h2>${dersListe(OYUNSONU.filter(d => d.gr === g), 'o:', 'oyunsonu')}`).join('')}
  <h2>Oyunsonu bulmacaları</h2>${konuListe(OSKONU, 'taktik')}`;
}
function vOyunsonuDers(id) {
  const d = OYUNSONU.find(d => d.id === id); if (!d) return git('#oyunsonu');
  const sag = calisma({ geri: '#oyunsonu', geriAd: 'Oyunsonu', baslik: d.ad, alt: metin(d.ozet) });
  izle(sag, coz(d.hat, d.fen), { yon: d.dene[0][2], dugmeler: `<div><h3 style="margin-bottom:8px">Motora karşı dene</h3><div class="row">${d.dene.map((x, i) => `<a class="btn ${i ? '' : 'main'}" href="#oyunsonu/${id}/${i}">${kac(x[0])}</a>`).join('')}</div></div><div><h3 style="margin-bottom:6px">Aklında kalsın</h3><ul class="ilke">${d.ilke.map(x => `<li>${metin(x)}</li>`).join('')}</ul></div>` });
}
function vOyunsonuDene(id, n) {
  const d = OYUNSONU.find(d => d.id === id), x = d?.dene[n]; if (!x) return git('#oyunsonu');
  const sag = calisma({ geri: '#oyunsonu/' + id, geriAd: d.ad, baslik: d.ad, alt: metin(d.ozet) });
  motorla(sag, x, { mat: d.gr === 'mat', bitti: () => { D.bitti['o:' + id] = 1; isle('oyunsonu'); const i = OYUNSONU.indexOf(d), s = d.dene[+n + 1] ? [`${id}/${+n + 1}`, d.dene[+n + 1][0]] : OYUNSONU[i + 1] && [OYUNSONU[i + 1].id, 'Sonraki ders: ' + OYUNSONU[i + 1].ad]; $('#sag').insertAdjacentHTML('beforeend', `<div><a class="btn main" href="#oyunsonu${s ? '/' + s[0] : ''}">${s ? kac(s[1]) : 'Derslere dön'}</a></div>`); } });
}

function vTekrar() {
  const g = zamani().slice(0, 40).map(gorevYap);
  testSayfa(g, { geri: '#bugun', geriAd: 'Bugün', baslik: 'Tekrar', alt: 'Bildiklerin seyrekleşir, takıldıkların sıklaşır.', bos: 'Bugün tekrar yok.' });
  if (g.length) isle('tekrar');
}

function vIlerleme() {
  const top = ACILIS.reduce((t, a) => t + a.h.length, 0), cal = ACILIS.reduce((t, a) => t + calisildi(a), 0);
  const k = Object.entries(D.konu).filter(([k, s]) => KONU[k] && s[1] >= 3).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
  main.innerHTML = `<h1>İlerleme</h1><div class="ozet"><p><b>${D.puan}</b>bulmaca puanı</p><p><b>${cal}/${top}</b>çalışılan hat</p><p><b>${ACILIS.reduce((n, a) => n + a.t.filter(t => D.kart[tAnahtar(a, t)]).length, 0)}/${ACILIS.reduce((n, a) => n + a.t.length, 0)}</b>çalışılan tuzak</p><p><b>${STRATEJI.filter(d => D.bitti['s:' + d.id]).length}/${STRATEJI.length}</b>strateji dersi</p><p><b>${OYUNSONU.filter(d => D.bitti['o:' + d.id]).length}/${OYUNSONU.length}</b>oyunsonu dersi</p><p><b>${Object.keys(D.gun).length}</b>çalışılan gün</p></div>
  <h2>Taktik konuları, zayıftan güçlüye</h2>${k.length ? `<table><thead><tr><th>Konu</th><th>Başarı</th><th class="say">Oran</th><th class="say">Soru</th></tr></thead><tbody>${k.map(([t, s]) => `<tr><td><a class="geri" style="margin:0" href="#taktik/${t}">${KONU[t]}</a></td><td><div class="cubuk"><i style="width:${s[0] / s[1] * 100}%"></i></div></td><td class="say">%${Math.round(s[0] / s[1] * 100)}</td><td class="say">${s[1]}</td></tr>`).join('')}</tbody></table>` : '<p class="lead">Birkaç bulmaca çözünce burada güçlü ve zayıf konularını göreceksin.</p>'}
  <h2>Yedek</h2><p class="lead">İlerlemen yalnızca bu tarayıcıda durur. Başka bir bilgisayara taşımak ya da tarayıcı verilerini silmeden önce saklamak için yedek al.</p>
  <div class="row" style="margin-top:14px"><button class="btn" type="button" id="yaz">Yedek indir</button><button class="btn" type="button" id="oku">Yedek yükle</button><input type="file" id="dosya" accept=".json,application/json" hidden><button class="btn text push" type="button" id="sil">İlerlemeyi sıfırla</button></div>`;
  $('#yaz').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(D)], { type: 'application/json' })); a.download = `rok-yedek-${gunNo()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  $('#oku').onclick = () => $('#dosya').click();
  $('#dosya').onchange = async e => { try { const d = JSON.parse(await e.target.files[0].text()); if (!gecerli(d)) throw 0; D = { ...bos(), ...d }; kaydet(); vIlerleme(); toast('Yedek yüklendi.'); } catch { toast('Bu dosya bir Rok yedeği değil.'); } };
  let emin = false; $('#sil').onclick = e => { if (!emin) { emin = true; e.target.textContent = 'Emin misin? Bir daha bas, hepsi silinir'; return; } D = bos(); kaydet(); vIlerleme(); toast('İlerleme sıfırlandı.'); };
}

/* ---------- yönlendirme ---------- */
const git = h => { location.replace(h); };
function yonlendir() {
  ekran++; temizle.splice(0).forEach(f => f());
  const [s = 'bugun', id, t, x] = decodeURIComponent(location.hash.slice(1)).split('/');
  const sekme = s === 'acilis' && 'tdy'.includes(t || '-') && tuzakGeri ? 'tuzaklar' : { karma: 'acilis', gezgin: 'acilis', firtina: 'taktik', tekrar: 'bugun', '': 'bugun' }[s] ?? s;
  $$('#tabs a').forEach(a => a.hash === '#' + sekme ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#tabs [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  window.scrollTo(0, 0);
  if (s === 'acilis' && id) {
    const a = aBul(id), h = a?.h.find(h => slug(h[0]) === x), tz = a?.[t === 'y' ? 'y' : 't'].find(h => slug(h[0]) === x);
    if (t === 'h' && h) vHat(a, h); else if ('tdy'.includes(t || '-') && tz) vTuzak(a, tz, t);
    else if (a && t === 'sorular') { isle('acilis'); testSayfa(a.q.map(q => gorevYap(`q:${id}:${slug(q[0])}`)), { geri: '#acilis/' + id, geriAd: a.ad, baslik: 'Plan soruları', bitis: `<a class="btn main" href="#acilis/${id}">Açılışa dön</a>` }); }
    else if (a && t === 'bulmaca') vBulmaca({ geri: '#acilis/' + id, geriAd: a.ad, baslik: 'Bu açılıştan bulmacalar', liste: () => acilisBulmaca(id) });
    else vAcilisDetay(id);
  } else if (s === 'acilis') vAcilis();
  else if (s === 'karma') { isle('acilis'); testSayfa(karmaGorev(), { geri: '#acilis', geriAd: 'Açılışlar', baslik: 'Karma açılış testi', alt: 'Tanıma, plan, hat ve tuzak soruları bir arada.', bitis: '<a class="btn main" href="#acilis">Açılışlara dön</a>' }); }
  else if (s === 'tuzaklar') { const x = TUZAKTEST[id]; if (!x) vTuzaklar(); else { isle('tuzak'); testSayfa(x[2](), { geri: '#tuzaklar', geriAd: 'Tuzaklar', baslik: x[0], alt: x[1], bitis: '<a class="btn main" href="#tuzaklar">Tuzaklara dön</a>' }); } }
  else if (s === 'gezgin') vGezgin();
  else if (s === 'taktik' && id) KONU[id] || id === 'karisik' ? vBulmaca({ geri: OSKONU.includes(id) ? '#oyunsonu' : '#taktik', geriAd: OSKONU.includes(id) ? 'Oyunsonu' : 'Taktik', baslik: KONU[id] || 'Karışık bulmacalar', liste: async () => { const l = await bulmacalar(); return id === 'karisik' ? l.filter(b => b.r >= 1200) : l.filter(b => b.k.includes(id)); } }) : git('#taktik');
  else if (s === 'taktik') vTaktik();
  else if (s === 'firtina') vFirtina();
  else if (s === 'strateji') id ? t === 'test' ? vStratejiTest(id) : vStratejiDers(id) : vStrateji();
  else if (s === 'oyunsonu') id ? t !== undefined ? vOyunsonuDene(id, t) : vOyunsonuDers(id) : vOyunsonu();
  else if (s === 'tekrar') vTekrar();
  else if (s === 'ilerleme') vIlerleme();
  else vBugun();
}
window.addEventListener('hashchange', () => { yonlendir(); main.focus({ preventScroll: true }); });
yonlendir();
