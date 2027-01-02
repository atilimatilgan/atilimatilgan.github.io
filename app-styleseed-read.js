/* StyleSeed: okunabilirlik skorları. Arayüzden bağımsızdır.
   İngilizce: Flesch, Flesch-Kincaid, Gunning Fog, SMOG, Dale-Chall (1995). Türkçe: Ateşman (1997), Flesch uyarlaması.
   Hece sayısı İngilizcede kurala dayalı bir tahmindir; Türkçede ünlü sayısıdır. */
window.SS_READ = (() => {
  const VOWEL = { tr: /[aeıioöuüâîû]/giu };
  const SPECIAL = { the: 1, people: 2, area: 3, idea: 3, being: 2, science: 2, scientific: 4, society: 4, variety: 4, anxiety: 4, reliable: 4, our: 1, unique: 2, profile: 2, every: 2, while: 1, whole: 1, scale: 1, role: 1, rule: 1, sample: 2, real: 2, create: 2, created: 3, cochlea: 3, cochlear: 3, trial: 2, trials: 2, via: 2, data: 2, something: 2, sometimes: 2, someone: 2, business: 2, different: 3, evening: 2, females: 2, baseline: 2, noninvasive: 4 };

  function syllables(word, lang) {
    const w = word.normalize('NFC').replace(/[’']s$/, '');
    if (!/\p{L}/u.test(w)) return 0;
    if (/^\p{Lu}{2,6}s?$/u.test(w)) return 1; // kısaltma tek hece sayılır; öteki araçlarla karşılaştırılabilir kalsın
    if (lang === 'tr') return Math.max(1, (w.toLocaleLowerCase('tr').match(VOWEL.tr) || []).length);
    return w.toLowerCase().split(/[-–/]/).reduce((n, p) => n + part(p), 0) || 1;
  }
  function part(raw) {
    const w = raw.replace(/[^a-z]/g, '');
    if (!w) return 0;
    if (SPECIAL[w]) return SPECIAL[w];
    if (w.length <= 3) return 1 + (/^[aeiou][^aeiou][aeiouy]$|^[^aeiou]?[iu][ao]$/.test(w) && !/e$/.test(w) ? 1 : 0);
    const s = w
      .replace(/(?:[^laeiouy]es|[^laeiouytd]ed|[^aeiouy][lr]ed|(?<![aeiouy])(?<=[^aeiouyl])ely$|(?<=[^l])e)$/, m => (/(?:[sxz]|ch|sh|[cg])es$/.test(w) ? m : /ely$/.test(m) ? 'ly' : m[0] === 'e' ? '' : m.replace(/e[sd]?$/, '')))
      .replace(/(?<=[aeiouy][^aeiouyl]{1,2})e(?=(?:ment|ful|less|ness|ly|where|line|wise)s?$)/, '')
      .replace(/^y/, '');
    let n = (s.match(/[aeiouy]+/g) || []).length;
    // Ayrı okunan ünlüler
    n += (s.match(/ia(?!l$|lly$|n$|ns$|ge|tion)|(?<![ctsgx])i(?:al|an|ou)|(?<![ctsgxn])io(?!u)|ie(?:t|nc)|eo(?!u)|ua(?!r[dy]|ge)|u(?:ou|ity)|[aeiouy]ing|dnt|(?<!q)ue(?:n|l)|[^aeiouy]ya|uu|ea(?:t(?:e|i)|l(?:i[sz]|ity))|oe(?:l|t)|ipient|^rei|physio|sm$/g) || []).length;
    if (/[^aeiouy][^aeiouylr]le[sd]?$/.test(w) && !/[aeiouy]/.test(s.slice(-1))) n += /les?$|led$/.test(w) && !/l[es]?d?$/.test(s) ? 1 : 0;
    return Math.max(1, n);
  }

  const easy = (word, set) => {
    const w = word.toLowerCase().replace(/[’']s?$|’s$|'s$/, '');
    if (!set || set.has(w) || !/[a-z]/.test(w)) return true;
    const stems = [[/ies$/, 'y'], [/ied$/, 'y'], [/es$/, ''], [/s$/, ''], [/ed$/, ''], [/ed$/, 'e'], [/ing$/, ''], [/ing$/, 'e'], [/(.)\1(?:ed|ing|er|est)$/, '$1'], [/er$/, ''], [/er$/, 'e'], [/est$/, ''], [/est$/, 'e'], [/ly$/, '']];
    return stems.some(([re, to]) => re.test(w) && set.has(w.replace(re, to)));
  };
  // Fog: üç ve daha çok heceli; özel ad, kısaltma ve -es/-ed/-ing ekiyle üçe çıkan sözcük sayılmaz
  function complex(word, first) {
    if (!first && /^\p{Lu}/u.test(word)) return false;
    if (/^\p{Lu}{2,}/u.test(word)) return false;
    if (/[-–/]/.test(word)) return word.split(/[-–/]/).some(p => complex(p, true));
    const n = syllables(word, 'en');
    return n > 3 || (n === 3 && !(/(?:es|ed|ing)$/i.test(word) && syllables(word.replace(/(?:es|ed|ing)$/i, ''), 'en') < 3));
  }

  // sentences: app-styleseed-rules.js çıktısındaki cümleler
  function scores(sentences, lang) {
    let words = 0, syl = 0, chars = 0, hard = 0, poly = 0, unfamiliar = 0;
    for (const s of sentences) s.words.forEach((w, i) => {
      if (!/\p{L}/u.test(w.t)) return;
      const n = syllables(w.t, lang);
      words++; syl += n; chars += (w.t.match(/[\p{L}\p{N}]/gu) || []).length;
      if (lang !== 'en') return;
      if (complex(w.t, i === 0)) hard++;
      if (n >= 3) poly++;
      if (!easy(w.t, window.SS_DALE_CHALL)) unfamiliar++;
    });
    const sents = sentences.length;
    if (!sents || !words) return null;
    const wps = words / sents, spw = syl / words, out = { sents, words, wps, spw, cpw: chars / words };
    if (lang === 'tr') { out.atesman = 198.825 - 40.175 * spw - 2.610 * wps; return out; }
    const pdw = 100 * unfamiliar / words;
    out.hard = 100 * hard / words;
    out.flesch = 206.835 - 1.015 * wps - 84.6 * spw;
    out.fk = 0.39 * wps + 11.8 * spw - 15.59;
    out.fog = 0.4 * (wps + out.hard);
    out.dc = 0.1579 * pdw + 0.0496 * wps + (pdw > 5 ? 3.6365 : 0);
    if (sents >= 30) out.smog = 1.0430 * Math.sqrt(poly * 30 / sents) + 3.1291;
    return out;
  }
  // Skorun sözle karşılığı için sıra: 0 çok kolay … 4 çok zor
  const level = (v, cuts) => { const i = cuts.findIndex(c => v >= c); return i < 0 ? cuts.length : i; };
  const LEVEL = { flesch: v => level(v, [90, 70, 50, 30]), atesman: v => level(v, [90, 70, 50, 30]) };
  // Büyük değeri daha zor olan ölçütler
  const HARDER_UP = { fk: true, fog: true, dc: true };
  return { syllables, scores, LEVEL, HARDER_UP };
})();
