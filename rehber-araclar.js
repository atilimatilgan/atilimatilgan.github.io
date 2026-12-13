/* Temel Odyoloji rehberi: etkileşimli araçlar (1–6. bölümler) ve ortak odyogram çizici. */
(function () {
    'use strict';
    const RG = window.RG;
    const { h, s } = RG;
    const T = RG.tools;

    /* SVG içinde tıklanan noktanın koordinatı */
    RG.svgPoint = function (svg, evt) {
        const pt = svg.createSVGPoint();
        pt.x = evt.clientX;
        pt.y = evt.clientY;
        return pt.matrixTransform(svg.getScreenCTM().inverse());
    };

    /* Kısa ses çalma (WebAudio). parts: [{f, a, phase}] */
    let audioCtx = null, current = null;
    RG.playTone = function (parts, dur = 1.2) {
        try {
            audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === 'suspended') audioCtx.resume();
            if (current) { try { current.stop(); } catch (e) { /* zaten durdu */ } }
            const sr = audioCtx.sampleRate, n = Math.floor(sr * dur);
            const buf = audioCtx.createBuffer(1, n, sr);
            const d = buf.getChannelData(0);
            const fade = Math.floor(sr * 0.03);
            for (let i = 0; i < n; i++) {
                let v = 0;
                parts.forEach(p => { v += p.a * Math.sin(2 * Math.PI * p.f * i / sr + (p.phase || 0)); });
                const env = Math.min(1, i / fade, (n - i) / fade);
                d[i] = v * env;
            }
            const src = audioCtx.createBufferSource();
            src.buffer = buf;
            src.connect(audioCtx.destination);
            src.start();
            current = src;
        } catch (e) { /* ses desteklenmiyor */ }
    };

    /* ================= Ortak odyogram ================= */
    const AFREQ = [250, 500, 1000, 2000, 3000, 4000, 6000, 8000];
    const BC_FREQ = [250, 500, 1000, 2000, 3000, 4000];
    const FLABEL = { 250: '250', 500: '500', 1000: '1k', 2000: '2k', 3000: '3k', 4000: '4k', 6000: '6k', 8000: '8k' };
    const BANDS = [[-10, 25, 'Normal'], [25, 40, 'Çok hafif'], [40, 55, 'Hafif'], [55, 70, 'Orta'], [70, 90, 'İleri'], [90, 120, 'Çok ileri']];
    RG.AFREQ = AFREQ;
    RG.BC_FREQ = BC_FREQ;

    RG.audiogram = function (opts = {}) {
        const W = opts.w || 560, H = opts.h || 420;
        const ml = 44, mr = opts.bands ? 70 : 14, mt = 30, mb = 10;
        const pw = W - ml - mr, ph = H - mt - mb;
        const x = f => ml + 16 + (pw - 32) * Math.log2(f / 250) / 5;
        const y = db => mt + ph * (db + 10) / 130;
        const svg = s('svg', { class: 'rg-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': opts.label || 'Odyogram' });
        const gStatic = s('g'), gData = s('g');
        svg.append(gStatic, gData);

        if (opts.bands) {
            BANDS.forEach((b, i) => {
                gStatic.append(s('rect', { x: ml, y: y(b[0]), width: pw, height: y(b[1]) - y(b[0]), fill: i % 2 ? '#f8fafc' : '#eef2ff' }));
                gStatic.append(s('text', { x: ml + pw + 6, y: (y(b[0]) + y(b[1])) / 2 + 4, 'font-size': 11, fill: '#64748b' }, b[2]));
            });
        }
        for (let db = -10; db <= 120; db += 10) {
            gStatic.append(s('line', { x1: ml, x2: ml + pw, y1: y(db), y2: y(db), stroke: db === 0 ? '#94a3b8' : '#e2e8f0' }));
            gStatic.append(s('text', { x: ml - 6, y: y(db) + 4, 'font-size': 11, 'text-anchor': 'end', fill: '#64748b' }, String(db)));
        }
        AFREQ.forEach(f => {
            const minor = f === 3000 || f === 6000;
            gStatic.append(s('line', { x1: x(f), x2: x(f), y1: mt, y2: mt + ph, stroke: '#e2e8f0', 'stroke-dasharray': minor ? '3 3' : null }));
            gStatic.append(s('text', { x: x(f), y: mt - 10, 'font-size': 11, 'text-anchor': 'middle', fill: '#334155' }, FLABEL[f]));
        });
        gStatic.append(s('rect', { x: ml, y: mt, width: pw, height: ph, fill: 'none', stroke: '#cbd5e1' }));
        gStatic.append(s('text', { x: 6, y: mt - 10, 'font-size': 10, fill: '#64748b' }, 'dB HL'));

        function symbol(ear, cond, f, db) {
            const cx = x(f), cy = y(db);
            const col = ear === 'R' ? '#dc2626' : '#2563eb';
            if (cond === 'ac') {
                if (ear === 'R') return s('circle', { cx, cy, r: 6.5, fill: '#fff', stroke: col, 'stroke-width': 2.2 });
                return s('g', { stroke: col, 'stroke-width': 2.4, 'stroke-linecap': 'round' },
                    s('line', { x1: cx - 6, y1: cy - 6, x2: cx + 6, y2: cy + 6 }),
                    s('line', { x1: cx - 6, y1: cy + 6, x2: cx + 6, y2: cy - 6 }));
            }
            const dx = ear === 'R' ? -13 : 13, w = ear === 'R' ? 6 : -6;
            return s('polyline', { points: `${cx + dx + w},${cy - 7} ${cx + dx},${cy} ${cx + dx + w},${cy + 7}`, fill: 'none', stroke: col, 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
        }

        function render(data) {
            RG.clear(gData);
            ['R', 'L'].forEach(ear => {
                const e = data && data[ear];
                if (!e) return;
                const ac = AFREQ.filter(f => e.ac && e.ac[f] != null);
                if (ac.length > 1) {
                    gData.append(s('polyline', { points: ac.map(f => x(f) + ',' + y(e.ac[f])).join(' '), fill: 'none', stroke: ear === 'R' ? '#dc2626' : '#2563eb', 'stroke-width': 1.6, 'stroke-dasharray': ear === 'L' ? '6 4' : null }));
                }
                ac.forEach(f => gData.append(symbol(ear, 'ac', f, e.ac[f])));
                BC_FREQ.filter(f => e.bc && e.bc[f] != null).forEach(f => gData.append(symbol(ear, 'bc', f, e.bc[f])));
            });
        }

        if (opts.onPick) {
            svg.style.cursor = 'crosshair';
            svg.addEventListener('click', evt => {
                const p = RG.svgPoint(svg, evt);
                if (p.x < ml || p.x > ml + pw || p.y < mt - 4 || p.y > mt + ph + 4) return;
                let best = AFREQ[0];
                AFREQ.forEach(f => { if (Math.abs(x(f) - p.x) < Math.abs(x(best) - p.x)) best = f; });
                const db = RG.clamp(Math.round(((p.y - mt) / ph * 130 - 10) / 5) * 5, -10, 120);
                opts.onPick(best, db);
            });
        }
        return { svg, render };
    };

    /* Odyogram hesapları */
    const avg = arr => arr.reduce((a, b) => a + b, 0) / arr.length;
    RG.pta = function (ac, freqs) {
        if (freqs.some(f => ac[f] == null)) return null;
        return avg(freqs.map(f => ac[f]));
    };
    RG.degree = function (pta) {
        if (pta == null) return null;
        const p = Math.round(pta);
        if (p <= 25) return 'Normal';
        if (p <= 40) return 'Çok hafif';
        if (p <= 55) return 'Hafif';
        if (p <= 70) return 'Orta';
        if (p <= 90) return 'İleri';
        return 'Çok ileri';
    };
    RG.DEGREES = ['Normal', 'Çok hafif', 'Hafif', 'Orta', 'İleri', 'Çok ileri'];
    RG.lossType = function (ear) {
        const bad = AFREQ.filter(f => ear.ac[f] != null && ear.ac[f] > 25);
        if (!bad.length) return { type: 'Normal' };
        const withBc = bad.filter(f => ear.bc && ear.bc[f] != null);
        if (!withBc.length) return { type: null, note: 'Tipi belirlemek için işitme kaybı olan frekanslarda kemik yolunu da gir.' };
        const abg = avg(withBc.map(f => ear.ac[f] - ear.bc[f]));
        const bcBad = withBc.some(f => ear.bc[f] > 25);
        let type;
        if (abg > 10) type = bcBad ? 'Mikst' : 'İletim tipi';
        else type = 'Sensörinöral';
        return { type, abg };
    };
    RG.config = function (ac) {
        const v = AFREQ.map(f => ac[f]);
        if (v.some(n => n == null)) return null;
        const [f250, f500, f1k, f2k, f3k, f4k, f6k, f8k] = v;
        if (Math.max(...v) <= 25) return 'Normal sınırlarda';
        const range = Math.max(...v) - Math.min(...v);
        if (range <= 20) return 'Düz';
        const low = avg([f250, f500]), mid = avg([f1k, f2k]), high = avg([f4k, f8k]);
        const notch = Math.max(f3k, f4k, f6k);
        if (notch - f2k >= 15 && notch - f8k >= 15) return 'Çentik';
        if (mid - low >= 15 && mid - f8k >= 15) return 'Kurabiye ısırığı';
        if (low - high >= 15) return 'Yükselen';
        let maxStep = 0;
        for (let i = 1; i < v.length; i++) {
            const oct = Math.log2(AFREQ[i] / AFREQ[i - 1]);
            maxStep = Math.max(maxStep, (v[i] - v[i - 1]) / oct);
        }
        if (high - low >= 15) return maxStep >= 25 ? 'Dik düşüş' : 'Eğimli';
        return 'Düzensiz';
    };
    RG.CONFIGS = ['Düz', 'Eğimli', 'Dik düşüş', 'Yükselen', 'Çentik', 'Kurabiye ısırığı'];

    const stat = (label, value) => h('div', { class: 'rg-stat' }, h('small', null, label), h('strong', null, value));

    /* ================= 1. Dalga laboratuvarı ================= */
    T.dalga = function (root, ctx) {
        const W = 600, H = 230, MS = 10;
        const fFrom = v => Math.round(100 * Math.pow(40, v / 100));
        const vFrom = f => 100 * Math.log(f / 100) / Math.log(40);
        let second = false;
        const svg = s('svg', { class: 'rg-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Zamana göre basınç değişimi' });
        const sF = RG.slider({ label: 'Frekans', min: 0, max: 100, value: vFrom(500), format: v => fFrom(v) + ' Hz', onInput: draw });
        const sA = RG.slider({ label: 'Genlik', min: 5, max: 100, value: 100, format: v => '%' + v, onInput: draw });
        const sP = RG.slider({ label: 'Başlangıç fazı', min: 0, max: 360, step: 15, value: 0, format: v => v + '°', onInput: draw });
        const sP2 = RG.slider({ label: '2. dalganın faz farkı', min: 0, max: 360, step: 15, value: 180, format: v => v + '°', onInput: draw });
        const medium = RG.seg({ label: 'Ortam', options: [{ value: 343, label: 'Hava (343 m/s)' }, { value: 1480, label: 'Su (~1480 m/s)' }], value: 343, onChange: draw, small: true });
        const toggle = h('button', { type: 'button', class: 'rg-btn rg-btn--sm', 'aria-pressed': 'false' }, h('i', { class: 'fa-solid fa-plus' }), ' Aynı frekansta 2. dalga ekle');
        const play = h('button', { type: 'button', class: 'rg-btn rg-btn--primary rg-btn--sm' }, h('i', { class: 'fa-solid fa-volume-high' }), ' Dinle');
        const stats = h('div', { class: 'rg-stats' });
        const note = h('div', { class: 'rg-fb', hidden: true });
        sP2.el.hidden = true;

        toggle.addEventListener('click', () => {
            second = !second;
            toggle.setAttribute('aria-pressed', String(second));
            toggle.lastChild.textContent = second ? ' 2. dalgayı kaldır' : ' Aynı frekansta 2. dalga ekle';
            sP2.el.hidden = !second;
            draw();
        });
        play.addEventListener('click', () => {
            const f = fFrom(sF.get()), a = 0.22 * sA.get() / 100, ph = sP.get() * Math.PI / 180;
            const parts = [{ f, a, phase: ph }];
            if (second) parts.push({ f, a, phase: ph + sP2.get() * Math.PI / 180 });
            RG.playTone(parts);
            ctx.mark();
        });

        root.append(
            h('div', { class: 'rg-controls' }, sF.el, sA.el, sP.el, sP2.el),
            h('div', { class: 'rg-btns' }, medium.el, toggle, play),
            h('div', { style: { marginTop: '12px' } }, svg),
            stats, note,
            h('p', { class: 'rg-hint' }, 'Grafik 10 ms\'lik bir zaman penceresini gösterir. Sesi kulaklıkla, düşük ses düzeyinde dinle.')
        );

        function draw() {
            const f = fFrom(sF.get()), A = sA.get() / 100, ph = sP.get() * Math.PI / 180, ph2 = sP2.get() * Math.PI / 180;
            const c = medium.get();
            RG.clear(svg);
            const mid = H / 2 - 8, amp = 80, x0 = 30, pw = W - 40;
            for (let t = 0; t <= MS; t += 1) {
                const xx = x0 + pw * t / MS;
                svg.append(s('line', { x1: xx, x2: xx, y1: 12, y2: H - 30, stroke: '#f1f5f9' }));
                if (t % 2 === 0) svg.append(s('text', { x: xx, y: H - 12, 'font-size': 11, 'text-anchor': 'middle', fill: '#64748b' }, t + ' ms'));
            }
            svg.append(s('line', { x1: x0, x2: x0 + pw, y1: mid, y2: mid, stroke: '#cbd5e1' }));
            svg.append(s('text', { x: 4, y: 24, 'font-size': 10, fill: '#64748b' }, 'Sıkışma'));
            svg.append(s('text', { x: 4, y: H - 36, 'font-size': 10, fill: '#64748b' }, 'Seyrekleşme'));
            const N = 1400;
            const path = fn => {
                let d = '';
                for (let i = 0; i <= N; i++) {
                    const t = MS / 1000 * i / N;
                    d += (i ? 'L' : 'M') + (x0 + pw * i / N).toFixed(1) + ',' + (mid - amp * fn(t)).toFixed(1);
                }
                return d;
            };
            const w1 = t => A * Math.sin(2 * Math.PI * f * t + ph);
            const w2 = t => A * Math.sin(2 * Math.PI * f * t + ph + ph2);
            if (second) {
                svg.append(s('path', { d: path(w1), fill: 'none', stroke: '#60a5fa', 'stroke-width': 1.2 }));
                svg.append(s('path', { d: path(w2), fill: 'none', stroke: '#f87171', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }));
                svg.append(s('path', { d: path(t => (w1(t) + w2(t)) / 2), fill: 'none', stroke: '#0f172a', 'stroke-width': 2 }));
            } else {
                svg.append(s('path', { d: path(w1), fill: 'none', stroke: '#1d4ed8', 'stroke-width': 2 }));
            }
            const Tms = 1000 / f;
            const lambda = c / f;
            RG.clear(stats).append(
                stat('Frekans', f + ' Hz'),
                stat('Periyot (T = 1/f)', Tms >= 1 ? RG.fmt(Tms, 2) + ' ms' : RG.fmt(Tms * 1000, 0) + ' µs'),
                stat('Dalga boyu (λ = c/f)', lambda >= 1 ? RG.fmt(lambda, 2) + ' m' : RG.fmt(lambda * 100, 1) + ' cm'),
                stat('Genliğin dB karşılığı', A === 1 ? '0 dB (en yüksek)' : RG.fmt(20 * Math.log10(A), 1) + ' dB')
            );
            if (second) {
                const r = Math.abs(2 * Math.cos(ph2 / 2));
                const deg = sP2.get();
                const db = r < 0.01 ? null : 20 * Math.log10(r);
                RG.feedback(note, r < 0.01 ? 'warn' : 'info',
                    h('strong', null, 'Toplam dalga (siyah): '),
                    r < 0.01 ? '180° faz farkında iki dalga birbirini tamamen sönümler (yıkıcı girişim). "Dinle" ile sessizliği duy.'
                        : (deg === 0 || deg === 360 ? 'Aynı fazdaki dalgalar toplanır: genlik 2 kat, yaklaşık +6 dB (yapıcı girişim).'
                            : 'Tek dalgaya göre ' + (db >= 0 ? '+' : '') + RG.fmt(db, 1) + ' dB. Faz farkı 180°\'ye yaklaştıkça sönüm artar.'));
            } else note.hidden = true;
        }
        draw();
        [sF, sA, sP, sP2].forEach(o => o.input.addEventListener('change', ctx.mark));
    };

    /* ================= 1. Desibel çevirici ================= */
    T.desibel = function (root, ctx) {
        const thr = RG.num({ label: 'Eşik', unit: 'dB HL', value: 30, min: -10, max: 120, onInput: calcA });
        const sl = RG.num({ label: 'Duyum düzeyi', unit: 'dB SL', value: 40, min: 0, max: 120, onInput: calcA });
        const outA = h('div', { class: 'rg-fb rg-fb--info' });
        const thr2 = RG.num({ label: 'Eşik', unit: 'dB HL', value: 45, min: -10, max: 120, onInput: calcB });
        const pres = RG.num({ label: 'Sunum düzeyi', unit: 'dB HL', value: 85, min: -10, max: 120, onInput: calcB });
        const outB = h('div', { class: 'rg-fb rg-fb--info' });

        function calcA() {
            const t = thr.get(), l = sl.get();
            if (t == null || l == null) return;
            RG.feedback(outA, 'info', h('strong', null, (t + l) + ' dB HL'), ' — eşiği ' + t + ' dB HL olan kişiye ' + l + ' dB SL ses vermek için odyometrede ' + (t + l) + ' dB HL seçilir.');
            ctx.mark();
        }
        function calcB() {
            const t = thr2.get(), p = pres.get();
            if (t == null || p == null) return;
            const v = p - t;
            RG.feedback(outB, v < 0 ? 'warn' : 'info', h('strong', null, v + ' dB SL'), v < 0 ? ' — sunum eşiğin altında: kişi bu sesi duymaz.' : ' — ' + p + ' dB HL, bu kişinin eşiğinin ' + v + ' dB üstündedir.');
        }

        // Basınç → dB SPL
        const P0 = 20e-6;
        let P = 20e-3, last = null;
        const pOut = h('div', { class: 'rg-stats' });
        const bar = s('svg', { class: 'rg-svg', viewBox: '0 0 600 70', role: 'img', 'aria-label': 'dB SPL ölçeği' });
        const delta = h('p', { class: 'rg-hint', 'aria-live': 'polite' });
        const fmtP = p => p >= 1 ? RG.fmt(p, p >= 10 ? 0 : 1) + ' Pa' : p >= 1e-3 ? RG.fmt(p * 1e3, p >= 0.01 ? 0 : 1) + ' mPa' : RG.fmt(p * 1e6, 1) + ' µPa';
        function calcP() {
            const db = 20 * Math.log10(P / P0);
            RG.clear(pOut).append(stat('Ses basıncı', fmtP(P)), stat('Ses basınç düzeyi', RG.fmt(db, 1) + ' dB SPL'), stat('Oran (P / 20 µPa)', RG.fmt(P / P0, 0) + ' kat'));
            RG.clear(bar);
            const x = v => 20 + 560 * v / 140;
            bar.append(s('rect', { x: 20, y: 20, width: 560, height: 14, rx: 7, fill: '#e2e8f0' }));
            bar.append(s('rect', { x: 20, y: 20, width: Math.max(0, x(RG.clamp(db, 0, 140)) - 20), height: 14, rx: 7, fill: '#1d4ed8' }));
            for (let v = 0; v <= 140; v += 20) bar.append(s('text', { x: x(v), y: 54, 'font-size': 11, 'text-anchor': 'middle', fill: '#64748b' }, String(v)));
            if (last != null) {
                const d = db - last;
                delta.textContent = 'Son değişim: ' + (d >= 0 ? '+' : '') + RG.fmt(d, 1) + ' dB';
            }
            last = db;
        }
        const mult = (k, label) => h('button', { type: 'button', class: 'rg-btn rg-btn--sm', onclick: () => { const n = P * k; if (n >= P0 * 0.999 && n <= 2000) { P = n; calcP(); ctx.mark(); } } }, label);
        root.append(
            h('div', { class: 'rg-row' },
                h('div', { class: 'rg-col' }, h('p', { class: 'rg-q' }, 'dB SL → dB HL'), h('div', { class: 'rg-numgrid' }, thr.el, sl.el), outA),
                h('div', { class: 'rg-col' }, h('p', { class: 'rg-q' }, 'dB HL → dB SL'), h('div', { class: 'rg-numgrid' }, thr2.el, pres.el), outB)),
            h('p', { class: 'rg-q' }, 'Basınç → dB SPL (referans 20 µPa)'),
            h('div', { class: 'rg-btns' }, mult(2, 'Basınç × 2'), mult(10, 'Basınç × 10'), mult(0.5, 'Basınç ÷ 2'), mult(0.1, 'Basınç ÷ 10'),
                h('button', { type: 'button', class: 'rg-btn rg-btn--sm', onclick: () => { P = P0; last = null; delta.textContent = ''; calcP(); } }, '20 µPa (0 dB SPL)')),
            pOut, h('div', { style: { marginTop: '10px' } }, bar), delta
        );
        calcA(); calcB(); calcP();
    };

    /* ================= 1. Lokalizasyon ================= */
    T.lokalizasyon = function (root, ctx) {
        const W = 380, H = 330, cx = 190, cy = 170, R = 52, SR = 128;
        const svg = s('svg', { class: 'rg-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Baş ve ses kaynağı, üstten görünüm' });
        const az = RG.slider({ label: 'Kaynağın yönü', min: -180, max: 180, step: 15, value: 45, format: v => v === 0 ? '0° (tam ön)' : Math.abs(v) === 180 ? '180° (tam arka)' : Math.abs(v) + '° ' + (v > 0 ? 'sağ' : 'sol'), onInput: draw });
        const fr = RG.seg({ label: 'Frekans', options: [500, 1000, 4000, 8000].map(f => ({ value: f, label: f + ' Hz' })), value: 500, onChange: draw, small: true });
        const stats = h('div', { class: 'rg-stats' });
        const fb = h('div', { class: 'rg-fb' });
        root.append(h('div', { class: 'rg-row' },
            h('div', { class: 'rg-col', style: { maxWidth: '400px' } }, svg),
            h('div', { class: 'rg-col' }, h('div', { class: 'rg-controls' }, az.el), h('div', { class: 'rg-btns' }, fr.el), stats, fb)));

        function draw() {
            const deg = az.get(), f = fr.get();
            const rad = deg * Math.PI / 180;
            const lat = Math.abs(deg) <= 90 ? Math.abs(deg) : 180 - Math.abs(deg);
            const latR = lat * Math.PI / 180;
            const itd = 0.0875 / 343 * (latR + Math.sin(latR)) * 1e6;
            const sx = cx + SR * Math.sin(rad), sy = cy - SR * Math.cos(rad);
            RG.clear(svg);
            svg.append(s('circle', { cx, cy, r: SR, fill: 'none', stroke: '#e2e8f0', 'stroke-dasharray': '4 4' }));
            if (f >= 1500 && lat > 0) {
                const ox = cx - 46 * Math.sin(rad), oy = cy + 46 * Math.cos(rad);
                svg.append(s('circle', { cx: ox, cy: oy, r: 58, fill: '#1e293b', opacity: 0.08 }));
                svg.append(s('text', { x: ox, y: oy + 4, 'font-size': 10, 'text-anchor': 'middle', fill: '#475569' }, 'ses gölgesi'));
            }
            svg.append(s('polygon', { points: `${cx - 10},${cy - R + 3} ${cx},${cy - R - 14} ${cx + 10},${cy - R + 3}`, fill: '#fde68a', stroke: '#b45309' }));
            svg.append(s('circle', { cx, cy, r: R, fill: '#fef3c7', stroke: '#b45309', 'stroke-width': 1.5 }));
            svg.append(s('ellipse', { cx: cx + R, cy, rx: 6, ry: 13, fill: '#fca5a5', stroke: '#dc2626' }));
            svg.append(s('ellipse', { cx: cx - R, cy, rx: 6, ry: 13, fill: '#93c5fd', stroke: '#2563eb' }));
            svg.append(s('text', { x: cx + R + 12, y: cy + 30, 'font-size': 11, fill: '#dc2626' }, 'Sağ kulak'));
            svg.append(s('text', { x: cx - R - 12, y: cy + 30, 'font-size': 11, 'text-anchor': 'end', fill: '#2563eb' }, 'Sol kulak'));
            svg.append(s('text', { x: cx, y: 18, 'font-size': 11, 'text-anchor': 'middle', fill: '#64748b' }, 'Ön'));
            svg.append(s('text', { x: cx, y: H - 6, 'font-size': 11, 'text-anchor': 'middle', fill: '#64748b' }, 'Arka'));
            const near = deg > 0 ? 1 : -1;
            [1, -1].forEach(side => {
                const isNear = lat === 0 || side === near;
                svg.append(s('line', { x1: sx, y1: sy, x2: cx + side * R, y2: cy, stroke: isNear ? '#0f766e' : '#94a3b8', 'stroke-width': 1.6, 'stroke-dasharray': isNear ? null : '5 4' }));
            });
            if (lat > 0 && lat < 90) {
                const mrad = (deg > 0 ? 180 - deg : -180 - deg) * Math.PI / 180;
                svg.append(s('circle', { cx: cx + SR * Math.sin(mrad), cy: cy - SR * Math.cos(mrad), r: 9, fill: 'none', stroke: '#94a3b8', 'stroke-dasharray': '3 3' }));
            }
            svg.append(s('circle', { cx: sx, cy: sy, r: 11, fill: '#0f766e' }));
            svg.append(s('text', { x: sx, y: sy + 4, 'font-size': 11, 'text-anchor': 'middle', fill: '#fff' }, '♪'));

            const ildK = { 500: 0.08, 1000: 0.2, 4000: 0.65, 8000: 1 }[f];
            const ild = Math.sin(latR) * ildK;
            const ildText = lat === 0 ? 'yok' : ild < 0.1 ? 'çok küçük' : ild < 0.3 ? 'küçük' : ild < 0.6 ? 'belirgin' : 'büyük';
            const lead = lat === 0 ? 'iki kulağa aynı anda' : (deg > 0 ? 'önce sağ kulağa' : 'önce sol kulağa');
            RG.clear(stats).append(
                stat('ITD', RG.fmt(itd, 0) + ' µs'),
                stat('Ses ulaşır', lead),
                stat('ILD (nitel)', ildText)
            );
            const dom = f < 1500 ? 'Bu frekansta birincil ipucu zaman farkıdır (ITD); dalga boyu baştan uzun olduğu için ses gölgesi oluşmaz.'
                : 'Bu frekansta birincil ipucu şiddet farkıdır (ILD): baş, uzak kulağa ses gölgesi düşürür.';
            const extra = lat === 0 ? ' Kaynak tam önde ya da arkada: ITD ve ILD sıfır. Ön–arka ayrımını pinna ipuçları (> 4000 Hz) ve baş hareketi sağlar.'
                : lat < 90 ? ' Kesikli halka, aynı ITD ve ILD\'yi veren ayna konumdur: ön–arka karışıklığı. Ayrımı pinna ipuçları sağlar.' : ' 90°\'de ITD en büyüktür (~650 µs).';
            RG.feedback(fb, 'info', dom + extra);
        }
        draw();
        az.input.addEventListener('change', ctx.mark);
    };

    /* ================= 2. Dış kulak yolu rezonansı ================= */
    T.dky = function (root, ctx) {
        const svg = s('svg', { class: 'rg-svg', viewBox: '0 0 600 170', role: 'img', 'aria-label': 'Bir ucu kapalı tüpte çeyrek dalga' });
        const L = RG.slider({ label: 'Kulak yolu uzunluğu', min: 1.5, max: 4, step: 0.1, value: 2.5, format: v => RG.fmt(v, 1) + ' cm', onInput: draw });
        const stats = h('div', { class: 'rg-stats' });
        const fb = h('div', { class: 'rg-fb' });
        root.append(h('div', { class: 'rg-controls' }, L.el),
            h('div', { class: 'rg-btns' },
                h('button', { type: 'button', class: 'rg-btn rg-btn--sm', onclick: () => { L.set(2.5); draw(); } }, 'Yetişkin (~2,5 cm)'),
                h('button', { type: 'button', class: 'rg-btn rg-btn--sm', onclick: () => { L.set(1.6); draw(); ctx.mark(); } }, 'Daha kısa kulak yolu')),
            h('div', { style: { marginTop: '10px' } }, svg), stats, fb);
        function draw() {
            const l = L.get();
            const f = 34300 / (4 * l);
            const len = 120 + 140 * l;
            const x0 = 60, y0 = 50, th = 70;
            RG.clear(svg);
            svg.append(s('path', { d: `M${x0 - 30},${y0 - 30} Q${x0 - 10},${y0} ${x0},${y0}`, fill: 'none', stroke: '#b45309', 'stroke-width': 3 }));
            svg.append(s('path', { d: `M${x0 - 30},${y0 + th + 30} Q${x0 - 10},${y0 + th} ${x0},${y0 + th}`, fill: 'none', stroke: '#b45309', 'stroke-width': 3 }));
            svg.append(s('line', { x1: x0, y1: y0, x2: x0 + len, y2: y0, stroke: '#b45309', 'stroke-width': 3 }));
            svg.append(s('line', { x1: x0, y1: y0 + th, x2: x0 + len, y2: y0 + th, stroke: '#b45309', 'stroke-width': 3 }));
            svg.append(s('line', { x1: x0 + len, y1: y0 - 6, x2: x0 + len, y2: y0 + th + 6, stroke: '#64748b', 'stroke-width': 5 }));
            svg.append(s('text', { x: x0 + len, y: y0 + th + 24, 'font-size': 11, 'text-anchor': 'middle', fill: '#334155' }, 'Zar (kapalı uç)'));
            svg.append(s('text', { x: x0 - 26, y: y0 + th + 46, 'font-size': 11, fill: '#334155' }, 'Açık uç'));
            let d = '';
            for (let i = 0; i <= 80; i++) {
                const u = i / 80;
                const a = Math.sin(u * Math.PI / 2);
                d += (i ? 'L' : 'M') + (x0 + len * u).toFixed(1) + ',' + (y0 + th / 2 - a * 28).toFixed(1);
            }
            svg.append(s('path', { d, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 2.4 }));
            svg.append(s('path', { d: d.replace(/,([\d.]+)/g, (m, yy) => ',' + (2 * (y0 + th / 2) - Number(yy)).toFixed(1)), fill: 'none', stroke: '#1d4ed8', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }));
            svg.append(s('text', { x: x0 + len / 2, y: 26, 'font-size': 12, 'text-anchor': 'middle', fill: '#1e3a8a' }, 'L = λ/4  →  f = c / 4L'));
            RG.clear(stats).append(stat('Uzunluk', RG.fmt(l, 1) + ' cm'), stat('Basit tüp rezonansı', RG.fmt(Math.round(f / 10) * 10, 0) + ' Hz'), stat('Dalga boyu (4L)', RG.fmt(4 * l, 1) + ' cm'));
            RG.feedback(fb, 'info', 'Kulak yolu kısaldıkça rezonans frekansı yükselir. Gerçek kulak yolu kıvrımlıdır ve kepçe/konka ile birlikte çalışır; ölçülen rezonans (~2500–3000 Hz, ~10–15 dB kazanç) bu basit hesaptan biraz düşüktür.');
        }
        draw();
        L.input.addEventListener('change', ctx.mark);
    };

    /* ================= 2. Orta kulak kazancı ================= */
    T.ortakulak = function (root, ctx) {
        const zar = RG.slider({ label: 'Zarın etkin alanı', min: 20, max: 90, value: 55, format: v => v + ' mm²', onInput: calc });
        const tab = RG.slider({ label: 'Stapes tabanı alanı', min: 2, max: 6, step: 0.1, value: 3.2, format: v => RG.fmt(v, 1) + ' mm²', onInput: calc });
        const lev = RG.slider({ label: 'Kaldıraç oranı', min: 1, max: 2, step: 0.05, value: 1.3, format: v => RG.fmt(v, 2) + ' : 1', onInput: calc });
        let curved = true;
        const cBtn = h('button', { type: 'button', class: 'rg-btn rg-btn--sm', 'aria-pressed': 'true' }, 'Zar eğriliği: açık');
        cBtn.addEventListener('click', () => { curved = !curved; cBtn.setAttribute('aria-pressed', String(curved)); cBtn.textContent = 'Zar eğriliği: ' + (curved ? 'açık' : 'kapalı'); calc(); });
        const bar = s('svg', { class: 'rg-svg', viewBox: '0 0 600 110', role: 'img', 'aria-label': 'Kazanç çubuğu' });
        const stats = h('div', { class: 'rg-stats' });
        const fb = h('div', { class: 'rg-fb' });
        root.append(h('div', { class: 'rg-controls' }, zar.el, tab.el, lev.el),
            h('div', { class: 'rg-btns' }, cBtn,
                h('button', { type: 'button', class: 'rg-btn rg-btn--sm', onclick: () => { zar.set(55); tab.set(3.2); lev.set(1.3); curved = true; cBtn.setAttribute('aria-pressed', 'true'); cBtn.textContent = 'Zar eğriliği: açık'; calc(); } }, 'Normal değerler'),
                h('button', { type: 'button', class: 'rg-btn rg-btn--sm', onclick: () => { zar.set(25); calc(); ctx.mark(); } }, 'Zar perforasyonu (etkin alan azalır)')),
            stats, h('div', { style: { marginTop: '10px' } }, bar), fb);
        function calc() {
            const area = zar.get() / tab.get();
            const gA = 20 * Math.log10(area), gL = 20 * Math.log10(lev.get()), gC = curved ? 20 * Math.log10(2) : 0;
            const tot = gA + gL + gC;
            RG.clear(stats).append(stat('Alan oranı', RG.fmt(area, 1) + ' : 1'), stat('Alan kazancı', RG.fmt(gA, 1) + ' dB'), stat('Kaldıraç kazancı', RG.fmt(gL, 1) + ' dB'), stat('Eğrilik kazancı', RG.fmt(gC, 1) + ' dB'), stat('Toplam', RG.fmt(tot, 1) + ' dB'));
            RG.clear(bar);
            const x = v => 20 + 560 * v / 45;
            let acc = 0;
            [[gA, '#1d4ed8', 'Alan'], [gL, '#0f766e', 'Kaldıraç'], [gC, '#b45309', 'Eğrilik']].forEach(([g, col, lab]) => {
                if (g <= 0) return;
                svg_rect(acc, g, col, lab);
                acc += g;
            });
            function svg_rect(a, g, col, lab) {
                bar.append(s('rect', { x: x(a), y: 22, width: Math.max(0, x(a + g) - x(a)), height: 26, fill: col }));
                if (g > 3) bar.append(s('text', { x: (x(a) + x(a + g)) / 2, y: 40, 'font-size': 11, 'text-anchor': 'middle', fill: '#fff' }, lab));
            }
            bar.append(s('rect', { x: x(30), y: 14, width: x(35) - x(30), height: 42, fill: '#dc2626', opacity: 0.18 }));
            bar.append(s('text', { x: x(32.5), y: 72, 'font-size': 11, 'text-anchor': 'middle', fill: '#b91c1c' }, 'Hava–sıvı kaybı 30–35 dB'));
            for (let v = 0; v <= 45; v += 5) bar.append(s('text', { x: x(v), y: 98, 'font-size': 10, 'text-anchor': 'middle', fill: '#64748b' }, v + ''));
            const msg = tot >= 30 ? 'Orta kulak, havadan sıvıya geçişteki kaybın büyük bölümünü telafi ediyor.' : 'Kazanç 30 dB\'in altında: kayıp telafi edilemiyor, iletim tipi işitme kaybı beklenir.';
            RG.feedback(fb, tot >= 30 ? 'ok' : 'warn', 'Kazanç = 20·log₁₀(oran). ' + msg);
        }
        calc();
        [zar, tab, lev].forEach(o => o.input.addEventListener('change', ctx.mark));
    };

    /* ================= 2. Tonotopi ================= */
    T.tonotopi = function (root, ctx) {
        const W = 600, H = 220, x0 = 40, x1 = 560, LEN = 35;
        const svg = s('svg', { class: 'rg-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Baziler membran ve ilerleyen dalga' });
        const fFrom = v => Math.round(125 * Math.pow(128, v / 100));
        const fr = RG.slider({ label: 'Frekans', min: 0, max: 100, value: 57, format: v => { const f = fFrom(v); return f >= 1000 ? RG.fmt(f / 1000, 1) + ' kHz' : f + ' Hz'; }, onInput: () => { ctx.mark(); } });
        let ohc = false;
        const ohcBtn = h('button', { type: 'button', class: 'rg-btn rg-btn--sm', 'aria-pressed': 'false' }, h('i', { class: 'fa-solid fa-heart-crack' }), ' Dış tüy hücresi hasarı');
        ohcBtn.addEventListener('click', () => { ohc = !ohc; ohcBtn.setAttribute('aria-pressed', String(ohc)); ohcBtn.classList.toggle('rg-btn--primary', ohc); ctx.mark(); });
        const play = h('button', { type: 'button', class: 'rg-btn rg-btn--sm' }, h('i', { class: 'fa-solid fa-volume-high' }), ' Dinle');
        play.addEventListener('click', () => RG.playTone([{ f: Math.min(fFrom(fr.get()), 12000), a: 0.15 }], 1));
        const stats = h('div', { class: 'rg-stats' });
        const fb = h('div', { class: 'rg-fb' });
        root.append(h('div', { class: 'rg-controls' }, fr.el), h('div', { class: 'rg-btns' }, ohcBtn, play), h('div', { style: { marginTop: '10px' } }, svg), stats, fb);

        // Greenwood (insan): f = 165,4 · (10^(2,1·x) − 0,88), x = apeksten uzaklık / uzunluk
        const posFromBase = f => 1 - Math.log10(f / 165.4 + 0.88) / 2.1;
        let phase = 0, lastF = null, lastO = null;
        function envelope(u, up) {
            const peak = ohc ? 0.32 : 1;
            const fall = ohc ? 0.07 : 0.025;
            const rise = ohc ? 0.16 : 0.12;
            if (u <= up) return peak * Math.exp(-(up - u) / rise);
            return peak * Math.exp(-(((u - up) / fall) ** 2));
        }
        function frame() {
            if (!root.isConnected) return;
            if (root.offsetParent !== null) {
                const f = fFrom(fr.get()), up = posFromBase(f);
                phase += 0.12;
                RG.clear(svg);
                const xu = u => x0 + (x1 - x0) * u;
                const half = u => 8 + 22 * u;
                const mid = 110;
                svg.append(s('path', { d: `M${xu(0)},${mid - half(0)} L${xu(1)},${mid - half(1)} L${xu(1)},${mid + half(1)} L${xu(0)},${mid + half(0)} Z`, fill: '#f1f5f9', stroke: '#cbd5e1' }));
                let d = '', e1 = '', e2 = '';
                for (let i = 0; i <= 300; i++) {
                    const u = i / 300;
                    const env = envelope(u, up);
                    const k = 18 + 120 * u;
                    const yy = mid - 60 * env * Math.sin(k * u * 6 - phase * 3 + (u - up) * 40 * (u > up ? 1 : 0.2));
                    d += (i ? 'L' : 'M') + xu(u).toFixed(1) + ',' + yy.toFixed(1);
                    e1 += (i ? 'L' : 'M') + xu(u).toFixed(1) + ',' + (mid - 60 * env).toFixed(1);
                    e2 += (i ? 'L' : 'M') + xu(u).toFixed(1) + ',' + (mid + 60 * env).toFixed(1);
                }
                svg.append(s('path', { d: e1, fill: 'none', stroke: '#93c5fd', 'stroke-dasharray': '4 3' }));
                svg.append(s('path', { d: e2, fill: 'none', stroke: '#93c5fd', 'stroke-dasharray': '4 3' }));
                svg.append(s('path', { d, fill: 'none', stroke: ohc ? '#b45309' : '#1d4ed8', 'stroke-width': 2 }));
                svg.append(s('line', { x1: xu(up), x2: xu(up), y1: 30, y2: 190, stroke: '#0f172a', 'stroke-dasharray': '2 3' }));
                svg.append(s('text', { x: xu(0), y: 205, 'font-size': 11, fill: '#334155' }, 'Taban (oval pencere): dar, sert'));
                svg.append(s('text', { x: xu(1), y: 205, 'font-size': 11, 'text-anchor': 'end', fill: '#334155' }, 'Apeks (helikotrema): geniş, esnek'));
                [16000, 8000, 4000, 2000, 1000, 500, 250].forEach(ff => {
                    const xx = xu(posFromBase(ff));
                    svg.append(s('line', { x1: xx, x2: xx, y1: 22, y2: 30, stroke: '#94a3b8' }));
                    svg.append(s('text', { x: xx, y: 18, 'font-size': 10, 'text-anchor': 'middle', fill: '#64748b' }, ff >= 1000 ? (ff / 1000) + 'k' : String(ff)));
                });
                if (f !== lastF || ohc !== lastO) {
                    lastF = f; lastO = ohc;
                    const mm = up * LEN;
                    const region = up < 0.33 ? 'taban' : up < 0.66 ? 'orta bölüm' : 'apeks';
                    RG.clear(stats).append(stat('Frekans', f >= 1000 ? RG.fmt(f / 1000, 1) + ' kHz' : f + ' Hz'), stat('Tepe konumu', 'tabandan ~' + RG.fmt(mm, 0) + ' mm'), stat('Bölge', region));
                    RG.feedback(fb, ohc ? 'warn' : 'info', ohc
                        ? 'Dış tüy hücreleri hasarlı: koklear amplifikatör çalışmıyor. Tepe ~40–50 dB küçülür ve genişler; eşik yükselir, frekans seçiciliği bozulur. OAE de alınamaz.'
                        : 'Dalga tabandan başlar, frekansına uygun yerde en büyük genliğe ulaşır ve hemen sönümlenir. Yüksek frekanslar tabanda, düşük frekanslar apekste.');
                }
            }
            requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
    };

    /* ================= 2. İşitsel yol sıralama ================= */
    T.yolak = function (root, ctx) {
        const ORDER = ['Koklear nükleus', 'Süperior oliver kompleks', 'Lateral lemniskus', 'İnferior kollikulus', 'Medial genikulat cisim', 'İşitsel korteks'];
        const NOTE = ['İlk sinaps; tonotopi korunur.', 'İki kulağın bilgisi ilk kez birleşir (MSO: ITD, LSO: ILD).', 'Beyin sapında yükselen yol.', 'Orta beyindeki en büyük merkez.', 'Talamik röle.', 'Heschl girusu, A1.'];
        let step;
        const path = h('ol', { class: 'rg-steps-list' });
        const choices = h('div', { class: 'rg-choices' });
        const fb = h('div', { class: 'rg-fb', hidden: true, 'aria-live': 'polite' });
        root.append(h('p', null, h('strong', null, 'Başlangıç: '), 'İç tüy hücresi → VIII. sinir (spiral gangliyon)'), path, h('p', { class: 'rg-q' }, 'Sıradaki durak hangisi?'), choices, fb,
            h('div', { class: 'rg-btns' }, h('button', { type: 'button', class: 'rg-btn rg-btn--sm', onclick: start }, h('i', { class: 'fa-solid fa-rotate' }), ' Yeniden başla')));
        function start() {
            step = 0;
            RG.clear(path);
            fb.hidden = true;
            RG.clear(choices);
            RG.shuffle(ORDER).forEach(name => {
                const b = h('button', { type: 'button', class: 'rg-chip' }, name);
                b.addEventListener('click', () => {
                    if (name === ORDER[step]) {
                        b.disabled = true;
                        b.classList.add('is-right');
                        path.append(h('li', null, h('strong', null, name), ' — ' + NOTE[step]));
                        step++;
                        if (step === ORDER.length) {
                            RG.feedback(fb, 'ok', h('strong', null, 'Tamam! '), 'Kısaltma: C-SLIMA (Koklear nükleus, SOC, Lateral lemniskus, İnferior kollikulus, MGB, Auditory korteks).');
                            ctx.mark();
                        } else fb.hidden = true;
                    } else {
                        RG.feedback(fb, 'bad', name + ' daha ' + (ORDER.indexOf(name) > step ? 'sonra' : 'önce') + ' gelir. İpucu: C-SLIMA.');
                    }
                });
                choices.append(b);
            });
        }
        start();
    };

    /* ================= 3. Odyogram atölyesi ================= */
    const TEMPLATES = [
        { key: 'duz-sn', config: 'Düz', type: 'SN', ac: [50, 50, 55, 55, 55, 50, 55, 55] },
        { key: 'duz-il', config: 'Düz', type: 'IL', ac: [40, 40, 35, 35, 35, 35, 40, 40], bc: [5, 5, 5, 10, 10, 5] },
        { key: 'egim-sn', config: 'Eğimli', type: 'SN', ac: [20, 25, 35, 45, 50, 55, 65, 70] },
        { key: 'egim-mx', config: 'Eğimli', type: 'MX', ac: [45, 50, 55, 60, 65, 70, 75, 80], bc: [20, 25, 35, 40, 45, 50] },
        { key: 'dik-sn', config: 'Dik düşüş', type: 'SN', ac: [15, 15, 20, 25, 60, 75, 85, 90] },
        { key: 'yuk-sn', config: 'Yükselen', type: 'SN', ac: [60, 55, 45, 35, 30, 25, 25, 25] },
        { key: 'centik-sn', config: 'Çentik', type: 'SN', ac: [10, 10, 15, 20, 40, 55, 40, 20] },
        { key: 'kurabiye-sn', config: 'Kurabiye ısırığı', type: 'SN', ac: [20, 30, 50, 55, 50, 40, 30, 25] },
        { key: 'yuk-il', config: 'Yükselen', type: 'IL', ac: [50, 45, 40, 30, 30, 25, 25, 25], bc: [5, 5, 10, 10, 15, 10] }
    ];
    function makeEar(tpl, shift, jitter) {
        const ear = { ac: {}, bc: {} };
        AFREQ.forEach((f, i) => {
            ear.ac[f] = RG.clamp(tpl.ac[i] + shift + (jitter ? RG.pick([-5, 0, 0, 5]) * (i % 3 === 1 ? 1 : 0) : 0), -10, 120);
        });
        BC_FREQ.forEach((f, i) => {
            if (tpl.bc) ear.bc[f] = RG.clamp(tpl.bc[i] + (tpl.type === 'MX' ? shift : 0), -10, 70);
            else ear.bc[f] = RG.clamp(ear.ac[f] - RG.pick([0, 5, 5, 10]), -10, 70);
            if (ear.bc[f] > ear.ac[f]) ear.bc[f] = ear.ac[f];
        });
        return ear;
    }
    const PRESETS = {
        'Normal': { R: makeEar({ ac: [10, 10, 5, 10, 10, 15, 15, 10] }, 0, false), L: makeEar({ ac: [5, 10, 10, 5, 10, 10, 15, 15] }, 0, false) },
        'Sağ iletim': { R: makeEar(TEMPLATES[1], 0, false), L: makeEar({ ac: [10, 10, 5, 10, 10, 15, 15, 10] }, 0, false) },
        'Bilateral SN eğimli': { R: makeEar(TEMPLATES[2], 0, false), L: makeEar(TEMPLATES[2], 5, false) },
        'Sağ mikst': { R: makeEar(TEMPLATES[3], 0, false), L: makeEar({ ac: [15, 15, 10, 15, 20, 20, 25, 20] }, 0, false) },
        'Gürültü çentiği': { R: makeEar(TEMPLATES[6], 0, false), L: makeEar(TEMPLATES[6], 5, false) },
        'Kurabiye ısırığı': { R: makeEar(TEMPLATES[7], 0, false), L: makeEar(TEMPLATES[7], 0, false) },
        'Yükselen': { R: makeEar(TEMPLATES[5], 0, false), L: makeEar({ ac: [15, 15, 10, 15, 20, 20, 25, 20] }, 0, false) }
    };

    T.odyogram = function (root, ctx) {
        let data = { R: { ac: {}, bc: {} }, L: { ac: {}, bc: {} } };
        let ear = 'R', cond = 'ac', mode = 'ciz';
        const fbPick = h('div', { class: 'rg-fb', hidden: true });
        const ag = RG.audiogram({ bands: true, label: 'Etkileşimli odyogram', onPick });
        const modeSeg = RG.seg({ label: 'Mod', options: [{ value: 'ciz', label: 'Kendin çiz' }, { value: 'vaka', label: 'Vaka çöz' }], value: 'ciz', onChange: v => { mode = v; setup(); } });
        const earSeg = RG.seg({ label: 'Kulak', options: [{ value: 'R', label: 'Sağ (kırmızı)' }, { value: 'L', label: 'Sol (mavi)' }], value: 'R', onChange: v => { ear = v; }, small: true });
        const condSeg = RG.seg({ label: 'Yol', options: [{ value: 'ac', label: 'Hava yolu' }, { value: 'bc', label: 'Kemik yolu' }], value: 'ac', onChange: v => { cond = v; }, small: true });
        const presetSel = RG.select({ label: 'Hazır örnek', options: [{ value: '', label: 'Seç…' }].concat(Object.keys(PRESETS).map(k => ({ value: k, label: k }))), onChange: v => { if (v) { data = JSON.parse(JSON.stringify(PRESETS[v])); render(); ctx.mark(); } } });
        const clearBtn = h('button', { type: 'button', class: 'rg-btn rg-btn--sm', onclick: () => { data = { R: { ac: {}, bc: {} }, L: { ac: {}, bc: {} } }; presetSel.set(''); render(); } }, h('i', { class: 'fa-solid fa-eraser' }), ' Temizle');
        const drawCtl = h('div', { class: 'rg-btns' }, earSeg.el, condSeg.el, presetSel.el, clearBtn);
        const results = h('div');
        const caseBox = h('div');
        root.append(h('div', { class: 'rg-btns' }, modeSeg.el), drawCtl,
            h('div', { class: 'rg-row', style: { marginTop: '12px' } },
                h('div', { class: 'rg-col', style: { flexBasis: '420px' } }, ag.svg, fbPick,
                    h('p', { class: 'rg-hint' }, 'Kendin çiz: kulak ve yolu seç, odyogramda frekans çizgisinin üstüne tıkla. Aynı noktaya yeniden tıklamak işareti siler.')),
                h('div', { class: 'rg-col' }, results, caseBox)));

        function onPick(f, db) {
            if (mode !== 'ciz') return;
            if (cond === 'bc' && BC_FREQ.indexOf(f) < 0) {
                RG.feedback(fbPick, 'warn', 'Kemik yolu genellikle 250–4000 Hz arasında ölçülür.');
                return;
            }
            fbPick.hidden = true;
            const tgt = data[ear][cond];
            if (tgt[f] === db) delete tgt[f]; else tgt[f] = db;
            render();
            ctx.mark();
        }
        function earSummary(name, e, col) {
            const p3 = RG.pta(e.ac, [500, 1000, 2000]);
            if (p3 == null) return h('div', { class: 'rg-stat' }, h('small', null, name), h('span', null, '500, 1000 ve 2000 Hz hava yolu eşiklerini gir.'));
            const p4 = RG.pta(e.ac, [500, 1000, 2000, 4000]);
            const hf = RG.pta(e.ac, [1000, 2000, 3000, 4000]);
            const t = RG.lossType(e);
            const cfg = RG.config(e.ac);
            return h('div', { class: 'rg-card', style: { borderLeft: '4px solid ' + col, marginBottom: '10px', padding: '12px 14px' } },
                h('h3', null, name),
                h('div', { class: 'rg-stats', style: { marginTop: 0 } },
                    stat('3 frekans SSO', RG.fmt(p3, 1) + ' dB HL'),
                    stat('4 frekans SSO', p4 == null ? '—' : RG.fmt(p4, 1) + ' dB HL'),
                    stat('Yüksek frekans ort.', hf == null ? '—' : RG.fmt(hf, 1) + ' dB HL'),
                    stat('Derece (3 frekans)', RG.degree(p3)),
                    stat('Tip', t.type || '—'),
                    stat('Konfigürasyon', cfg || 'tüm frekansları gir')),
                t.note ? h('p', { class: 'rg-hint' }, t.note) : null,
                t.abg != null ? h('p', { class: 'rg-hint' }, 'Kayıplı frekanslarda ortalama hava–kemik aralığı: ' + RG.fmt(t.abg, 1) + ' dB') : null);
        }
        function render() {
            ag.render(data);
            if (mode === 'ciz') {
                RG.clear(results).append(earSummary('Sağ kulak', data.R, '#dc2626'), earSummary('Sol kulak', data.L, '#2563eb'));
            }
        }

        // Vaka modu
        let kase = null, score = { ok: 0, n: 0 };
        function newCase() {
            const tpl = RG.pick(TEMPLATES);
            const shift = tpl.type === 'IL' ? RG.pick([0, 5, 10]) : RG.pick([-10, -5, 0, 5, 10, 15]);
            const e = makeEar(tpl, shift, true);
            const p3 = RG.pta(e.ac, [500, 1000, 2000]);
            kase = { ear: e, degree: RG.degree(p3), type: RG.lossType(e).type, config: tpl.config, p3 };
            data = { R: e, L: null };
            ag.render(data);
            const answers = {};
            const qs = [
                ['degree', 'Derece (500, 1000, 2000 Hz ortalaması)?', RG.DEGREES],
                ['type', 'Tip?', ['Normal', 'İletim tipi', 'Sensörinöral', 'Mikst']],
                ['config', 'Konfigürasyon?', RG.CONFIGS]
            ];
            const fb = h('div', { class: 'rg-fb', hidden: true });
            const check = h('button', { type: 'button', class: 'rg-btn rg-btn--primary', disabled: true }, 'Kontrol et');
            const next = h('button', { type: 'button', class: 'rg-btn', hidden: true, onclick: newCase }, 'Yeni vaka');
            const groups = qs.map(([key, label, opts]) => {
                const wrap = h('div', { class: 'rg-choices' });
                opts.forEach(o => {
                    const b = h('button', { type: 'button', class: 'rg-chip', 'aria-pressed': 'false' }, o);
                    b.addEventListener('click', () => {
                        wrap.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false'));
                        b.setAttribute('aria-pressed', 'true');
                        answers[key] = o;
                        check.disabled = Object.keys(answers).length < 3;
                    });
                    wrap.append(b);
                });
                return h('div', null, h('p', { class: 'rg-q' }, label), wrap);
            });
            check.addEventListener('click', () => {
                let ok = 0;
                const lines = [];
                qs.forEach(([key, label], i) => {
                    const right = answers[key] === kase[key];
                    if (right) ok++;
                    groups[i].querySelectorAll('button').forEach(b => {
                        b.disabled = true;
                        if (b.textContent === kase[key]) b.classList.add('is-right');
                        else if (b.textContent === answers[key]) b.classList.add('is-wrong');
                    });
                });
                const t = RG.lossType(kase.ear);
                lines.push(h('li', null, '3 frekans SSO = (' + kase.ear.ac[500] + ' + ' + kase.ear.ac[1000] + ' + ' + kase.ear.ac[2000] + ') / 3 = ' + RG.fmt(kase.p3, 1) + ' dB HL → ' + kase.degree + '.'));
                lines.push(h('li', null, t.abg != null ? 'Kayıplı frekanslarda ortalama hava–kemik aralığı ' + RG.fmt(t.abg, 1) + ' dB; kemik yolu ' + (BC_FREQ.some(f => kase.ear.bc[f] > 25) ? 'anormal' : 'normal') + ' → ' + kase.type + '.' : 'Tüm eşikler normal sınırlarda.'));
                lines.push(h('li', null, 'Şekil: ' + kase.config + '.'));
                score.n++; if (ok === 3) score.ok++;
                RG.feedback(fb, ok === 3 ? 'ok' : 'bad', h('strong', null, ok + ' / 3 doğru. '), 'Seri: ' + score.ok + ' / ' + score.n + ' vaka tam doğru.', h('ul', null, lines));
                check.hidden = true; next.hidden = false;
                ctx.mark();
            });
            RG.clear(caseBox).append(h('p', null, h('strong', null, 'Sağ kulak odyogramı. '), 'Dereceyi, tipi ve konfigürasyonu belirle.'), ...groups, h('div', { class: 'rg-btns' }, check, next), fb);
        }
        function setup() {
            drawCtl.hidden = mode !== 'ciz';
            RG.clear(results); RG.clear(caseBox);
            if (mode === 'ciz') { data = JSON.parse(JSON.stringify(PRESETS['Sağ iletim'])); presetSel.set('Sağ iletim'); render(); }
            else newCase();
        }
        setup();
    };

    /* ================= 4. Hughson-Westlake simülatörü ================= */
    T.hughson = function (root, ctx) {
        let thr, level, log, started, auto = null;
        const freqSel = RG.select({ label: 'Frekans', options: [1000, 2000, 4000, 500, 250].map(f => ({ value: f, label: f + ' Hz' })), value: 1000 });
        const lvlOut = h('div', { class: 'rg-stat' }, h('small', null, 'Sunum düzeyi'), h('strong', null, ''));
        const resp = h('div', { class: 'rg-stat' }, h('small', null, 'Hasta'), h('strong', null, '—'));
        const btn = (txt, fn, cls) => h('button', { type: 'button', class: 'rg-btn ' + (cls || ''), onclick: fn }, txt);
        const present = btn('Ses ver', doPresent, 'rg-btn--primary');
        const tbody = h('tbody');
        const table = h('div', { class: 'rg-table-wrap', style: { maxHeight: '260px', overflowY: 'auto', marginTop: '10px' } },
            h('table', { class: 'rg-table' }, h('thead', null, h('tr', null, h('th', null, '#'), h('th', null, 'Düzey'), h('th', null, 'Cevap'), h('th', null, 'Yön'), h('th', null, 'Protokol'))), tbody));
        const ans = RG.num({ label: 'Bulduğun eşik', unit: 'dB HL', value: '', min: -10, max: 120 });
        const fb = h('div', { class: 'rg-fb', hidden: true });
        root.append(
            h('div', { class: 'rg-row' },
                h('div', { class: 'rg-col' },
                    h('div', { class: 'rg-btns' }, freqSel.el, btn('Yeni hasta', reset)),
                    h('div', { class: 'rg-stats' }, lvlOut, resp),
                    h('div', { class: 'rg-btns' }, btn('−10 dB', () => adj(-10)), btn('−5 dB', () => adj(-5)), btn('+5 dB', () => adj(5)), btn('+10 dB', () => adj(10)), btn('+20 dB', () => adj(20))),
                    h('div', { class: 'rg-btns' }, present),
                    h('div', { class: 'rg-btns', style: { alignItems: 'flex-end' } }, h('div', { style: { width: '150px' } }, ans.el), btn('Eşiği kaydet', grade, 'rg-btn--primary')),
                    h('div', { class: 'rg-btns' }, btn('Bana göster (otomatik)', runAuto))),
                h('div', { class: 'rg-col' }, table, fb)));

        function reset() {
            if (auto) { clearInterval(auto); auto = null; }
            thr = RG.rand(0, 75, 5);
            level = 30; log = []; started = false;
            RG.clear(tbody);
            ans.set('');
            fb.hidden = true;
            resp.lastChild.textContent = '—';
            showLevel();
        }
        function showLevel() { lvlOut.lastChild.textContent = level + ' dB HL'; }
        function adj(d) { level = RG.clamp(level + d, -10, 120); showLevel(); }
        function hears(L) {
            const d = L - thr;
            const p = d >= 5 ? 0.98 : d === 0 ? 0.8 : d === -5 ? 0.12 : 0.02;
            return Math.random() < p;
        }
        function expected() {
            if (!log.length) return 30;
            const prev = log[log.length - 1];
            const anyYes = log.some(e => e.yes);
            if (prev.yes) return prev.level - 10;
            if (!anyYes) return prev.level === 30 && log.length === 1 ? 50 : prev.level + 20;
            return prev.level + 5;
        }
        function doPresent() {
            const exp = expected();
            const yes = hears(level);
            const prev = log[log.length - 1];
            const asc = !!(prev && !prev.yes && level > prev.level && log.some(e => e.yes));
            const entry = { level, yes, asc, ok: level === RG.clamp(exp, -10, 120), exp };
            log.push(entry);
            resp.lastChild.textContent = yes ? 'Butona bastı ✔' : 'Cevap yok';
            tbody.append(h('tr', null, h('td', null, String(log.length)), h('td', null, level + ' dB'), h('td', null, yes ? 'Var' : 'Yok'),
                h('td', null, asc ? 'artan ↑' : prev ? (level < prev.level ? 'azalan ↓' : '') : 'başlangıç'),
                h('td', null, entry.ok ? h('span', { class: 'rg-pill rg-pill--ok' }, 'uygun') : h('span', { class: 'rg-pill rg-pill--warn' }, 'beklenen ' + exp))));
            table.scrollTop = table.scrollHeight;
            ctx.mark();
            return entry;
        }
        function criterion(L) {
            const asc = log.filter(e => e.asc && e.level === L);
            return { yes: asc.filter(e => e.yes).length, n: asc.length };
        }
        function grade() {
            const v = ans.get();
            if (v == null) { RG.feedback(fb, 'warn', 'Önce bulduğun eşiği yaz.'); return; }
            const c = criterion(v);
            const dev = log.filter(e => !e.ok).length;
            const items = [
                h('li', null, 'Hastanın gerçek eşiği: ' + thr + ' dB HL. Senin cevabın: ' + v + ' dB HL (' + (Math.abs(v - thr) <= 5 ? 'kabul edilebilir, ±5 dB' : 'uzak') + ').'),
                h('li', null, v + ' dB HL\'de artan sunumlarda ' + c.yes + ' / ' + c.n + ' cevap ' + (c.yes >= 2 ? '→ "3\'te 2" ölçütü sağlanmış.' : '→ ölçüt henüz sağlanmamış (en az 2 artan cevap gerekir).')),
                h('li', null, 'Protokol: ' + log.length + ' sunum, ' + (dev ? dev + ' adım "10 azalt, 5 arttır" kuralının dışında.' : 'tüm adımlar kurala uygun.'))
            ];
            const good = Math.abs(v - thr) <= 5 && c.yes >= 2 && !dev;
            RG.feedback(fb, good ? 'ok' : 'warn', h('strong', null, good ? 'Çok iyi! ' : 'Değerlendirme: '), h('ul', null, items));
        }
        function runAuto() {
            reset();
            level = 30; showLevel();
            auto = setInterval(() => {
                const e = doPresent();
                const c = criterion(e.level);
                if (e.asc && e.yes && c.yes >= 2) {
                    clearInterval(auto); auto = null;
                    ans.set(e.level);
                    RG.feedback(fb, 'info', 'Artan sunumlarda ' + e.level + ' dB HL\'de 2 cevap alındı → eşik ' + e.level + ' dB HL. "Eşiği kaydet" ile değerlendir ya da "Yeni hasta" ile kendin dene.');
                    return;
                }
                level = RG.clamp(expected(), -10, 120); showLevel();
                if (log.length > 40) { clearInterval(auto); auto = null; }
            }, 650);
        }
        reset();
    };

    /* ================= 4. Diyapazon simülatörü ================= */
    const FORK = {
        'normal': { label: 'Normal işitme', weber: 0, rR: 'Pozitif', rL: 'Pozitif', sch: 'Normal' },
        'r-il': { label: 'Sağ iletim tipi kayıp', weber: 1, rR: 'Negatif', rL: 'Pozitif', sch: 'Sağda normal ya da uzamış' },
        'l-il': { label: 'Sol iletim tipi kayıp', weber: -1, rR: 'Pozitif', rL: 'Negatif', sch: 'Solda normal ya da uzamış' },
        'r-sn': { label: 'Sağ sensörinöral kayıp', weber: -1, rR: 'Pozitif', rL: 'Pozitif', sch: 'Sağda kısalmış' },
        'l-sn': { label: 'Sol sensörinöral kayıp', weber: 1, rR: 'Pozitif', rL: 'Pozitif', sch: 'Solda kısalmış' },
        'b-il': { label: 'Bilateral simetrik iletim tipi kayıp', weber: 0, rR: 'Negatif', rL: 'Negatif', sch: 'İki tarafta normal ya da uzamış' },
        'b-sn': { label: 'Bilateral simetrik sensörinöral kayıp', weber: 0, rR: 'Pozitif', rL: 'Pozitif', sch: 'İki tarafta kısalmış' },
        'r-total': { label: 'Sağda tek taraflı çok ileri sensörinöral kayıp', weber: -1, rR: 'Yalancı negatif', rL: 'Pozitif', sch: 'Sağda kısalmış' }
    };
    const FORK_WHY = {
        'normal': 'Weber ortada; Rinne iki tarafta pozitif (hava yolu kemik yolundan daha verimli).',
        'r-il': 'İletim tipi kayıpta ortam gürültüsü kötü kulağa ulaşmaz ve oklüzyon benzeri etkiyle kemik yolu sinyali o kulakta daha iyi duyulur: Weber sağa. Sağda KY > HY: Rinne negatif.',
        'l-il': 'Weber kötü (sol) kulağa gider; solda KY > HY: Rinne negatif.',
        'r-sn': 'Sağ koklea zayıf: kemik yoluyla verilen ses iyi kokleada (sol) duyulur. Rinne iki tarafta pozitiftir; sağda süre kısalmıştır.',
        'l-sn': 'Weber iyi (sağ) kulağa gider; Rinne pozitif.',
        'b-il': 'Simetrik kayıpta Weber ortada kalır; iki tarafta Rinne negatif.',
        'b-sn': 'Simetrik kayıpta Weber ortada; Rinne pozitif, Schwabach iki tarafta kısalmış.',
        'r-total': 'Sağ mastoide konan diyapazon kafatası üzerinden (IA ≈ 0 dB) sol kokleada duyulur; hasta "kemikte duyuyorum" der: yalancı Rinne negatif. Weber iyi kulağa (sola) gider.'
    };
    T.diyapazon = function (root, ctx) {
        let mode = 'gor';
        const modeSeg = RG.seg({ options: [{ value: 'gor', label: 'Kaybı seç, sonucu gör' }, { value: 'tahmin', label: 'Sonuçtan kaybı bul' }], value: 'gor', onChange: v => { mode = v; setup(); } });
        const sel = RG.select({ label: 'Durum', options: Object.keys(FORK).map(k => ({ value: k, label: FORK[k].label })), value: 'r-il', onChange: () => { show(sel.get(), true); ctx.mark(); } });
        const svg = s('svg', { class: 'rg-svg', viewBox: '0 0 300 200', role: 'img', 'aria-label': 'Weber testi' });
        const res = h('div');
        const quiz = h('div');
        root.append(h('div', { class: 'rg-btns' }, modeSeg.el), h('div', { class: 'rg-row', style: { marginTop: '12px' } },
            h('div', { class: 'rg-col', style: { maxWidth: '320px' } }, svg),
            h('div', { class: 'rg-col' }, sel.el, res, quiz)));
        function drawHead(weber) {
            RG.clear(svg);
            svg.append(s('ellipse', { cx: 150, cy: 110, rx: 62, ry: 74, fill: '#fef3c7', stroke: '#b45309', 'stroke-width': 1.5 }));
            svg.append(s('ellipse', { cx: 88, cy: 118, rx: 9, ry: 18, fill: '#fca5a5', stroke: '#dc2626' }));
            svg.append(s('ellipse', { cx: 212, cy: 118, rx: 9, ry: 18, fill: '#93c5fd', stroke: '#2563eb' }));
            svg.append(s('text', { x: 70, y: 160, 'font-size': 12, 'text-anchor': 'middle', fill: '#dc2626' }, 'Sağ'));
            svg.append(s('text', { x: 230, y: 160, 'font-size': 12, 'text-anchor': 'middle', fill: '#2563eb' }, 'Sol'));
            svg.append(s('rect', { x: 146, y: 14, width: 8, height: 26, fill: '#64748b' }));
            svg.append(s('rect', { x: 140, y: 38, width: 20, height: 8, rx: 2, fill: '#475569' }));
            svg.append(s('text', { x: 150, y: 66, 'font-size': 11, 'text-anchor': 'middle', fill: '#475569' }, 'Weber: alın'));
            const tx = weber === 0 ? 150 : weber > 0 ? 96 : 204;
            if (weber == null) return;
            svg.append(s('defs', null, s('marker', { id: 'rg-arr', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#0f766e' }))));
            if (weber === 0) svg.append(s('text', { x: 150, y: 116, 'font-size': 13, 'text-anchor': 'middle', fill: '#0f766e', 'font-weight': 700 }, 'Ortada ♪'));
            else svg.append(s('line', { x1: 150, y1: 96, x2: tx, y2: 116, stroke: '#0f766e', 'stroke-width': 3, 'marker-end': 'url(#rg-arr)' }));
        }
        function table(k) {
            const d = FORK[k];
            return h('div', { class: 'rg-table-wrap' }, h('table', { class: 'rg-table' }, h('tbody', null,
                h('tr', null, h('th', null, 'Weber'), h('td', null, d.weber === 0 ? 'Ortada' : d.weber > 0 ? 'Sağa lateralize' : 'Sola lateralize')),
                h('tr', null, h('th', null, 'Rinne (sağ)'), h('td', null, d.rR)),
                h('tr', null, h('th', null, 'Rinne (sol)'), h('td', null, d.rL)),
                h('tr', null, h('th', null, 'Schwabach'), h('td', null, d.sch)))));
        }
        function show(k, why) {
            drawHead(FORK[k].weber);
            RG.clear(res).append(table(k));
            if (why) res.append(h('div', { class: 'rg-fb rg-fb--info' }, h('i', { class: 'fa-solid fa-circle-info' }), h('div', null, FORK_WHY[k])));
        }
        function newQ() {
            const k = RG.pick(Object.keys(FORK));
            show(k, false);
            const fb = h('div', { class: 'rg-fb', hidden: true });
            const wrap = h('div', { class: 'rg-choices' });
            Object.keys(FORK).forEach(o => {
                const b = h('button', { type: 'button', class: 'rg-chip' }, FORK[o].label);
                b.addEventListener('click', () => {
                    const same = JSON.stringify(Object.assign({}, FORK[o], { label: '' })) === JSON.stringify(Object.assign({}, FORK[k], { label: '' }));
                    wrap.querySelectorAll('button').forEach(x => { x.disabled = true; });
                    b.classList.add(same ? 'is-right' : 'is-wrong');
                    wrap.children[Object.keys(FORK).indexOf(k)].classList.add('is-right');
                    RG.feedback(fb, same ? 'ok' : 'bad', h('strong', null, same ? 'Doğru. ' : 'Yanlış. '), FORK_WHY[k]);
                    ctx.mark();
                });
                wrap.append(b);
            });
            RG.clear(quiz).append(h('p', { class: 'rg-q' }, 'Bu sonuçlar hangi durumla uyumlu?'), wrap, fb,
                h('div', { class: 'rg-btns' }, h('button', { type: 'button', class: 'rg-btn rg-btn--sm', onclick: newQ }, 'Yeni soru')));
        }
        function setup() {
            sel.el.hidden = mode !== 'gor';
            RG.clear(quiz);
            if (mode === 'gor') show(sel.get(), true); else newQ();
        }
        setup();
    };

    /* ================= 5. PI-PB fonksiyonu ================= */
    const PIPB = {
        'Normal': { srt: 10, pts: [[20, 40], [30, 80], [40, 96], [50, 100], [60, 100], [70, 100], [80, 98]] },
        'İletim tipi': { srt: 45, pts: [[50, 30], [60, 70], [70, 92], [80, 98], [90, 100], [100, 98]] },
        'Koklear': { srt: 50, pts: [[60, 40], [70, 64], [80, 76], [90, 80], [100, 78]] },
        'Retrokoklear': { srt: 40, pts: [[50, 36], [60, 60], [70, 72], [80, 56], [90, 40], [100, 32]] }
    };
    T.pipb = function (root, ctx) {
        let pts = PIPB['Koklear'].pts.map(p => p.slice());
        const W = 560, H = 300, ml = 46, mr = 16, mt = 16, mb = 40;
        const svg = s('svg', { class: 'rg-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'PI-PB fonksiyonu' });
        const prof = RG.seg({ options: Object.keys(PIPB).map(k => ({ value: k, label: k })), value: 'Koklear', onChange: v => { pts = PIPB[v].pts.map(p => p.slice()); buildInputs(); draw(); ctx.mark(); }, small: true });
        const inputs = h('div', { class: 'rg-numgrid' });
        const stats = h('div', { class: 'rg-stats' });
        const fb = h('div', { class: 'rg-fb' });
        root.append(h('div', { class: 'rg-btns' }, prof.el), h('div', { class: 'rg-row', style: { marginTop: '10px' } },
            h('div', { class: 'rg-col', style: { flexBasis: '380px' } }, svg),
            h('div', { class: 'rg-col' }, h('p', { class: 'rg-q', style: { marginTop: 0 } }, 'Skorlar (%) — değiştirebilirsin'), inputs, stats, fb)));
        function buildInputs() {
            RG.clear(inputs);
            pts.forEach((p, i) => {
                const n = RG.num({ label: p[0] + ' dB HL', unit: '%', value: p[1], min: 0, max: 100, step: 4, onInput: () => { const v = n.get(); if (v != null) { pts[i][1] = RG.clamp(v, 0, 100); draw(); } } });
                inputs.append(n.el);
            });
        }
        function draw() {
            const x = l => ml + (W - ml - mr) * l / 110, y = v => mt + (H - mt - mb) * (1 - v / 100);
            RG.clear(svg);
            for (let v = 0; v <= 100; v += 20) {
                svg.append(s('line', { x1: ml, x2: W - mr, y1: y(v), y2: y(v), stroke: '#e2e8f0' }));
                svg.append(s('text', { x: ml - 6, y: y(v) + 4, 'font-size': 11, 'text-anchor': 'end', fill: '#64748b' }, '%' + v));
            }
            for (let l = 0; l <= 110; l += 10) svg.append(s('text', { x: x(l), y: H - 22, 'font-size': 11, 'text-anchor': 'middle', fill: '#64748b' }, String(l)));
            svg.append(s('text', { x: (W + ml) / 2, y: H - 4, 'font-size': 11, 'text-anchor': 'middle', fill: '#334155' }, 'Sunum düzeyi (dB HL)'));
            svg.append(s('polyline', { points: pts.map(p => x(p[0]) + ',' + y(p[1])).join(' '), fill: 'none', stroke: '#1d4ed8', 'stroke-width': 2 }));
            let iMax = 0;
            pts.forEach((p, i) => { if (p[1] > pts[iMax][1]) iMax = i; });
            const after = pts.slice(iMax + 1);
            let min = null;
            after.forEach(p => { if (!min || p[1] < min[1]) min = p; });
            pts.forEach((p, i) => svg.append(s('circle', { cx: x(p[0]), cy: y(p[1]), r: i === iMax ? 7 : 5, fill: i === iMax ? '#15803d' : (min && p === min ? '#b91c1c' : '#1d4ed8') })));
            const max = pts[iMax][1];
            const ri = min && max > 0 ? (max - min[1]) / max : 0;
            RG.clear(stats).append(stat('PB-max', '%' + max + ' (' + pts[iMax][0] + ' dB HL)'), stat('PB-min (sonrası)', min ? '%' + min[1] + ' (' + min[0] + ' dB HL)' : '—'), stat('Rollover indeksi', RG.fmt(ri, 2)));
            const retro = ri > 0.4;
            RG.feedback(fb, retro ? 'bad' : 'ok', h('strong', null, retro ? 'Rollover var. ' : 'Belirgin rollover yok. '),
                'RI = (' + max + ' − ' + (min ? min[1] : max) + ') / ' + max + ' = ' + RG.fmt(ri, 2) + (retro ? ' > 0,40 → retrokoklear patoloji lehine; ileri tetkik düşünülmeli.' : ' ≤ 0,40.') +
                (max < 50 ? ' PB-max çok düşük: ileri koklear ya da retrokoklear patoloji olabilir.' : ''));
        }
        buildInputs(); draw();
    };

    /* ================= 5. Çapraz kontrol ve dinamik alan ================= */
    T.konusmapanel = function (root, ctx) {
        const PRE = {
            'Normal': [10, 10, 15, 10, 100],
            'Koklear (recruitment)': [50, 55, 60, 55, 100],
            'Fonksiyonel kayıp şüphesi': [60, 65, 65, 30, 110],
            'Santral/dil sorunu': [20, 20, 25, 40, 100]
        };
        const f5 = RG.num({ label: '500 Hz', unit: 'dB HL', value: 50, onInput: calc });
        const f1 = RG.num({ label: '1000 Hz', unit: 'dB HL', value: 55, onInput: calc });
        const f2 = RG.num({ label: '2000 Hz', unit: 'dB HL', value: 60, onInput: calc });
        const srt = RG.num({ label: 'SRT (KAE)', unit: 'dB HL', value: 55, onInput: calc });
        const ucl = RG.num({ label: 'UCL', unit: 'dB HL', value: 100, onInput: calc });
        const sel = RG.select({ label: 'Örnek', options: Object.keys(PRE).map(k => ({ value: k, label: k })), value: 'Koklear (recruitment)', onChange: v => { [f5, f1, f2, srt, ucl].forEach((n, i) => n.set(PRE[v][i])); calc(); ctx.mark(); } });
        const stats = h('div', { class: 'rg-stats' });
        const bar = s('svg', { class: 'rg-svg', viewBox: '0 0 600 120', role: 'img', 'aria-label': 'Dinamik alan' });
        const fb = h('div', { class: 'rg-fb' });
        root.append(h('div', { class: 'rg-btns' }, sel.el), h('div', { class: 'rg-numgrid', style: { marginTop: '10px' } }, f5.el, f1.el, f2.el, srt.el, ucl.el), stats, h('div', { style: { marginTop: '10px' } }, bar), fb);
        function calc() {
            const v = [f5, f1, f2, srt, ucl].map(n => n.get());
            if (v.some(n => n == null)) return;
            const pta = (v[0] + v[1] + v[2]) / 3, diff = v[3] - pta, dr = v[4] - v[3];
            RG.clear(stats).append(stat('SSO', RG.fmt(pta, 1) + ' dB HL'), stat('SRT − SSO', (diff >= 0 ? '+' : '') + RG.fmt(diff, 1) + ' dB'), stat('Dinamik alan', dr + ' dB'),
                stat('MCL (tahmini)', (v[3] + 40) + '–' + Math.min(v[4], v[3] + 50) + ' dB HL'), stat('KAS sunumu', (v[3] + 30) + ' / ' + (v[3] + 40) + ' dB HL'));
            RG.clear(bar);
            const x = l => 20 + 560 * (l + 10) / 130;
            bar.append(s('rect', { x: 20, y: 40, width: 560, height: 20, rx: 4, fill: '#f1f5f9' }));
            bar.append(s('rect', { x: x(v[3]), y: 40, width: Math.max(0, x(v[4]) - x(v[3])), height: 20, fill: dr < 50 ? '#fcd34d' : '#86efac' }));
            bar.append(s('rect', { x: x(v[3] + 40), y: 36, width: Math.max(0, x(Math.min(v[4], v[3] + 50)) - x(v[3] + 40)), height: 28, fill: '#1d4ed8', opacity: 0.35 }));
            [[v[3], 'SRT'], [v[4], 'UCL']].forEach(([l, t]) => {
                bar.append(s('line', { x1: x(l), x2: x(l), y1: 30, y2: 70, stroke: '#0f172a', 'stroke-width': 2 }));
                bar.append(s('text', { x: x(l), y: 24, 'font-size': 11, 'text-anchor': 'middle', fill: '#0f172a' }, t + ' ' + l));
            });
            bar.append(s('text', { x: x(v[3] + 45), y: 84, 'font-size': 10, 'text-anchor': 'middle', fill: '#1e3a8a' }, 'MCL'));
            for (let l = 0; l <= 120; l += 20) bar.append(s('text', { x: x(l), y: 108, 'font-size': 10, 'text-anchor': 'middle', fill: '#64748b' }, String(l)));
            const items = [];
            if (Math.abs(diff) <= 10) items.push(h('li', null, 'SRT ile SSO uyumlu (±10 dB): eşikler güvenilir.'));
            else if (diff < -10) items.push(h('li', null, 'SRT, SSO\'dan belirgin iyi: abartılı yanıt (fonksiyonel kayıp) ya da test hatası. Yeniden talimat ver, objektif testlerle (OAE, refleks) doğrula.'));
            else items.push(h('li', null, 'SRT, SSO\'dan belirgin kötü: santral işlemleme, dil sorunu ya da kelimelere yabancılık olabilir.'));
            items.push(h('li', null, dr < 50 ? 'Dinamik alan dar (' + dr + ' dB): koklear kayıpta recruitment ile uyumlu; cihazın maksimum çıkışı dikkatle ayarlanmalı.' : 'Dinamik alan geniş (' + dr + ' dB).'));
            RG.feedback(fb, Math.abs(diff) > 10 || dr < 50 ? 'warn' : 'ok', h('ul', null, items));
        }
        calc();
    };

    /* ================= 6. Pediatrik yöntem seçici ================= */
    const PED = [
        { max: 6, name: 'Davranışsal gözlem odyometrisi (DGO / BOA)', cevap: 'Refleksif: Moro (≥ 65 dB HL), göz kırpma, emmenin değişmesi, ağlarken susma', pek: 'Yok', trans: 'Serbest saha (kulağa özgü değil)', not: 'Eşik değil, minimal cevap seviyesi (MRL). Habituasyon hızlıdır; mutlaka objektif testlerle (OAE, ABR) desteklenir.' },
        { max: 30, name: 'Görsel pekiştireçli odyometri (GPO / VRA)', cevap: 'Sese doğru baş çevirme', pek: 'Görsel (ışıklı/hareketli oyuncak); klasik şartlandırma', trans: 'Serbest saha, insert kulaklık (kulağa özgü)', not: 'İkinci uygulayıcı dikkati merkezde tutar. 15–20 dakikada ilgi azalabilir; önce 500 ve 2000 Hz.' },
        { max: 72, name: 'Şartlı oyun odyometrisi (ŞOO / CPA)', cevap: 'Oyun görevi: küpü kovaya atmak, halka geçirmek', pek: 'Sosyal (övgü); operant şartlandırma', trans: 'Kulaklık / insert, kemik vibratörü', not: 'Geleneksel odyometriye en yakın eşikleri verir; 10 azalt 5 arttır uygulanır.' },
        { max: 999, name: 'Geleneksel odyometri', cevap: 'Butona basma / el kaldırma', pek: 'Gerekmez', trans: 'Kulaklık, insert, kemik vibratörü', not: 'Yetişkin protokolü (Hughson-Westlake) uygulanır.' }
    ];
    const PED_CASES = [
        { t: '3 aylık bebek; sese irkiliyor, baş kontrolü henüz gelişmemiş.', a: 'DGO', w: '0–6 ay: refleksif cevaplar gözlenir (DGO).' },
        { t: '14 aylık; sese başını çeviriyor, ışıklı oyuncağı izliyor.', a: 'GPO', w: 'Baş çevirme becerisi var: GPO.' },
        { t: '3,5 yaşında; işbirliğine açık, oyun oynamayı seviyor.', a: 'ŞOO', w: '30 ay–5/6 yaş: şartlı oyun odyometrisi.' },
        { t: '8 yaşında; okula gidiyor, talimatları anlıyor.', a: 'Geleneksel', w: '6 yaş ve üstü: geleneksel odyometri.' },
        { t: 'Kronolojik yaşı 4, gelişimsel yaşı yaklaşık 18 ay.', a: 'GPO', w: 'Yöntem gelişimsel yaşa göre seçilir: 18 ay → GPO.' },
        { t: '6 yaşında; ileri gelişimsel gerilik, övgüye yanıt vermiyor ama yiyecekle motive oluyor.', a: 'TROCA', w: 'Somut ödül gerektiren durumlarda TROCA.' },
        { t: '3 yaşında; oyun odyometrisine katılmıyor, ama sese başını çeviriyor.', a: 'GPO', w: 'CPA\'ya koopere olmayan 3 yaşındakinde GPO\'ya dönülür.' }
    ];
    T.pediatrik = function (root, ctx) {
        const age = RG.slider({ label: 'Gelişimsel yaş', min: 0, max: 96, value: 12, format: v => v < 24 ? v + ' ay' : RG.fmt(v / 12, 1) + ' yaş (' + v + ' ay)', onInput: show });
        const card = h('div', { class: 'rg-card', style: { marginTop: '10px' } });
        const quiz = h('div');
        root.append(h('div', { class: 'rg-controls' }, age.el), card, h('h4', { class: 'rg-q' }, 'Kısa vakalar: hangi yöntem?'), quiz);
        function show() {
            const a = age.get();
            const m = PED.find(p => a < p.max) || PED[3];
            RG.clear(card).append(h('h3', null, h('i', { class: 'fa-solid fa-child' }), ' ' + m.name),
                h('div', { class: 'rg-table-wrap' }, h('table', { class: 'rg-table' }, h('tbody', null,
                    h('tr', null, h('th', null, 'Cevap'), h('td', null, m.cevap)),
                    h('tr', null, h('th', null, 'Pekiştireç'), h('td', null, m.pek)),
                    h('tr', null, h('th', null, 'Uyaran / transdüser'), h('td', null, m.trans))))),
                h('p', { class: 'rg-key' }, m.not));
        }
        let i = 0, ok = 0;
        const order = RG.shuffle(PED_CASES);
        function next() {
            const c = order[i % order.length];
            const fb = h('div', { class: 'rg-fb', hidden: true });
            const wrap = h('div', { class: 'rg-choices' });
            ['DGO', 'GPO', 'ŞOO', 'Geleneksel', 'TROCA'].forEach(o => {
                const b = h('button', { type: 'button', class: 'rg-chip' }, o);
                b.addEventListener('click', () => {
                    wrap.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.textContent === c.a) x.classList.add('is-right'); });
                    const right = o === c.a;
                    if (right) ok++;
                    if (!right) b.classList.add('is-wrong');
                    RG.feedback(fb, right ? 'ok' : 'bad', h('strong', null, right ? 'Doğru. ' : 'Yanlış. '), c.w, ' (' + ok + ' / ' + (i + 1) + ')');
                    nb.hidden = false;
                    ctx.mark();
                });
                wrap.append(b);
            });
            const nb = h('button', { type: 'button', class: 'rg-btn rg-btn--sm', hidden: true, onclick: () => { i++; next(); } }, 'Sonraki vaka');
            RG.clear(quiz).append(h('p', null, h('strong', null, 'Vaka ' + (i % order.length + 1) + ': '), c.t), wrap, fb, h('div', { class: 'rg-btns' }, nb));
        }
        show(); next();
        age.input.addEventListener('change', ctx.mark);
    };
})();
