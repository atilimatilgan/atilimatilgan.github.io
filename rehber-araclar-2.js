/* Temel Odyoloji rehberi: etkileşimli araçlar (7–10. bölümler). */
(function () {
    'use strict';
    const RG = window.RG;
    const { h, s } = RG;
    const T = RG.tools;
    const stat = (label, value) => h('div', { class: 'rg-stat' }, h('small', null, label), h('strong', null, value));
    const pill = (txt, kind) => h('span', { class: 'rg-pill' + (kind ? ' rg-pill--' + kind : '') }, txt);

    /* ================= 7. Maskeleme hesap kartı ================= */
    const OE = { supra: { 250: 15, 500: 15, 1000: 10, 2000: 0, 4000: 0 }, insert: { 250: 10, 500: 0, 1000: 0, 2000: 0, 4000: 0 } };
    T.maskehesap = function (root, ctx) {
        const PRE = {
            'Tek taraflı SN kayıp': { tr: 'supra', f: 1000, tkh: 70, tkk: 65, tekh: 10, tekk: 5 },
            'Tek taraflı iletim kaybı': { tr: 'supra', f: 500, tkh: 55, tkk: 10, tekh: 10, tekk: 5 },
            'Maskeleme ikilemi': { tr: 'supra', f: 1000, tkh: 50, tkk: 15, tekh: 55, tekk: 20 },
            'Maske gerekmez': { tr: 'insert', f: 2000, tkh: 45, tkk: 40, tekh: 15, tekk: 10 }
        };
        const tr = RG.seg({ options: [{ value: 'supra', label: 'Kulak üstü (IA 40)' }, { value: 'insert', label: 'İnsert (IA 50)' }], value: 'supra', onChange: calc, small: true });
        const fr = RG.seg({ options: [250, 500, 1000, 2000, 4000].map(f => ({ value: f, label: f + ' Hz' })), value: 1000, onChange: calc, small: true });
        const tkh = RG.num({ label: 'TK hava yolu', unit: 'dB HL', value: 70, onInput: calc });
        const tkk = RG.num({ label: 'TK kemik yolu (maskesiz)', unit: 'dB HL', value: 65, onInput: calc });
        const tekh = RG.num({ label: 'TEK hava yolu', unit: 'dB HL', value: 10, onInput: calc });
        const tekk = RG.num({ label: 'TEK kemik yolu', unit: 'dB HL', value: 5, onInput: calc });
        const sel = RG.select({ label: 'Örnek', options: [{ value: '', label: 'Seç…' }].concat(Object.keys(PRE).map(k => ({ value: k, label: k }))), onChange: v => {
            if (!v) return;
            const p = PRE[v];
            tr.set(p.tr); fr.set(p.f); tkh.set(p.tkh); tkk.set(p.tkk); tekh.set(p.tekh); tekk.set(p.tekk);
            calc(); ctx.mark();
        } });
        const out = h('ol', { class: 'rg-steps-list', style: { marginTop: '12px' } });
        const fb = h('div', { class: 'rg-fb' });
        root.append(h('div', { class: 'rg-btns' }, tr.el, fr.el, sel.el),
            h('div', { class: 'rg-numgrid', style: { marginTop: '10px' } }, tkh.el, tkk.el, tekh.el, tekk.el),
            h('p', { class: 'rg-hint' }, 'TK: test kulağı, TEK: test edilmeyen kulak. Maskeleme gürültüsü TEK\'e verilir.'),
            out, fb,
            h('div', { class: 'rg-applinks', style: { marginTop: '12px' } },
                h('a', { class: 'rg-applink', href: 'app-masking-tr.html' }, h('i', { class: 'fa-solid fa-headphones' }), h('span', null, h('strong', null, 'Maskeleme Karar Laboratuvarı'), 'Kararı odyogramlar üzerinde çalış')),
                h('a', { class: 'rg-applink', href: 'app-plateau-tr.html' }, h('i', { class: 'fa-solid fa-sliders' }), h('span', null, h('strong', null, 'Maske Uygulaması'), 'Plato yöntemini adım adım uygula'))));
        function calc() {
            const v = [tkh, tkk, tekh, tekk].map(n => n.get());
            if (v.some(x => x == null)) return;
            const [a, b, c, d] = v;
            const ia = tr.get() === 'supra' ? 40 : 50;
            const f = fr.get();
            const tekCond = c - d > 10;
            const oe = tekCond ? 0 : OE[tr.get()][f];
            const needAC = a - d >= ia;
            const needBC = a - b > 10;
            const mbsAC = c + 10, mbsBC = c + 10 + oe;
            const mmax = b + ia;
            RG.clear(out).append(
                h('li', null, h('strong', null, 'Hava yolu maskesi: '), 'TK HY − TEK KY = ' + a + ' − ' + d + ' = ' + (a - d) + ' dB ' + (needAC ? '≥ ' : '< ') + ia + ' (IA) → ', needAC ? pill('gerekir', 'warn') : pill('gerekmez', 'ok')),
                h('li', null, h('strong', null, 'Kemik yolu maskesi: '), 'TK HY − TK KY = ' + a + ' − ' + b + ' = ' + (a - b) + ' dB ' + (needBC ? '> 10' : '≤ 10') + ' → ', needBC ? pill('gerekir', 'warn') : pill('gerekmez', 'ok')),
                h('li', null, h('strong', null, 'Oklüzyon etkisi: '), tekCond ? 'TEK\'te hava–kemik aralığı > 10 dB (iletim tipi) → OE = 0 dB.' : (tr.get() === 'supra' ? 'Kulak üstü' : 'İnsert') + ', ' + f + ' Hz → OE = ' + oe + ' dB.'),
                h('li', null, h('strong', null, 'Başlangıç (MBS): '), 'HY = TEK HY + 10 = ' + mbsAC + ' dB EM; KY = TEK HY + 10 + OE = ' + mbsBC + ' dB EM.'),
                h('li', null, h('strong', null, 'Aşırı maske sınırı: '), 'Mmaks = TK KY + IA = ' + b + ' + ' + ia + ' = ' + mmax + ' dB EM.')
            );
            const used = needBC ? mbsBC : mbsAC;
            if (!needAC && !needBC) RG.feedback(fb, 'ok', 'Bu frekansta maskeleme gerekmiyor.');
            else if (used >= mmax) RG.feedback(fb, 'bad', h('strong', null, 'Maskeleme ikilemi: '), 'başlangıç düzeyi (' + used + ') aşırı maske sınırına (' + mmax + ') ulaşıyor. İnsert kulaklık, düşük başlangıç ve küçük adımlar ya da SAL testi düşünülmeli.');
            else if (mmax - used < 20) RG.feedback(fb, 'warn', h('strong', null, 'Dar aralık: '), 'MBS ile Mmaks arasında yalnızca ' + (mmax - used) + ' dB var; 15–20 dB\'lik plato görmek zor olabilir.');
            else RG.feedback(fb, 'info', 'Plato yöntemine ' + used + ' dB EM ile başla; gürültüyü 5 dB adımlarla artır. Güvenli aralık: ' + used + '–' + mmax + ' dB EM.');
            ctx.mark();
        }
        calc();
    };

    /* ================= 8. Timpanogram atölyesi ================= */
    const TYMP_PRE = {
        'Normal': { ytm: 0.7, tpp: -10, vec: 1.2, tw: 80 },
        'Otoskleroz': { ytm: 0.2, tpp: -5, vec: 1.2, tw: 70 },
        'Kemikçik kopukluğu': { ytm: 2.2, tpp: 0, vec: 1.3, tw: 70 },
        'Efüzyon': { ytm: 0.04, tpp: -150, vec: 0.9, tw: 300 },
        'Perforasyon / tüp': { ytm: 0.02, tpp: 0, vec: 4.5, tw: 300 },
        'Buşon / prob duvarda': { ytm: 0.02, tpp: 0, vec: 0.3, tw: 300 },
        'Östaki disfonksiyonu': { ytm: 0.6, tpp: -220, vec: 1.1, tw: 120 }
    };
    function tympType(p) {
        if (p.ytm < 0.1) {
            const sub = p.vec > 2.0 ? 'Kulak yolu hacmi yüksek: perforasyon ya da açık ventilasyon tüpü.' : p.vec < 0.6 ? 'Kulak yolu hacmi düşük: buşon ya da prob ucu kanal duvarına dayanmış olabilir; otoskopi ve probu kontrol et.' : 'Kulak yolu hacmi normal: orta kulakta sıvı (efüzyon).';
            return { type: 'B', text: 'Tepe yok (düz eğri). ' + sub };
        }
        if (p.tpp < -100) return { type: 'C', text: 'Tepe basıncı −100 daPa\'dan daha negatif: orta kulakta negatif basınç, Östaki disfonksiyonu.' };
        if (p.ytm < 0.3) return { type: 'As', text: 'Tepe basıncı normal, statik admitans düşük: sertleşmiş sistem (otoskleroz, zar kalınlaşması/timpanoskleroz).' };
        if (p.ytm > 1.7) return { type: 'Ad', text: 'Tepe basıncı normal, statik admitans yüksek: aşırı esnek sistem (kemikçik zincir kopukluğu, zar incelmesi).' };
        return { type: 'A', text: 'Tüm parametreler normal sınırlarda: normal orta kulak fonksiyonu.' };
    }
    T.timpanogram = function (root, ctx) {
        let mode = 'kesfet', hidden = null;
        const W = 560, H = 300, ml = 44, mr = 14, mt = 14, mb = 40;
        const svg = s('svg', { class: 'rg-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Timpanogram' });
        const ytm = RG.slider({ label: 'Statik admitans (Ytm)', min: 0, max: 2.5, step: 0.05, value: 0.7, format: v => RG.fmt(v, 2) + ' mmho', onInput: draw });
        const tpp = RG.slider({ label: 'Tepe basıncı (TPP)', min: -400, max: 100, step: 5, value: -10, format: v => v + ' daPa', onInput: draw });
        const vec = RG.slider({ label: 'Kulak yolu hacmi (Vec)', min: 0.2, max: 5, step: 0.1, value: 1.2, format: v => RG.fmt(v, 1) + ' ml', onInput: draw });
        const tw = RG.slider({ label: 'Timpanometrik genişlik (TW)', min: 50, max: 300, step: 5, value: 80, format: v => v + ' daPa', onInput: draw });
        const presetSel = RG.select({ label: 'Hazır vaka', options: [{ value: '', label: 'Seç…' }].concat(Object.keys(TYMP_PRE).map(k => ({ value: k, label: k }))), onChange: v => { if (v) setP(TYMP_PRE[v]); ctx.mark(); } });
        const modeSeg = RG.seg({ options: [{ value: 'kesfet', label: 'Keşfet' }, { value: 'bul', label: 'Tipi bul' }], value: 'kesfet', onChange: v => { mode = v; setup(); } });
        const ctl = h('div', { class: 'rg-controls' }, ytm.el, tpp.el, vec.el, tw.el);
        const stats = h('div', { class: 'rg-stats' });
        const fb = h('div', { class: 'rg-fb' });
        const quiz = h('div');
        root.append(h('div', { class: 'rg-btns' }, modeSeg.el, presetSel.el), h('div', { class: 'rg-row', style: { marginTop: '12px' } },
            h('div', { class: 'rg-col', style: { flexBasis: '380px' } }, svg, h('p', { class: 'rg-hint' }, 'Gri kutu: yetişkin normal aralığı (TPP −100…+50 daPa, Ytm 0,30–1,70 mmho).')),
            h('div', { class: 'rg-col' }, ctl, stats, fb, quiz)));
        function setP(p) { ytm.set(p.ytm); tpp.set(p.tpp); vec.set(p.vec); tw.set(p.tw); draw(); }
        function cur() { return hidden || { ytm: ytm.get(), tpp: tpp.get(), vec: vec.get(), tw: tw.get() }; }
        function draw() {
            const p = cur();
            const x = v => ml + (W - ml - mr) * (v + 400) / 600, y = v => mt + (H - mt - mb) * (1 - v / 2.5);
            RG.clear(svg);
            svg.append(s('rect', { x: x(-100), y: y(1.7), width: x(50) - x(-100), height: y(0.3) - y(1.7), fill: '#e2e8f0', opacity: 0.7 }));
            for (let v = 0; v <= 2.5; v += 0.5) {
                svg.append(s('line', { x1: ml, x2: W - mr, y1: y(v), y2: y(v), stroke: '#eef2f7' }));
                svg.append(s('text', { x: ml - 6, y: y(v) + 4, 'font-size': 11, 'text-anchor': 'end', fill: '#64748b' }, RG.fmt(v, 1)));
            }
            for (let v = -400; v <= 200; v += 100) {
                svg.append(s('line', { x1: x(v), x2: x(v), y1: mt, y2: H - mb, stroke: v === 0 ? '#cbd5e1' : '#eef2f7' }));
                svg.append(s('text', { x: x(v), y: H - mb + 16, 'font-size': 11, 'text-anchor': 'middle', fill: '#64748b' }, String(v)));
            }
            svg.append(s('text', { x: (W + ml) / 2, y: H - 4, 'font-size': 11, 'text-anchor': 'middle', fill: '#334155' }, 'Kulak yolu basıncı (daPa)'));
            svg.append(s('text', { x: 4, y: mt + 8, 'font-size': 10, fill: '#64748b' }, 'mmho'));
            const sig = p.tw / 2.3548;
            let d = '';
            for (let v = -400; v <= 200; v += 4) {
                const yy = p.ytm * Math.exp(-((v - p.tpp) ** 2) / (2 * sig * sig));
                d += (v === -400 ? 'M' : 'L') + x(v).toFixed(1) + ',' + y(yy).toFixed(1);
            }
            svg.append(s('path', { d, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 2.5 }));
            if (p.ytm >= 0.1) {
                svg.append(s('circle', { cx: x(p.tpp), cy: y(p.ytm), r: 4, fill: '#1d4ed8' }));
                const half = p.ytm / 2;
                svg.append(s('line', { x1: x(p.tpp - p.tw / 2), x2: x(p.tpp + p.tw / 2), y1: y(half), y2: y(half), stroke: '#b45309', 'stroke-dasharray': '3 3' }));
            }
            const t = tympType(p);
            if (mode === 'kesfet') {
                RG.clear(stats).append(stat('Ytm', RG.fmt(p.ytm, 2) + ' mmho'), stat('TPP', p.tpp + ' daPa'), stat('Vec', RG.fmt(p.vec, 1) + ' ml'), stat('TW', p.ytm < 0.1 ? '—' : p.tw + ' daPa'), stat('Tip', t.type));
                RG.feedback(fb, t.type === 'A' ? 'ok' : 'warn', h('strong', null, 'Tip ' + t.type + ': '), t.text + (p.ytm >= 0.1 && p.tw > 114 ? ' TW geniş (> 114 daPa): orta kulakta sıvı olasılığını artırır.' : ''));
            }
        }
        let score = { ok: 0, n: 0 };
        function newQ() {
            const k = RG.pick(Object.keys(TYMP_PRE));
            const b = TYMP_PRE[k];
            hidden = { ytm: Math.max(0.01, b.ytm * (b.ytm < 0.1 ? 1 : RG.pick([0.85, 1, 1.15]))), tpp: b.tpp + RG.pick([-10, 0, 10]), vec: Math.max(0.2, b.vec + RG.pick([-0.1, 0, 0.1])), tw: b.tw };
            if (hidden.ytm >= 0.1 && hidden.ytm < 0.3 && k !== 'Otoskleroz') hidden.ytm = 0.35;
            draw();
            const t = tympType(hidden);
            RG.clear(stats).append(stat('Ytm', RG.fmt(hidden.ytm, 2) + ' mmho'), stat('TPP', hidden.ytm < 0.1 ? 'tepe yok' : hidden.tpp + ' daPa'), stat('Vec', RG.fmt(hidden.vec, 1) + ' ml'));
            fb.hidden = true;
            const res = h('div', { class: 'rg-fb', hidden: true });
            const wrap = h('div', { class: 'rg-choices' });
            ['A', 'As', 'Ad', 'B', 'C'].forEach(o => {
                const bt = h('button', { type: 'button', class: 'rg-chip' }, 'Tip ' + o);
                bt.addEventListener('click', () => {
                    const right = o === t.type;
                    score.n++; if (right) score.ok++;
                    wrap.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.textContent === 'Tip ' + t.type) x.classList.add('is-right'); });
                    if (!right) bt.classList.add('is-wrong');
                    RG.feedback(res, right ? 'ok' : 'bad', h('strong', null, (right ? 'Doğru. ' : 'Yanlış. ') + 'Tip ' + t.type + ': '), t.text, ' (' + score.ok + ' / ' + score.n + ')');
                    ctx.mark();
                });
                wrap.append(bt);
            });
            RG.clear(quiz).append(h('p', { class: 'rg-q' }, 'Bu timpanogramın tipi nedir?'), wrap, res, h('div', { class: 'rg-btns' }, h('button', { type: 'button', class: 'rg-btn rg-btn--sm', onclick: newQ }, 'Yeni timpanogram')));
        }
        function setup() {
            ctl.hidden = mode !== 'kesfet';
            presetSel.el.hidden = mode !== 'kesfet';
            RG.clear(quiz);
            if (mode === 'kesfet') { hidden = null; fb.hidden = false; draw(); }
            else newQ();
        }
        setup();
        [ytm, tpp, vec, tw].forEach(o => o.input.addEventListener('change', ctx.mark));
    };

    /* ================= 8. Akustik refleks yolu laboratuvarı ================= */
    const SIDE = { R: 'Sağ', L: 'Sol' };
    const other = x => (x === 'R' ? 'L' : 'R');
    const LESIONS = [
        { id: 'none', label: 'Lezyon yok (normal)', nodes: [] },
        { id: 'OK-R', label: 'Sağ orta kulak (iletim tipi)', nodes: ['R.OK'] },
        { id: 'OK-L', label: 'Sol orta kulak (iletim tipi)', nodes: ['L.OK'] },
        { id: 'KOK-R', label: 'Sağ koklea (koklear kayıp)', nodes: ['R.KOK'] },
        { id: 'KOK-L', label: 'Sol koklea (koklear kayıp)', nodes: ['L.KOK'] },
        { id: 'VIII-R', label: 'Sağ VIII. sinir (ör. akustik nörinom)', nodes: ['R.VIII'] },
        { id: 'VIII-L', label: 'Sol VIII. sinir (ör. akustik nörinom)', nodes: ['L.VIII'] },
        { id: 'VII-R', label: 'Sağ VII. sinir (fasiyal)', nodes: ['R.VII'] },
        { id: 'VII-L', label: 'Sol VII. sinir (fasiyal)', nodes: ['L.VII'] },
        { id: 'MID', label: 'Beyin sapı, orta hat (intra-aksiyel)', nodes: ['MID'] },
        { id: 'OK-B', label: 'Bilateral orta kulak', nodes: ['R.OK', 'L.OK'] }
    ];
    const NODE_NAME = { OK: 'orta kulak', KOK: 'koklea', VIII: 'VIII. sinir', VKN: 'ventral koklear nükleus', SOC: 'süperior oliver kompleks', MN: 'VII. sinir motor nükleusu', VII: 'VII. sinir' };
    function rxPath(stim, kind) {
        const rec = kind === 'ipsi' ? stim : other(stim);
        return {
            stim, rec,
            nodes: [stim + '.OK', stim + '.KOK', stim + '.VIII', stim + '.VKN', (kind === 'ipsi' ? stim : rec) + '.SOC', rec + '.MN', rec + '.VII', rec + '.OKr'],
            edges: [stim + '.af1', stim + '.af2', stim + '.af3', kind === 'ipsi' ? stim + '.ipsi' : stim + '.cross', rec + '.mn', rec + '.ef1', rec + '.ef2']
        };
    }
    /* Bir ölçümün sonucu: P var, E yükselmiş/yok, A yok; ve yolun kesildiği yer */
    function rxResult(lesion, stim, kind) {
        const p = rxPath(stim, kind);
        const L = new Set(lesion.nodes);
        let res = 'P', where = null, why = '';
        const mark = (r, w, t) => { if (r === 'A' || (r === 'E' && res === 'P')) { res = r; where = w; why = t; } };
        if (L.has(stim + '.OK')) mark('E', stim + '.OK', SIDE[stim] + ' orta kulak uyaranı hava–kemik aralığı kadar zayıflatır: refleks eşiği yükselir ya da refleks alınamaz.');
        if (L.has(stim + '.KOK')) mark('E', stim + '.KOK', SIDE[stim] + ' kokleadaki kayıp nedeniyle refleks eşiği yükselebilir; ileri kayıpta refleks alınamaz.');
        if (L.has(stim + '.VIII')) mark('A', stim + '.VIII', SIDE[stim] + ' VIII. sinirde iletim bozulur: bu kulaktan uyarılan refleksler alınamaz.');
        if (kind === 'kontra' && L.has('MID')) mark('A', 'MID', 'Orta hattı çaprazlayan lifler kesilmiştir: kontralateral yol tamamlanamaz.');
        if (L.has(p.rec + '.VII')) mark('A', p.rec + '.VII', SIDE[p.rec] + ' VII. sinir ' + SIDE[p.rec].toLowerCase() + ' stapedius kasını kasamaz: bu kulaktan yapılan kayıtlarda refleks yok.');
        if (L.has(p.rec + '.OK')) mark('A', p.rec + '.OKr', 'Prob ' + SIDE[p.rec].toLowerCase() + ' kulakta: patolojik orta kulakta stapedius kasılması admitansı ölçülebilir biçimde değiştiremez.');
        return { res, where, why, path: p };
    }
    const RES_TXT = { P: 'Var', E: 'Yükselmiş / yok', A: 'Yok', U: '?' };
    RG.rx = { LESIONS, rxResult, RES_TXT };
    RG.tympType = tympType;
    const RES_CLS = { P: 'is-present', E: 'is-elevated', A: 'is-absent', U: 'is-unknown' };

    T.refleks = function (root, ctx) {
        let mode = 'kesfet', lesion = LESIONS[0], sel = { stim: 'R', kind: 'kontra' };
        let guess = {}, target = null, score = { ok: 0, n: 0 }, scoreFind = { ok: 0, n: 0 };
        const W = 760, H = 380, MIDX = 380;
        const svg = s('svg', { class: 'rg-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Akustik refleks yolları şeması', style: { minWidth: '620px' } });
        const modeSeg = RG.seg({ options: [{ value: 'kesfet', label: 'Keşfet' }, { value: 'doldur', label: 'Tabloyu doldur' }, { value: 'bul', label: 'Lezyonu bul' }], value: 'kesfet', onChange: v => { mode = v; setup(); } });
        const lesSel = RG.select({ label: 'Lezyon', options: LESIONS.map(l => ({ value: l.id, label: l.label })), value: 'none', onChange: v => { lesion = LESIONS.find(l => l.id === v); render(); ctx.mark(); } });
        const table = h('table', { class: 'rg-rx__table' });
        const info = h('div', { class: 'rg-fb rg-fb--info' });
        const task = h('div');
        const legend = h('div', { class: 'rg-rx__legend' },
            h('span', { style: '--c:#86efac' }, 'Var'), h('span', { style: '--c:#fcd34d' }, 'Yükselmiş / yok'), h('span', { style: '--c:#fca5a5' }, 'Yok'));
        root.append(
            h('div', { class: 'rg-fb rg-fb--warn', style: { marginTop: 0 } }, h('i', { class: 'fa-solid fa-triangle-exclamation' }), h('div', null, h('strong', null, 'Adlandırma: '), 'Refleks, uyaranın verildiği kulağa göre adlandırılır. "Sağ kontralateral" = uyaran sağ kulakta, kayıt (prob) sol kulakta. Tabloda satırlar uyaran kulağıdır.')),
            h('div', { class: 'rg-btns' }, modeSeg.el, lesSel.el),
            h('div', { class: 'rg-rx' },
                h('div', { style: { minWidth: 0 } }, h('p', { class: 'rg-scroll-hint' }, '↔ Şemayı yana kaydırabilirsin.'), h('div', { style: { overflowX: 'auto' } }, svg), h('p', { class: 'rg-hint' }, 'Keşfet modunda şemadaki orta kulak, koklea, VIII ve VII kutularına ya da orta hatta tıklayarak lezyon seçebilirsin.')),
                h('div', { class: 'rg-rx__panel' }, h('div', { style: { minWidth: 0 } }, table, legend, task), h('div', { style: { minWidth: 0 } }, info))));

        // ---- şema ----
        const X = side => v => side === 'R' ? v : W - v;
        const BOX = { OK: [16, 64, 80, 252], KOK: [118, 80, 76, 40], VIII: [206, 80, 76, 40], VKN: [292, 80, 70, 40], SOC: [292, 170, 70, 40], MN: [292, 280, 70, 40], VII: [168, 280, 90, 40] };
        const LABEL = { OK: 'Orta kulak', KOK: 'Koklea', VIII: 'VIII. sinir', VKN: 'VKN', SOC: 'SOC', MN: 'VII mot. n.', VII: 'VII. sinir' };
        function boxXY(side, k) {
            const [x, y, w, hh] = BOX[k];
            return { x: side === 'R' ? x : W - x - w, y, w, h: hh, cx: side === 'R' ? x + w / 2 : W - x - w / 2, cy: y + hh / 2 };
        }
        function edgeCoords(id) {
            const [side, k] = id.split('.');
            const fx = X(side);
            switch (k) {
                case 'af1': return [fx(96), 100, fx(118), 100];
                case 'af2': return [fx(194), 100, fx(206), 100];
                case 'af3': return [fx(282), 100, fx(292), 100];
                case 'ipsi': return [fx(327), 120, fx(327), 170];
                case 'cross': return [fx(352), 120, X(other(side))(352), 170];
                case 'mn': return [fx(327), 210, fx(327), 280];
                case 'ef1': return [fx(292), 300, fx(258), 300];
                case 'ef2': return [fx(168), 300, fx(96), 300];
            }
        }
        function render() {
            const show = mode === 'kesfet';
            const revealed = mode === 'bul' && target && target.revealed;
            const pathLesion = show ? lesion : revealed ? target : LESIONS[0];
            const r = rxResult(pathLesion, sel.stim, sel.kind);
            const p = r.path;
            const les = new Set(show ? lesion.nodes : (mode === 'doldur' || revealed) ? target.nodes : []);
            const cutIdx = r.where === 'MID' ? 3 : r.where ? p.nodes.indexOf(r.where) : -1;
            RG.clear(svg);
            svg.append(s('defs', null, s('marker', { id: 'rg-rxa', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, s('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#94a3b8' })),
                s('marker', { id: 'rg-rxb', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, s('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#1d4ed8' }))));
            // orta hat
            const mid = s('g', { class: show ? 'rg-rx-node' : null, tabindex: show ? 0 : null, role: show ? 'button' : null, 'aria-label': 'Orta hat lezyonu seç' });
            mid.append(s('rect', { x: MIDX - 12, y: 130, width: 24, height: 100, fill: les.has('MID') ? '#fee2e2' : 'transparent', stroke: 'none' }));
            mid.append(s('line', { x1: MIDX, x2: MIDX, y1: 20, y2: 360, stroke: les.has('MID') ? '#dc2626' : '#94a3b8', 'stroke-width': les.has('MID') ? 3 : 1.5, 'stroke-dasharray': '6 5' }));
            mid.append(s('text', { x: MIDX, y: 374, 'font-size': 11, 'text-anchor': 'middle', fill: '#64748b' }, 'Orta hat'));
            if (show) mid.addEventListener('click', () => pickLesion('MID'));
            svg.append(mid);
            svg.append(s('text', { x: 20, y: 16, 'font-size': 13, 'font-weight': 700, fill: '#dc2626' }, 'SAĞ'));
            svg.append(s('text', { x: W - 20, y: 16, 'font-size': 13, 'font-weight': 700, 'text-anchor': 'end', fill: '#2563eb' }, 'SOL'));
            svg.append(s('text', { x: 200, y: 156, 'font-size': 10, fill: '#94a3b8' }, 'afferent ↑   efferent ↓'));
            // kenarlar
            const pathEdges = new Map(p.edges.map((e, i) => [e, i]));
            ['R', 'L'].forEach(side => ['af1', 'af2', 'af3', 'ipsi', 'cross', 'mn', 'ef1', 'ef2'].forEach(k => {
                const id = side + '.' + k;
                const c = edgeCoords(id);
                const i = pathEdges.has(id) ? pathEdges.get(id) : -1;
                let stroke = '#cbd5e1', w = 1.5, dash = null, mk = 'url(#rg-rxa)';
                if (i >= 0) {
                    const blocked = r.res === 'A' && cutIdx >= 0 && i >= cutIdx;
                    const weak = r.res === 'E' && cutIdx >= 0 && i >= cutIdx;
                    stroke = blocked ? '#fca5a5' : weak ? '#f59e0b' : '#1d4ed8';
                    w = 3.2; dash = blocked ? '5 4' : null; mk = blocked ? null : 'url(#rg-rxb)';
                }
                svg.append(s('line', { x1: c[0], y1: c[1], x2: c[2], y2: c[3], stroke, 'stroke-width': w, 'stroke-dasharray': dash, 'marker-end': mk }));
            }));
            // kutular
            ['R', 'L'].forEach(side => Object.keys(BOX).forEach(k => {
                const b = boxXY(side, k);
                const id = side + '.' + k;
                const clickable = show && ['OK', 'KOK', 'VIII', 'VII'].indexOf(k) >= 0;
                const inPath = p.nodes.indexOf(id) >= 0 || (k === 'OK' && p.nodes.indexOf(side + '.OKr') >= 0);
                const isLes = les.has(id);
                const g = s('g', { class: clickable ? 'rg-rx-node' : null, tabindex: clickable ? 0 : null, role: clickable ? 'button' : null, 'aria-label': clickable ? SIDE[side] + ' ' + NODE_NAME[k] + ' lezyonu seç' : null });
                g.append(s('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 8, fill: isLes ? '#fee2e2' : inPath ? '#dbeafe' : '#fff', stroke: isLes ? '#dc2626' : inPath ? '#1d4ed8' : '#cbd5e1', 'stroke-width': isLes ? 2.5 : 1.5 }));
                if (k === 'OK') {
                    g.append(s('text', { x: b.cx, y: 92, 'font-size': 11, 'text-anchor': 'middle', fill: '#334155' }, 'Orta'));
                    g.append(s('text', { x: b.cx, y: 106, 'font-size': 11, 'text-anchor': 'middle', fill: '#334155' }, 'kulak'));
                    g.append(s('text', { x: b.cx, y: 296, 'font-size': 10, 'text-anchor': 'middle', fill: '#334155' }, 'Stapedius'));
                    g.append(s('text', { x: b.cx, y: 309, 'font-size': 10, 'text-anchor': 'middle', fill: '#334155' }, 'kası'));
                } else {
                    g.append(s('text', { x: b.cx, y: b.cy + 4, 'font-size': 11, 'text-anchor': 'middle', fill: '#334155' }, LABEL[k]));
                }
                if (isLes) {
                    g.append(s('path', { d: `M${b.x + 4},${b.y + 4} L${b.x + b.w - 4},${b.y + b.h - 4} M${b.x + b.w - 4},${b.y + 4} L${b.x + 4},${b.y + b.h - 4}`, stroke: '#dc2626', 'stroke-width': 2, opacity: 0.55 }));
                }
                if (clickable) {
                    g.addEventListener('click', () => pickLesion(id));
                    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickLesion(id); } });
                }
                svg.append(g);
            }));
            // uyaran ve prob
            const stimB = boxXY(p.stim, 'OK'), recB = boxXY(p.rec, 'OK');
            const tag = (bx, yy, txt, col) => {
                const w = 74, x0 = bx.cx - w / 2;
                svg.append(s('rect', { x: x0, y: yy, width: w, height: 20, rx: 10, fill: col }));
                svg.append(s('text', { x: bx.cx, y: yy + 14, 'font-size': 11, 'text-anchor': 'middle', fill: '#fff', 'font-weight': 600 }, txt));
            };
            tag(stimB, 26, '♪ Uyaran', '#0f766e');
            tag(recB, 340, '◉ Prob', '#7c3aed');
            renderTable(r);
        }
        function pickLesion(id) {
            if (mode !== 'kesfet') return;
            const map = { 'R.OK': 'OK-R', 'L.OK': 'OK-L', 'R.KOK': 'KOK-R', 'L.KOK': 'KOK-L', 'R.VIII': 'VIII-R', 'L.VIII': 'VIII-L', 'R.VII': 'VII-R', 'L.VII': 'VII-L', 'MID': 'MID' };
            const next = lesion.id === map[id] ? 'none' : map[id];
            lesion = LESIONS.find(l => l.id === next);
            lesSel.set(next);
            render();
            ctx.mark();
        }
        function cellState(stim, kind) {
            if (mode === 'kesfet') return rxResult(lesion, stim, kind).res;
            if (mode === 'bul') return rxResult(target, stim, kind).res;
            return guess[stim + kind] || 'U';
        }
        function renderTable(r) {
            RG.clear(table);
            table.append(h('thead', null, h('tr', null, h('th', null, 'Uyaran'), h('th', null, 'İpsilateral'), h('th', null, 'Kontralateral'))));
            const tb = h('tbody');
            ['R', 'L'].forEach(stim => {
                const tr = h('tr', null, h('th', { scope: 'row' }, SIDE[stim] + ' kulak'));
                ['ipsi', 'kontra'].forEach(kind => {
                    const st = cellState(stim, kind);
                    const rec = kind === 'ipsi' ? stim : other(stim);
                    const b = h('button', { type: 'button', class: 'rg-rx__cell ' + RES_CLS[st], 'aria-pressed': String(sel.stim === stim && sel.kind === kind) },
                        RES_TXT[st], h('small', null, 'uyaran ' + SIDE[stim].toLowerCase() + ' · prob ' + SIDE[rec].toLowerCase()));
                    b.addEventListener('click', () => {
                        sel = { stim, kind };
                        if (mode === 'doldur') {
                            const order = ['P', 'A', 'E'];
                            const cur = guess[stim + kind];
                            guess[stim + kind] = cur ? order[(order.indexOf(cur) + 1) % 3] : 'P';
                        }
                        render();
                        if (mode !== 'doldur') explain();
                        ctx.mark();
                    });
                    tr.append(h('td', null, b));
                });
                tb.append(tr);
            });
            table.append(tb);
        }
        function explain() {
            const les = mode === 'kesfet' ? lesion : target;
            const r = rxResult(mode === 'bul' && !target.revealed ? LESIONS[0] : les, sel.stim, sel.kind);
            const p = r.path;
            const name = SIDE[sel.stim] + ' ' + (sel.kind === 'ipsi' ? 'ipsilateral' : 'kontralateral');
            const route = sel.kind === 'ipsi'
                ? 'Uyaran ' + SIDE[sel.stim].toLowerCase() + ' kulağa verilir → ' + SIDE[sel.stim].toLowerCase() + ' koklea → VIII → VKN → ' + SIDE[sel.stim].toLowerCase() + ' SOC → ' + SIDE[sel.stim].toLowerCase() + ' VII motor nükleus → VII → ' + SIDE[sel.stim].toLowerCase() + ' stapedius. Kayıt aynı kulaktaki probla yapılır.'
                : 'Uyaran ' + SIDE[sel.stim].toLowerCase() + ' kulağa verilir → ' + SIDE[sel.stim].toLowerCase() + ' koklea → VIII → VKN → orta hattı geçer → ' + SIDE[p.rec].toLowerCase() + ' SOC → ' + SIDE[p.rec].toLowerCase() + ' VII motor nükleus → VII → ' + SIDE[p.rec].toLowerCase() + ' stapedius. Kayıt ' + SIDE[p.rec].toLowerCase() + ' kulaktaki probla yapılır.';
            const effect = mode === 'bul' && !target.revealed ? '' : (r.res === 'P' ? ' Bu yolda lezyon yok: refleks var.' : ' ' + r.why);
            RG.feedback(info, r.res === 'P' ? 'info' : r.res === 'E' ? 'warn' : 'bad', h('strong', null, name + ': '), route, effect);
        }
        // ---- görevler ----
        function newFill() {
            target = RG.pick(LESIONS.slice(1));
            guess = {};
            const fb = h('div', { class: 'rg-fb', hidden: true });
            const chk = h('button', { type: 'button', class: 'rg-btn rg-btn--primary' }, 'Kontrol et');
            const nxt = h('button', { type: 'button', class: 'rg-btn', onclick: () => { newFill(); render(); } }, 'Yeni lezyon');
            chk.addEventListener('click', () => {
                let ok = 0;
                const wrong = [];
                ['R', 'L'].forEach(stim => ['ipsi', 'kontra'].forEach(kind => {
                    const truth = rxResult(target, stim, kind).res;
                    const g = guess[stim + kind] || 'U';
                    const okOK = target.nodes.some(n => /OK$/.test(n));
                    const accept = truth === 'P' ? ['P'] : truth === 'E' ? ['E', 'A'] : okOK ? ['A', 'E'] : ['A'];
                    if (accept.indexOf(g) >= 0) ok++;
                    else wrong.push(SIDE[stim] + ' ' + (kind === 'ipsi' ? 'ipsi' : 'kontra') + ': doğrusu "' + RES_TXT[truth] + '" — ' + (rxResult(target, stim, kind).why || 'bu yolda lezyon yok.'));
                }));
                score.n++; if (ok === 4) score.ok++;
                RG.feedback(fb, ok === 4 ? 'ok' : 'bad', h('strong', null, ok + ' / 4 doğru. '), ok === 4 ? 'Desen tamam.' : '', wrong.length ? h('ul', null, wrong.map(w => h('li', null, w))) : null, ' (Seri: ' + score.ok + ' / ' + score.n + ')');
                ctx.mark();
            });
            RG.clear(task).append(h('p', { class: 'rg-q' }, 'Lezyon: ' + target.label), h('p', { class: 'rg-hint' }, 'Hücrelere tıklayarak Var → Yok → Yükselmiş/yok arasında geçiş yap, sonra kontrol et.'), h('div', { class: 'rg-btns' }, chk, nxt), fb);
            info.hidden = true;
        }
        function newFind() {
            target = Object.assign({}, RG.pick(LESIONS), { revealed: false });
            const fb = h('div', { class: 'rg-fb', hidden: true });
            const wrap = h('div', { class: 'rg-choices' });
            const sig = l => ['R', 'L'].map(st => ['ipsi', 'kontra'].map(k => rxResult(l, st, k).res).join('')).join('|');
            const loose = l => sig(l).replace(/E/g, 'A');
            LESIONS.forEach(l => {
                const b = h('button', { type: 'button', class: 'rg-chip' }, l.label);
                b.addEventListener('click', () => {
                    const exact = l.id === target.id;
                    const near = !exact && loose(l) === loose(target);
                    target.revealed = true;
                    wrap.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.textContent === target.label) x.classList.add('is-right'); });
                    if (!exact) b.classList.add('is-wrong');
                    scoreFind.n++; if (exact) scoreFind.ok++;
                    const why = exact ? 'Doğru.' : near ? 'Desen benzer ama ayrım "yükselmiş" ile "yok" arasında: koklear kayıpta refleks eşiği yükselir (ileri kayıpta yok olur), VIII. sinir lezyonunda refleks alınamaz; orta kulakta timpanogram da anormaldir. Ayrımı odyogram, timpanogram ve refleks erimesi yapar.' : 'Yanlış.';
                    RG.feedback(fb, exact ? 'ok' : near ? 'warn' : 'bad', h('strong', null, why + ' '), 'Doğru cevap: ' + target.label + '. (' + scoreFind.ok + ' / ' + scoreFind.n + ')');
                    render(); explain();
                    ctx.mark();
                });
                wrap.append(b);
            });
            RG.clear(task).append(h('p', { class: 'rg-q' }, 'Bu refleks deseni hangi lezyonla uyumlu?'), wrap, fb, h('div', { class: 'rg-btns' }, h('button', { type: 'button', class: 'rg-btn rg-btn--sm', onclick: () => { newFind(); render(); } }, 'Yeni desen')));
            info.hidden = true;
        }
        function setup() {
            lesSel.el.hidden = mode !== 'kesfet';
            RG.clear(task);
            if (mode === 'kesfet') { info.hidden = false; render(); explain(); }
            else if (mode === 'doldur') { newFill(); render(); }
            else { newFind(); render(); }
        }
        setup();
    };

    /* ================= 8. Refleks erimesi ================= */
    T.decay = function (root, ctx) {
        const W = 560, H = 260, ml = 40, mr = 14, mt = 14, mb = 36;
        const svg = s('svg', { class: 'rg-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Refleks amplitüdü, 10 saniye' });
        const cond = RG.seg({ options: [{ value: 'n', label: 'Normal' }, { value: 'k', label: 'Koklear' }, { value: 'r', label: 'Retrokoklear' }], value: 'r', onChange: () => run(), small: true });
        const fr = RG.seg({ options: [500, 1000, 2000, 4000].map(f => ({ value: f, label: f + ' Hz' })), value: 500, onChange: () => run(), small: true });
        const fb = h('div', { class: 'rg-fb' });
        root.append(h('div', { class: 'rg-btns' }, cond.el, fr.el, h('button', { type: 'button', class: 'rg-btn rg-btn--sm rg-btn--primary', onclick: () => run() }, h('i', { class: 'fa-solid fa-play' }), ' Testi başlat')),
            h('p', { class: 'rg-hint' }, 'Uyaran: refleks eşiğinin 10 dB üstü (105 dB HL\'yi geçmeden), 10 saniye.'),
            h('div', { style: { marginTop: '8px' } }, svg), fb);
        function amp(t) {
            const c = cond.get(), f = fr.get();
            const hiF = f >= 2000;
            let tau;
            if (c === 'r') tau = 4;
            else if (c === 'k') tau = hiF ? 9 : 40;
            else tau = hiF ? 11 : 80;
            return 100 * Math.exp(-t / tau);
        }
        let anim = null;
        function run() {
            if (anim) cancelAnimationFrame(anim);
            const t0 = performance.now();
            fb.hidden = true;
            const step = now => {
                const tt = Math.min(10, (now - t0) / 250);
                draw(tt);
                if (tt < 10) anim = requestAnimationFrame(step);
                else { anim = null; verdict(); }
            };
            anim = requestAnimationFrame(step);
            ctx.mark();
        }
        function draw(tEnd) {
            const x = t => ml + (W - ml - mr) * t / 10, y = v => mt + (H - mt - mb) * (1 - v / 110);
            RG.clear(svg);
            svg.append(s('rect', { x: ml, y: y(110), width: x(5) - ml, height: y(0) - y(110), fill: '#fef3c7', opacity: 0.6 }));
            for (let v = 0; v <= 100; v += 25) {
                svg.append(s('line', { x1: ml, x2: W - mr, y1: y(v), y2: y(v), stroke: v === 50 ? '#b45309' : '#eef2f7', 'stroke-dasharray': v === 50 ? '5 4' : null }));
                svg.append(s('text', { x: ml - 6, y: y(v) + 4, 'font-size': 11, 'text-anchor': 'end', fill: '#64748b' }, '%' + v));
            }
            for (let t = 0; t <= 10; t += 1) svg.append(s('text', { x: x(t), y: H - 18, 'font-size': 11, 'text-anchor': 'middle', fill: '#64748b' }, t + ' s'));
            svg.append(s('line', { x1: x(5), x2: x(5), y1: mt, y2: H - mb, stroke: '#b45309', 'stroke-dasharray': '3 3' }));
            svg.append(s('text', { x: x(5) + 4, y: mt + 12, 'font-size': 10, fill: '#b45309' }, '5 s'));
            let d = '';
            for (let t = 0; t <= tEnd + 1e-9; t += 0.05) d += (t ? 'L' : 'M') + x(t).toFixed(1) + ',' + y(amp(t)).toFixed(1);
            svg.append(s('path', { d, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 2.5 }));
        }
        function verdict() {
            const c = cond.get(), f = fr.get();
            let tHalf = null;
            for (let t = 0; t <= 10; t += 0.05) if (amp(t) <= 50) { tHalf = t; break; }
            const pos = tHalf != null && tHalf <= 5;
            const hiF = f >= 2000;
            let kind, txt;
            if (hiF) {
                kind = 'warn';
                txt = f + ' Hz\'de normal kulakta da adaptasyon görülür; erime patolojik anlam taşımaz. Testi 500 ya da 1000 Hz\'de yap.';
            } else if (pos) {
                kind = 'bad';
                txt = 'Amplitüd ' + RG.fmt(tHalf, 1) + ' s\'de %50\'nin altına düştü (5 s içinde): pozitif refleks erimesi → retrokoklear patoloji (ör. akustik nörinom) düşündürür.';
            } else {
                kind = 'ok';
                txt = '10 s boyunca amplitüd %50\'nin altına ' + (tHalf ? '5 s\'den sonra' : 'hiç') + ' düştü: negatif erime → normal ya da koklear.' + (c === 'k' ? ' Koklear kayıpta yavaş bir azalma olabilir; retrokoklear patolojideki kadar hızlı ve büyük değildir.' : '');
            }
            RG.feedback(fb, kind, txt);
        }
        draw(10); verdict();
    };

    /* ================= 9. DPOAE frekansları ================= */
    T.dpoae = function (root, ctx) {
        const W = 560, H = 230, ml = 40, mr = 14, mt = 14, mb = 40;
        const svg = s('svg', { class: 'rg-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'DPOAE spektrumu' });
        const f2 = RG.slider({ label: 'f2', min: 1000, max: 8000, step: 100, value: 2400, format: v => v + ' Hz', onInput: draw });
        const rt = RG.slider({ label: 'f2 / f1 oranı', min: 1.1, max: 1.4, step: 0.01, value: 1.22, format: v => RG.fmt(v, 2), onInput: draw });
        const stats = h('div', { class: 'rg-stats' });
        root.append(h('div', { class: 'rg-controls' }, f2.el, rt.el),
            h('div', { class: 'rg-btns' }, h('button', { type: 'button', class: 'rg-btn rg-btn--sm', onclick: () => { f2.set(2400); rt.set(1.2); draw(); ctx.mark(); } }, 'Ders örneği: f1 2000, f2 2400'),
                h('button', { type: 'button', class: 'rg-btn rg-btn--sm', onclick: () => { rt.set(1.22); draw(); } }, 'Oranı 1,22 yap')),
            stats, h('div', { style: { marginTop: '10px' } }, svg),
            h('p', { class: 'rg-hint' }, 'Uyaran düzeyleri: L1 = 65, L2 = 55 dB SPL. Spektrumdaki DP ve gürültü tabanı düzeyleri temsilîdir.'));
        function draw() {
            const F2 = f2.get(), F1 = Math.round(F2 / rt.get()), DP = 2 * F1 - F2;
            RG.clear(stats).append(stat('f1 = f2 / oran', F1 + ' Hz'), stat('f2', F2 + ' Hz'), stat('DP = 2f1 − f2', DP + ' Hz'));
            const x = f => ml + (W - ml - mr) * Math.log2(f / 500) / Math.log2(10000 / 500);
            const y = v => mt + (H - mt - mb) * (1 - (v + 20) / 90);
            RG.clear(svg);
            for (let v = -20; v <= 70; v += 10) {
                svg.append(s('line', { x1: ml, x2: W - mr, y1: y(v), y2: y(v), stroke: '#eef2f7' }));
                if (v % 20 === 0) svg.append(s('text', { x: ml - 6, y: y(v) + 4, 'font-size': 10, 'text-anchor': 'end', fill: '#64748b' }, String(v)));
            }
            [500, 1000, 2000, 4000, 8000].forEach(f => svg.append(s('text', { x: x(f), y: H - 22, 'font-size': 11, 'text-anchor': 'middle', fill: '#64748b' }, f >= 1000 ? (f / 1000) + 'k' : String(f))));
            svg.append(s('text', { x: (W + ml) / 2, y: H - 4, 'font-size': 11, 'text-anchor': 'middle', fill: '#334155' }, 'Frekans (Hz)  ·  dikey: dB SPL'));
            let nf = '';
            for (let f = 500; f <= 10000; f *= 1.03) nf += (f === 500 ? 'M' : 'L') + x(f).toFixed(1) + ',' + y(-8 + 3 * Math.sin(f / 300)).toFixed(1);
            svg.append(s('path', { d: nf, fill: 'none', stroke: '#94a3b8' }));
            const bar = (f, v, col, lab) => {
                if (f < 500 || f > 10000) return;
                svg.append(s('line', { x1: x(f), x2: x(f), y1: y(-20), y2: y(v), stroke: col, 'stroke-width': 4 }));
                svg.append(s('text', { x: x(f), y: y(v) - 6, 'font-size': 11, 'text-anchor': 'middle', fill: col, 'font-weight': 600 }, lab));
            };
            bar(F1, 65, '#1d4ed8', 'f1');
            bar(F2, 55, '#0f766e', 'f2');
            bar(DP, 8, '#b45309', '2f1−f2');
        }
        draw();
        [f2, rt].forEach(o => o.input.addEventListener('change', ctx.mark));
    };

    /* ================= 9. DP-gram yorumlama ================= */
    const DPF = [1000, 1500, 2000, 3000, 4000, 6000, 8000];
    const DPG = {
        'Normal işitme': { dp: [8, 10, 9, 7, 6, 4, 2], nf: [-8, -10, -12, -13, -14, -12, -10], ctx: 'Odyogram normal, Tip A, refleksler var.', yorum: 'Tüm frekanslarda DP − gürültü ≥ 6 dB: dış tüy hücreleri çalışıyor.' },
        'Yüksek frekans koklear kayıp': { dp: [7, 8, 6, -2, -9, -11, -10], nf: [-8, -10, -12, -12, -13, -12, -10], ctx: 'Odyogramda 3–8 kHz\'de sensörinöral kayıp, Tip A.', yorum: 'Emisyon 1–3 kHz\'de var, 4–8 kHz\'de yok: kayıp bölgesinde dış tüy hücresi işlevi bozulmuş.' },
        'Efüzyon (Tip B)': { dp: [-9, -10, -11, -12, -13, -12, -9], nf: [-8, -10, -12, -13, -14, -12, -10], ctx: 'İletim tipi kayıp, Tip B (normal Vec).', yorum: 'Emisyon alınamadı; ancak orta kulak hem uyaranı hem dönen emisyonu zayıflatır. Bu sonuç koklear kayıp anlamına gelmez; orta kulak düzeldikten sonra tekrar edilmeli.' },
        'ANSD': { dp: [9, 11, 10, 8, 7, 5, 3], nf: [-8, -10, -12, -13, -14, -12, -10], ctx: 'ABR yok ya da bozuk, koklear mikrofonik var, refleksler yok.', yorum: 'OAE normal: dış tüy hücreleri sağlam. Sorun iç tüy hücresi/sinaps ya da sinirsel senkronide (ANSD). Kontralateral supresyon genellikle yoktur.' },
        'Fonksiyonel kayıp şüphesi': { dp: [8, 9, 9, 7, 6, 4, 3], nf: [-8, -10, -12, -13, -14, -12, -10], ctx: 'Odyogram iki tarafta 60–70 dB HL, SRT 20 dB HL.', yorum: 'OAE normal: 30–40 dB\'den kötü bir koklear kayıp beklenmez. Odyogram güvenilir değil; SRT–SSO uyumsuzluğu da bunu destekliyor.' },
        'Retrokoklear patoloji': { dp: [7, 9, 8, 6, 5, 3, 1], nf: [-8, -10, -12, -13, -14, -12, -10], ctx: 'Tek taraflı asimetrik SN kayıp, KAS orantısız düşük, refleks yok.', yorum: 'OAE var ama odyogramda SN kayıp var: lezyon kokleanın ötesinde (VIII. sinir / beyin sapı). İleri tetkik (ABR, MR) gerekir.' }
    };
    T.dpgram = function (root, ctx) {
        const W = 560, H = 260, ml = 40, mr = 14, mt = 14, mb = 40;
        const svg = s('svg', { class: 'rg-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'DP-gram' });
        const sel = RG.select({ label: 'Klinik durum', options: Object.keys(DPG).map(k => ({ value: k, label: k })), value: 'Yüksek frekans koklear kayıp', onChange: () => { draw(); ctx.mark(); } });
        const stats = h('div', { class: 'rg-stats' });
        const fb = h('div', { class: 'rg-fb' });
        root.append(sel.el, h('div', { style: { marginTop: '10px' } }, svg), stats, fb, h('p', { class: 'rg-hint' }, 'Veriler öğretim amaçlı temsilî değerlerdir. Yeşil nokta: DP − gürültü ≥ 6 dB (var). Kırmızı: yok.'));
        function draw() {
            const d = DPG[sel.get()];
            const x = i => ml + 30 + (W - ml - mr - 60) * i / (DPF.length - 1), y = v => mt + (H - mt - mb) * (1 - (v + 20) / 40);
            RG.clear(svg);
            for (let v = -20; v <= 20; v += 10) {
                svg.append(s('line', { x1: ml, x2: W - mr, y1: y(v), y2: y(v), stroke: '#eef2f7' }));
                svg.append(s('text', { x: ml - 6, y: y(v) + 4, 'font-size': 11, 'text-anchor': 'end', fill: '#64748b' }, String(v)));
            }
            svg.append(s('text', { x: (W + ml) / 2, y: H - 4, 'font-size': 11, 'text-anchor': 'middle', fill: '#334155' }, 'f2 frekansı (Hz)  ·  dikey: dB SPL'));
            let present = 0;
            DPF.forEach((f, i) => {
                svg.append(s('rect', { x: x(i) - 14, y: y(d.nf[i]), width: 28, height: y(-20) - y(d.nf[i]), fill: '#cbd5e1' }));
                const ok = d.dp[i] - d.nf[i] >= 6;
                if (ok) present++;
                svg.append(s('line', { x1: x(i), x2: x(i), y1: y(d.nf[i]), y2: y(d.dp[i]), stroke: ok ? '#15803d' : '#b91c1c', 'stroke-dasharray': '2 2' }));
                svg.append(s('circle', { cx: x(i), cy: y(d.dp[i]), r: 6, fill: ok ? '#15803d' : '#b91c1c' }));
                svg.append(s('text', { x: x(i), y: H - 22, 'font-size': 11, 'text-anchor': 'middle', fill: '#64748b' }, f >= 1000 ? (f / 1000) + 'k' : String(f)));
            });
            RG.clear(stats).append(stat('Emisyon var', present + ' / ' + DPF.length + ' frekans'), stat('Diğer bulgular', d.ctx));
            RG.feedback(fb, present === DPF.length ? 'ok' : present === 0 ? 'bad' : 'warn', d.yorum);
        }
        draw();
    };

    /* ================= 9. TEOAE geçme ölçütü ================= */
    T.teoae = function (root, ctx) {
        const BANDS = [1000, 1500, 2000, 3000, 4000];
        const PRE = {
            'Temiz kayıt': [95, 88, [10, 12, 9, 8, 7]],
            'Gürültülü kayıt': [94, 55, [4, 6, 5, 3, 2]],
            'Prob yerleşimi bozuk': [70, 80, [8, 9, 7, 6, 6]],
            'Yalnızca 3 bant': [94, 76, [9, 8, 7, 4, 3]]
        };
        const st = RG.num({ label: 'Prob stabilitesi', unit: '%', value: 95, step: 1, onInput: calc });
        const rp = RG.num({ label: 'Tekrarlanabilirlik', unit: '%', value: 88, step: 1, onInput: calc });
        const snr = BANDS.map((f, i) => RG.num({ label: 'SNR ' + (f / 1000) + ' kHz', unit: 'dB', value: PRE['Temiz kayıt'][2][i], step: 1, onInput: calc }));
        const sel = RG.select({ label: 'Örnek', options: Object.keys(PRE).map(k => ({ value: k, label: k })), value: 'Temiz kayıt', onChange: v => { const p = PRE[v]; st.set(p[0]); rp.set(p[1]); snr.forEach((n, i) => n.set(p[2][i])); calc(); ctx.mark(); } });
        const fb = h('div', { class: 'rg-fb' });
        root.append(sel.el, h('div', { class: 'rg-numgrid', style: { marginTop: '10px' } }, st.el, rp.el, ...snr.map(n => n.el)), fb);
        function calc() {
            const a = st.get(), b = rp.get(), v = snr.map(n => n.get());
            if (a == null || b == null || v.some(x => x == null)) return;
            const nOK = v.filter(x => x >= 6).length;
            const checks = [
                [a >= 90, 'Prob stabilitesi %' + a + (a >= 90 ? ' ≥ %90' : ' < %90: prob yerleşimini kontrol et, testi tekrarla')],
                [b >= 70, 'Tekrarlanabilirlik %' + b + (b >= 70 ? ' ≥ %70' : ' < %70 (bazı protokollerde ölçüt %75)')],
                [nOK >= 3, 'SNR ≥ 6 dB olan bant sayısı: ' + nOK + (nOK >= 3 ? ' (en az 3)' : ' (en az 3 gerekir)')]
            ];
            const pass = checks.every(c => c[0]);
            RG.feedback(fb, pass ? 'ok' : a < 90 ? 'warn' : 'bad', h('strong', null, pass ? 'GEÇTİ. ' : a < 90 ? 'Geçersiz kayıt, tekrarla. ' : 'KALDI (refer). '),
                h('ul', null, checks.map(c => h('li', null, (c[0] ? '✔ ' : '✖ ') + c[1]))),
                pass ? '' : (a >= 90 ? 'Önce ortam ve hasta gürültüsünü, prob yerleşimini ve buşonu kontrol et. Sonuç tekrarlanıyorsa ileri değerlendirme yap; orta kulak sorunu da emisyonu engelleyebilir.' : ''));
        }
        calc();
    };

    /* ================= 10. Klinik dedektif ================= */
    const N = [10, 10, 5, 10, 10, 15, 15, 10];
    const AF = RG.AFREQ, BF = RG.BC_FREQ;
    const ear = (ac, bc) => ({ ac: Object.fromEntries(AF.map((f, i) => [f, ac[i]])), bc: Object.fromEntries(BF.map((f, i) => [f, bc ? bc[i] : ac[i]])) });
    const CASES = [
        {
            dx: 'Efüzyonlu otitis media (bilateral)', story: '5 yaşında çocuk. Son iki ayda televizyonun sesini açıyor, sık üst solunum yolu enfeksiyonu geçiriyor.',
            aud: { R: ear([35, 35, 30, 25, 25, 30, 30, 30], [5, 10, 5, 5, 5, 5]), L: ear([35, 40, 35, 30, 30, 30, 35, 30], [5, 5, 5, 5, 10, 5]) },
            tymp: ['Tip B, Vec 0,8 ml', 'Tip B, Vec 0,7 ml'], rx: { Ri: 'A', Rk: 'A', Li: 'A', Lk: 'A' }, oae: 'İki tarafta yok', sp: 'SRT sağ 30, sol 35 dB HL; KAS %96 / %96', other: '—',
            why: 'İki tarafta iletim tipi kayıp, normal hacimli Tip B (sıvı), refleksler ve OAE yok. OAE\'nin yokluğu orta kulak kaynaklıdır.'
        },
        {
            dx: 'Otoskleroz (sağ)', story: '34 yaşında kadın. Son üç yılda sağ kulakta yavaş ilerleyen işitme azlığı. Otoskopi normal.',
            aud: { R: ear([50, 50, 45, 40, 40, 35, 40, 40], [10, 10, 15, 25, 15, 10]), L: ear(N) },
            tymp: ['Tip As (Ytm 0,18 mmho)', 'Tip A'], rx: { Ri: 'A', Rk: 'E', Li: 'P', Lk: 'A' }, oae: 'Sağda yok, solda var', sp: 'SRT sağ 45, sol 10 dB HL; KAS %96 / %100', other: '—',
            why: 'Sağda iletim tipi kayıp, normal zar, sertleşmiş sistem (As). Refleks deseni sağ orta kulak lezyonuyla uyumlu: sağ ipsi yok, sağ kontra yükselmiş/yok, sol kontra (prob sağda) yok.'
        },
        {
            dx: 'Akustik nörinom (sol, retrokoklear)', story: '52 yaşında erkek. Solda tek taraflı çınlama; telefonu sol kulağında kullanırken konuşmayı anlamakta zorlanıyor.',
            aud: { R: ear(N), L: ear([20, 25, 30, 40, 45, 50, 55, 60], [15, 20, 30, 35, 40, 45]) },
            tymp: ['Tip A', 'Tip A'], rx: { Ri: 'P', Rk: 'P', Li: 'A', Lk: 'A' }, oae: 'İki tarafta var', sp: 'SRT sol 30 dB HL; KAS sol PB-max %72, yüksek şiddette %36 (RI 0,50); sağ %100', other: '—',
            why: 'Asimetrik SN kayıp, OAE var (koklea çalışıyor), sol uyaranlı iki refleks yok (afferent VIII deseni) ve belirgin rollover: retrokoklear patoloji. ABR ve MR ile ileri tetkik gerekir.'
        },
        {
            dx: 'Gürültüye bağlı koklear kayıp', story: '45 yaşında, 20 yıldır gürültülü bir fabrikada çalışıyor. Kalabalık ortamlarda konuşmayı anlamakta zorlanıyor.',
            aud: { R: ear([10, 10, 15, 20, 40, 55, 40, 25], [5, 10, 10, 15, 35, 50]), L: ear([10, 15, 15, 25, 45, 55, 45, 30], [10, 10, 15, 20, 40, 50]) },
            tymp: ['Tip A', 'Tip A'], rx: { Ri: 'P', Rk: 'P', Li: 'P', Lk: 'P' }, oae: '1–2 kHz\'de var, 3–6 kHz\'de yok', sp: 'SRT 15 / 15 dB HL; KAS %92 / %88', other: '—',
            why: 'İki tarafta 4 kHz çevresinde çentik yapan SN kayıp, Tip A, refleksler var, OAE kayıp bölgesinde yok: koklear (dış tüy hücresi) hasarı.'
        },
        {
            dx: 'Fonksiyonel (organik olmayan) işitme kaybı', story: '28 yaşında. İş kazası sonrası işitme kaybı nedeniyle rapor istiyor.',
            aud: { R: ear([65, 70, 65, 70, 70, 70, 75, 70], [60, 65, 60, 65, 65, 65]), L: ear([70, 65, 70, 65, 70, 75, 70, 75], [65, 60, 65, 60, 65, 70]) },
            tymp: ['Tip A', 'Tip A'], rx: { Ri: 'P', Rk: 'P', Li: 'P', Lk: 'P' }, oae: 'İki tarafta normal', sp: 'SRT sağ 25, sol 25 dB HL (SSO ~68 dB HL)', other: '—',
            why: 'SRT, SSO\'dan 40 dB daha iyi ve OAE normal: odyogramdaki eşikler gerçeği yansıtmıyor. Objektif testlerle (ABR/ASSR) eşik doğrulanmalı.'
        },
        {
            dx: 'Sağ fasiyal sinir (VII) lezyonu', story: '40 yaşında. İki gündür sağ yüz yarısında felç var; işitme şikâyeti yok.',
            aud: { R: ear(N), L: ear(N) },
            tymp: ['Tip A', 'Tip A'], rx: { Ri: 'A', Rk: 'P', Li: 'P', Lk: 'A' }, oae: 'İki tarafta var', sp: 'SRT 10 / 10 dB HL; KAS %100 / %100', other: '—',
            why: 'İşitme normal. Sağ stapediustan yapılan iki kayıt (sağ ipsi ve sol kontra) yok: efferent VII. sinir lezyonu, stapedial dalın proksimalinde.'
        },
        {
            dx: 'İşitsel nöropati spektrum bozukluğu (ANSD)', story: '3 yaşında. Yenidoğan yoğun bakım ve kan değişimi gerektiren hiperbilirubinemi öyküsü. Aile "duyuyor ama anlamıyor" diyor.',
            aud: { R: ear([40, 45, 40, 45, 50, 45, 50, 50]), L: ear([45, 40, 45, 50, 45, 50, 50, 55]) },
            tymp: ['Tip A', 'Tip A'], rx: { Ri: 'A', Rk: 'A', Li: 'A', Lk: 'A' }, oae: 'İki tarafta var', sp: 'Kapalı set kelime testinde %30 (işitme düzeyine göre çok düşük)', other: 'ABR: dalga yok; koklear mikrofonik var',
            why: 'OAE ve koklear mikrofonik var (dış tüy hücreleri çalışıyor), ABR yok, refleksler yok, konuşmayı anlama işitme düzeyine göre çok kötü: ANSD.'
        }
    ];
    const DISTRACT = ['Presbiakuzi (bilateral koklear)'];
    T.vaka = function (root, ctx) {
        let order = RG.shuffle(CASES.map((_, i) => i)), idx = 0, score = { ok: 0, n: 0 };
        const box = h('div');
        root.append(box);
        function rxPills(rx) {
            const cell = (k, lab) => h('td', null, h('span', { class: 'rg-pill ' + (rx[k] === 'P' ? 'rg-pill--ok' : rx[k] === 'E' ? 'rg-pill--warn' : 'rg-pill--bad') }, lab + ': ' + RES_TXT[rx[k]]));
            return h('table', { class: 'rg-table' }, h('tbody', null,
                h('tr', null, h('th', null, 'Sağ uyaran'), cell('Ri', 'ipsi'), cell('Rk', 'kontra')),
                h('tr', null, h('th', null, 'Sol uyaran'), cell('Li', 'ipsi'), cell('Lk', 'kontra'))));
        }
        function show() {
            const c = CASES[order[idx % order.length]];
            const ag = RG.audiogram({ w: 520, h: 360, label: 'Vaka odyogramı' });
            ag.render(c.aud);
            const fb = h('div', { class: 'rg-fb', hidden: true });
            const wrap = h('div', { class: 'rg-choices' });
            const opts = RG.shuffle(CASES.map(x => x.dx).concat(DISTRACT));
            opts.forEach(o => {
                const b = h('button', { type: 'button', class: 'rg-chip' }, o);
                b.addEventListener('click', () => {
                    const right = o === c.dx;
                    score.n++; if (right) score.ok++;
                    wrap.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.textContent === c.dx) x.classList.add('is-right'); });
                    if (!right) b.classList.add('is-wrong');
                    RG.feedback(fb, right ? 'ok' : 'bad', h('strong', null, (right ? 'Doğru: ' : 'Doğru cevap: ') + c.dx + '. '), c.why, ' (' + score.ok + ' / ' + score.n + ')');
                    nb.hidden = false;
                    ctx.mark();
                });
                wrap.append(b);
            });
            const nb = h('button', { type: 'button', class: 'rg-btn', hidden: true, onclick: () => { idx++; if (idx % order.length === 0) order = RG.shuffle(order); show(); } }, 'Sonraki vaka');
            RG.clear(box).append(
                h('p', null, h('strong', null, 'Vaka ' + (idx % order.length + 1) + ' / ' + order.length + '. '), c.story),
                h('div', { class: 'rg-row', style: { marginTop: '10px' } },
                    h('div', { class: 'rg-col', style: { flexBasis: '340px' } }, ag.svg),
                    h('div', { class: 'rg-col' }, h('div', { class: 'rg-table-wrap' }, h('table', { class: 'rg-table' }, h('tbody', null,
                        h('tr', null, h('th', null, 'Timpanometri'), h('td', null, 'Sağ: ' + c.tymp[0] + ' · Sol: ' + c.tymp[1])),
                        h('tr', null, h('th', null, 'OAE'), h('td', null, c.oae)),
                        h('tr', null, h('th', null, 'Konuşma'), h('td', null, c.sp)),
                        h('tr', null, h('th', null, 'Diğer'), h('td', null, c.other))))),
                        h('p', { class: 'rg-q' }, 'Akustik refleksler'), h('div', { class: 'rg-table-wrap' }, rxPills(c.rx)))),
                h('p', { class: 'rg-q' }, 'En olası tanı?'), wrap, fb, h('div', { class: 'rg-btns' }, nb));
        }
        show();
    };
})();
