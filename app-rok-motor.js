/* Rok: satranç motoruyla konuşan ince katman. Motor ayrı bir Worker dosyasıdır ve ilk ihtiyaçta yüklenir. */
let isci, hazir, sira = Promise.resolve();
function ac() {
  return hazir ||= new Promise((ok, no) => {
    const zaman = setTimeout(() => no(new Error('motor')), 25000);
    try { isci = new Worker('app-rok-stockfish.js'); } catch (e) { clearTimeout(zaman); return no(e); }
    isci.onerror = e => { clearTimeout(zaman); no(e); };
    isci.onmessage = e => { if (e.data === 'uciok') { clearTimeout(zaman); isci.postMessage('setoption name Hash value 32'); ok(); } };
    isci.postMessage('uci');
  }).catch(e => { hazir = null; throw e; });
}
/** Konumu değerlendir. Dönen puan (cp) hamle sırası olan tarafa göredir; mat varsa ±10000'e yakındır. */
export function dusun(fen, ms = 500) {
  const is = sira.then(async () => {
    await ac();
    return new Promise((ok, no) => {
      let cp = 0, pv = [], derinlik = 0;
      const zaman = setTimeout(() => no(new Error('motor')), ms + 15000);
      isci.onmessage = ({ data }) => {
        const m = /^info .*\bdepth (\d+).* score (cp|mate) (-?\d+)(?! (?:upper|lower)bound).* pv (.+)/.exec(data);
        if (m) { derinlik = +m[1]; cp = m[2] === 'cp' ? +m[3] : (m[3] > 0 ? 10000 - m[3] : -10000 - m[3]); pv = m[4].split(' '); }
        if (data.startsWith?.('bestmove')) { clearTimeout(zaman); ok({ uci: data.split(' ')[1], cp, pv, derinlik }); }
      };
      isci.postMessage('position fen ' + fen);
      isci.postMessage('go movetime ' + ms);
    });
  });
  sira = is.catch(() => {});
  return is;
}
