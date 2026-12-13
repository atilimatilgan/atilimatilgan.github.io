/* Temel Odyoloji İnteraktif Çalışma Rehberi — çekirdek
   Sayfa yönlendirme (#m1 … #m10), ilerleme kaydı (localStorage),
   soru motoru, hatırlama kartları ve araçların kullandığı küçük yardımcılar. */
(function () {
    'use strict';

    const RG = window.RG = window.RG || {};
    RG.tools = RG.tools || {};
    const KEY = 'rehber-temel-odyoloji.v1';
    const MODULE_IDS = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10'];
    const PASS = 0.8;

    /* ---------- DOM yardımcıları ---------- */
    function setAttrs(el, attrs) {
        if (!attrs) return;
        Object.keys(attrs).forEach(k => {
            const v = attrs[k];
            if (v == null || v === false) return;
            if (k === 'class') el.setAttribute('class', v);
            else if (k === 'text') el.textContent = v;
            else if (k === 'html') el.innerHTML = v; // yalnızca rehberin kendi sabit metinleri
            else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
            else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
            else el.setAttribute(k, v === true ? '' : v);
        });
    }
    function append(el, kids) {
        kids.flat(Infinity).forEach(k => {
            if (k == null || k === false) return;
            el.append(k.nodeType ? k : document.createTextNode(String(k)));
        });
    }
    RG.h = function (tag, attrs, ...kids) {
        const el = document.createElement(tag);
        setAttrs(el, attrs);
        append(el, kids);
        return el;
    };
    RG.s = function (tag, attrs, ...kids) {
        const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
        setAttrs(el, attrs);
        append(el, kids);
        return el;
    };
    RG.clear = el => { while (el.firstChild) el.removeChild(el.firstChild); return el; };
    RG.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    RG.fmt = (v, d = 0) => Number(v).toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
    RG.shuffle = arr => {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    };
    RG.pick = arr => arr[Math.floor(Math.random() * arr.length)];
    RG.rand = (a, b, step = 1) => a + step * Math.floor(Math.random() * (Math.floor((b - a) / step) + 1));

    /* Kaydırıcı: etiket + range + değer okuması */
    let uid = 0;
    RG.slider = function (o) {
        const id = 'rg-in-' + (++uid);
        const out = RG.h('output', { class: 'rg-ctl__val', for: id });
        const input = RG.h('input', { type: 'range', id, min: o.min, max: o.max, step: o.step || 1, value: o.value });
        const fmt = o.format || (v => v + (o.unit ? ' ' + o.unit : ''));
        const show = () => { out.textContent = fmt(Number(input.value)); };
        input.addEventListener('input', () => { show(); o.onInput && o.onInput(Number(input.value)); });
        show();
        const el = RG.h('div', { class: 'rg-ctl' }, RG.h('label', { for: id, class: 'rg-ctl__label' }, o.label), input, out);
        return {
            el, input,
            get: () => Number(input.value),
            set: v => { input.value = v; show(); }
        };
    };
    /* Sayı kutusu */
    RG.num = function (o) {
        const id = 'rg-in-' + (++uid);
        const input = RG.h('input', { type: 'number', id, min: o.min, max: o.max, step: o.step || 5, value: o.value, inputmode: 'numeric' });
        input.addEventListener('input', () => o.onInput && o.onInput());
        const el = RG.h('div', { class: 'rg-numctl' }, RG.h('label', { for: id }, o.label), input, o.unit ? RG.h('span', { class: 'rg-numctl__unit' }, o.unit) : null);
        return {
            el, input,
            get: () => { const v = parseFloat(String(input.value).replace(',', '.')); return isNaN(v) ? null : v; },
            set: v => { input.value = v; }
        };
    };
    /* Parçalı seçim düğmeleri */
    RG.seg = function (o) {
        let value = o.value;
        const wrap = RG.h('div', { class: 'rg-seg' + (o.small ? ' rg-seg--small' : ''), role: 'group', 'aria-label': o.label || '' });
        const btns = o.options.map(opt => {
            const b = RG.h('button', { type: 'button', class: 'rg-seg__btn', 'aria-pressed': String(opt.value === value) }, opt.label);
            b.addEventListener('click', () => { set(opt.value); o.onChange && o.onChange(value); });
            wrap.append(b);
            return b;
        });
        function set(v) {
            value = v;
            btns.forEach((b, i) => b.setAttribute('aria-pressed', String(o.options[i].value === v)));
        }
        return { el: wrap, get: () => value, set };
    };
    /* Açılır seçim */
    RG.select = function (o) {
        const id = 'rg-in-' + (++uid);
        const sel = RG.h('select', { id });
        o.options.forEach(opt => sel.append(RG.h('option', { value: opt.value }, opt.label)));
        if (o.value != null) sel.value = o.value;
        sel.addEventListener('change', () => o.onChange && o.onChange(sel.value));
        const el = RG.h('div', { class: 'rg-selctl' }, o.label ? RG.h('label', { for: id }, o.label) : null, sel);
        return { el, input: sel, get: () => sel.value, set: v => { sel.value = v; } };
    };
    /* Geri bildirim kutusu */
    RG.feedback = function (el, kind, ...content) {
        RG.clear(el);
        el.className = 'rg-fb rg-fb--' + kind;
        const icon = { ok: 'fa-circle-check', bad: 'fa-circle-xmark', warn: 'fa-triangle-exclamation', info: 'fa-circle-info' }[kind] || 'fa-circle-info';
        el.append(RG.h('i', { class: 'fa-solid ' + icon, 'aria-hidden': 'true' }), RG.h('div', null, ...content));
        el.hidden = false;
    };

    /* ---------- İlerleme ---------- */
    const store = {
        data: null,
        load() {
            if (!this.data) {
                try { this.data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { this.data = {}; }
            }
            return this.data;
        },
        save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* gizli mod vb. */ } },
        mod(id) { const d = this.load(); d[id] = d[id] || {}; return d[id]; }
    };
    RG.store = store;
    RG.markTool = function (modId, toolId) {
        const m = store.mod(modId);
        m.tools = m.tools || {};
        if (!m.tools[toolId]) { m.tools[toolId] = 1; store.save(); }
    };
    function isDone(id) {
        const q = store.mod(id).quiz;
        return !!(q && q.total && q.best / q.total >= PASS);
    }
    function updateProgress() {
        const done = MODULE_IDS.filter(isDone).length;
        document.querySelectorAll('[data-progress-text]').forEach(el => { el.textContent = done + ' / 10 bölüm tamamlandı'; });
        document.querySelectorAll('[data-progress-bar]').forEach(el => { el.style.width = (done * 10) + '%'; });
        document.querySelectorAll('.rg-nav a[data-mod]').forEach(a => {
            const id = a.dataset.mod;
            if (id === 'giris') return;
            const m = store.mod(id);
            a.classList.toggle('is-done', isDone(id));
            a.classList.toggle('is-seen', !!m.seen && !isDone(id));
        });
        document.querySelectorAll('[data-progress-for]').forEach(card => {
            const id = card.dataset.progressFor;
            const m = store.mod(id);
            const badge = card.querySelector('[data-badge]');
            let text = 'Başlanmadı', cls = '';
            if (isDone(id)) { text = 'Tamamlandı · %' + Math.round(100 * m.quiz.best / m.quiz.total); cls = 'is-done'; }
            else if (m.quiz && m.quiz.total) { text = 'En iyi: %' + Math.round(100 * m.quiz.best / m.quiz.total); cls = 'is-seen'; }
            else if (m.seen) { text = 'Başlandı'; cls = 'is-seen'; }
            if (badge) { badge.textContent = text; badge.className = 'rg-badge ' + cls; }
        });
        const cont = document.querySelector('[data-continue]');
        if (cont) {
            const next = MODULE_IDS.find(id => !isDone(id));
            const anySeen = MODULE_IDS.some(id => store.mod(id).seen);
            cont.setAttribute('href', '#' + (next || 'm1'));
            cont.querySelector('span').textContent = anySeen ? (next ? 'Kaldığın yerden devam et' : 'Baştan tekrar et') : 'Başla';
        }
    }
    RG.updateProgress = updateProgress;
    RG.isDone = isDone;
    RG.MODULE_IDS = MODULE_IDS;

    /* ---------- Çalışma kaydı: aktif süre ve özetin sonuna kadar okunması ---------- */
    let currentMod = null, lastActivity = Date.now();
    ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart', 'wheel'].forEach(ev =>
        window.addEventListener(ev, () => { lastActivity = Date.now(); }, { passive: true }));
    setInterval(() => {
        if (!currentMod || document.visibilityState !== 'visible' || Date.now() - lastActivity > 60000) return;
        const m = store.mod(currentMod);
        m.time = (m.time || 0) + 5;
        store.save();
    }, 5000);
    const readObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
        entries.forEach(en => {
            if (!en.isIntersecting) return;
            const id = en.target.closest('.rg-module').id;
            const m = store.mod(id);
            if (!m.readEnd) { m.readEnd = 1; store.save(); }
            readObserver.unobserve(en.target);
        });
    }, { threshold: 0.5 }) : null;
    function watchRead(section) {
        if (!readObserver || section.dataset.readWatch || MODULE_IDS.indexOf(section.id) < 0) return;
        section.dataset.readWatch = '1';
        const cards = section.querySelectorAll('.rg-grid > .rg-card');
        if (cards.length) readObserver.observe(cards[cards.length - 1]);
    }

    /* ---------- Soru motoru ---------- */
    function initQuiz(el) {
        const modId = el.dataset.quiz;
        const bank = (window.RG_DATA && RG_DATA.quiz[modId]) || [];
        if (!bank.length) return;
        let order, i, score, wrong;

        function start() {
            order = RG.shuffle(bank.map((_, k) => k));
            i = 0; score = 0; wrong = [];
            renderQ();
        }
        function renderQ() {
            const q = bank[order[i]];
            const opts = RG.shuffle(q.o.map((text, k) => ({ text, k })));
            const fb = RG.h('div', { class: 'rg-fb', hidden: true, 'aria-live': 'polite' });
            const next = RG.h('button', { type: 'button', class: 'rg-btn rg-btn--primary', hidden: true }, i < order.length - 1 ? 'Sonraki soru' : 'Sonucu gör');
            const list = RG.h('div', { class: 'rg-quiz__opts' });
            opts.forEach(opt => {
                const b = RG.h('button', { type: 'button', class: 'rg-opt' }, opt.text);
                b.addEventListener('click', () => {
                    list.querySelectorAll('button').forEach(x => { x.disabled = true; });
                    const correct = opt.k === q.a;
                    if (correct) score++; else wrong.push(q);
                    b.classList.add(correct ? 'is-right' : 'is-wrong');
                    const rightBtn = list.querySelectorAll('button')[opts.findIndex(x => x.k === q.a)];
                    rightBtn.classList.add('is-right');
                    RG.feedback(fb, correct ? 'ok' : 'bad', RG.h('strong', null, correct ? 'Doğru. ' : 'Yanlış. '), q.w || '');
                    next.hidden = false;
                    next.focus({ preventScroll: true });
                });
                list.append(b);
            });
            next.addEventListener('click', () => { i++; if (i < order.length) renderQ(); else finish(); });
            RG.clear(el).append(
                RG.h('div', { class: 'rg-quiz__head' },
                    RG.h('span', null, 'Soru ' + (i + 1) + ' / ' + order.length),
                    RG.h('span', { class: 'rg-quiz__bar' }, RG.h('span', { style: { width: (100 * i / order.length) + '%' } }))),
                RG.h('p', { class: 'rg-quiz__q' }, q.q),
                list, fb, RG.h('div', { class: 'rg-quiz__actions' }, next)
            );
        }
        function finish() {
            const m = store.mod(modId);
            m.attempts = (m.attempts || 0) + 1;
            if (m.first == null) m.first = Math.round(100 * score / order.length);
            const prev = m.quiz && m.quiz.total ? m.quiz.best / m.quiz.total : -1;
            if (score / order.length > prev) m.quiz = { best: score, total: order.length };
            store.save();
            updateProgress();
            const pct = Math.round(100 * score / order.length);
            const passed = score / order.length >= PASS;
            RG.clear(el).append(
                RG.h('div', { class: 'rg-quiz__result ' + (passed ? 'is-pass' : 'is-retry') },
                    RG.h('div', { class: 'rg-quiz__score' }, '%' + pct),
                    RG.h('div', null,
                        RG.h('strong', null, passed ? 'Bölümü tamamladın.' : 'Biraz daha tekrar.'),
                        RG.h('p', null, score + ' / ' + order.length + ' doğru. ' + (passed ? 'Hatırlama kartlarıyla birkaç gün sonra yeniden tekrar et.' : 'Özet notlara ve araçlara dönüp yeniden dene; %80 ile bölüm tamamlanır.')))),
                wrong.length ? RG.h('details', { class: 'rg-quiz__review' },
                    RG.h('summary', null, 'Yanlış yaptığın sorular (' + wrong.length + ')'),
                    RG.h('ul', null, wrong.map(q => RG.h('li', null, RG.h('strong', null, q.q), RG.h('br'), 'Doğru cevap: ' + q.o[q.a] + (q.w ? ' — ' + q.w : ''))))) : null,
                RG.h('div', { class: 'rg-quiz__actions' }, RG.h('button', { type: 'button', class: 'rg-btn', onclick: start }, RG.h('i', { class: 'fa-solid fa-rotate' }), ' Yeniden dene'))
            );
        }
        start();
    }

    /* ---------- Hatırlama kartları ---------- */
    function initCards(el) {
        const modId = el.dataset.cards;
        const all = (window.RG_DATA && RG_DATA.cards[modId]) || [];
        if (!all.length) return;
        let deck, known, flipped;
        function start() { deck = RG.shuffle(all); known = 0; flipped = false; render(); }
        function render() {
            if (!deck.length) {
                RG.clear(el).append(RG.h('div', { class: 'rg-flash__done' },
                    RG.h('i', { class: 'fa-solid fa-trophy' }),
                    RG.h('p', null, 'Tüm kartları bildin (' + all.length + ' kart).'),
                    RG.h('button', { type: 'button', class: 'rg-btn', onclick: start }, 'Baştan çevir')));
                return;
            }
            const c = deck[0];
            const card = RG.h('button', { type: 'button', class: 'rg-flash__card' + (flipped ? ' is-flipped' : ''), 'aria-label': flipped ? 'Kartın ön yüzüne dön' : 'Kartı çevir' },
                RG.h('span', { class: 'rg-flash__side rg-flash__front' }, RG.h('small', null, 'Soru'), c[0]),
                RG.h('span', { class: 'rg-flash__side rg-flash__back' }, RG.h('small', null, 'Cevap'), c[1]));
            card.addEventListener('click', () => { flipped = !flipped; card.classList.toggle('is-flipped', flipped); });
            const again = RG.h('button', { type: 'button', class: 'rg-btn', disabled: !flipped }, RG.h('i', { class: 'fa-solid fa-rotate-left' }), ' Tekrar göster');
            const ok = RG.h('button', { type: 'button', class: 'rg-btn rg-btn--primary', disabled: !flipped }, RG.h('i', { class: 'fa-solid fa-check' }), ' Biliyorum');
            card.addEventListener('click', () => { again.disabled = !flipped; ok.disabled = !flipped; });
            again.addEventListener('click', () => { deck.push(deck.shift()); flipped = false; render(); });
            ok.addEventListener('click', () => { deck.shift(); known++; flipped = false; render(); });
            RG.clear(el).append(
                RG.h('p', { class: 'rg-flash__meta' }, 'Kalan: ' + deck.length + ' · Bilinen: ' + known + ' / ' + all.length + ' · Kartı çevirmek için üstüne dokun.'),
                card,
                RG.h('div', { class: 'rg-flash__actions' }, again, ok));
        }
        start();
    }

    /* ---------- Araçlar ---------- */
    function initTools(section) {
        section.querySelectorAll('[data-tool]').forEach(el => {
            if (el.dataset.ready) return;
            el.dataset.ready = '1';
            const fn = RG.tools[el.dataset.tool];
            const body = RG.h('div', { class: 'rg-tool__body' });
            el.append(body);
            if (!fn) { body.textContent = 'Bu araç yüklenemedi.'; return; }
            try {
                fn(body, { mod: section.id, id: el.dataset.tool, mark: () => RG.markTool(section.id, el.dataset.tool) });
            } catch (err) {
                body.textContent = 'Bu araç yüklenirken bir hata oluştu.';
                console.error(err);
            }
        });
        section.querySelectorAll('[data-quiz]').forEach(el => { if (!el.dataset.ready) { el.dataset.ready = '1'; initQuiz(el); } });
        section.querySelectorAll('[data-cards]').forEach(el => { if (!el.dataset.ready) { el.dataset.ready = '1'; initCards(el); } });
    }

    /* ---------- Yönlendirme ---------- */
    const modules = Array.from(document.querySelectorAll('.rg-module'));
    const order = ['giris'].concat(MODULE_IDS, ['sinav']);

    function buildPager(section) {
        const pager = section.querySelector('.rg-pager');
        if (!pager || pager.childNodes.length) return;
        const idx = order.indexOf(section.id);
        const prev = order[idx - 1], next = order[idx + 1];
        const title = id => (document.getElementById(id) || {}).dataset ? document.getElementById(id).dataset.title : '';
        if (prev) pager.append(RG.h('a', { class: 'rg-pager__link', href: '#' + prev }, RG.h('small', null, '← Önceki'), RG.h('span', null, title(prev))));
        else pager.append(RG.h('span'));
        if (next) pager.append(RG.h('a', { class: 'rg-pager__link rg-pager__link--next', href: '#' + next }, RG.h('small', null, 'Sonraki →'), RG.h('span', null, (MODULE_IDS.indexOf(next) >= 0 ? (MODULE_IDS.indexOf(next) + 1) + '. ' : '') + title(next))));
    }

    function route() {
        const raw = decodeURIComponent(location.hash.slice(1));
        let target = document.getElementById(raw);
        let section = target && target.closest ? target.closest('.rg-module') : null;
        if (!section) { section = document.getElementById('giris'); target = null; }
        modules.forEach(m => { m.hidden = m !== section; });
        document.querySelectorAll('.rg-nav a[data-mod]').forEach(a => {
            if (a.dataset.mod === section.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
        });
        if (MODULE_IDS.indexOf(section.id) >= 0) { store.mod(section.id).seen = 1; store.save(); }
        currentMod = MODULE_IDS.indexOf(section.id) >= 0 ? section.id : null;
        watchRead(section);
        if (RG.onSection) RG.onSection(section.id);
        initTools(section);
        buildPager(section);
        updateProgress();
        document.title = (section.id === 'giris' ? 'Temel Odyoloji İnteraktif Çalışma Rehberi' : section.dataset.title + ' - Temel Odyoloji Rehberi') + ' - Atılım Atılgan';
        if (target && target !== section) {
            requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
        } else {
            window.scrollTo(0, 0);
        }
        // Mobilde menüyü bölüm seçilince kapat
        const box = document.querySelector('.rg-side__box');
        if (box && window.matchMedia('(max-width: 900px)').matches && raw) box.open = false;
    }

    // Bölüm içi bağlantılar adres çubuğunu değiştirmeden kaydırsın
    document.addEventListener('click', e => {
        const a = e.target.closest('.rg-jump a');
        if (!a) return;
        const t = document.getElementById(a.getAttribute('href').slice(1));
        if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });

    const reset = document.querySelector('[data-reset-progress]');
    if (reset) reset.addEventListener('click', () => {
        if (!window.confirm('Bu tarayıcıdaki rehber ilerlemesi silinsin mi?')) return;
        store.data = {};
        store.save();
        updateProgress();
    });

    window.addEventListener('hashchange', route);
    document.addEventListener('DOMContentLoaded', () => {
        if (window.matchMedia('(max-width: 900px)').matches) {
            const box = document.querySelector('.rg-side__box');
            if (box) box.open = false;
        }
        route();
    });
})();
