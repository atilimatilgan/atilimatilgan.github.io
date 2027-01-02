/* StyleSeed: metindeki üslup işaretlerini bulan kurallar. Arayüzden bağımsızdır, metin tarayıcıdan çıkmaz.
   Kalıp yazımı: sözcükler boşlukla ayrılır, sondaki * ekleri kabul eder, (a|b) seçenek, ? önceki grubu isteğe bağlı yapar.
   Her satır: [kalıp, gerekçe anahtarı, varsa kısa öneri]. Gerekçelerin metni app-styleseed-content.js içindedir. */
window.SS_RULES = (() => {
  const CATS = ['very', 'long', 'rhythm', 'punct', 'filler', 'claim', 'repeat', 'term', 'passive'];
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
  // Aynı kavrama verilen adlar: [görünen ad, kalıp]. Metinde birden çoğu geçerse işaretlenir.
  const NAMES = {
    en: [
      [['hearing loss', 'hearing loss(es)?'], ['hearing impairment', 'hearing impairments?'], ['hearing deficit', 'hearing deficits?']],
      [['participants', 'participants?'], ['subjects', 'subjects']],
      [['hearing aid', 'hearing aids?'], ['hearing instrument', 'hearing instruments?']],
      [['cochlear implant users', '(cochlear implant|CI) users?'], ['cochlear implant recipients', '(cochlear implant|CI) recipients?'], ['implantees', 'implantees?']],
      [['normal hearing', 'normal[- ]hearing'], ['typical hearing', '(typical|typically)[- ]hearing'], ['normally hearing', 'normally[- ]hearing']],
      [['speech perception in noise', 'speech perception in noise'], ['speech understanding in noise', 'speech understanding in noise'], ['speech recognition in noise', 'speech recognition in noise'], ['speech intelligibility in noise', 'speech intelligibility in noise']],
      [['older adults', 'older adults?'], ['elderly', 'elderly'], ['seniors', 'seniors']],
      [['newborn hearing screening', 'newborn hearing screening'], ['neonatal hearing screening', 'neonatal hearing screening'], ['infant hearing screening', 'infant hearing screening']],
      [['auditory training', 'auditory training'], ['listening training', 'listening training'], ['hearing training', 'hearing training']],
      [['quality of life', 'quality of life'], ['life quality', 'life quality']],
      [['sex', 'sex'], ['gender', 'gender']]
    ],
    tr: [
      [['işitme kaybı', 'işitme (kayb|kayıp)*'], ['işitme engeli', 'işitme engel*'], ['işitme yetersizliği', 'işitme yetersizli*'], ['işitme azlığı', 'işitme azlı*']],
      [['katılımcı', 'katılımcı*'], ['denek', '(denek|deneğ)*']],
      [['işitme cihazı', 'işitme cihaz*'], ['işitme aleti', 'işitme alet*']],
      [['koklear implant', 'koklear implant*'], ['kohlear implant', 'kohlear implant*'], ['biyonik kulak', 'biyonik kula*'], ['koklear protez', 'koklear protez*']],
      [['normal işiten', 'normal işiten*'], ['tipik işiten', 'tipik işiten*'], ['işitmesi normal', 'işitmesi normal*']],
      [['gürültüde konuşmayı anlama', 'gürültüde konuşmayı anlama*'], ['gürültüde konuşmayı algılama', 'gürültüde konuşmayı algılama*'], ['gürültüde konuşmayı ayırt etme', 'gürültüde konuşmayı ayırt etme*']],
      [['dinleme eforu', 'dinleme efor*'], ['dinleme çabası', 'dinleme çaba*']],
      [['tinnitus', 'tinnitus*'], ['çınlama', '(kulak )?çınlama*']],
      [['odyometri', 'odyometri*'], ['odiyometri', 'odiyometri*']],
      [['yaşlı yetişkin', 'yaşlı yetişkin*'], ['yaşlı birey', 'yaşlı birey*']],
      [['kontrol grubu', 'kontrol grub*'], ['karşılaştırma grubu', 'karşılaştırma grub*']],
      [['yaşam kalitesi', 'yaşam kalite*'], ['hayat kalitesi', 'hayat kalite*']]
    ]
  };
  // İngiliz ve Amerikan yazımı. -ise/-ize ayrı bakılır: -ize İngiliz yazımında da geçerlidir.
  const SPELLING = [
    [/\b(?:behaviour|colour|tumour|favour|labour|neighbour|humour|odour)\p{L}*|\b(?:centre|centres|centred|metre|metres|litre|litres|fibre|fibres)\b|\banalys(?:e|ed|ing)\b|\b(?:paediatric|haemorrhag|anaesthe|oedema|leukaemi|ageing)\p{L}*|\bmodell(?:ed|ing)\b/giu,
      /\b(?:behavior|color|tumor|favor|labor|neighbor|humor|odor)\p{L}*|\b(?:center|centers|centered|meter|meters|liter|liters|fiber|fibers)\b|\banalyz(?:e|es|ed|ing)\b|\b(?:pediatric|hemorrhag|anesthe|edema|leukemi|aging)\p{L}*|\bmodel(?:ed|ing)\b/giu],
    ...[['s', 'z']].map(pair => pair.map(c => new RegExp(`\\b(?:character|summar|standard|general|organ|recogn|minim|maxim|optim|normal|hospital|random|categor|util|emphas|hypothes|local|visual|stabil|prior|synchron|familiar|real|lateral)i${c}(?:e|es|ed|ing|ation|ations)\\b`, 'giu')))
  ];
  // Açıklanması beklenmeyen kısaltmalar
  const KNOWN = new Set('PhD MSc LISREL CINAHL ULAKBİM AIDS HIV DNA RNA ANOVA ANCOVA MANOVA SPSS SAS IBM MATLAB USA US UK EU UN SD SE CD DVD PC TV USB LED IQ URL DOI ORCID GPS PDF ISO ANSI IEC IEEE FDA COVID HTTP HTML RAM CPU GPU ID AM PM OK AG LCD RMS KEMAR AuD dBA APA ABD AB SS TC TL TÜBİTAK TÜİK YÖK'.split(' '));
  const SPLIT_OK = new Set('maybe cannot everyday sometimes sometime anyone everyone someone whatever however therefore anyway already altogether into onto upon within without nobody'.split(' '));
  const fold = s => s.replace(/[İı]/g, 'i').toLowerCase();

  /* Kısaltmalar ve adlandırma. Dönen: [gerekçe, aralıklar, ek bilgi] */
  function termsOf(text, lang, end, blocks, sentences, inside) {
    const out = [], body = text.slice(0, end), back = /^(?:#+\s*)?(?:author|yazar|acknowledg|teşekkür|funding|finans|conflict|çıkar|declaration|ethic|etik|credit|data avail)/iu;
    // Özet ile ana metin ayrı okunur: kısaltma ikisinde de bir kez açıklanır
    const lineAt = re => { const m = body.match(re); return m ? m.index : -1; };
    const abs = lineAt(/^[#\s]*(?:abstract|summary|özet|öz)\s*:?\s*$/imu), intro = lineAt(/^[#\s\d.]*(?:introduction|background|giriş)\s*$/imu);
    const split = abs >= 0 && intro > abs ? intro : 0, zone = i => (i < split ? 0 : 1);
    const skipFrom = (blocks.find(b => b.heading && back.test(text.slice(b.s, b.e))) || { s: end }).s;
    const use = sentences.filter(s => s.s < skipFrom && !back.test(text.slice(s.block.s, s.block.e)));

    // 1) Kısaltmaların geçtiği yerler
    const seen = new Map();
    for (const s of use) {
      const caps = s.words.filter(w => /^\p{Lu}{2,}$/u.test(w.t)).length;
      if (s.words.length > 3 && caps > s.words.length / 2) continue; // büyük harfle yazılmış satır
      s.words.forEach((w, n) => {
        const parts = w.t.split(/[-–/]/), next = s.words[n + 1];
        // Cihaz, ölçek ve şirket adları: SF-36, MED-EL, HD 25, SR Research
        if (parts.length > 1 && (parts.some(p => /\d/.test(p)) || parts.every(p => /^\p{Lu}$|\p{Lu}.*\p{Lu}/u.test(p)))) return;
        if (next && /^[ -]$/.test(text.slice(w.e, next.s)) && /^\p{Lu}+\d|^\p{Lu}\p{Ll}/u.test(next.t)) return;
        for (const m of w.t.matchAll(/[\p{L}\p{N}]+/gu)) {
        const t = m[0].replace(/(?<=\p{Lu}{2})s$/u, ''), at = w.s + m.index, up = (t.match(/\p{Lu}/gu) || []).length;
        if (text[at - 1] === '/' && text[at + t.length] === '/' || t.length > 8 || up < 2 || up < t.length / 2 || /\d/.test(t) || /^X{0,3}(?:IX|IV|V?I{0,3})$/.test(t) || KNOWN.has(t)) continue;
        if (/(?:%|dB)\s*$/.test(text.slice(at - 4, at)) || (t.length === 2 && /\p{Lu}\p{L}+,\s$/u.test(text.slice(Math.max(0, at - 20), at)))) continue; // %95 CI; "Armonk, NY"
        seen.set(t, [...(seen.get(t) || []), [at, at + t.length]]);
        }
      });
    }
    // 2) Açık yazılış: kısaltmanın harfleri sondan başa aranır, ilk harf sözcük başında olmalı
    const longBefore = (ab, at) => {
      const from = Math.max(0, at - 120), t = text.slice(from, at), cut = Math.max(t.lastIndexOf('\n\n'), t.lastIndexOf('. '), t.lastIndexOf('('), t.lastIndexOf(';')) + 1;
      const f = fold(t), a = fold(ab);
      let i = t.length - 1, starts = 0;
      for (let k = a.length - 1; k >= 0; k--) {
        const isStart = j => j === 0 || !/[\p{L}\p{N}]/u.test(f[j - 1]);
        while (i >= cut && !(f[i] === a[k] && (k > 0 || isStart(i)))) i--;
        if (i < cut) return null;
        if (isStart(i)) starts++;
        i--;
      }
      const long = t.slice(i + 1).trim(), n = long.split(/\s+/).length;
      return starts >= Math.ceil(a.length / 2) && n <= Math.max(a.length + 3, 4) && long.length > ab.length + 2 ? { s: from + i + 1, long } : null;
    };
    const initials = (ab, t) => { const a = fold(ab); let k = 0; for (const c of fold(t)) if (c === a[k]) k++; return k === a.length && fold(t.trim())[0] === a[0]; };
    for (const [ab, uses] of seen) {
      const defs = [];
      for (const [s, e] of uses) {
        const open = text.slice(Math.max(0, s - 90), s).match(/\(([^()]*)$/), after = text.slice(e, e + 140);
        if (open && /^s?\s*[),;]/.test(after) && (!open[1].trim() || /[;,:]\s*$/.test(open[1]) || initials(ab, open[1]))) {
          const at = s - open[0].length, l = open[1].trim().length > ab.length + 2 && initials(ab, open[1]) ? { s: at + 1, long: open[1].replace(/[;,:\s]+$/, '') } : longBefore(ab, at);
          // Açık yazılış bulunamadıysa yalnızca küçük harfle biten bir adın ardındaysa açıklanmış sayılır
          if (l || (!open[1].trim() && /\p{Ll}["”']?\s*$/u.test(text.slice(Math.max(0, at - 30), at)))) defs.push({ s, e, from: l ? l.s : s, long: l && l.long.replace(/\s+/g, ' ') });
          continue;
        }
        const paren = after.match(/^s?\s*\(([^()\d=<>]{6,100})\)/);
        if (paren && /\s|\p{L}{9}/u.test(paren[1].trim())) { defs.push({ s, e, from: s, to: e + paren[0].length, long: initials(ab, paren[1]) ? paren[1].trim().replace(/\s+/g, ' ') : null, list: !initials(ab, paren[1]) }); continue; }
        const list = after.match(/^\s*[:=,]\s*([\p{L}][^.;:,()\n]{5,80})/u);
        if (list && list[1].trim().split(/\s+/).length <= ab.length + 2 && list[1].trim().split(/[\s-]+/).filter(w => fold(ab).includes(fold(w)[0])).length >= Math.ceil(ab.length * 0.7) && initials(ab, list[1])) defs.push({ s, e, from: s, to: e + list[0].length, long: null, list: true });
        else if (!defs.length && ab.length > 2 && longBefore(ab, s)) defs.push({ s, e, from: s, long: null, list: true }); // "transfer function tMTF"
      }
      const own = defs.filter(d => !d.list);
      if (!defs.length) { out.push(['abbrNo', [uses[0]], { a: ab }]); continue; }
      const longs = [...new Set(own.filter(d => d.long).map(d => fold(d.long).replace(/[-–]/g, ' ').replace(/s$/, '')))];
      if (longs.length > 1 && longs.some(x => longs.some(y => x.split(' ')[0].slice(0, 4) !== y.split(' ')[0].slice(0, 4)))) { out.push(['abbrClash', own.filter(d => d.long).map(d => [d.from, d.e]), { a: ab }]); continue; }
      for (const z of split ? [0, 1] : [1]) {
        const here = own.filter(d => zone(d.s) === z), used = uses.filter(u => zone(u[0]) === z);
        if (!here.length) continue;
        const d = here[0];
        if (here.length > 1) out.push(['abbrTwice', here.slice(1).map(x => [Math.min(x.from, x.s), Math.max(x.e, x.to || 0)]), { a: ab, n: here.length }]);
        if (used[0][0] < d.s && used[0][0] < d.from) out.push(['abbrLate', [used[0]], { a: ab }]);
        const total = body.match(new RegExp(`(?<![\\p{L}\\p{N}])${ab}s?(?![\\p{L}\\p{N}])`, 'gu')).length;
        if (total === 1 && z === 1 && !/\s\p{Lu}.*\s\p{Lu}/u.test(d.long || '')) { out.push(['abbrOnce', [[d.s, d.e]], { a: ab }]); continue; }
        if (!d.long || d.long.length < 6) continue;
        const stem = d.long.replace(lang === 'en' ? /s$/ : /$^/, '').split(/[\s-]+/).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s-]+');
        const re = new RegExp(`(?<![\\p{L}\\p{N}-])${lang === 'tr' ? stem.replace(/[iİ]/g, '[iİ]').replace(/[ıI]/g, '[ıI]') : stem}${lang === 'tr' ? '\\p{L}{0,6}' : 's?'}(?![\\p{L}\\p{N}])`, 'giu');
        const again = [];
        for (const s of use) for (const m of text.slice(s.s, s.e).matchAll(re)) {
          const a = s.s + m.index, b = a + m[0].length;
          if (a > d.e && zone(a) === z && !here.some(x => a < Math.max(x.e, x.to || 0) && b > x.from) && !/^\s*\(/.test(text.slice(b, b + 3)) && !/\s\p{Lu}\p{Ll}/u.test(m[0])) again.push([a, b]);
        }
        if (again.length) out.push(['abbrLong', again, { a: ab, n: again.length, sug: ab }]);
      }
    }

    // 3) Aynı kavrama iki ad. Parantez içinde verilen eş anlamlı sayılmaz.
    const proper = (a, b) => /^\p{Lu}/u.test(text.slice(a, b)) && !use.some(s => s.words[0].s === a); // cümle ortasında büyük harf: özel ad
    const find = re => use.flatMap(s => [...text.slice(s.s, s.e).matchAll(re)].map(m => [s.s + m.index, s.s + m.index + m[0].length])).filter(([a, b]) => !inside[a] && !/\s\p{Lu}\p{Ll}/u.test(text.slice(a, b)) && !/[-–]$/.test(text.slice(a - 1, a)));
    const compare = (why, forms) => {
      const hit = forms.filter(f => f.at.length).sort((x, y) => y.at.length - x.at.length);
      if (hit.length < 2) return;
      const rest = hit.slice(1);
      out.push([why, rest.flatMap(f => f.at).sort((x, y) => x[0] - y[0]), { a: hit[0].name, n: hit[0].at.length, b: rest.map(f => `${f.name} (${f.at.length})`).join(', '), sug: hit[0].name }]);
    };
    for (const group of names[lang]) compare('names', group.map(([name, re]) => ({ name, at: find(re) })));
    // 4) Aynı sözcüğün iki yazımı: bitişik, kısa çizgili veya ayrı
    const forms = new Map(), joined = new Set();
    for (const s of use) for (const w of s.words) { const k = lower(w.t, lang); if (/^\p{L}{7,}$/u.test(k) && !SPLIT_OK.has(k)) joined.add(k); }
    const put = (k, name, r) => { if (!joined.has(k)) return; const g = forms.get(k) || new Map(); g.set(name, [...(g.get(name) || []), r]); forms.set(k, g); };
    for (const s of use) s.words.forEach((w, i) => {
      const k = lower(w.t, lang), next = s.words[i + 1];
      if (joined.has(k)) put(k, k, [w.s, w.e]);
      else if (/^\p{L}+[-–]\p{L}+$/u.test(k)) put(k.replace(/[-–]/, ''), k, [w.s, w.e]);
      if (next && w.t.length >= 3 && next.t.length >= 3 && /^ $/.test(text.slice(w.e, next.s))) put(k + lower(next.t, lang), `${k} ${lower(next.t, lang)}`, [w.s, next.e]);
    });
    for (const g of forms.values()) compare('spell', [...g].map(([name, at]) => ({ name, at: at.filter(r => !proper(...r)) })));
    if (lang === 'en') for (const [uk, us] of SPELLING) {
      const a = find(uk).filter(r => !proper(...r)), b = find(us).filter(r => !proper(...r));
      if (a.length && b.length) out.push(['english', a.length < b.length ? a : b, { a: a.length, b: b.length, sug: a.length < b.length ? 'US' : 'UK' }]);
    }
    return out;
  }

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

  const names = {};
  for (const lang of ['en', 'tr']) names[lang] = NAMES[lang].map(g => g.map(([name, src]) => [name, compile(src, lang)]));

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

    for (const [why, ranges, extra] of termsOf(text, lang, end, blocks, sentences, inside)) add('term', why, ranges, extra);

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
