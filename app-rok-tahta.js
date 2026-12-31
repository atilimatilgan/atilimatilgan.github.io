/* Rok: tahta bileşeni. Tıklama, sürükleme ve klavye (oklar + Enter) ile oynanır. */
import { Chess } from './app-rok-chess.js';
import TASLAR from './app-rok-taslar.js';

const ADLAR = { k: 'şah', q: 'vezir', r: 'kale', b: 'fil', n: 'at', p: 'piyon' };
const RENK = { w: 'beyaz', b: 'siyah' };

const stil = document.createElement('style');
stil.textContent = Object.entries(TASLAR).map(([k, svg]) =>
  `.tas.${k},.secim .${k}{background-image:url("data:image/svg+xml,${encodeURIComponent(svg)}")}`).join('\n');
document.head.append(stil);

export class Tahta {
  constructor(el, hamle) {
    this.el = el; this.hamle = hamle; this.yon = 'w'; this.oynar = null; this.tas = new Map();
    this.secili = null; this.imlec = 'e2'; this.hedef = [];
    el.className = 'tahta'; el.tabIndex = 0;
    el.setAttribute('role', 'application');
    el.setAttribute('aria-label', 'Satranç tahtası. Oklarla gez, Enter ile taş seç ve oyna.');
    el.innerHTML = '<div class="kareler"></div><svg class="oklar" viewBox="0 0 8 8" aria-hidden="true"></svg><div class="taslar"></div><span class="gizli" aria-live="polite"></span>';
    [this.kareler, this.oklar, this.taslar, this.ses] = el.children;
    el.addEventListener('pointerdown', e => this.bas(e));
    el.addEventListener('pointermove', e => this.surukle(e));
    el.addEventListener('pointerup', e => this.birak(e));
    el.addEventListener('pointercancel', () => this.birakIptal());
    el.addEventListener('keydown', e => this.tus(e));
  }
  xy(k) { const x = k.charCodeAt(0) - 97, y = 8 - k[1]; return this.yon === 'w' ? [x, y] : [7 - x, 7 - y]; }
  kare(x, y) { if (this.yon === 'b') { x = 7 - x; y = 7 - y; } return x < 0 || y < 0 || x > 7 || y > 7 ? null : 'abcdefgh'[x] + (8 - y); }
  /** Konumu göster. son: {from,to}; oynar: hamle yapabilecek renk ya da null. */
  goster(fen, { son = null, oynar = null, yon = this.yon, oklar = [] } = {}) {
    const donus = yon !== this.yon;
    this.yon = yon; this.fen = fen; this.oyun = new Chess(fen, { skipValidation: true }); this.son = son; this.oynar = oynar;
    this.secili = null; this.hedef = []; this.terfiKapat();
    this.el.classList.toggle('acik', !!oynar);
    const yeni = new Map();
    for (const s of this.oyun.board().flat()) if (s) yeni.set(s.square, s.color + s.type);
    const bosta = [], eski = new Map(this.tas); this.tas = new Map();
    for (const [k, t] of eski) if (yeni.get(k) === t.tur) { this.tas.set(k, t); yeni.delete(k); } else bosta.push([k, t]);
    for (const [k, tur] of yeni) {
      let i = bosta.findIndex(([e, t]) => t.tur === tur && son && e === son.from && k === son.to);
      if (i < 0) i = bosta.findIndex(([, t]) => t.tur === tur);
      let t;
      if (i >= 0) t = bosta.splice(i, 1)[0][1];
      else { const el = document.createElement('div'); el.className = 'tas ' + tur; this.taslar.append(el); t = { el, tur }; }
      this.tas.set(k, t);
    }
    bosta.forEach(([, t]) => t.el.remove());
    this.taslar.classList.toggle('ani', donus);
    for (const [k, t] of this.tas) this.koy(t.el, k);
    this.okCiz(oklar); this.boya();
  }
  koy(el, k) { const [x, y] = this.xy(k); el.style.transform = `translate(${x * 100}%,${y * 100}%)`; }
  okCiz(l) {
    this.oklar.innerHTML = '<defs><marker id="uc" viewBox="0 0 4 4" refX="2" refY="2" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0L4 2L0 4z"/></marker></defs>' + l.map(({ from, to }) => {
      const [a, b] = this.xy(from), [c, d] = this.xy(to), u = Math.hypot(c - a, d - b) || 1, k = .28 / u;
      return `<line x1="${a + .5}" y1="${b + .5}" x2="${c + .5 - (c - a) * k}" y2="${d + .5 - (d - b) * k}" marker-end="url(#uc)"/>`;
    }).join('');
  }
  boya() {
    const sah = this.oyun.isCheck() ? this.oyun.findPiece({ type: 'k', color: this.oyun.turn() })[0] : null;
    let h = '';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const k = this.kare(x, y), c = [(x + y) % 2 ? 'ko' : 'ac'];
      if (this.son && (k === this.son.from || k === this.son.to)) c.push('son');
      if (k === this.secili) c.push('sec');
      if (k === sah) c.push('sah');
      if (this.hedef.includes(k)) c.push(this.tas.has(k) ? 'al' : 'git');
      if (k === this.imlec) c.push('imlec');
      h += `<i class="${c.join(' ')}">${x === 0 ? `<b class="sira">${k[1]}</b>` : ''}${y === 7 ? `<b class="sutun">${k[0]}</b>` : ''}</i>`;
    }
    this.kareler.innerHTML = h;
  }
  sec(k) {
    this.secili = k; this.hedef = k ? [...new Set(this.oyun.moves({ square: k, verbose: true }).map(m => m.to))] : [];
    this.boya();
  }
  benim(k) { const t = this.tas.get(k); return this.oynar && this.oyun.turn() === this.oynar && t && t.tur[0] === this.oynar; }
  olay(e) { const r = this.el.getBoundingClientRect(), b = r.width / 8; return [(e.clientX - r.left) / b, (e.clientY - r.top) / b]; }
  bas(e) {
    if (e.button || e.target.closest('.secim')) return;
    const [x, y] = this.olay(e), k = this.kare(Math.floor(x), Math.floor(y));
    if (!k || !this.oynar) return;
    this.imlec = k;
    if (this.secili && this.hedef.includes(k)) return this.dene(this.secili, k);
    if (!this.benim(k)) return this.sec(null);
    this.ayni = this.secili === k;
    this.sec(k);
    this.tut = { k, el: this.tas.get(k).el, gitti: false };
    this.el.setPointerCapture(e.pointerId);
  }
  surukle(e) {
    if (!this.tut) return;
    const [x, y] = this.olay(e);
    if (!this.tut.gitti) { const [a, b] = this.xy(this.tut.k); if (Math.hypot(x - a - .5, y - b - .5) < .45) return; this.tut.gitti = true; this.tut.el.classList.add('elde'); }
    this.tut.el.style.transform = `translate(${(x - .5) * 100}%,${(y - .5) * 100}%)`;
  }
  birak(e) {
    if (!this.tut) return;
    const { k, el, gitti } = this.tut; this.tut = null; el.classList.remove('elde');
    if (!gitti) { if (this.ayni) this.sec(null); return; }
    const [x, y] = this.olay(e), h = this.kare(Math.floor(x), Math.floor(y));
    this.koy(el, k);
    if (h && this.hedef.includes(h)) this.dene(k, h);
  }
  birakIptal() { if (this.tut) { this.tut.el.classList.remove('elde'); this.koy(this.tut.el, this.tut.k); this.tut = null; } }
  dene(from, to) {
    const m = this.oyun.moves({ square: from, verbose: true }).filter(m => m.to === to);
    if (m[0].promotion) return this.terfiSor(from, to);
    this.sec(null); this.hamle(m[0]);
  }
  terfiSor(from, to) {
    const d = document.createElement('div'), [x, y] = this.xy(to), r = this.oynar;
    d.className = 'secim' + (y > 3 ? ' alt' : ''); d.style.left = x * 12.5 + '%';
    d.innerHTML = ['q', 'n', 'r', 'b'].map(t => `<button type="button" class="${r + t}" data-t="${t}" aria-label="${ADLAR[t]}"></button>`).join('');
    d.onclick = e => { const t = e.target.dataset.t; if (!t) return; const m = this.oyun.moves({ square: from, verbose: true }).find(m => m.to === to && m.promotion === t); this.terfiKapat(); this.sec(null); this.hamle(m); };
    this.el.append(d); d.firstChild.focus();
  }
  terfiKapat() { this.el.querySelector('.secim')?.remove(); }
  soyle() { const t = this.tas.get(this.imlec); this.ses.textContent = this.imlec + ' ' + (t ? RENK[t.tur[0]] + ' ' + ADLAR[t.tur[1]] : 'boş'); }
  tus(e) {
    if (e.target !== this.el || !this.oynar) return;
    const y = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (y) {
      const [a, b] = this.xy(this.imlec); this.imlec = this.kare(Math.min(7, Math.max(0, a + y[0])), Math.min(7, Math.max(0, b + y[1])));
      this.boya(); this.soyle();
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (this.secili && this.hedef.includes(this.imlec)) this.dene(this.secili, this.imlec);
      else this.sec(this.benim(this.imlec) ? this.imlec : null);
    } else if (e.key === 'Escape') { this.terfiKapat(); this.sec(null); } else return;
    e.preventDefault(); e.stopPropagation();
  }
}
