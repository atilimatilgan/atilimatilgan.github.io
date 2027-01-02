/* Odyogram Çizici: arayüz. Çizim ve hesaplar app-odyogram-cizim.js içindedir.
   Hiçbir veri gönderilmez; girilenler yalnızca bu sekmede (sessionStorage) durur. */
(() => {
  'use strict';
  const O = window.ODY, L = document.documentElement.lang === 'tr' ? 'tr' : 'en', KEY = 'odyogram:v1';
  const T = {
    tr: {
      ear: 'Kulak', R: 'Sağ', L: 'Sol', type: 'Sembol', ac: 'Hava', acm: 'Hava, maskeli', bc: 'Kemik', bcm: 'Kemik, maskeli',
      colac: 'Hava', colacm: 'Hava maskeli', colbc: 'Kemik', colbcm: 'Kemik maskeli',
      nr: 'Yanıt yok', hint: 'Eşiği koymak için odyograma dokun. Aynı noktaya yeniden dokununca silinir.',
      placed: (w, f, v) => `${w}, ${f} Hz: ${v}`, removed: 'silindi', nrv: v => `${v} dB HL, yanıt yok`, v: v => `${v} dB HL`,
      tableR: 'Sağ kulak eşikleri', tableL: 'Sol kulak eşikleri', unit: 'dB HL', hz: 'Hz',
      cellHint: 'Değeri yaz ya da bir kutu seçip düğmeleri kullan.', del: 'Sil', minus: '5 dB azalt', plus: '5 dB artır',
      bad: `Değer −10 ile 120 dB HL arasında olmalı.`,
      avg: 'Ortalamalar ve derece', scale: 'Sınıflama', meas: 'Ölçüm', mean: f => `${f.join(', ')} Hz`, degree: 'Derece', better: 'Derece (iyi kulak)',
      need: f => `${f.join(', ')} Hz eksik`, needBoth: 'İki kulağın da 500, 1000, 2000 ve 4000 Hz eşikleri gerekli.',
      scales: { goodman: 'Goodman (1965) / ANSI 1989', clark: 'Clark (1981), ASHA', bsa: 'BSA (2018)', who: 'DSÖ (2021)' },
      names: {
        goodman: { normal: 'Normal', mild: 'Çok hafif (mild)', moderate: 'Hafif (moderate)', modsevere: 'Orta (moderately severe)', severe: 'İleri (severe)', profound: 'Çok ileri (profound)' },
        clark: { normal: 'Normal', slight: 'Slight (16–25 dB)', mild: 'Mild (26–40 dB)', moderate: 'Moderate (41–55 dB)', modsevere: 'Moderately severe (56–70 dB)', severe: 'Severe (71–90 dB)', profound: 'Profound (91 dB ve üstü)' },
        bsa: { below: '20 dB ve altı, kategori tanımlı değil', mild: 'Mild (21–40 dB)', moderate: 'Moderate (41–70 dB)', severe: 'Severe (71–95 dB)', profound: 'Profound (95 dB üstü)' },
        who: { normal: 'Normal (20 dB altı)', mild: 'Mild (20–<35 dB)', moderate: 'Moderate (35–<50 dB)', modsevere: 'Moderately severe (50–<65 dB)', severe: 'Severe (65–<80 dB)', profound: 'Profound (80–<95 dB)', complete: 'Complete or total (95 dB ve üstü)', unilateral: 'Unilateral' },
        unknown: 'Belirlenemez, yanıt yok'
      },
      notes: {
        goodman: 'Temel Odyoloji rehberindeki tabloyla aynıdır. Ortalama en yakın dB’ye yuvarlanarak yerleştirilir.',
        clark: 'ASHA’nın sitesindeki tablo. ASHA sayfası ortalamaya girecek frekansları belirtmiyor; burada 500, 1000 ve 2000 Hz kullanılır.',
        bsa: '250–4000 Hz arasındaki beş frekansın ortalaması. Yanıt alınamayan frekans 130 dB HL sayılır.',
        who: 'Derece, iyi kulağın dört frekans ortalamasına göre verilir. İyi kulak 20 dB altında, kötü kulak 35 dB ve üstündeyse “unilateral” olur.'
      },
      bound: 'Yanıt alınamayan frekansta gerçek eşik bilinmediği için ortalama “>” ile alt sınır olarak verilir.',
      maskedNote: 'Aynı frekansta maskeli hava yolu eşiği varsa çizgi ve ortalamalar onu kullanır.',
      fig: 'Görsel', lay: 'Düzen', one: 'Tek odyogram', two: 'Kulaklar ayrı', col: 'Renk', color: 'Renkli', bw: 'Siyah beyaz', lang: 'Görselin dili',
      key: 'Sembol anahtarı', showAvg: 'Saf ses ortalaması', boneLine: 'Kemik yolunu kesik çizgiyle birleştir',
      png: 'PNG indir', svg: 'SVG indir', copyImg: 'Görseli kopyala', copyVal: 'Değerleri kopyala', file: 'odyogram',
      example: 'Örnek yükle', clear: 'Temizle', undo: 'Geri al', copied: 'Kopyalandı.', copyFail: 'Tarayıcı kopyalamaya izin vermedi. PNG indirmeyi dene.', copyValFail: 'Tarayıcı kopyalamaya izin vermedi.', dlFail: 'Görsel hazırlanamadı.', emptyFig: 'Önce en az bir eşik gir.',
      figHint: 'PNG 300 dpi’dır. SVG, kaliteyi bozmadan büyütülür ve Illustrator ya da Inkscape’te düzenlenir.',
      priv: 'Girdiğin değerler hiçbir yere gönderilmez, sekmeyi kapatınca silinir. Hasta adı ya da kimlik bilgisi istenmez.',
      about: 'Kullanılan kurallar', rules: [
        'Eksenler ve semboller ASHA’nın 1990 tarihli odyometrik sembol kılavuzuna dayanır: bir oktav 20 dB’ye eşittir, 0 dB çizgisi belirgindir, yanıt yok sembolleri çizgiyle birleştirilmez.',
        'Maskeli hava yolu sağda kare içinde O, solda kare içinde X ile gösterilir. ISO 8253-1’de bunun yerine sağda üçgen, solda boş kare kullanılır.',
        'Kemik yolu sembolleri mastoid yerleşimi içindir (sağ &lt; ve [, sol &gt; ve ]). ASHA 1990, maskesiz kemik yolunda kulak belirtmeyen ters V sembolünü önerir; burada klinikte yaygın olan &lt; ve &gt; kullanıldı.',
        'Birleşik Krallık kılavuzunun (BSA 2018) kendi sembol şeması vardır; burada uygulanmadı. Dergin ya da kurumun ayrı bir kural istiyorsa onu esas al.',
        'Bu bir çizim aracıdır, tanı koymaz. Kaybın tipini yorumlamaz.'],
      sources: 'Kaynaklar', chart: w => `Odyogram, ${w}. Değerler tabloda düzenlenebilir.`, both: 'iki kulak'
    },
    en: {
      ear: 'Ear', R: 'Right', L: 'Left', type: 'Symbol', ac: 'Air', acm: 'Air, masked', bc: 'Bone', bcm: 'Bone, masked',
      colac: 'Air', colacm: 'Air masked', colbc: 'Bone', colbcm: 'Bone masked',
      nr: 'No response', hint: 'Tap the audiogram to place a threshold. Tap the same point again to remove it.',
      placed: (w, f, v) => `${w}, ${f} Hz: ${v}`, removed: 'removed', nrv: v => `${v} dB HL, no response`, v: v => `${v} dB HL`,
      tableR: 'Right ear thresholds', tableL: 'Left ear thresholds', unit: 'dB HL', hz: 'Hz',
      cellHint: 'Type a value, or select a box and use the buttons.', del: 'Delete', minus: 'Decrease by 5 dB', plus: 'Increase by 5 dB',
      bad: 'The value must be between −10 and 120 dB HL.',
      avg: 'Averages and degree', scale: 'Classification', meas: 'Measure', mean: f => `${f.join(', ')} Hz`, degree: 'Degree', better: 'Degree (better ear)',
      need: f => `${f.join(', ')} Hz missing`, needBoth: 'Needs 500, 1000, 2000 and 4000 Hz thresholds in both ears.',
      scales: { goodman: 'Goodman (1965) / ANSI 1989', clark: 'Clark (1981), ASHA', bsa: 'BSA (2018)', who: 'WHO (2021)' },
      names: {
        goodman: { normal: 'Normal', mild: 'Mild', moderate: 'Moderate', modsevere: 'Moderately severe', severe: 'Severe', profound: 'Profound' },
        clark: { normal: 'Normal', slight: 'Slight', mild: 'Mild', moderate: 'Moderate', modsevere: 'Moderately severe', severe: 'Severe', profound: 'Profound' },
        bsa: { below: '20 dB or better, no category defined', mild: 'Mild', moderate: 'Moderate', severe: 'Severe', profound: 'Profound' },
        who: { normal: 'Normal', mild: 'Mild', moderate: 'Moderate', modsevere: 'Moderately severe', severe: 'Severe', profound: 'Profound', complete: 'Complete or total', unilateral: 'Unilateral' },
        unknown: 'Cannot be determined, no response'
      },
      notes: {
        goodman: 'Normal up to 25, mild 26–40, moderate 41–55, moderately severe 56–70, severe 71–90, profound above 90 dB HL. The average is rounded to the nearest dB.',
        clark: 'The table on ASHA’s website. ASHA’s page does not name the frequencies to average, so 500, 1000 and 2000 Hz are used here.',
        bsa: 'Average of five frequencies from 250 to 4000 Hz. A frequency with no response counts as 130 dB HL.',
        who: 'The grade uses the four-frequency average of the better ear. It is “unilateral” when the better ear is below 20 dB and the worse ear is 35 dB or more.'
      },
      bound: 'The true threshold is unknown where there was no response, so the average is given as a lower limit with “>”.',
      maskedNote: 'If a frequency has a masked air-conduction threshold, the line and the averages use it.',
      fig: 'Figure', lay: 'Layout', one: 'One audiogram', two: 'Separate ears', col: 'Colour', color: 'Colour', bw: 'Black and white', lang: 'Figure language',
      key: 'Symbol key', showAvg: 'Pure-tone average', boneLine: 'Join bone conduction with a dashed line',
      png: 'Download PNG', svg: 'Download SVG', copyImg: 'Copy image', copyVal: 'Copy values', file: 'audiogram',
      example: 'Load example', clear: 'Clear', undo: 'Undo', copied: 'Copied.', copyFail: 'The browser did not allow copying. Try the PNG download.', copyValFail: 'The browser did not allow copying.', dlFail: 'The image could not be prepared.', emptyFig: 'Enter at least one threshold first.',
      figHint: 'The PNG is 300 dpi. The SVG scales without losing quality and can be edited in Illustrator or Inkscape.',
      priv: 'Your values are not sent anywhere and are erased when you close the tab. No patient name or identifier is asked for.',
      about: 'Rules used', rules: [
        'Axes and symbols are based on ASHA’s 1990 guidelines for audiometric symbols: one octave equals 20 dB, the 0 dB line stands out, and no-response symbols are not joined by lines.',
        'Masked air conduction is shown as an O inside a square (right) and an X inside a square (left). ISO 8253-1 uses a triangle (right) and an empty square (left) instead.',
        'Bone-conduction symbols are for mastoid placement (right &lt; and [, left &gt; and ]). For unmasked bone conduction ASHA 1990 recommends an upside-down V that does not name an ear; this tool uses the clinically common &lt; and &gt;.',
        'The UK procedure (BSA 2018) has its own symbol chart, which is not used here. If your journal or institution has its own rule, follow that.',
        'This is a drawing tool. It does not diagnose or interpret the type of loss.'],
      sources: 'Sources', chart: w => `Audiogram, ${w}. Values can be edited in the table.`, both: 'both ears'
    }
  }[L];
  const SOURCES = [
    ['ASHA (1990). Guidelines for audiometric symbols', 'https://www.asha.org/policy/gl1990-00006/'],
    ['BSA (2018). Recommended procedure: Pure-tone audiometry', 'https://www.thebsa.org.uk/wp-content/uploads/2024/01/Recommended-Procedure-Pure-Tone-Audiometry-2018.pdf'],
    ['ASHA. Degree of hearing loss (Clark, 1981)', 'https://www.asha.org/public/hearing/degree-of-hearing-loss/'],
    ['WHO (2021). World report on hearing', 'https://www.who.int/publications/i/item/9789240020481']
  ];

  /* ---------- Durum ---------- */
  let S = { data: O.empty(), ear: 'R', kind: 'ac', nr: false, scale: 'goodman', split: false, bw: false, lang: L, key: true, avg: false, boneLine: false };
  const validPoint = p => p && Number.isFinite(p.db) && p.db >= O.MIN && p.db <= O.MAX;
  try {
    const old = JSON.parse(sessionStorage.getItem(KEY));
    if (old && old.data) {
      const data = O.empty();
      for (const e of ['R', 'L']) for (const k of O.KINDS) for (const f of O.FREQS) {
        const p = old.data[e]?.[k]?.[f];
        if (validPoint(p)) data[e][k][f] = { db: p.db, nr: !!p.nr };
      }
      S = { ...S, scale: O.SCALES[old.scale] ? old.scale : 'goodman', split: !!old.split, bw: !!old.bw, key: old.key !== false, avg: !!old.avg, boneLine: !!old.boneLine, data };
    }
  } catch { /* bozuk kayıt: boş başla */ }
  let cleared = null, active = null;

  function h(tag, props = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'html') el.innerHTML = v; // yalnızca bu dosyadaki sabit metin ve ikonlar
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k in el && !k.startsWith('aria')) el[k] = v;
      else el.setAttribute(k, v);
    }
    el.append(...kids.filter(x => x != null));
    return el;
  }
  const num = v => String(v).replace('-', '−').replace('.', L === 'tr' ? ',' : '.');
  const describe = p => p.nr ? T.nrv(num(p.db)) : T.v(num(p.db));

  /* ---------- Parçalar ---------- */
  const status = h('p', { class: 'od-status', role: 'status' }, T.hint);
  const say = msg => { status.textContent = msg; };

  // Seçenek düğmeleri: [değer, ad, ikon?]
  function segment(label, options, get, set) {
    const group = h('div', { class: 'od-seg', role: 'group', 'aria-label': label });
    const draw = () => group.replaceChildren(...options().map(([v, name, icon]) => h('button', {
      type: 'button', class: 'od-seg__b', 'aria-pressed': String(get() === v),
      onclick: () => { set(v); render(); group.querySelector('[aria-pressed=true]')?.focus(); }
    }, icon ? h('span', { class: 'od-ic', html: icon }) : null, name)));
    draw();
    return { el: group, draw };
  }
  const earSeg = segment(T.ear, () => [['R', T.R], ['L', T.L]], () => S.ear, v => { S.ear = v; active = null; });
  earSeg.el.classList.add('od-seg--ear');
  const kindSeg = segment(T.type, () => O.KINDS.map(k => [k, T[k], O.icon(S.ear, k, false)]), () => S.kind, v => { S.kind = v; });
  kindSeg.el.classList.add('od-seg--kind');
  const check = (label, key) => {
    const input = h('input', { type: 'checkbox', checked: S[key], onchange: () => { S[key] = input.checked; render(); } });
    return h('label', { class: 'od-check' }, input, label);
  };
  const nrCheck = check(T.nr + ' (↓)', 'nr');
  const charts = h('div', { class: 'od-charts' });

  function onPick(evt, ears) {
    const svg = evt.currentTarget.querySelector('svg'), box = svg.getBoundingClientRect(), k = O.W / box.width;
    const p = O.pick((evt.clientX - box.left) * k, (evt.clientY - box.top) * k, S.kind);
    if (!p) return;
    if (ears.length === 1) S.ear = ears[0];
    const cell = S.data[S.ear][S.kind], old = cell[p.f];
    if (old && old.db === p.db && old.nr === S.nr) { delete cell[p.f]; say(T.placed(`${T[S.ear]}, ${T[S.kind]}`, p.f, T.removed)); }
    else { cell[p.f] = { db: p.db, nr: S.nr }; say(T.placed(`${T[S.ear]}, ${T[S.kind]}`, p.f, describe(cell[p.f]))); }
    cleared = null; active = null;
    render();
  }

  /* ---------- Tablo ---------- */
  const tableTitle = h('h2', { id: 'od-table-title' });
  const cellInfo = h('span', { class: 'od-cell__name' });
  const tbody = h('tbody');
  const bar = h('div', { class: 'od-cell' }, cellInfo);
  const cellBtn = (label, name, act) => h('button', { type: 'button', class: 'od-btn od-btn--sm', 'aria-label': name, onpointerdown: e => e.preventDefault(), onclick: () => { if (flush()) act(); } }, label);
  const nrBtn = cellBtn('↓ ' + T.nr, T.nr, () => edit(p => p && { ...p, nr: !p.nr }));
  const btns = [cellBtn('−5', T.minus, () => step(-5)), cellBtn('+5', T.plus, () => step(5)), nrBtn, cellBtn(T.del, T.del, () => edit(() => null))];
  bar.append(h('span', { class: 'od-cell__btns' }, ...btns));
  const point = () => active && S.data[S.ear][active.k][active.f];
  const step = d => edit(p => ({ db: p ? Math.max(O.MIN, Math.min(O.MAX, p.db + d)) : 0, nr: !!p?.nr }));
  function edit(fn) {
    if (!active) return;
    const next = fn(point()), cell = S.data[S.ear][active.k];
    if (next) cell[active.f] = next; else delete cell[active.f];
    cleared = null;
    render();
  }
  const inputs = {};
  // Kutuya yazılıp henüz işlenmemiş değeri düğmeden önce işler; geçersizse false döner.
  function flush() {
    if (!active) return true;
    const input = inputs[active.k + active.f], p = point();
    return input.value === (p ? num(p.db) + (p.nr ? '↓' : '') : '') || commit(active.k, active.f, input);
  }
  O.FREQS.forEach(f => {
    const tr = h('tr', {}, h('th', { scope: 'row' }, String(f)));
    O.KINDS.forEach(k => {
      const td = h('td');
      if (O.allowed(k, f)) {
        const input = h('input', {
          type: 'text', inputMode: 'decimal', autocomplete: 'off', 'aria-label': `${f} Hz, ${T[k]}`,
          onfocus: () => { active = { k, f }; drawBar(); input.select(); },
          onchange: () => commit(k, f, input),
          oninput: () => btns.forEach(b => { b.disabled = false; }),
          onkeydown: e => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); if (!flush()) return; step(e.key === 'ArrowUp' ? 5 : -5); input.select(); }
            if (e.key === 'Enter') { const i = O.FREQS.indexOf(f); inputs[k + O.FREQS[i + (e.shiftKey ? -1 : 1)]]?.focus(); }
          }
        });
        inputs[k + f] = input;
        td.append(input);
      } else td.append(h('span', { class: 'od-na', 'aria-hidden': 'true' }, '·'));
      tr.append(td);
    });
    tbody.append(tr);
  });
  function commit(k, f, input) {
    const raw = input.value.trim(), cell = S.data[S.ear][k];
    if (!raw) { if (cell[f]) { delete cell[f]; cleared = null; render(); } return true; }
    const nr = raw.includes('↓'), clean = raw.replace('↓', '').replace('−', '-').replace(',', '.').trim();
    const db = /^-?\d+(\.\d+)?$/.test(clean) ? Math.round(Number(clean) * 10) / 10 : NaN;
    if (!(db >= O.MIN && db <= O.MAX)) { say(T.bad); input.setAttribute('aria-invalid', 'true'); cellInfo.textContent = T.bad; return false; }
    cell[f] = { db, nr }; cleared = null;
    render();
    return true;
  }
  function drawBar() {
    cellInfo.textContent = active ? `${active.f} Hz, ${T[active.k]}` : T.cellHint;
    btns.forEach(b => { b.disabled = !active; });
    if (active && !point()) { nrBtn.disabled = true; btns[3].disabled = true; }
    nrBtn.setAttribute('aria-pressed', String(!!point()?.nr));
  }
  const thead = h('tr');
  const table = h('table', { class: 'od-table', 'aria-labelledby': 'od-table-title' }, h('thead', {}, thead), tbody);

  /* ---------- Sonuçlar ---------- */
  const results = h('div');
  const scaleSel = h('select', { id: 'od-scale', onchange: () => { S.scale = scaleSel.value; render(); } }, ...Object.keys(O.SCALES).map(k => h('option', { value: k }, T.scales[k])));
  scaleSel.value = S.scale;
  function drawResults() {
    const sc = O.SCALES[S.scale], names = { ...T.names[S.scale], unknown: T.names.unknown };
    const sets = [[O.P3], [O.P4]];
    if (S.scale === 'bsa') sets.push([O.P5, sc.nrValue]);
    const cell = (avg, freqs) => avg.missing ? h('td', { class: 'od-miss' }, avg.missing.length === freqs.length ? '—' : T.need(avg.missing)) : h('td', {}, h('strong', {}, O.fmtAvg(avg, L)));
    const avgs = sets.map(([f, nrv]) => ({ f, R: O.average(S.data.R, f, nrv), L: O.average(S.data.L, f, nrv) }));
    const rows = avgs.map(a => h('tr', {}, h('th', { scope: 'row' }, T.mean(a.f)), cell(a.R, a.f), cell(a.L, a.f)));
    if (sc.better) {
      const w = O.whoGrade(S.data);
      const txt = w.missing ? T.needBoth : names[w.grade] + (w.grade === 'unilateral' ? `, ${T[w.ear].toLocaleLowerCase(L)}` : '');
      rows.push(h('tr', {}, h('th', { scope: 'row' }, T.better), h('td', { colSpan: 2, class: w.missing ? 'od-miss' : '' }, w.missing ? txt : h('strong', {}, txt))));
    } else {
      const g = e => { const v = O.grade(sc, O.scaleAverage(S.scale, S.data[e])); return h('td', { class: v ? '' : 'od-miss' }, v ? h('strong', {}, names[v]) : '—'); };
      rows.push(h('tr', {}, h('th', { scope: 'row' }, T.degree), g('R'), g('L')));
    }
    const bound = avgs.some(a => a.R.bound || a.L.bound);
    results.replaceChildren(
      h('table', { class: 'od-res' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, T.meas), h('th', { scope: 'col', class: 'od-r' }, T.R), h('th', { scope: 'col', class: 'od-l' }, T.L))), h('tbody', {}, ...rows)),
      h('p', { class: 'od-note' }, [T.notes[S.scale], bound ? T.bound : '', T.maskedNote].filter(Boolean).join(' ')));
  }

  /* ---------- İndirme ---------- */
  const figOpt = () => ({ lang: S.lang, split: S.split, bw: S.bw, key: S.key, avg: S.avg, boneLine: S.boneLine, avgFreqs: O.SCALES[S.scale].freqs, avgNr: O.SCALES[S.scale].nrValue });
  const isEmpty = () => ['R', 'L'].every(e => O.KINDS.every(k => !Object.keys(S.data[e][k]).length));
  const figMsg = h('p', { class: 'od-note', role: 'status' });
  const note = m => { figMsg.textContent = m; };

  const crcTable = Array.from({ length: 256 }, (_, i) => { for (let k = 0; k < 8; k++) i = i & 1 ? 0xedb88320 ^ (i >>> 1) : i >>> 1; return i >>> 0; });
  async function with300dpi(blob) { // PNG'ye çözünürlük bilgisi (pHYs) ekler
    const src = new Uint8Array(await blob.arrayBuffer()), chunk = new Uint8Array(21), dv = new DataView(chunk.buffer);
    dv.setUint32(0, 9); chunk.set([112, 72, 89, 115], 4); dv.setUint32(8, 11811); dv.setUint32(12, 11811); chunk[16] = 1;
    let c = 0xffffffff;
    for (let i = 4; i < 17; i++) c = crcTable[(c ^ chunk[i]) & 255] ^ (c >>> 8);
    dv.setUint32(17, (c ^ 0xffffffff) >>> 0);
    return new Blob([src.slice(0, 33), chunk, src.slice(33)], { type: 'image/png' });
  }
  async function pngBlob() {
    const fig = O.figure(S.data, figOpt()), k = S.split ? 3 : 4;
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fig.svg);
    await img.decode();
    const canvas = h('canvas', { width: fig.w * k, height: fig.h * k });
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((ok, no) => canvas.toBlob(b => b ? ok(b) : no(new Error('png')), 'image/png'));
    return with300dpi(blob);
  }
  function download(blob, ext) {
    const url = URL.createObjectURL(blob), a = h('a', { href: url, download: `${T.file}.${ext}` });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  const guard = (fn, fail) => async () => {
    if (isEmpty()) return note(T.emptyFig);
    note('');
    try { await fn(); } catch { note(fail); }
  };
  function valuesText() {
    const t = O.TEXT[S.lang], rows = [['dB HL', ...O.FREQS.map(f => f + ' Hz')]];
    for (const e of ['R', 'L']) for (const k of O.KINDS) {
      const c = S.data[e][k];
      if (Object.keys(c).length) rows.push([`${t[e]}, ${t[k]}`, ...O.FREQS.map(f => c[f] ? String(c[f].db).replace('.', S.lang === 'tr' ? ',' : '.') + (c[f].nr ? '↓' : '') : '')]);
    }
    return rows.map(r => r.join('\t')).join('\n');
  }
  const btn = (label, act, cls = '') => h('button', { type: 'button', class: 'od-btn ' + cls, onclick: act }, label);

  const EXAMPLE = { R: { acm: [[250, 60], [500, 60], [1000, 55], [2000, 55], [4000, 65], [8000, 70]], bcm: [[500, 15], [1000, 20], [2000, 30], [4000, 25]] }, L: { ac: [[250, 10], [500, 10], [1000, 10], [2000, 15], [4000, 25], [8000, 30]], bc: [[500, 5], [1000, 10], [2000, 15], [4000, 20]] } };
  const undoable = fn => () => { const before = S.data; const had = !isEmpty(); S.data = O.empty(); fn(); cleared = had ? before : null; active = null; render(); };
  const exBtn = btn(T.example, undoable(() => { for (const e in EXAMPLE) for (const k in EXAMPLE[e]) EXAMPLE[e][k].forEach(([f, db]) => { S.data[e][k][f] = { db, nr: false }; }); }));
  const clearBtn = btn(T.clear, undoable(() => {}));
  const undoBtn = btn(T.undo, () => { S.data = cleared; cleared = null; render(); });

  const laySeg = segment(T.lay, () => [[false, T.one], [true, T.two]], () => S.split, v => { S.split = v; });
  const colSeg = segment(T.col, () => [[false, T.color], [true, T.bw]], () => S.bw, v => { S.bw = v; });
  const langSeg = segment(T.lang, () => [['tr', 'Türkçe'], ['en', 'English']], () => S.lang, v => { S.lang = v; });
  const field = (label, el) => h('div', { class: 'od-field' }, h('span', { class: 'od-label' }, label), el);

  /* ---------- Sayfa ---------- */
  document.getElementById('od-app').replaceChildren(
    h('p', { class: 'od-priv' }, T.priv),
    h('div', { class: 'od-grid' },
      h('section', { class: 'od-main' },
        h('div', { class: 'od-tools' }, field(T.ear, earSeg.el), field(T.type, kindSeg.el), nrCheck),
        status, charts,
        h('div', { class: 'od-actions' }, exBtn, clearBtn, undoBtn)),
      h('section', { class: 'od-side' }, tableTitle, bar, table,
        h('h2', { class: 'od-sub' }, T.avg),
        h('label', { class: 'od-field', htmlFor: 'od-scale' }, h('span', { class: 'od-label' }, T.scale), scaleSel), results)),
    h('section', { class: 'od-figure' }, h('h2', {}, T.fig),
        h('div', { class: 'od-opts' }, field(T.lay, laySeg.el), field(T.col, colSeg.el), field(T.lang, langSeg.el)),
        h('div', { class: 'od-checks' }, check(T.key, 'key'), check(T.showAvg, 'avg'), check(T.boneLine, 'boneLine')),
        h('div', { class: 'od-actions' },
          btn(T.png, guard(async () => download(await pngBlob(), 'png'), T.dlFail), 'od-btn--main'),
          btn(T.svg, guard(() => download(new Blob([O.figure(S.data, figOpt()).svg], { type: 'image/svg+xml' }), 'svg'), T.dlFail)),
          btn(T.copyImg, guard(async () => { await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob() })]); note(T.copied); }, T.copyFail)),
          btn(T.copyVal, guard(async () => { await navigator.clipboard.writeText(valuesText()); note(T.copied); }, T.copyValFail))),
        figMsg, h('p', { class: 'od-note' }, T.figHint)),
    h('section', { class: 'od-about' }, h('h2', {}, T.about),
      h('ul', {}, ...T.rules.map(r => h('li', { html: r }))),
      h('h3', {}, T.sources),
      h('ul', {}, ...SOURCES.map(([name, href]) => h('li', {}, h('a', { href, target: '_blank', rel: 'noopener' }, name))))));

  function render() {
    earSeg.draw(); kindSeg.draw(); laySeg.draw(); colSeg.draw(); langSeg.draw();
    earSeg.el.dataset.ear = S.ear;
    charts.classList.toggle('od-charts--two', S.split);
    charts.replaceChildren(...O.screen(S.data, figOpt()).map(p => h('div', {
      class: 'od-chart', role: 'img', 'aria-label': T.chart(p.ears.length === 2 ? T.both : T[p.ears[0]]), html: p.svg, onclick: e => onPick(e, p.ears)
    })));
    tableTitle.textContent = S.ear === 'R' ? T.tableR : T.tableL;
    tableTitle.className = S.ear === 'R' ? 'od-r' : 'od-l';
    thead.replaceChildren(h('th', { scope: 'col' }, T.hz), ...O.KINDS.map(k => h('th', { scope: 'col' }, h('span', { class: 'od-ic', html: O.icon(S.ear, k, false) }), T['col' + k])));
    for (const k of O.KINDS) for (const f of O.FREQS) {
      const input = inputs[k + f], p = S.data[S.ear][k][f];
      if (!input) continue;
      input.value = p ? num(p.db) + (p.nr ? '↓' : '') : '';
      input.removeAttribute('aria-invalid');
    }
    drawBar(); drawResults();
    exBtn.hidden = !isEmpty(); clearBtn.hidden = isEmpty(); undoBtn.hidden = !cleared;
    try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch { /* kayıt kapalı: araç yine çalışır */ }
  }
  render();
})();
