/* StyleSeed: metindeki üslup işaretlerini bulan kurallar. Arayüzden bağımsızdır, metin tarayıcıdan çıkmaz.
   Kalıp yazımı: sözcükler boşlukla ayrılır, sondaki * ekleri kabul eder, (a|b) seçenek, ? önceki grubu isteğe bağlı yapar.
   Her satır: [kalıp, gerekçe anahtarı, varsa kısa öneri]. Gerekçelerin metni app-styleseed-content.js içindedir. */
window.SS_RULES = (() => {
  const CATS = ['very', 'long', 'rhythm', 'punct', 'filler', 'claim', 'repeat', 'passive'];
  // Hedef okura göre uzun cümle sınırı (sözcük)
  const LIMITS = { paper: { tr: 25, en: 30 }, student: { tr: 20, en: 25 }, patient: { tr: 12, en: 15 } };
  // Uzun sözcüklerin yükünü sözcük sayısına çevirir; katsayılar ARI ve Ateşman formüllerindeki oranlardan, Türkçede yarıya indirilmiş
  const USUAL = { en: 5.5, tr: 2.9 };
  function loadOf(s, lang) {
    const ws = s.words.filter(w => /\p{L}/u.test(w.t) && !/^\p{Lu}{2,}/u.test(w.t)), n = s.words.length;
    if (!ws.length) return n;
    if (lang === 'en') return n + 9.4 * (ws.reduce((a, w) => a + w.t.length, 0) / ws.length - USUAL.en);
    return n + 7.7 * (ws.reduce((a, w) => a + (w.t.match(/[aeıioöuüâîû]/giu) || []).length, 0) / ws.length - USUAL.tr);
  }

  const PHRASES = {
    en: [
      ['in order to', 'filler', 'to'], ['due to the fact that', 'filler', 'because'], ['owing to the fact that', 'filler', 'because'],
      ['despite the fact that', 'filler', 'although'], ['in spite of the fact that', 'filler', 'although'],
      ['at this point in time', 'filler', 'now'], ['at the present time', 'filler', 'now'], ['in the event that', 'filler', 'if'],
      ['(has|have|had) the ability to', 'filler', 'can / could'], ['with (regard|respect) to', 'filler', 'about / for'], ['in terms of', 'filler', 'in / for'],
      ['for the purpose of', 'filler', 'for / to'], ['a (large|great|significant) number of', 'filler', 'many'], ['the (vast )?majority of', 'filler', 'most'],
      ['in the context of', 'filler', 'in'], ['(it is|it\'s) (important|worth|crucial|essential|interesting|noteworthy) (to note|noting|mentioning|to mention|to emphasi[sz]e)( that)?', 'filler'],
      ['it should be (noted|mentioned|emphasi[sz]ed) that', 'filler'], ['it (must|needs to) be (noted|emphasi[sz]ed) that', 'filler'],
      ['as (previously )?mentioned (above|earlier|before)', 'filler'], ['at its core', 'filler'], ['needless to say', 'filler'],
      ['(carried|carry) out an? (analysis|assessment|evaluation|comparison) of', 'filler', 'analysed / assessed / compared'],
      ['let us (now )?(explore|look at|examine|consider)', 'filler'], ['let\'s (dive|explore|look|break)*', 'filler'],
      ['utili[sz](e|es|ed|ing)', 'plain', 'use'], ['commenc(e|es|ed|ing)', 'plain', 'begin'], ['facilitat(e|es|ed|ing)', 'plain', 'help'], ['prior to', 'plain', 'before'],
      ['subsequent to', 'plain', 'after'], ['subsequently', 'plain', 'then / later'], ['numerous', 'plain', 'many'], ['demonstrat(e|es|ed|ing)', 'plain', 'show'],
      ['ascertain(s|ed|ing)?', 'plain', 'find out'], ['endeavou?r(s|ed|ing)?', 'plain', 'try'], ['elucidat(e|es|ed|ing)', 'plain', 'explain'], ['necessitat(e|es|ed|ing)', 'plain', 'require'],
      ['aforementioned', 'plain', 'this / these'], ['whilst', 'plain', 'while'], ['in conjunction with', 'plain', 'with'], ['a (wide )?variety of', 'plain', 'many'], ['approximately', 'plain', 'about'],
      ['exhibit(s|ed|ing)?', 'plain', 'show'], ['possess(es|ed|ing)?', 'plain', 'have'], ['attain(s|ed|ing)?', 'plain', 'reach'], ['initiat(e|es|ed|ing)', 'plain', 'start'], ['methodolog(y|ies)', 'plain', 'method'],
      ['(actually|basically|clearly|obviously|simply put|essentially|of course)', 'filler'], ['(i|we) (believe|think|feel)( that)?', 'soft'], ['in (my|our) opinion', 'soft'], ['(somewhat|sort of|kind of|a bit|maybe)', 'soft'],
      ['(very|extremely|really|quite|truly|totally|absolutely)', 'intens'], ['highly (relevant|important|significant|effective|beneficial)', 'intens'],
      ['pivotal', 'inflated'], ['crucial(ly)?', 'inflated'], ['delv(e|es|ed|ing)', 'inflated', 'examine'], ['leverag(e|es|ed|ing)', 'inflated', 'use'],
      ['showcas(e|es|ed|ing)', 'inflated', 'show'], ['foster(s|ed|ing)?', 'inflated', 'support'], ['garner(s|ed|ing)?', 'inflated', 'receive'],
      ['intricate(ly)?', 'inflated', 'complex'], ['intricac(y|ies)', 'inflated'], ['interplay', 'inflated', 'interaction'], ['tapestry', 'inflated'],
      ['(a )?testament to', 'inflated'], ['underscor(e|es|ed|ing)', 'inflated', 'show'], ['groundbreaking', 'inflated'], ['unprecedented', 'inflated'],
      ['seamless(ly)?', 'inflated'], ['multifaceted', 'inflated'], ['invaluable', 'inflated', 'useful'], ['remarkabl(e|y)', 'inflated'],
      ['(evolving|changing|shifting) landscape', 'inflated'], ['(in|within) the realm of', 'inflated', 'in'], ['pav(e|es|ed|ing) the way', 'inflated'],
      ['shed(s|ding)? (new )?light on', 'inflated', 'explain'], ['play(s|ed|ing)? an? (key|vital|critical|crucial|pivotal|important|significant|central|essential) role', 'inflated'],
      ['of (paramount|utmost|great) importance', 'inflated'], ['deeply rooted', 'inflated'], ['(a )?game[- ]changer', 'inflated'],
      ['(serves?|served|stands?|stood|functions?) as an?', 'copula', 'is / was'], ['boasts?( an?)?', 'copula', 'has'],
      ['(several |many |numerous |previous |recent |various )?(studies|research|literature) (have |has )?(shown|showed|shows?|demonstrated?|suggests?|suggested|indicates?|indicated)( that)?', 'vague'],
      ['(experts|researchers|scholars|some critics) (believe|argue|suggest|agree)( that)?', 'vague'], ['it is (widely|generally|commonly|well) (known|accepted|recogni[sz]ed|believed)( that)?', 'vague'],
      ['(more|further|additional|future) (research|studies|investigation|work) (is|are|will be) (needed|required|warranted|necessary)', 'closing'],
      ['(despite|notwithstanding) these (challenges|limitations)', 'closing'], ['opens? (up )?(new|exciting) (avenues|possibilities|horizons)', 'closing'],
      ['i hope this helps', 'chat'], ['as an ai( language)?( model)?', 'chat'], ['let me know if', 'chat'], ['(certainly|of course|absolutely)!', 'chat'], ['here is (a|the|your) (revised|rewritten|polished|improved)', 'chat']
    ],
    tr: [
      ['(şunu )?(da )?(belirtmek|vurgulamak|söylemek|ifade etmek) gerekir( ki)?', 'filler'], ['(belirtilmelidir|unutulmamalıdır|vurgulanmalıdır|bilinmelidir) ki', 'filler'],
      ['(belirtmekte|vurgulamakta|hatırlatmakta) (fayda|yarar) (vardır|var)', 'filler'], ['bu (bağlamda|doğrultuda|noktada|çerçevede)', 'filler'],
      ['söz konusu', 'filler', 'bu / o'], ['olduğu (görülmektedir|görülmüştür|gözlenmektedir|gözlemlenmiştir|bilinmektedir|anlaşılmaktadır)', 'filler', '-dır / -dı'],
      ['olarak karşımıza çıkmaktadır', 'filler', '-dır'], ['(gerçekleştirilmiştir|gerçekleştirildi|gerçekleştirilmektedir)', 'filler', 'yapıldı / uygulandı'],
      ['meydana gel(mektedir|miştir|en|ir|di)', 'filler', 'oluşur / oldu'], ['olmasından dolayı', 'filler', 'olduğu için'], ['olması (nedeniyle|sebebiyle)', 'filler', 'olduğu için'],
      ['(ele alındığında|değerlendirildiğinde|bakıldığında|göz önüne alındığında|göz önünde bulundurulduğunda)', 'filler'],
      ['(etkili|kapsamlı|detaylı|ayrıntılı|başarılı|sistematik|hızlı|net|açık|doğru|belirgin|önemli) bir (şekilde|biçimde)', 'filler', 'tek bir zarf'],
      ['günümüzde', 'filler'], ['her geçen gün', 'filler', 'giderek'], ['özünde', 'filler'],
      ['mevcuttur', 'plain', 'vardır'], ['akabinde', 'plain', 'ardından'], ['müteakip*', 'plain', 'sonraki / sonra'], ['ihtiva et*', 'plain', 'içer-'], ['haiz', 'plain', 'sahip'], ['istinaden', 'plain', 'dayanarak'],
      ['tatbik et*', 'plain', 'uygula-'], ['(vasıtasıyla|vasıtası ile)', 'plain', 'ile / aracılığıyla'], ['mütalaa et*', 'plain', 'değerlendir-'], ['nazaran', 'plain', 'göre'], ['muhtelif', 'plain', 'çeşitli'], ['icra et*', 'plain', 'yap-'],
      ['binaenaleyh', 'plain', 'bu nedenle'], ['teşkil et*', 'plain', 'oluştur-'], ['(tespit|müşahede) edilmiştir', 'plain', 'bulundu / görüldü'], ['husus(u|lar|ları|unda|larda|larında)?', 'plain', 'konu'],
      ['(aslında|açıkçası|elbette|tabii ki|basitçe)', 'filler'], ['(bize göre|bizce|kanımızca|kanaatimizce|bana göre|bence|sanırım)', 'soft'], ['(adeta|sanki|bir nevi|bir bakıma|biraz)', 'soft'],
      ['(son derece|oldukça|gayet|fazlasıyla)', 'intens'],
      ['(çok |oldukça )?(önemli|kritik|hayati|kilit|merkezi|temel) (bir )?rol oyna*', 'inflated'], ['(büyük |kritik |hayati )?önem (taşı|arz et)*', 'inflated'],
      ['hayati', 'inflated'], ['dönüm noktası*', 'inflated'], ['çığır aç*', 'inflated'], ['(eşsiz|benzersiz)', 'inflated'], ['gözler önüne ser*', 'inflated', 'göster-'],
      ['ışık tut*', 'inflated', 'açıkla-'], ['(yeni )?ufuklar? aç*', 'inflated'], ['kapı(sını|ları)? (arala|aç)*', 'inflated'], ['zemin hazırla*', 'inflated'],
      ['bütüncül bir (bakış|yaklaşım)*', 'inflated'], ['derinlemesine', 'inflated', 'ayrıntılı'], ['(şüphesiz|kuşkusuz|hiç şüphesiz)( ki)?', 'inflated'],
      ['(altını|önemini) (çiz|vurgula|ortaya koy)*', 'inflated'], ['dikkat çekici (bir )?(şekilde|biçimde)', 'inflated'], ['devrim niteliğinde*', 'inflated'],
      ['(yapılan |birçok |çeşitli |önceki |son )?(çalışmalar|araştırmalar) (göstermektedir|göstermiştir|ortaya koymuştur|ortaya koymaktadır|gösteriyor)', 'vague'],
      ['uzmanlara göre', 'vague'], ['bilindiği (gibi|üzere)', 'vague'], ['(yaygın|genel) olarak (kabul edil|bilin)*', 'vague'], ['literatürde (sıklıkla|sıkça|yaygın olarak)', 'vague'],
      ['(daha fazla|ileri|yeni|kapsamlı) (çalışmaya|çalışmalara|araştırmaya|araştırmalara) (ihtiyaç|gereksinim) (vardır|duyulmaktadır|bulunmaktadır|var)', 'closing'],
      ['(çalışmalara|araştırmalara) yol göster*', 'closing'], ['umarım (bu )?(yardımcı|faydalı) ol*', 'chat'], ['(elbette|tabii ki)!', 'chat'], ['(bir )?yapay zek[aâ] (dil )?modeli olarak', 'chat'], ['işte (düzenlenmiş|gözden geçirilmiş|düzeltilmiş)', 'chat']
    ]
  };
  // Hazır düzenli ifadeler: cümle içinde aranır
  const PATTERNS = {
    en: [
      [/\bnot (?:only|just|merely|simply)\b.{1,140}?\bbut(?: also)?\b/giu, 'claim', 'notonly'],
      [/\b(?:it|this) (?:is|was) not (?:just |merely |simply )?[^.;]{1,70}[,;—–] (?:it|this) (?:is|was)\b/giu, 'claim', 'notonly'],
      [/,\s+(?:thereby |thus |further )?(?:highlighting|underscoring|emphasi[sz]ing|showcasing|reflecting|reinforcing|ensuring|fostering|paving|contributing to)\b[^;]*?(?=[.!?]?$)/giu, 'claim', 'tail'],
      [/\b(?:may|might|could)\s+(?:potentially|possibly|perhaps|conceivably)\b(?:\s+\p{L}+){0,2}?(?:\s+(?:suggest|indicate|be argued)\b)?/giu, 'claim', 'hedge'],
      [/\b(?:appears?|seems?) to (?:potentially|possibly|suggest|indicate)\b/giu, 'claim', 'hedge']
    ],
    tr: [
      [/(?<!\p{L})(?:sadece|yalnızca|yalnız)(?!\p{L}).{1,140}?(?<!\p{L})değil,?(?:\s+aynı zamanda|\s+ayrıca)/giu, 'claim', 'notonly'],
      [/(?<!\p{L})(?:muhtemelen|belki(?: de)?|olasılıkla)(?!\p{L})[^.;]{0,70}?[ae]bilir(?:ler)?(?!\p{L})/giu, 'claim', 'hedge'],
      [/[ae]bileceği (?:düşünülebilir|söylenebilir|öne sürülebilir)/giu, 'claim', 'hedge']
    ]
  };
  // İngilizce edilgen: to be / get + geçmiş ortaç. Sıfat gibi kullanılan ortaçlar dışarıda kalır.
  const PASSIVE = /\b(?:am|is|are|was|were|be|been|being|gets?|got)\b(?:\s+(?:not|also|then|now|often|always|never|only|first|further|\p{L}+ly)){0,2}\s+(?!(?:interested|limited|related|needed|need|hundred|indeed|aged|tired|advanced|detailed|complicated|supposed|used\s+to|unrelated|biased|skilled|pleased|red|sacred)\b)(?:\p{L}{2,}ed|(?:re|pre|over|under)?(?:done|made|given|taken|shown|seen|known|found|held|kept|left|lost|put|set|read|written|chosen|drawn|driven|grown|begun|broken|brought|built|bought|cut|fed|felt|hidden|hit|laid|led|lent|meant|met|paid|run|sent|sought|spent|split|spoken|taught|thought|told|understood|worn|withdrawn|undergone|proven|borne))\b/giu;
  const LINKERS = {
    en: /^(?:additionally|furthermore|moreover|in addition|however|notably|importantly|consequently|therefore|thus|overall|similarly|in conclusion|interestingly)(?![\p{L}])/iu,
    tr: /^(?:ayrıca|bununla birlikte|bununla beraber|buna ek olarak|bunun yanı sıra|bunun yanında|öte yandan|dahası|üstelik|sonuç olarak|dolayısıyla|nitekim|bu nedenle|özellikle|benzer şekilde|ancak)(?![\p{L}])/iu
  };
  const ABBR = new Set('al e.g i.e vs cf fig figs eq eqs ref refs no nos vol pp p dr prof mr mrs ms st etc approx ca resp ed eds sec min max inc örn ör bkz vb vd vs yy doç öğr gör arş şek tab çev'.split(' '));
  const COMMON = { en: new Set('the of and to in a is was were are for with on that by as at from be been this these it an or we our their than which'.split(' ')), tr: new Set('ve bir bu ile için da de olarak olan daha çok ise gibi en ya veya göre ne her kadar'.split(' ')) };
  const REFS = /^(?:#+\s*)?(?:\d+\.?\s*)?(?:references|bibliography|kaynaklar|kaynakça)\s*:?$/iu;
  const WORD = /[\p{L}\p{N}]+(?:['’.,\-–/][\p{L}\p{N}]+)*/gu;
  const lower = (s, lang) => s.toLocaleLowerCase(lang);

  function detect(text) {
    const words = (text.slice(0, 20000).toLowerCase().match(/\p{L}+/gu) || []);
    let tr = 0, en = 0;
    for (const w of words) { if (COMMON.tr.has(w)) tr++; if (COMMON.en.has(w)) en++; if (/[ğışçöü]/.test(w)) tr += 0.5; }
    return tr > en ? 'tr' : 'en';
  }

  function compile(src, lang) {
    let p = src.replace(/\)\?/g, ')?').replace(/ /g, '\\s+').replace(/\*/g, '\\p{L}*').replace(/'/g, "['’]");
    // "(x\s+)?y" yapısında boşluk grubun içinde kalır; "x( y)?" de aynı biçimde çalışır
    if (lang === 'tr') p = p.replace(/(?<!\\)i/g, '[iİ]').replace(/ı/g, '[ıI]');
    return new RegExp(`(?<![\\p{L}\\p{N}])(?:${p})(?![\\p{L}\\p{N}])`, 'giu');
  }
  const compiled = {};
  for (const lang of ['en', 'tr']) compiled[lang] = PHRASES[lang].map(([src, why, sug]) => [compile(src, lang), ['filler', 'chat', 'plain', 'intens', 'soft'].includes(why) ? 'filler' : 'claim', why, sug]);

  /* Paragraf ve başlıklar. PDF'den gelen satır sonları paragrafı bölmez. */
  function blocksOf(text) {
    const out = [];
    let cur = null, pos = 0, prev = '';
    const close = () => { if (cur) out.push(cur); cur = null; };
    for (const line of text.split('\n')) {
      const s = pos, t = line.trim();
      pos += line.length + 1;
      if (!t) { close(); prev = ''; continue; }
      const from = s + line.indexOf(t), starts = /^(?:#{1,6}\s|[-*•▪]\s|\d{1,2}[.)]\s)/.test(t);
      const shortHead = prev && prev.split(/\s+/).length <= 8 && !/[.!?:;,…]$/.test(prev) && /^["“(]?\p{Lu}/u.test(t) && cur && cur.lines === 1;
      const head = REFS.test(t) || (/[.!?:…]$/.test(prev) && /^\p{Lu}/u.test(t) && t.split(/\s+/).length <= 6 && !/[.!?:;,…]$/.test(t));
      if (cur && (starts || shortHead || head || (/[.!?:…]["”’)\]]*$/.test(prev) && prev.length < 400 && /^["“(]?[\p{Lu}\p{N}]/u.test(t) && prev.length > 120))) close();
      if (!cur) cur = { s: from, e: from + t.length, lines: 1 }; else { cur.e = from + t.length; cur.lines++; }
      prev = t;
    }
    close();
    const kept = [];
    for (const b of out) {
      const t = text.slice(b.s, b.e);
      if (REFS.test(t)) { kept.cut = b.s; break; }
      b.heading = /^#/.test(t) || (!/[.!?:;…]["”’)\]]*$/.test(t) && t.split(/\s+/).length <= 14);
      kept.push(b);
    }
    return kept;
  }

  function sentencesOf(text, b) {
    const t = text.slice(b.s, b.e), cuts = [];
    const end = /(?:[.!?…]+["'”’)\]]*|(?<=\p{L}{2})\.\d{1,3}(?:[,–-]\d{1,3})*)(?=\s+["'“‘(\[]?[\p{Lu}\p{N}])/gu;
    for (const m of t.matchAll(end)) {
      if (m[0][0] === '.') {
        const before = (t.slice(0, m.index).match(/[\p{L}\p{N}.]+$/u) || [''])[0];
        const low = before.toLowerCase();
        if (ABBR.has(low) || /^\p{L}$/u.test(before) && /\p{Lu}/u.test(before)) continue;
        if (/^\d{1,2}$/.test(before) && m.index - before.length === 0) continue;
      }
      cuts.push(m.index + m[0].length);
    }
    const out = [];
    let from = 0;
    for (const c of [...cuts, t.length]) {
      const lead = t.slice(from, c).match(/^\s*/)[0].length;
      const s = b.s + from + lead, e = b.s + c;
      const words = [...text.slice(s, e).matchAll(WORD)].map(m => ({ s: s + m.index, e: s + m.index + m[0].length, t: m[0] }));
      if (words.length) out.push({ s, e, words, block: b });
      from = c;
    }
    return out;
  }

  function analyze(text, opts = {}) {
    const lang = opts.lang && opts.lang !== 'auto' ? opts.lang : detect(text), limit = opts.limit || (LIMITS[opts.reader] || LIMITS.paper)[lang];
    const blocks = blocksOf(text), sentences = blocks.filter(b => !b.heading).flatMap(b => sentencesOf(text, b));
    const marks = [];
    const add = (cat, why, ranges, extra = {}) => marks.push({ cat, why, ranges, ...extra });
    const end = blocks.length ? blocks[blocks.length - 1].e : 0;

    // Parantez içi: atıf ve istatistikteki noktalama sayılmaz
    const inside = new Uint8Array(end + 1), stack = [];
    for (let i = 0; i < end; i++) {
      const c = text[i];
      if (c === '\n' && text[i + 1] === '\n') stack.length = 0;
      if (c === '(' || c === '[') stack.push(i);
      else if ((c === ')' || c === ']') && stack.length) { const a = stack.pop(); if (!stack.length && i - a < 1200) inside.fill(1, a, i + 1); }
    }
    const withNeighbours = (s, e) => {
      const a = text.slice(Math.max(0, s - 40), s).match(/[^\s]+[^\S\n]*$/), z = text.slice(e, e + 40).match(/^[^\S\n]*[^\s]+/);
      return [a ? s - a[0].length : s, z ? e + z[0].length : e];
    };

    // Cümle uzunluğu
    for (const s of sentences) {
      const n = s.words.length, load = loadOf(s, lang);
      s.hard = n > limit && Math.max(n, load) >= 1.5 * limit ? 2 : n > limit ? 1 : n >= 0.6 * limit && n >= 8 && load > 1.2 * limit ? 1 : 0;
      if (s.hard) add(s.hard === 2 ? 'very' : 'long', s.hard === 2 ? 'very' : n > limit ? 'long' : 'dense', [[s.s, s.e]], { n });
    }

    // Tekdüze ritim: art arda en az dört cümle, aralarında en çok dört sözcük fark
    for (let i = 0; i < sentences.length;) {
      let j = i, lo = Infinity, hi = 0;
      while (j < sentences.length && sentences[j].block === sentences[i].block) {
        const n = sentences[j].words.length, l = Math.min(lo, n), h = Math.max(hi, n);
        if (h - l > 4) break;
        lo = l; hi = h; j++;
      }
      if (j - i >= 4 && hi >= 8) { add('rhythm', 'rhythm', [[sentences[i].s, sentences[j - 1].e]], { n: j - i, lo, hi }); i = j; } else i++;
    }

    // Noktalama
    const scan = (re, why, pad, test) => {
      for (const m of text.slice(0, end).matchAll(re)) {
        const s = m.index, e = s + m[0].length;
        if (test && !test(s, e, m)) continue;
        add('punct', why, [pad ? withNeighbours(s, e) : [s, e]]);
      }
    };
    scan(/—|(?<=\s)[–](?=\s)|(?<=\p{L})\s?--\s?(?=\p{L})/gu, 'dash', true, (s, e) => !(/\d\s*$/.test(text.slice(s - 3, s)) && /^\s*\d/.test(text.slice(e, e + 3))));
    scan(/;/g, 'semi', true, s => !inside[s]);
    scan(/(?<=\p{L}|\))!+(?=\s|$)/gu, 'excl', true, s => !inside[s]);
    scan(/\.{3,}|…/g, 'dots', true, s => !inside[s]);
    scan(/([,;:])\s*\1|(?<!\.)\.\.(?!\.)|[!?]{2,}/g, 'twice', true);
    scan(/(?<=[\p{L}\p{N})])[ \t]+[,;:.!?](?=\s|$)/gu, 'space', true);
    scan(/\*\*[^*\n]+\*\*|(?<![\w_])__[^_\n]+__(?!\w)|^#{1,6}\s+[^\n]+|`[^`\n]+`/gm, 'markdown', false);
    scan(/\p{Extended_Pictographic}️?/gu, 'emoji', true, (s, e, m) => !/[©®™↔↕]/u.test(m[0]));
    if (lang === 'tr') scan(/,(?=\s+(?:ve|veya|ya da|yahut)(?!\p{L}))/gu, 'veComma', true, s => !inside[s]);
    for (const m of text.slice(0, end).matchAll(/\([^()]*\)/g)) {
      const words = m[0].match(WORD) || [];
      if (words.length > 15 && !/\d{4}|[=<>]/.test(m[0])) add('punct', 'paren', [[m.index, m.index + m[0].length]], { n: words.length });
    }
    for (const s of sentences) {
      const commas = [];
      for (let i = s.s; i < s.e; i++) if (text[i] === ',' && !inside[i] && !(/\d/.test(text[i - 1] || '') && /^\s?\d/.test(text.slice(i + 1, i + 3)))) commas.push(i);
      if (commas.length >= 5) add('punct', 'commas', commas.map(i => [withNeighbours(i, i)[0], i + 1]), { n: commas.length });
    }

    // Kalıplar
    const units = [...sentences, ...blocks.filter(b => b.heading)];
    for (const u of units) {
      const t = text.slice(u.s, u.e);
      const found = [];
      for (const [re, cat, why, sug] of [...PATTERNS[lang], ...compiled[lang]]) for (const m of t.matchAll(re)) {
        const lead = m[0].match(/^[,\s]*/)[0].length;
        found.push({ cat, why, sug, s: u.s + m.index + lead, e: u.s + m.index + m[0].trimEnd().length });
      }
      // Kısa kalıplarda en uzunu kalır; "crucial" ayrıca "plays a crucial role" içinde sayılmaz
      found.sort((x, y) => (y.e - y.s) - (x.e - x.s));
      const sourced = /\([^()]*\d{4}[^()]*\)|\[\d[^\]]*\]|\p{Ll}\.?\d{1,3}(?:[,–-]\d{1,3})*[.]?$/u.test(t);
      const taken = [];
      for (const f of found) {
        if (f.why === 'vague' && sourced) continue; // hemen kaynağı verilmiş
        if (taken.some(([a, z]) => f.s < z && f.e > a)) continue;
        if (f.e - f.s < 60) taken.push([f.s, f.e]);
        add(f.cat, f.why, [[f.s, f.e]], f.sug ? { sug: f.sug } : {});
      }
    }

    if (lang === 'en') for (const s of sentences) for (const m of text.slice(s.s, s.e).matchAll(PASSIVE)) add('passive', 'passive', [[s.s + m.index, s.s + m.index + m[0].length]]);

    // Yinelemeler: cümle başı, bağlaç, sözcük, söz öbeği
    for (let i = 0; i < sentences.length;) {
      const first = lower(sentences[i].words[0].t, lang);
      let j = i + 1;
      while (j < sentences.length && sentences[j].block === sentences[i].block && lower(sentences[j].words[0].t, lang) === first) j++;
      if (j - i >= 3) add('repeat', 'opening', sentences.slice(i, j).map(s => [s.words[0].s, s.words[0].e]), { n: j - i });
      i = j;
    }
    const linked = sentences.map(s => [s, text.slice(s.s, s.e).match(LINKERS[lang])]).filter(x => x[1]);
    if (linked.length >= 3 && linked.length / sentences.length >= 0.2) add('repeat', 'linkers', linked.map(([s, m]) => [s.s, s.s + m[0].length]), { n: linked.length });
    for (const s of sentences) {
      const seen = new Map();
      s.words.forEach((w, i) => {
        const k = lower(w.t, lang);
        if (lang === 'en' && i && lower(s.words[i - 1].t, lang) === k && /^\p{L}+$/u.test(k) && !['that', 'had'].includes(k) && /^\s+$/.test(text.slice(s.words[i - 1].e, w.s))) add('repeat', 'double', [[s.words[i - 1].s, w.e]]);
        if (k.length >= 5 && /^\p{L}/u.test(k)) seen.set(k, [...(seen.get(k) || []), [w.s, w.e]]);
      });
      for (const r of seen.values()) if (r.length >= 3) add('repeat', 'word', r, { n: r.length });
    }
    const covered = new Set();
    for (let n = 10; n >= 4; n--) {
      const grams = new Map();
      for (const s of sentences) for (let i = 0; i + n <= s.words.length; i++) {
        const ws = s.words.slice(i, i + n);
        if (ws.filter(w => w.t.length > 4 && /\p{L}/u.test(w.t)).length < 2 || ws.some(w => covered.has(w.s))) continue;
        const k = ws.map(w => lower(w.t, lang)).join(' ');
        const list = grams.get(k) || [];
        if (!list.length || list[list.length - 1][n - 1].e <= ws[0].s) list.push(ws);
        grams.set(k, list);
      }
      for (const list of grams.values()) {
        if (list.length < (n >= 6 ? 2 : 3) || list.some(ws => ws.some(w => covered.has(w.s)))) continue;
        list.forEach(ws => ws.forEach(w => covered.add(w.s)));
        add('repeat', 'phrase', list.map(ws => [ws[0].s, ws[n - 1].e]), { n: list.length });
      }
    }

    marks.sort((a, b) => a.ranges[0][0] - b.ranges[0][0] || b.ranges[0][1] - a.ranges[0][1]);
    const count = {};
    for (const m of marks) {
      const k = `${m.why}|${lower(text.slice(...m.ranges[0]).replace(/\s+/g, ' '), lang)}`;
      count[k] = (count[k] || 0) + 1;
      m.key = `${k}|${count[k]}`;
    }
    return { lang, limit, end, blocks, sentences, marks, cut: blocks.cut };
  }

  // Seçilen işaretleri ⟦1⟧…⟦/1⟧ etiketleriyle metne yerleştirir
  function tagged(text, marks, from, to) {
    const ev = [];
    for (const m of marks) for (const [a, z] of m.ranges) {
      const s = Math.max(a, from), e = Math.min(z, to);
      if (s < e) ev.push([s, 1, -e, `⟦${m.no}⟧`], [e, 0, -s, `⟦/${m.no}⟧`]);
    }
    ev.sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]);
    let out = '', p = from;
    for (const [at, , , tag] of ev) { out += text.slice(p, at) + tag; p = at; }
    return out + text.slice(p, to);
  }
  // İşaret içeren cümleler; bitişik olanlar tek parça
  function passages(result, marks) {
    const units = [...result.sentences, ...result.blocks.filter(b => b.heading)].sort((a, b) => a.s - b.s);
    const out = [];
    units.forEach((u, i) => {
      if (!marks.some(m => m.ranges.some(([a, z]) => a < u.e && z > u.s))) return;
      const last = out[out.length - 1];
      if (last && last.i === i - 1 && units[i - 1].block && units[i - 1].block === u.block) { last.e = u.e; last.i = i; } else out.push({ s: u.s, e: u.e, i });
    });
    return out;
  }
  return { CATS, LIMITS, detect, analyze, tagged, passages };
})();
