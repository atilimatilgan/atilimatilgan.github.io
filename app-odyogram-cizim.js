/* Odyogram Çizici: odyogramın çizimi ve hesaplar (arayüzden bağımsız).
   Biçim ve semboller ASHA (1990) Guidelines for Audiometric Symbols'a dayanır:
   1 oktav = 20 dB, hava yolu düz çizgiyle birleşir, yanıt yok sembolleri birleşmez,
   ara frekans çizgileri kesiklidir. Maskeli hava yolu: sağ kare içinde O, sol kare içinde X. Kemik yolu sembolleri mastoid yerleşimi içindir.
   Veri: data[R|L][ac|acm|bc|bcm][frekans] = { db, nr } */
(function (global) {
  'use strict';
  const FREQS = [125, 250, 500, 750, 1000, 1500, 2000, 3000, 4000, 6000, 8000];
  const MID = [750, 1500, 3000, 6000];
  const KINDS = ['ac', 'acm', 'bc', 'bcm'];
  const MIN = -10, MAX = 120;
  const allowed = (kind, f) => !(kind[0] === 'b' && f === 125);

  const TEXT = {
    tr: { R: 'Sağ', L: 'Sol', earR: 'Sağ kulak', earL: 'Sol kulak', x: 'Frekans (Hz)', y: 'İşitme düzeyi (dB HL)', ac: 'Hava yolu, maskesiz', acm: 'Hava yolu, maskeli', bc: 'Kemik yolu, maskesiz', bcm: 'Kemik yolu, maskeli', nr: 'Yanıt yok', pta: 'SSO', none: '—' },
    en: { R: 'Right', L: 'Left', earR: 'Right ear', earL: 'Left ear', x: 'Frequency (Hz)', y: 'Hearing level (dB HL)', ac: 'Air conduction, unmasked', acm: 'Air conduction, masked', bc: 'Bone conduction, unmasked', bcm: 'Bone conduction, masked', nr: 'No response', pta: 'PTA', none: '—' }
  };

  /* ---------- Hesaplar ---------- */
  // Maskeli hava yolu eşiği varsa o geçerlidir.
  const effective = (ear, f) => ear.acm[f] || ear.ac[f] || null;

  /* Ortalama. Yanıt alınamayan frekansta gerçek eşik test edilen düzeyden kötüdür;
     bu yüzden sonuç alt sınırdır (bound). nrValue verilirse (BSA: 130) o değer kullanılır. */
  function average(ear, freqs, nrValue) {
    const pts = freqs.map(f => effective(ear, f));
    const missing = freqs.filter((f, i) => !pts[i]);
    if (missing.length) return { missing };
    const sum = pts.reduce((a, p) => a + (p.nr && nrValue != null ? nrValue : p.db), 0);
    return { value: sum / pts.length, bound: nrValue == null && pts.some(p => p.nr) };
  }

  const P3 = [500, 1000, 2000], P4 = [500, 1000, 2000, 4000], P5 = [250, 500, 1000, 2000, 4000];
  // bands: [alt sınır, anahtar]. whole: sınırlar tam sayıdır, ortalama en yakın dB'ye yuvarlanır.
  const SCALES = {
    goodman: { freqs: P3, whole: true, bands: [[-99, 'normal'], [26, 'mild'], [41, 'moderate'], [56, 'modsevere'], [71, 'severe'], [91, 'profound']] },
    clark: { freqs: P3, whole: true, bands: [[-99, 'normal'], [16, 'slight'], [26, 'mild'], [41, 'moderate'], [56, 'modsevere'], [71, 'severe'], [91, 'profound']] },
    bsa: { freqs: P5, whole: true, nrValue: 130, bands: [[-99, 'below'], [21, 'mild'], [41, 'moderate'], [71, 'severe'], [96, 'profound']] },
    who: { freqs: P4, whole: false, better: true, bands: [[-99, 'normal'], [20, 'mild'], [35, 'moderate'], [50, 'modsevere'], [65, 'severe'], [80, 'profound'], [95, 'complete']] }
  };
  const eps = 1e-9;
  function grade(scale, avg) {
    if (avg.missing) return null;
    const v = scale.whole ? Math.round(avg.value + eps) : avg.value + eps;
    let i = 0;
    scale.bands.forEach((b, n) => { if (v >= b[0]) i = n; });
    // Alt sınırdan derece ancak en üst basamaktaysa kesindir.
    if (avg.bound && i < scale.bands.length - 1) return 'unknown';
    return scale.bands[i][1];
  }
  const scaleAverage = (key, ear) => average(ear, SCALES[key].freqs, SCALES[key].nrValue);

  // DSÖ derecesi iyi kulağa göredir; tek taraflı: iyi kulak < 20, kötü kulak ≥ 35 dB.
  function whoGrade(data) {
    const r = scaleAverage('who', data.R), l = scaleAverage('who', data.L);
    if (r.missing || l.missing) return { missing: true };
    const [a, b] = r.value <= l.value ? [r, l] : [l, r];
    if (a.bound && !b.bound) return { grade: grade(SCALES.who, a) === 'complete' ? 'complete' : 'unknown' };
    if (a.value < 20 - eps && !a.bound && b.value >= 35 - eps) return { grade: 'unilateral', ear: a === r ? 'L' : 'R' };
    return { grade: grade(SCALES.who, a), ear: r.value === l.value ? null : a === r ? 'R' : 'L' };
  }

  /* ---------- Çizim ---------- */
  const OCT = 80;                       // bir oktavın genişliği = 20 dB'nin yüksekliği
  const G = { left: 74, top: 72, pad: 32, right: 14 };
  const PW = 6 * OCT + 2 * G.pad, PH = (MAX - MIN) / 20 * OCT;
  const W = G.left + PW + G.right;
  const X = f => G.left + G.pad + Math.log2(f / 125) * OCT;
  const Y = db => G.top + (db - MIN) / 20 * OCT;
  const n = v => String(Math.round(v * 100) / 100);
  const FONT = 'Arial, Helvetica, sans-serif';
  const text = (x, y, size, str, attrs = '') => `<text x="${n(x)}" y="${n(y)}" font-size="${size}" ${attrs}>${str}</text>`;
  const color = (ear, bw) => bw ? '#000' : ear === 'R' ? '#d01f1f' : '#1f56d0';

  // Sembol, (0,0) eşik noktası olacak biçimde; out: kemik sembolünün çizgiden uzaklığı.
  function glyph(ear, kind, nr, out = 19.5) {
    const d = ear === 'R' ? -1 : 1, b = d * out;
    let p, a;
    if (kind === 'ac') { p = ear === 'R' ? 'M-8.5 0a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0Z' : 'M-8 -8L8 8M8 -8L-8 8'; a = ear === 'R' ? [d * 6, 6] : [8, 8]; }
    else if (kind === 'acm') { p = 'M-10 -10H10V10H-10Z' + (ear === 'R' ? 'M-5.5 0a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z' : 'M-5 -5L5 5M5 -5L-5 5'); a = [d * 10, 10]; } // kare içinde O / X: site sahibinin tercihi
    else if (kind === 'bc') { p = `M${b - d * 4.5} -8L${b + d * 4.5} 0L${b - d * 4.5} 8`; a = [b - d * 4.5, 8]; }
    else { p = `M${b - d * 4} -9H${b + d * 4}V9H${b - d * 4}`; a = [b + d * 4, 9]; }
    // ASHA: kulak sembollerinde 45° dışa, maskesiz kemik yolunda düz aşağı ok
    const arrow = !nr ? '' : kind === 'bc'
      ? `M${a[0]} ${a[1]}v14m-4.5 -5l4.5 5l4.5 -5`
      : `M${a[0]} ${a[1]}l${d * 11} 11m0 -6.5v6.5h${-d * 6.5}`;
    return `<path d="${p}${arrow}"/>`;
  }
  const symbolGroup = (ear, bw, x, y, inner) => `<g transform="translate(${n(x)} ${n(y)})" fill="none" stroke="${color(ear, bw)}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;

  function joinLines(ear, pts, bw, dashed) {
    let out = '';
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (a.nr || b.nr) continue;        // yanıt yok hiçbir sembole bağlanmaz
      const len = Math.hypot(b.x - a.x, b.y - a.y), gap = dashed ? 11 : 14; // çizgi sembole değmez
      if (len <= gap * 2) continue;
      const ux = (b.x - a.x) / len * gap, uy = (b.y - a.y) / len * gap;
      out += `<line x1="${n(a.x + ux)}" y1="${n(a.y + uy)}" x2="${n(b.x - ux)}" y2="${n(b.y - uy)}"/>`;
    }
    return out && `<g stroke="${color(ear, bw)}" stroke-width="1.7"${dashed ? ' stroke-dasharray="5 4"' : ''}>${out}</g>`;
  }

  const usedKinds = data => KINDS.filter(k => ['R', 'L'].some(e => Object.keys(data[e][k]).length));
  const hasNr = data => ['R', 'L'].some(e => KINDS.some(k => Object.values(data[e][k]).some(p => p.nr)));

  function fmt(value, lang) {
    const s = (Math.round((value + eps) * 10) / 10).toFixed(1).replace('-', '−');
    return lang === 'tr' ? s.replace('.', ',') : s;
  }
  const fmtAvg = (avg, lang) => avg.missing ? TEXT[lang].none : (avg.bound ? '> ' : '') + fmt(avg.value, lang) + ' dB HL';

  /* Tek odyogram paneli. ears: ['R','L'] ya da tek kulak. Yükseklik ve SVG içeriği döner. */
  function panel(data, ears, opt) {
    const t = TEXT[opt.lang], bw = opt.bw, out = [];
    const ink = '#222', right = G.left + PW, bottom = G.top + PH;
    out.push(`<rect x="${G.left}" y="${G.top}" width="${PW}" height="${PH}" fill="#fff"/>`);
    for (let db = MIN; db <= MAX; db += 10) {
      out.push(`<line x1="${G.left}" x2="${right}" y1="${Y(db)}" y2="${Y(db)}" stroke="${db === 0 ? '#444' : '#c4c4c4'}" stroke-width="${db === 0 ? 2 : 1}"/>`);
      out.push(text(G.left - 8, Y(db) + 5.5, 16, String(db).replace('-', '−'), `text-anchor="end" fill="${ink}"`));
    }
    FREQS.forEach(f => {
      const mid = MID.includes(f);
      out.push(`<line x1="${n(X(f))}" x2="${n(X(f))}" y1="${G.top}" y2="${bottom}" stroke="#c4c4c4" stroke-width="1"${mid ? ' stroke-dasharray="3 4"' : ''}/>`);
      out.push(text(X(f), G.top - (mid ? 7 : 24), mid ? 13 : 16, f, `text-anchor="middle" fill="${mid ? '#555' : ink}"`));
    });
    out.push(`<rect x="${G.left}" y="${G.top}" width="${PW}" height="${PH}" fill="none" stroke="#777" stroke-width="1.2"/>`);
    const title = ears.length === 1;
    if (title) out.push(text(G.left, 20, 18, t['ear' + ears[0]], `font-weight="700" fill="${color(ears[0], bw)}"`));
    out.push(text(title ? right : G.left + PW / 2, 20, 16, t.x, `text-anchor="${title ? 'end' : 'middle'}" fill="${ink}"`));
    out.push(text(0, 0, 16, t.y, `text-anchor="middle" fill="${ink}" transform="translate(20 ${G.top + PH / 2}) rotate(-90)"`));

    ears.forEach(ear => {
      const e = data[ear], pt = (f, p) => ({ x: X(f), y: Y(p.db), nr: p.nr });
      out.push(joinLines(ear, FREQS.filter(f => effective(e, f)).map(f => pt(f, effective(e, f))), bw, false));
      if (opt.boneLine) {
        const d = ear === 'R' ? -19.5 : 19.5;
        out.push(joinLines(ear, FREQS.filter(f => e.bcm[f] || e.bc[f]).map(f => { const p = pt(f, e.bcm[f] || e.bc[f]); p.x += d; return p; }), bw, true));
      }
    });
    ears.forEach(ear => KINDS.forEach(k => FREQS.forEach(f => {
      const p = data[ear][k][f];
      if (!p) return;
      const m = data[ear].bcm[f];       // iki kemik sembolü üst üste gelirse maskesiz olan dışa kayar
      const far = k === 'bc' && m && Math.abs(m.db - p.db) < 15;
      out.push(symbolGroup(ear, bw, X(f), Y(p.db), glyph(ear, k, p.nr, far ? 30 : 19.5)));
    })));

    // Sembol anahtarı ve ortalamalar
    let y = bottom + 40;
    const kinds = usedKinds(data);
    if (opt.key && kinds.length) {
      const rows = kinds.map(k => [k, false]);
      if (hasNr(data)) rows.push([kinds.includes('ac') ? 'ac' : kinds[0], true]);
      const sx = ears.map((_, i) => G.left + 28 + i * 66), lx = G.left + 28 + ears.length * 66 - 22;
      if (!title) { ears.forEach((e, i) => out.push(text(sx[i], y + 4, 15, t[e], `text-anchor="middle" font-weight="700" fill="${color(e, bw)}"`))); y += 28; }
      rows.forEach(([k, nr]) => {
        ears.forEach((e, i) => out.push(symbolGroup(e, bw, sx[i] - (k[0] === 'b' ? (e === 'R' ? -19.5 : 19.5) : 0), y, glyph(e, k, nr))));
        out.push(text(lx, y + 5.5, 15, nr ? t.nr : t[k], `fill="${ink}"`));
        y += 30;
      });
      y += 6;
    }
    if (opt.avg) {
      const freqs = opt.avgFreqs || P3, nrv = opt.avgNr;
      out.push(text(G.left, y + 4, 15, `${t.pta} (${freqs.join(', ')} Hz)`, `fill="${ink}"`)); y += 24;
      ears.forEach((e, i) => out.push(text(G.left + i * 250, y + 4, 15, `${title ? '' : t[e] + ': '}${fmtAvg(average(data[e], freqs, nrv), opt.lang)}`, `font-weight="700" fill="${color(e, bw)}"`)));
      y += 24;
    }
    return { svg: out.join(''), height: Math.round(y - 4) };
  }

  const wrap = (w, h, inner, attrs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${FONT}" ${attrs}><rect width="${w}" height="${h}" fill="#fff"/>${inner}</svg>`;

  // Ekranda ayrı paneller (dar ekranda alt alta gelebilsin diye), indirmede tek görsel.
  const layout = opt => opt.split ? [['R'], ['L']] : [['R', 'L']];
  const screen = (data, opt) => layout(opt).map(ears => { const p = panel(data, ears, opt); return { ears, svg: wrap(W, p.height, p.svg, 'aria-hidden="true"') }; });
  function figure(data, opt) {
    const ps = layout(opt).map(ears => panel(data, ears, opt)), gap = 24;
    const w = ps.length * W + (ps.length - 1) * gap, h = Math.max(...ps.map(p => p.height));
    return { w, h, svg: wrap(w, h, ps.map((p, i) => `<g transform="translate(${i * (W + gap)} 0)">${p.svg}</g>`).join('')) };
  }

  // SVG koordinatından en yakın frekans ve 5 dB basamağı
  function pick(x, y, kind) {
    if (x < G.left - 6 || x > G.left + PW + 6 || y < G.top - 10 || y > G.top + PH + 10) return null;
    const f = FREQS.filter(q => allowed(kind, q)).reduce((a, b) => Math.abs(X(b) - x) < Math.abs(X(a) - x) ? b : a);
    const db = Math.round(((y - G.top) / OCT * 20 + MIN) / 5) * 5;
    return { f, db: Math.max(MIN, Math.min(MAX, db)) };
  }
  const icon = (ear, kind, nr) => `<svg viewBox="-16 -14 ${nr ? '38 38' : '32 28'}" width="30" height="26" aria-hidden="true">${symbolGroup(ear, false, kind[0] === 'b' ? (ear === 'R' ? 19.5 : -19.5) : 0, 0, glyph(ear, kind, nr))}</svg>`;
  const empty = () => ({ R: { ac: {}, acm: {}, bc: {}, bcm: {} }, L: { ac: {}, acm: {}, bc: {}, bcm: {} } });

  global.ODY = { FREQS, KINDS, MIN, MAX, P3, P4, P5, SCALES, TEXT, W, allowed, empty, average, effective, scaleAverage, grade, whoGrade, fmt, fmtAvg, screen, figure, pick, icon };
})(typeof window === 'undefined' ? globalThis : window);
