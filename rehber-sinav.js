/* Temel Odyoloji rehberi: final sınavı, çalışma kaydı ve PDF sonuç belgesi.
   Not: Site statik olduğu için tüm kayıtlar öğrencinin tarayıcısında tutulur. Doğrulama kodu,
   PDF üzerinde sonradan yapılan basit değişiklikleri yakalamak içindir; kesin bir güvenlik önlemi değildir. */
(function () {
    'use strict';
    const RG = window.RG;
    const { h } = RG;

    const MIN_TIME = 5 * 60;      // bölüm başına en az aktif çalışma süresi (sn)
    const EXAM_MIN = 45;          // sınav süresi (dk)
    const PASS_EXAM = 0.7;        // geçme oranı
    const PER_MODULE = 2;         // her bölümden havuzdan seçilecek soru
    const SALT = 'ODY-temel-rehber-2026';
    const PDF_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.14.0/html2pdf.bundle.min.js';
    const PDF_SRI = 'sha512-+9GoO5OUX2MmPRHUH5dnOY+KGReMLcxywEvQxvAI0y5JxXh/lkz99dKj4xdYfODP3dMFsoZRz4CF/vHcaqa2Ag==';
    const MOD_TITLE = {
        m1: 'Sesin özellikleri', m2: 'İşitme fizyolojisi', m3: 'Derece ve tip', m4: 'Saf ses odyometrisi ve diyapazon',
        m5: 'Konuşma odyometrisi', m6: 'Çocuklarda odyometri', m7: 'Maskeleme', m8: 'Akustik immitansmetri',
        m9: 'Otoakustik emisyonlar', m10: 'Vakalar'
    };

    /* ---------- Final soru havuzu (bölüm sorularından farklı) ---------- */
    const BANK = {
        m1: [
            { q: 'Bir sesin frekansı iki katına çıkarsa periyodu ne olur?', o: ['Yarıya iner', 'İki katına çıkar', 'Değişmez', 'Dört katına çıkar'], w: 'T = 1/f: frekans artarsa periyot aynı oranda kısalır.' },
            { q: 'Desibel (dB) ölçeği için hangisi doğrudur?', o: ['İki değerin oranının logaritmasıdır ve bir referans gerektirir', 'Doğrusal, mutlak bir birimdir', 'Yalnızca dB SPL olarak kullanılır', 'Referans gerektirmez'], w: 'dB her zaman bir referansa göre orandır (SPL, HL, SL).' },
            { q: 'Kulak kapatıldığında alçak frekanslarda kemik yolu duyarlılığının artmasına ne ad verilir?', o: ['Oklüzyon etkisi', 'Recruitment', 'Rollover', 'Çapraz işitme'], w: 'Osseotimpanik bileşen kulak kapanınca belirginleşir.' }
        ],
        m2: [
            { q: 'Tensor timpani kasını hangi sinir uyarır?', o: ['V. kraniyal sinir', 'VII. kraniyal sinir', 'VIII. kraniyal sinir', 'X. kraniyal sinir'], w: 'Stapedius VII., tensor timpani V. sinirle uyarılır.' },
            { q: 'Endolenf için hangisi doğrudur?', o: ['Skala mediadadır, yüksek K⁺ içerir ve ~+80 mV potansiyeldedir', 'Skala timpanidedir, yüksek Na⁺ içerir', 'Beyin omurilik sıvısıyla aynıdır', 'Yalnızca helikotremada bulunur'], w: 'Bu potansiyel farkı transdüksiyonun itici gücüdür.' },
            { q: 'Baziler membranın apeksinde hangi frekanslar kodlanır?', o: ['Düşük frekanslar', 'Yüksek frekanslar', 'Tüm frekanslar eşit', 'Yalnızca 4000 Hz'], w: 'Apeks geniş ve esnektir: düşük frekans.' }
        ],
        m3: [
            { q: '500–2000 Hz ortalamaları: hava yolu 30, kemik yolu 0 dB HL. Derece ve tip nedir?', o: ['Çok hafif, iletim tipi', 'Hafif, sensörinöral', 'Çok hafif, mikst', 'Normal'], w: 'SSO 30 → çok hafif; KY normal, HKA 30 dB → iletim tipi.' },
            { q: 'Eşiklerin tüm frekanslarda 20 dB\'lik bir aralıkta kaldığı konfigürasyon hangisidir?', o: ['Düz', 'Eğimli', 'Kurabiye ısırığı', 'Çentik'], w: 'Düz konfigürasyonun tanımıdır.' },
            { q: 'Mikst tip işitme kaybının tanımı hangisidir?', o: ['HY ve KY anormal, hava–kemik aralığı > 10 dB', 'HY anormal, KY normal', 'HY ve KY anormal, aralık ≤ 10 dB', 'Yalnızca KY anormal'], w: 'Hem iletim hem sensörinöral bileşen vardır.' }
        ],
        m4: [
            { q: 'Kemik yolu eşikleri genellikle hangi frekans aralığında ölçülür?', o: ['250–4000 Hz', '125–8000 Hz', '1000–8000 Hz', 'Yalnızca 1000 Hz'], w: 'Vibratörün çıkışı ve distorsiyonu bu aralığı sınırlar.' },
            { q: 'Serbest sahada ölçülen eşik neyi yansıtır?', o: ['Daha iyi işiten kulağı', 'Her kulağı ayrı ayrı', 'Daha kötü kulağı', 'Yalnızca kemik yolunu'], w: 'Serbest saha kulağa özgü bilgi vermez.' },
            { q: 'İki kulakta simetrik sensörinöral kayıpta Weber sonucu nedir?', o: ['Ortada', 'Sağa lateralize', 'Sola lateralize', 'Hiç duyulmaz'], w: 'Simetrik kayıpta iki koklea eşit uyarılır.' }
        ],
        m5: [
            { q: 'SRT testinde hangi protokol kullanılır?', o: ['10 dB azalt, 5 dB arttır', '5 dB azalt, 10 dB arttır', 'Sabit 40 dB SL', 'Yalnızca artan 10 dB adımlar'], w: 'Saf ses odyometrisindeki protokolün aynısıdır.' },
            { q: 'UCL (rahatsız edici düzey) klinikte en çok hangi amaçla kullanılır?', o: ['İşitme cihazının maksimum çıkışını belirlemek', 'SRT\'yi doğrulamak', 'Maskeleme düzeyini bulmak', 'Weber testini yorumlamak'], w: 'UCL cihazın MPO ayarında kullanılır.' },
            { q: 'Konuşmayı fark etme eşiği (KFE) hangi hastada tercih edilir?', o: ['Kelimeleri tekrar edemeyen hastada', 'Normal işiten yetişkinde', 'Yalnızca iletim tipi kayıpta', 'Rollover saptanan hastada'], w: 'Anlamak ya da tekrar etmek gerekmez.' }
        ],
        m6: [
            { q: 'GPO\'da ikinci test uygulayıcısının görevi nedir?', o: ['Çocuğun dikkatini sessiz oyuncaklarla merkezde tutmak', 'Ses vermek', 'Ödülü yakmak', 'Ebeveyni odadan çıkarmak'], w: 'Böylece baş çevirme sese bağlı olur.' },
            { q: 'DGO\'nun önemli bir sınırlılığı hangisidir?', o: ['Cevapların tekrarla hızla sönmesi (habituasyon)', 'Kulağa özgü eşik vermesi', 'Çok uzun sürmesi', 'Yalnızca kemik yolunu ölçmesi'], w: 'Ayrıca uygulayıcıya bağlıdır ve eşik değil MRL verir.' },
            { q: 'NU-CHIPS testinde her sayfada kaç resim vardır?', o: ['4', '6', '2', '8'], w: 'WIPI\'de 6 resim vardır.' }
        ],
        m7: [
            { q: 'İnsert kulaklıkla 250 Hz\'de oklüzyon etkisi yaklaşık kaç dB alınır?', o: ['10 dB', '15 dB', '0 dB', '20 dB'], w: 'İnsertte OE yalnızca 250 Hz\'de ~10 dB\'dir.' },
            { q: 'Maskeleme test kulağının eşiğini maskesiz eşikten daha iyi yapabilir mi?', o: ['Hayır; maskeli eşik aynı ya da daha kötüdür', 'Evet, her zaman', 'Yalnızca kemik yolunda', 'Yalnızca insertle'], w: 'Maske TEK\'in katılımını engeller; TK\'yi duyarlı yapmaz.' },
            { q: 'Santral maskeleme etkisi yaklaşık ne kadardır?', o: ['~5 dB', '~20 dB', '~40 dB', '0 dB'], w: 'Klinik olarak anlamlı sayılmaz.' }
        ],
        m8: [
            { q: 'Kulak yoluna +200 daPa basınç verildiğinde timpanik membrana ne olur?', o: ['İçe gerilir, esnekliği azalır', 'En esnek durumdadır', 'Dışa gerilir', 'Etkilenmez'], w: 'En yüksek admitans basınçların eşit olduğu noktadadır.' },
            { q: 'Refleks erimesi hangi frekanslarda yorumlanır?', o: ['500 ve 1000 Hz', '2000 ve 4000 Hz', 'Yalnızca 4000 Hz', 'Tüm frekanslarda eşit'], w: 'Yüksek frekanslarda normal adaptasyon fazladır.' },
            { q: 'Timpanometrik genişliğin (TW) 114 daPa\'dan geniş olması neyi düşündürür?', o: ['Orta kulakta sıvı', 'Kemikçik kopukluğu', 'Normal orta kulak', 'Retrokoklear lezyon'], w: 'Geniş ve yayvan tepe sıvıyla ilişkilidir.' }
        ],
        m9: [
            { q: 'TEOAE kaydında yüksek frekans yanıtları neden daha erken gelir?', o: ['Kokleanın tabanından kaynaklandıkları için', 'Daha şiddetli oldukları için', 'Orta kulak onları hızlandırdığı için', 'Klik yalnızca yüksek frekans içerdiği için'], w: 'Taban yakındadır; apeksten gelen düşük frekanslar geç gelir.' },
            { q: 'Hangi timpanogramda OAE genellikle alınamaz?', o: ['Tip B', 'Tip A', 'Tip Ad', 'Tip As (hafif)'], w: 'OAE iki yönlü orta kulak iletimine ihtiyaç duyar.' },
            { q: 'SOAE neden klinik tanıda kullanılmaz?', o: ['Normal işitenlerin bir kısmında bulunmadığından yokluğu patoloji göstermez', 'Ölçülmesi imkânsızdır', 'Yalnızca bebeklerde vardır', 'Orta kulaktan kaynaklanır'], w: 'Normal işitenlerin yalnızca %50–70\'inde vardır.' }
        ],
        m10: [
            { q: 'Test bataryası yaklaşımının temel amacı nedir?', o: ['Sonuçları birbirini doğrulayan testlerle çapraz kontrol etmek', 'Testi kısaltmak', 'Yalnızca objektif testlere güvenmek', 'Maskelemeyi gereksiz kılmak'], w: 'Jerger\'in çapraz kontrol ilkesi.' },
            { q: 'SOAP raporunda ölçülen eşikler hangi bölüme yazılır?', o: ['O (objektif)', 'S (subjektif)', 'A (değerlendirme)', 'P (plan)'], w: 'O bölümü yorumsuz bulguları içerir.' },
            { q: 'Tip A timpanogram, refleksler var, odyogramda 4 kHz çentiği, OAE 4 kHz\'de yok. Lezyon nerededir?', o: ['Koklea (dış tüy hücreleri)', 'Orta kulak', 'VIII. sinir', 'Beyin sapı'], w: 'Orta kulak normal, OAE kayıp bölgesinde yok: koklear.' }
        ]
    };

    /* ---------- Her sınavda farklı sayılar üreten uygulama soruları ---------- */
    const pick = RG.pick, rand = RG.rand, shuffle = RG.shuffle;
    function distinct(correct, pool, n) {
        const out = [];
        shuffle(pool).forEach(x => { if (x !== correct && out.indexOf(x) < 0 && out.length < n) out.push(x); });
        return [correct].concat(out);
    }
    const GEN = [
        // Refleks deseni → lezyon
        () => {
            const { LESIONS, rxResult, RES_TXT } = RG.rx;
            const sig = l => ['R', 'L'].map(st => ['ipsi', 'kontra'].map(k => rxResult(l, st, k).res).join('')).join('');
            const loose = l => sig(l).replace(/E/g, 'A');
            const t = pick(LESIONS.slice(1));
            const cell = (st, k) => RES_TXT[rxResult(t, st, k).res];
            const others = LESIONS.filter(l => l.id !== t.id && loose(l) !== loose(t)).map(l => l.label);
            return {
                mod: 'm8',
                q: 'Akustik refleks bulguları (uyaran kulağına göre): sağ ipsi ' + cell('R', 'ipsi') + ', sağ kontra ' + cell('R', 'kontra') + ', sol ipsi ' + cell('L', 'ipsi') + ', sol kontra ' + cell('L', 'kontra') + '. En olası lezyon yeri?',
                o: distinct(t.label, others, 3),
                w: 'Uyaran tarafı lezyonu bir satırı, VII. sinir lezyonu bir çaprazı, orta kulak üç ölçümü, orta hat iki kontralaterali etkiler.'
            };
        },
        // 3 frekans SSO → derece
        () => {
            let v;
            do { v = [rand(10, 95, 5), rand(10, 95, 5), rand(10, 95, 5)]; v.sort((a, b) => a - b); }
            while ((v[0] + v[1] + v[2]) % 3 !== 0 || v[2] - v[0] > 30);
            const order = shuffle(v);
            const p = (v[0] + v[1] + v[2]) / 3;
            const d = RG.degree(p);
            return {
                mod: 'm3',
                q: 'Hava yolu eşikleri: 500 Hz ' + order[0] + ', 1000 Hz ' + order[1] + ', 2000 Hz ' + order[2] + ' dB HL. Goodman sınıflamasına göre derece nedir?',
                o: distinct(d, RG.DEGREES, 3),
                w: 'SSO = ' + p + ' dB HL → ' + d + '.'
            };
        },
        // Tek frekansta HY/KY → tip
        () => {
            const type = pick(['İletim tipi', 'Sensörinöral', 'Mikst']);
            let ac, bc;
            if (type === 'İletim tipi') { bc = rand(0, 15, 5); ac = bc + rand(25, 45, 5); }
            else if (type === 'Sensörinöral') { bc = rand(35, 70, 5); ac = bc + rand(0, 5, 5); }
            else { bc = rand(35, 55, 5); ac = bc + rand(25, 40, 5); }
            return {
                mod: 'm3',
                q: 'Kulakta 500–2000 Hz ortalamaları: hava yolu ' + ac + ' dB HL, kemik yolu ' + bc + ' dB HL. Kayıp tipi nedir?',
                o: distinct(type, ['İletim tipi', 'Sensörinöral', 'Mikst', 'Normal'], 3),
                w: 'Hava–kemik aralığı ' + (ac - bc) + ' dB; kemik yolu ' + (bc > 25 ? 'anormal' : 'normal') + ' → ' + type + '.'
            };
        },
        // HY maskeleme kararı
        () => {
            const insert = Math.random() < 0.5, ia = insert ? 50 : 40;
            const need = Math.random() < 0.5;
            const tek = rand(0, 20, 5);
            const tk = tek + (need ? ia + rand(5, 20, 5) : ia - rand(5, 20, 5));
            const ans = need ? 'Evet, maske gerekir' : 'Hayır, gerekmez';
            return {
                mod: 'm7',
                q: (insert ? 'İnsert' : 'Kulak üstü') + ' kulaklıkla test kulağı hava yolu eşiği ' + tk + ' dB HL, test edilmeyen kulağın kemik yolu eşiği ' + tek + ' dB HL. Hava yolu ölçümünde maskeleme gerekir mi?',
                o: distinct(ans, ['Evet, maske gerekir', 'Hayır, gerekmez', 'Yalnızca kemik yolunda gerekir', 'Karar için SRT gerekir'], 3),
                w: 'TK HY − TEK KY = ' + (tk - tek) + ' dB; IA = ' + ia + ' dB → ' + (need ? '≥ IA, maske gerekir.' : '< IA, gerekmez.')
            };
        },
        // KY maske başlangıç düzeyi
        () => {
            const f = pick([250, 500, 1000, 2000]);
            const oe = { 250: 15, 500: 15, 1000: 10, 2000: 0 }[f];
            const tek = rand(0, 25, 5);
            const mbs = tek + 10 + oe;
            const pool = [mbs, tek + 10, mbs + 10, tek + oe, mbs + 5, tek + 20 + oe].map(String);
            return {
                mod: 'm7',
                q: 'Kulak üstü kulaklık, ' + f + ' Hz kemik yolu maskelemesi. Test edilmeyen kulağın hava yolu eşiği ' + tek + ' dB HL (iletim tipi kayıp yok). Başlangıç maske düzeyi kaç dB EM\'dir?',
                o: distinct(String(mbs), pool, 3).map(x => x + ' dB EM'),
                w: 'MBS = TEK HY + 10 + OE = ' + tek + ' + 10 + ' + oe + ' = ' + mbs + ' dB EM.'
            };
        },
        // DPOAE frekansı
        () => {
            const f1 = pick([1000, 1500, 2000, 2500, 3000, 4000]);
            const f2 = Math.round(f1 * 1.2 / 100) * 100;
            const dp = 2 * f1 - f2;
            const pool = [dp, 2 * f2 - f1, f1 + f2, f2 - f1, 2 * f1 + f2].map(String);
            return {
                mod: 'm9',
                q: 'DPOAE ölçümünde f1 = ' + f1 + ' Hz, f2 = ' + f2 + ' Hz. Klinikte ölçülen distorsiyon ürünü kaç Hz\'dir?',
                o: distinct(String(dp), pool, 3).map(x => x + ' Hz'),
                w: '2f1 − f2 = ' + (2 * f1) + ' − ' + f2 + ' = ' + dp + ' Hz.'
            };
        },
        // Timpanogram tipi
        () => {
            const cases = [
                { ytm: 0.8, tpp: rand(-60, 20, 10), vec: 1.2 },
                { ytm: 0.15, tpp: rand(-40, 10, 10), vec: 1.1 },
                { ytm: 2.3, tpp: rand(-30, 10, 10), vec: 1.4 },
                { ytm: 0.03, tpp: 0, vec: 0.9 },
                { ytm: 0.02, tpp: 0, vec: 4.2 },
                { ytm: 0.6, tpp: rand(-300, -150, 10), vec: 1.0 }
            ];
            const c = pick(cases);
            const t = RG.tympType(c);
            return {
                mod: 'm8',
                q: 'Yetişkinde timpanometri: statik admitans ' + RG.fmt(c.ytm, 2) + ' mmho, ' + (c.ytm < 0.1 ? 'belirgin tepe yok' : 'tepe basıncı ' + c.tpp + ' daPa') + ', kulak yolu hacmi ' + RG.fmt(c.vec, 1) + ' ml. Timpanogram tipi nedir?',
                o: distinct('Tip ' + t.type, ['Tip A', 'Tip As', 'Tip Ad', 'Tip B', 'Tip C'], 3),
                w: t.text
            };
        },
        // Rollover
        () => {
            const max = rand(64, 96, 4);
            const retro = Math.random() < 0.5;
            const min = retro ? max - rand(Math.ceil(max * 0.5 / 4) * 4, Math.ceil(max * 0.7 / 4) * 4, 4) : max - rand(0, 12, 4);
            const ri = (max - min) / max;
            const ans = 'RI = ' + RG.fmt(ri, 2) + '; ' + (ri > 0.4 ? 'retrokoklear patoloji lehine' : 'belirgin rollover yok');
            const alt = 'RI = ' + RG.fmt(ri, 2) + '; ' + (ri > 0.4 ? 'belirgin rollover yok' : 'retrokoklear patoloji lehine');
            const wrong = 'RI = ' + RG.fmt(min / max, 2) + '; ' + (min / max > 0.4 ? 'retrokoklear patoloji lehine' : 'belirgin rollover yok');
            return {
                mod: 'm5',
                q: 'PI-PB fonksiyonunda PB-max %' + max + ', daha yüksek şiddette en düşük skor (PB-min) %' + Math.max(0, min) + '. Rollover indeksi ve yorumu nedir?',
                o: distinct(ans, [alt, wrong, 'RI = ' + RG.fmt((max - min) / 100, 2) + '; ' + ((max - min) / 100 > 0.4 ? 'retrokoklear patoloji lehine' : 'belirgin rollover yok'), 'Rollover indeksi hesaplanamaz'], 3),
                w: '(PB-max − PB-min) / PB-max = (' + max + ' − ' + min + ') / ' + max + ' = ' + RG.fmt(ri, 2) + '; eşik 0,40.'
            };
        },
        // dB SL ya da dinamik alan
        () => {
            if (Math.random() < 0.5) {
                const t = rand(10, 60, 5), sl = pick([20, 30, 40]);
                const pool = [t + sl, sl, t, sl - t, t + sl + 10].map(String);
                return { mod: 'm1', q: 'Eşiği ' + t + ' dB HL olan kişiye ' + sl + ' dB SL ses verilecek. Odyometrede kaç dB HL seçilir?', o: distinct(String(t + sl), pool, 3).map(x => x + ' dB HL'), w: t + ' + ' + sl + ' = ' + (t + sl) + ' dB HL.' };
            }
            const srt = rand(10, 60, 5), ucl = rand(90, 110, 5);
            const pool = [ucl - srt, ucl + srt, ucl, srt + 40, ucl - srt - 10].map(String);
            return { mod: 'm5', q: 'SRT ' + srt + ' dB HL, UCL ' + ucl + ' dB HL. Dinamik alan kaç dB\'dir?', o: distinct(String(ucl - srt), pool, 3).map(x => x + ' dB'), w: 'DA = UCL − SRT = ' + (ucl - srt) + ' dB.' };
        }
    ];

    function buildExam() {
        const qs = [];
        RG.MODULE_IDS.forEach(id => shuffle(BANK[id]).slice(0, PER_MODULE).forEach(q => qs.push(Object.assign({ mod: id }, q))));
        const gens = [GEN[0], GEN[0], GEN[1], GEN[2], GEN[3], GEN[4], GEN[5], GEN[6], GEN[7], GEN[8]];
        gens.forEach(g => qs.push(g()));
        return shuffle(qs).map(q => {
            const opts = shuffle(q.o.map((t, i) => ({ t, ok: i === 0 })));
            return { q: q.q, o: opts.map(x => x.t), a: opts.findIndex(x => x.ok), w: q.w, mod: q.mod };
        });
    }

    RG.examBuild = buildExam; // tarayıcı konsolundan soru üreticilerini sınamak için

    /* ---------- Çalışma kaydı ve kilit ---------- */
    function status(id) {
        const m = RG.store.mod(id);
        return {
            id, done: RG.isDone(id), read: !!m.readEnd, tools: Object.keys(m.tools || {}).length, time: m.time || 0,
            best: m.quiz && m.quiz.total ? Math.round(100 * m.quiz.best / m.quiz.total) : null,
            first: m.first == null ? null : m.first, attempts: m.attempts || 0
        };
    }
    const gateOK = st => st.done && st.read && st.tools >= 1 && st.time >= MIN_TIME;
    const minutes = sec => Math.round(sec / 60);

    /* ---------- Doğrulama kodu ---------- */
    function fnv(str, seed) {
        let x = seed >>> 0;
        for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; }
        return x;
    }
    function code(name, no, correct, total, when) {
        const str = [name.trim().toLocaleUpperCase('tr-TR'), no.trim(), correct + '/' + total, when, SALT].join('|');
        const a = fnv(str, 2166136261).toString(36).toUpperCase().padStart(7, '0').slice(-4);
        const b = fnv(str, 374761393).toString(36).toUpperCase().padStart(7, '0').slice(-4);
        return a + '-' + b;
    }
    const pad = n => String(n).padStart(2, '0');
    const stamp = d => pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());

    /* ---------- Arayüz ---------- */
    const root = document.getElementById('rg-exam');
    if (!root) return;
    let phase = 'gate', exam = null, timer = null;
    const put = (...kids) => { RG.clear(root); kids.flat().forEach(k => { if (k != null && k !== false) root.append(k); }); };

    function examStore() {
        const d = RG.store.load();
        d.exam = d.exam || { attempts: [] };
        return d.exam;
    }
    function updateBadge() {
        const b = document.querySelector('[data-exam-badge]');
        if (!b) return;
        const ex = examStore();
        const last = ex.attempts[ex.attempts.length - 1];
        const open = RG.MODULE_IDS.every(id => gateOK(status(id)));
        b.className = 'rg-badge' + (last && last.pass ? ' is-done' : open ? ' is-seen' : '');
        b.textContent = last ? 'Son sonuç: %' + last.pct + (last.pass ? ' · Geçti' : '') : open ? 'Açık' : 'Kilitli';
    }

    function renderGate() {
        phase = 'gate';
        const rows = RG.MODULE_IDS.map(status);
        const all = rows.every(gateOK);
        const mark = ok => h('span', { class: ok ? 'ok' : 'no' }, ok ? '✔' : '✖');
        const table = h('div', { class: 'rg-table-wrap' }, h('table', { class: 'rg-gate' },
            h('thead', null, h('tr', null, h('th', null, 'Bölüm'), h('th', null, 'Bölüm testi ≥ %80'), h('th', null, 'Özet sonuna kadar'), h('th', null, 'Araç kullanıldı'), h('th', null, 'Aktif süre ≥ ' + minutes(MIN_TIME) + ' dk'))),
            h('tbody', null, rows.map((r, i) => h('tr', null,
                h('td', null, h('a', { href: '#' + r.id }, (i + 1) + '. ' + MOD_TITLE[r.id])),
                h('td', null, mark(r.done), r.best != null ? ' %' + r.best : ''),
                h('td', null, mark(r.read)),
                h('td', null, mark(r.tools >= 1), ' ' + r.tools),
                h('td', null, mark(r.time >= MIN_TIME), ' ' + minutes(r.time) + ' dk'))))));
        const ex = examStore();
        const name = h('input', { type: 'text', autocomplete: 'name', required: true, value: ex.name || '' });
        const no = h('input', { type: 'text', inputmode: 'numeric', value: ex.no || '' });
        const fb = h('div', { class: 'rg-fb', hidden: true });
        const start = h('button', { type: 'button', class: 'rg-btn rg-btn--primary', disabled: !all }, h('i', { class: 'fa-solid fa-play' }), ' Sınavı başlat');
        start.addEventListener('click', () => {
            if (!name.value.trim()) { RG.feedback(fb, 'warn', 'Belgede görünmesi için adını ve soyadını yaz.'); name.focus(); return; }
            ex.name = name.value.trim(); ex.no = no.value.trim();
            RG.store.save();
            startExam();
        });
        const past = ex.attempts.length ? h('div', { class: 'rg-card', style: { marginTop: '16px' } },
            h('h3', null, h('i', { class: 'fa-solid fa-clock-rotate-left' }), ' Önceki denemeler'),
            h('ul', null, ex.attempts.map((a, i) => h('li', null, (i + 1) + '. deneme — ' + a.when + ': ' + a.correct + ' / ' + a.total + ' (%' + a.pct + ') ' + (a.pass ? 'Geçti' : 'Kaldı')))),
            h('button', { type: 'button', class: 'rg-btn rg-btn--sm', onclick: () => showResult(ex.attempts[ex.attempts.length - 1], null) }, h('i', { class: 'fa-solid fa-file-pdf' }), ' Son sonucu görüntüle / PDF indir')) : null;
        put(
            h('div', { class: 'rg-goals' }, h('h2', null, 'Sınav nasıl açılır?'),
                h('p', null, 'Her bölümde: bölüm testinde en az %80, özet kartlarını sonuna kadar okuma, en az bir etkileşimli araç kullanma ve en az ' + minutes(MIN_TIME) + ' dakika aktif çalışma. Aktif süre yalnızca sayfa açık ve sen etkileşimdeyken sayılır.')),
            h('h2', { class: 'rg-h2' }, 'Çalışma durumun'), table,
            all ? h('div', { class: 'rg-fb rg-fb--ok' }, h('i', { class: 'fa-solid fa-lock-open' }), h('div', null, 'Tüm bölümleri tamamladın; sınav açık.'))
                : h('div', { class: 'rg-fb rg-fb--warn' }, h('i', { class: 'fa-solid fa-lock' }), h('div', null, 'Sınav henüz kilitli. ✖ işaretli bölümleri tamamla.')),
            h('h2', { class: 'rg-h2' }, 'Sınav kuralları'),
            h('ul', { class: 'rg-card', style: { paddingLeft: '36px' } },
                h('li', null, '30 soru: her bölümden 2 kavram sorusu ve sayıları her sınavda değişen 10 uygulama sorusu (odyogram, maskeleme, refleks, timpanogram, OAE, konuşma).'),
                h('li', null, 'Süre ' + EXAM_MIN + ' dakika; süre bitince sınav kendiliğinden tamamlanır.'),
                h('li', null, 'Sorular arasında geri dönüp cevabını değiştirebilirsin. Geçme notu %' + Math.round(PASS_EXAM * 100) + '.'),
                h('li', null, 'Sınav sırasında sayfadan ya da sınav bölümünden ayrılmalar sayılır ve belgeye yazılır.'),
                h('li', null, 'Sonuç belgesi; puanı, konulara göre dağılımı ve rehberdeki çalışma kaydını içerir.')),
            h('div', { class: 'rg-form' }, h('label', null, 'Ad Soyad', name), h('label', null, 'Öğrenci numarası', no)),
            h('div', { class: 'rg-btns' }, start), fb, past, verifyBox());
        updateBadge();
    }

    function startExam() {
        exam = { qs: buildExam(), ans: [], i: 0, start: Date.now(), leaves: 0 };
        phase = 'run';
        window.addEventListener('beforeunload', warnUnload);
        clearInterval(timer);
        timer = setInterval(tick, 1000);
        renderQ();
        window.scrollTo(0, root.getBoundingClientRect().top + window.scrollY - 120);
    }
    function warnUnload(e) { e.preventDefault(); e.returnValue = ''; }
    function left() {
        return Math.max(0, EXAM_MIN * 60 - Math.floor((Date.now() - exam.start) / 1000));
    }
    function tick() {
        const t = left();
        const el = root.querySelector('.rg-exam__timer');
        if (el) { el.textContent = pad(Math.floor(t / 60)) + ':' + pad(t % 60); el.classList.toggle('is-low', t < 300); }
        if (t <= 0) finish(true);
    }
    document.addEventListener('visibilitychange', () => { if (phase === 'run' && document.visibilityState === 'hidden') exam.leaves++; });
    RG.onSection = id => {
        if (id !== 'sinav') { if (phase === 'run') exam.leaves++; return; }
        if (phase === 'gate') renderGate();
    };

    function renderQ() {
        const q = exam.qs[exam.i], n = exam.qs.length;
        const answered = exam.ans.filter(a => a != null).length;
        const opts = h('div', { class: 'rg-quiz__opts' }, q.o.map((t, k) => {
            const b = h('button', { type: 'button', class: 'rg-opt', 'aria-pressed': String(exam.ans[exam.i] === k) }, String.fromCharCode(65 + k) + ') ' + t);
            b.addEventListener('click', () => { exam.ans[exam.i] = k; renderQ(); });
            return b;
        }));
        const nav = h('div', { class: 'rg-exam__nav', 'aria-label': 'Sorular' }, exam.qs.map((_, k) => {
            const b = h('button', { type: 'button', class: exam.ans[k] != null ? 'is-answered' : '', 'aria-current': String(k === exam.i), 'aria-label': 'Soru ' + (k + 1) }, String(k + 1));
            b.addEventListener('click', () => { exam.i = k; renderQ(); });
            return b;
        }));
        const prev = h('button', { type: 'button', class: 'rg-btn', disabled: exam.i === 0, onclick: () => { exam.i--; renderQ(); } }, '← Önceki');
        const next = h('button', { type: 'button', class: 'rg-btn', disabled: exam.i === n - 1, onclick: () => { exam.i++; renderQ(); } }, 'Sonraki →');
        const end = h('button', { type: 'button', class: 'rg-btn rg-btn--primary' }, h('i', { class: 'fa-solid fa-flag-checkered' }), ' Sınavı bitir');
        end.addEventListener('click', () => {
            const empty = n - exam.ans.filter(a => a != null).length;
            if (window.confirm(empty ? empty + ' soru boş. Yine de sınavı bitirmek istiyor musun?' : 'Sınavı bitirip sonucu görmek istiyor musun?')) finish(false);
        });
        put(
            h('div', { class: 'rg-exam__bar' }, h('span', null, 'Soru ' + (exam.i + 1) + ' / ' + n + ' · Cevaplanan ' + answered), h('span', null, h('i', { class: 'fa-regular fa-clock' }), ' ', h('span', { class: 'rg-exam__timer' }, '--:--'))),
            h('div', { class: 'rg-quiz' }, h('p', { class: 'rg-quiz__q', style: { marginTop: 0 } }, q.q), opts,
                h('div', { class: 'rg-btns', style: { justifyContent: 'space-between' } }, h('div', { class: 'rg-btns', style: { marginTop: 0 } }, prev, next), end), nav));
        tick();
    }

    function finish(timeout) {
        if (phase !== 'run') return;
        phase = 'result';
        clearInterval(timer);
        window.removeEventListener('beforeunload', warnUnload);
        const ex = examStore();
        const total = exam.qs.length;
        const correct = exam.qs.filter((q, k) => exam.ans[k] === q.a).length;
        const byMod = {};
        exam.qs.forEach((q, k) => { byMod[q.mod] = byMod[q.mod] || [0, 0]; byMod[q.mod][1]++; if (exam.ans[k] === q.a) byMod[q.mod][0]++; });
        const when = stamp(new Date());
        const attempt = {
            when, correct, total, pct: Math.round(100 * correct / total), pass: correct / total >= PASS_EXAM,
            dur: Math.round((Date.now() - exam.start) / 1000), leaves: exam.leaves, timeout: !!timeout, byMod,
            name: ex.name, no: ex.no, n: ex.attempts.length + 1,
            study: RG.MODULE_IDS.map(status)
        };
        attempt.code = code(attempt.name, attempt.no || '', correct, total, when);
        ex.attempts.push(attempt);
        RG.store.save();
        updateBadge();
        showResult(attempt, exam);
    }

    function showResult(at, ex) {
        phase = 'result';
        const pdfBtn = h('button', { type: 'button', class: 'rg-btn rg-btn--primary' }, h('i', { class: 'fa-solid fa-file-pdf' }), ' Sonuç belgesini PDF indir');
        const fb = h('div', { class: 'rg-fb', hidden: true });
        pdfBtn.addEventListener('click', () => downloadPdf(at, pdfBtn, fb));
        const wrong = ex ? ex.qs.map((q, k) => ({ q, k, a: ex.ans[k] })).filter(x => x.a !== x.q.a) : [];
        put(
            h('div', { class: 'rg-quiz' },
                h('div', { class: 'rg-quiz__result ' + (at.pass ? 'is-pass' : 'is-retry') },
                    h('div', { class: 'rg-quiz__score' }, '%' + at.pct),
                    h('div', null, h('strong', null, at.pass ? 'Tebrikler, sınavı geçtin.' : 'Geçme notuna (%' + Math.round(PASS_EXAM * 100) + ') ulaşamadın.'),
                        h('p', null, at.correct + ' / ' + at.total + ' doğru · ' + minutes(at.dur) + ' dk · ' + at.when + (at.timeout ? ' · süre doldu' : '') + ' · ' + at.n + '. deneme')))),
            h('div', { class: 'rg-btns' }, pdfBtn, h('button', { type: 'button', class: 'rg-btn', onclick: renderGate }, h('i', { class: 'fa-solid fa-rotate' }), ' Sınav sayfasına dön')), fb,
            h('h2', { class: 'rg-h2' }, 'Konulara göre'),
            h('div', { class: 'rg-stats' }, Object.keys(at.byMod).sort((a, b) => RG.MODULE_IDS.indexOf(a) - RG.MODULE_IDS.indexOf(b)).map(id =>
                h('div', { class: 'rg-stat' }, h('small', null, (RG.MODULE_IDS.indexOf(id) + 1) + '. ' + MOD_TITLE[id]), h('strong', null, at.byMod[id][0] + ' / ' + at.byMod[id][1])))),
            wrong.length ? h('details', { class: 'rg-quiz__review', open: true }, h('summary', null, 'Yanlış ya da boş bıraktığın sorular (' + wrong.length + ')'),
                h('ul', null, wrong.map(x => h('li', null, h('strong', null, x.q.q), h('br'),
                    'Senin cevabın: ' + (x.a == null ? 'boş' : x.q.o[x.a]) + ' · Doğru: ' + x.q.o[x.q.a] + (x.q.w ? ' — ' + x.q.w : ''))))) : null,
            verifyBox());
        window.scrollTo(0, root.getBoundingClientRect().top + window.scrollY - 120);
    }

    /* ---------- PDF ---------- */
    let libPromise = null;
    function loadLib() {
        if (window.html2pdf) return Promise.resolve();
        if (libPromise) return libPromise;
        libPromise = new Promise((res, rej) => {
            const sc = document.createElement('script');
            sc.src = PDF_LIB; sc.integrity = PDF_SRI; sc.crossOrigin = 'anonymous'; sc.referrerPolicy = 'no-referrer';
            sc.onload = () => res(); sc.onerror = () => { libPromise = null; rej(new Error('yüklenemedi')); };
            document.head.appendChild(sc);
        });
        return libPromise;
    }
    function reportEl(at) {
        const td = 'padding:5px 7px;border-bottom:1px solid #e2e8f0;text-align:center;';
        const tdl = td + 'text-align:left;';
        const th = 'padding:6px 7px;background:#f1f5f9;border-bottom:1px solid #cbd5e1;font-weight:600;text-align:center;';
        const yes = b => b ? '<span style="color:#15803d;font-weight:700">✔</span>' : '<span style="color:#b91c1c;font-weight:700">✖</span>';
        const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        const studyRows = at.study.map((r, i) => `<tr><td style="${tdl}">${i + 1}. ${MOD_TITLE[r.id]}</td><td style="${td}">${minutes(r.time)} dk</td><td style="${td}">${yes(r.read)}</td><td style="${td}">${r.tools}</td><td style="${td}">${r.first == null ? '—' : '%' + r.first}</td><td style="${td}">${r.best == null ? '—' : '%' + r.best}</td><td style="${td}">${r.attempts}</td></tr>`).join('');
        const totalTime = at.study.reduce((a, r) => a + r.time, 0);
        const modRows = RG.MODULE_IDS.filter(id => at.byMod[id]).map(id => `<tr><td style="${tdl}">${RG.MODULE_IDS.indexOf(id) + 1}. ${MOD_TITLE[id]}</td><td style="${td}">${at.byMod[id][0]} / ${at.byMod[id][1]}</td></tr>`).join('');
        const el = document.createElement('div');
        el.style.cssText = 'width:680px;padding:8px 4px;font-family:Inter,Arial,sans-serif;color:#1e293b;font-size:12px;line-height:1.45;background:#fff;';
        el.innerHTML = `
            <div style="border-bottom:3px solid #1e3a8a;padding-bottom:10px;margin-bottom:14px;">
              <div style="font-size:11px;color:#64748b;letter-spacing:.05em;text-transform:uppercase;">İstanbul Medeniyet Üniversitesi · Odyoloji · Temel Odyoloji</div>
              <div style="font-size:20px;font-weight:700;color:#1e3a8a;margin-top:4px;">İnteraktif Çalışma Rehberi · Final Sınavı Sonuç Belgesi</div>
            </div>
            <table style="width:100%;border-collapse:collapse;margin-bottom:14px;font-size:12.5px;">
              <tr><td style="padding:3px 0;width:150px;color:#64748b;">Ad Soyad</td><td style="padding:3px 0;font-weight:600;">${esc(at.name)}</td>
                  <td style="padding:3px 0;width:120px;color:#64748b;">Tarih</td><td style="padding:3px 0;">${at.when}</td></tr>
              <tr><td style="padding:3px 0;color:#64748b;">Öğrenci numarası</td><td style="padding:3px 0;font-weight:600;">${esc(at.no) || '—'}</td>
                  <td style="padding:3px 0;color:#64748b;">Sınav süresi</td><td style="padding:3px 0;">${minutes(at.dur)} dk${at.timeout ? ' (süre doldu)' : ''}</td></tr>
              <tr><td style="padding:3px 0;color:#64748b;">Deneme</td><td style="padding:3px 0;">${at.n}. deneme</td>
                  <td style="padding:3px 0;color:#64748b;">Sayfadan ayrılma</td><td style="padding:3px 0;">${at.leaves}</td></tr>
            </table>
            <div style="display:flex;align-items:center;gap:18px;background:${at.pass ? '#dcfce7' : '#fef3c7'};border-radius:10px;padding:12px 16px;margin-bottom:16px;">
              <div style="font-size:34px;font-weight:700;color:${at.pass ? '#15803d' : '#b45309'};">%${at.pct}</div>
              <div><div style="font-size:16px;font-weight:700;">${at.pass ? 'GEÇTİ' : 'GEÇEMEDİ'}</div>
              <div>${at.correct} / ${at.total} doğru · geçme notu %${Math.round(PASS_EXAM * 100)}</div></div>
            </div>
            <div style="display:flex;gap:16px;align-items:flex-start;">
              <div style="flex:0 0 210px;">
                <div style="font-weight:700;color:#1e3a8a;margin-bottom:6px;">Konulara göre sınav sonucu</div>
                <table style="width:100%;border-collapse:collapse;"><tr><th style="${th}text-align:left;">Bölüm</th><th style="${th}">Doğru</th></tr>${modRows}</table>
              </div>
              <div style="flex:1;">
                <div style="font-weight:700;color:#1e3a8a;margin-bottom:6px;">Rehberdeki çalışma kaydı</div>
                <table style="width:100%;border-collapse:collapse;font-size:11px;">
                  <tr><th style="${th}text-align:left;">Bölüm</th><th style="${th}">Aktif süre</th><th style="${th}">Özet okundu</th><th style="${th}">Araç</th><th style="${th}">Test ilk</th><th style="${th}">Test en iyi</th><th style="${th}">Deneme</th></tr>
                  ${studyRows}
                  <tr><td style="${tdl}font-weight:700;">Toplam</td><td style="${td}font-weight:700;">${minutes(totalTime)} dk</td><td colspan="5" style="${td}"></td></tr>
                </table>
              </div>
            </div>
            <div style="margin-top:18px;padding:10px 12px;border:1px dashed #94a3b8;border-radius:8px;display:flex;justify-content:space-between;align-items:center;">
              <div><div style="color:#64748b;font-size:11px;">Doğrulama kodu</div><div style="font-size:18px;font-weight:700;letter-spacing:.08em;">${at.code}</div></div>
              <div style="max-width:430px;font-size:10.5px;color:#64748b;">Kod; ad soyad, öğrenci numarası, doğru/toplam ve tarih bilgisinden üretilir. Rehberin "Final sınavı" sayfasındaki doğrulama bölümünden kontrol edilebilir.</div>
            </div>
            <div style="margin-top:12px;font-size:10px;color:#64748b;">Bu belge öğrencinin tarayıcısında üretilmiştir. Çalışma kaydı (aktif süre, okuma, araç kullanımı, bölüm testleri) aynı tarayıcıda tutulan verilere dayanır. atilimatilgan.github.io/rehber-temel-odyoloji.html</div>`;
        return el;
    }
    function downloadPdf(at, btn, fb) {
        btn.disabled = true;
        RG.feedback(fb, 'info', 'Belge hazırlanıyor…');
        loadLib().then(() => {
            const el = reportEl(at);
            const holder = document.createElement('div');
            holder.style.cssText = 'position:fixed;left:-10000px;top:0;';
            holder.appendChild(el);
            document.body.appendChild(holder);
            const slug = (at.no || at.name || 'ogrenci').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            return window.html2pdf().set({
                margin: [12, 12, 12, 12], filename: 'temel-odyoloji-final-' + slug + '.pdf',
                image: { type: 'jpeg', quality: 0.95 }, html2canvas: { scale: 2, backgroundColor: '#ffffff' },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            }).from(el).save().then(() => { holder.remove(); RG.feedback(fb, 'ok', 'PDF indirildi.'); });
        }).catch(() => {
            RG.feedback(fb, 'warn', 'PDF kütüphanesi yüklenemedi. Yazdırma penceresinden "PDF olarak kaydet" seçebilirsin.');
            const w = window.open('', '_blank');
            if (w) { w.document.write('<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Sonuç belgesi</title></head><body></body></html>'); w.document.body.appendChild(reportEl(at)); w.document.close(); w.print(); }
        }).finally(() => { btn.disabled = false; });
    }

    /* ---------- Öğretim elemanı için doğrulama ---------- */
    function verifyBox() {
        const f = (label, attrs) => { const i = h('input', Object.assign({ type: 'text' }, attrs)); return [h('label', null, label, i), i]; };
        const [l1, iName] = f('Ad Soyad');
        const [l2, iNo] = f('Öğrenci numarası');
        const [l3, iCor] = f('Doğru sayısı', { inputmode: 'numeric' });
        const [l4, iTot] = f('Soru sayısı', { inputmode: 'numeric', value: '30' });
        const [l5, iWhen] = f('Tarih (belgedeki gibi)', { placeholder: 'GG.AA.YYYY SS:DD' });
        const [l6, iCode] = f('Doğrulama kodu', { placeholder: 'XXXX-XXXX' });
        const fb = h('div', { class: 'rg-fb', hidden: true });
        const btn = h('button', { type: 'button', class: 'rg-btn rg-btn--sm' }, 'Kontrol et');
        btn.addEventListener('click', () => {
            const c = code(iName.value, iNo.value, iCor.value.trim(), iTot.value.trim(), iWhen.value.trim());
            const ok = c === iCode.value.trim().toUpperCase();
            RG.feedback(fb, ok ? 'ok' : 'bad', ok ? 'Kod belgedeki bilgilerle uyumlu.' : 'Kod uyuşmuyor: belgedeki bilgiler değiştirilmiş ya da yanlış yazılmış olabilir.');
        });
        return h('details', { class: 'rg-verify' }, h('summary', null, 'Öğretim elemanı için: belge doğrulama'),
            h('p', { class: 'rg-hint' }, 'Belgedeki bilgileri aynen yaz. Kod, belgede sonradan yapılan değişiklikleri (ör. puanın düzeltilmesi) yakalamaya yardımcı olur.'),
            h('div', { class: 'rg-form' }, l1, l2, l3, l4, l5, l6), h('div', { class: 'rg-btns' }, btn), fb);
    }

    document.addEventListener('DOMContentLoaded', updateBadge);
    window.addEventListener('hashchange', updateBadge);
})();
