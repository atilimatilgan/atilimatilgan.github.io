/* JournalSeed: özetten arama terimleri çıkarır, benzer makaleleri puanlar, dergilere göre toplar.
   Ağ erişimi yoktur; arayüz ve OpenAlex istekleri app-journalseed.js içindedir. */
window.JournalCore = (() => {
  const set = s => new Set(s.trim().split(/\s+/));
  // Dil sözcükleri: terimin içinde hiç yer alamaz
  const STOP = set(`a an the and or but nor of in on at by to for from with without within into onto upon over under between among amongst across along against about above below after before during until since through throughout via per as than then thus hence therefore however moreover furthermore although though while whereas whether because if so such that this these those there here it its itself they them their theirs themselves he him his she her hers we us our ours you your i my me who whom whose which what when where why how not no none neither either both each every all any some many much more most less least few fewer several various other others another same own only also just even still yet already very too quite rather again further once twice be is are was were been being am do does did done doing have has had having can could may might must shall should will would cannot using used use uses based due including include includes included e.g i.e et al vs versus well respectively e g ie eg
    one two three four five six seven eight nine ten first second third
    show shows showed shown find found finds suggest suggests suggested indicate indicates indicated reveal revealed reveals report reported reports demonstrate demonstrated demonstrates examine examined examines investigate investigated investigates investigating evaluate evaluated evaluating explore explored explores exploring assess assessed assesses assessing determine determined determining compare compared comparing identify identified identifying aim aims aimed conduct conducted perform performed obtain obtained collect collected measure measured include consist consisted provide provides provided propose proposed proposes present presents presented describe described discuss discussed develop developed remain remains make made take taken become became need needs needed seem appear appeared appears support supports supported improve improved improves increase increased increases increasing decrease decreased decreases reduce reduced reduces reducing lead leads led observed associated related assigned randomly recruited completed received followed following highlight highlights highlighted contribute contributes contributed underscore underscores enrolled analyzed analysed adjusted tested divided administered calculated considered required existing underlying applied employed utilized utilizing involving revealed background objective objectives purpose conclusion conclusions introduction underwent excluded included normal additionally overall
    amaç amacı giriş yöntem gereç bulgular sonuç sonuçlar anahtar ve veya ya da ile için bir bu şu o de ki mi mı mu mü ne en çok daha az gibi kadar göre olan olarak oldu olduğu olduğunu olup olması ise hem ancak fakat ama ayrıca arasında arasındaki üzerine üzerinde üzerindeki tüm her bazı diğer sonra önce yer alan edildi edilmiştir edilmesi edilen ederek yapıldı yapılmıştır yapılan saptandı saptanmıştır bulundu bulunmuştur bulunan görüldü görülmüştür belirlendi belirlenmiştir belirlenmesi amaçlandı amaçlanmıştır değerlendirildi değerlendirilmiştir değerlendirilmesi incelendi incelenmiştir incelenmesi karşılaştırıldı karşılaştırılması kullanıldı kullanılmıştır kullanılarak kullanılan dahil alındı oluşturuldu uygulandı uygulanan elde ettiği eden sahip ilişkin yönelik ilgili birlikte nedeniyle açısından tarafından hakkında içinde karşı iki üç dört beş değil vardır yoktur var yok`);
  // Her alanda geçen araştırma sözcükleri: tek başına terim olamaz, öbeğin ağırlığını düşürür
  const WEAK = set(`study studies research result results method methods methodology methodological objective objectives background conclusion conclusions introduction design purpose finding findings analysis analyses data significant significantly significance difference differences different effect effects participant participants patient patients subject subjects group groups control controls sample samples sampling test tests testing score scores scale scales level levels rate rates ratio risk model models modeling approach approaches outcome outcomes measure measures measurement measurements change changes factor factors role impact influence relationship relationships association associations correlation correlations evidence review literature systematic clinical clinically treatment intervention interventions program programme training performance quality assessment evaluation comparison time year years month months week weeks day days hour hours minute minutes age aged mean median standard deviation interval confidence value values number total high higher highest low lower lowest large larger small smaller long short new novel recent current present previous prior future potential possible important importance main major key specific general overall common primary secondary multiple single type types condition conditions case cases case-control cross-sectional randomized randomised trial trials cohort longitudinal retrospective prospective qualitative quantitative statistical statistically regression variable variables questionnaire survey interview interviews semi-structured thematic adult adults child children people person persons individual individuals men women male female young older healthy population populations human use user users need needs process processes system systems problem problems information context theory theoretical framework practice practices strategy strategies experience experiences development implementation application understanding knowledge better best good poor positive negative effective effectiveness efficacy efficiency baseline post pre follow-up limited additional similar range area areas field function functional characteristics property properties state part form set order response responses activity activities world countries country international national university hospital department center centre authors article paper work journal strong stronger significantly p n ci sd or hr db hz ms mm kg ml mg average towards toward greater within-subject particularly especially often likely among key insights implications
    çalışma çalışmada çalışmanın çalışmalar araştırma araştırmada araştırmanın araştırmaya sonuç sonuçlar sonuçları sonucunda sonuçlara bulgu bulgular bulguları yöntem gereç gereçler amaç amacı amacıyla giriş analiz analizi veri veriler verilerin anlamlı anlamlılık istatistiksel fark farklı farklılık etki etkisi etkileri katılımcı katılımcılar katılımcıların hasta hastalar hastaların hastalarda birey bireyler bireylerin bireylerde grup grubu gruplar grubunda test testi ölçek ölçeği puan puanı puanları düzey düzeyi düzeyleri yüksek düşük yaş yaşında yıl ay hafta gün ortalama toplam sayı oran oranı çocuk çocuklar çocukların çocuklarda kişi kişiler kadın erkek kontrol sağlıklı ilişki ilişkisi değişken değerlendirme tedavi yaşam kalitesi form formu nitel nicel türkiye türkiye'de türkçe üniversitesi`);
  const fold = s => s.replace(/[İI]/g, m => (m === 'İ' ? 'i' : 'I')).toLowerCase().replace(/[’‘]/g, "'").replace(/[‐‑]/g, '-');
  const WORD = /[\p{L}\p{N}]+(?:['’‐‑-][\p{L}\p{N}]+)*/gu;
  const words = s => [...s.matchAll(WORD)].map(m => ({ t: fold(m[0]).replace(/'s$/, ''), s: m.index, e: m.index + m[0].length }));
  const stem = w => (w.length > 4 ? w.replace(/(?:ies|y)$/, 'i').replace(/(?<=[^su])s$/, '').replace(/(?<=(?:x|ch|sh|ss))e$/, '') : w);
  const stemAll = t => t.split(' ').map(stem).join(' ');

  function splitKeywords(text) {
    const m = text.match(/(?:^|[\n.;])\s*(?:key\s?-?words(?: and phrases)?|index terms|anahtar (?:kelimeler|sözcükler|kelime|sözcük))\s*[:：\-–—]?\s*([^\n]+(?:\n(?!\s*\n)[^\n:]{1,200}$)?)/im);
    if (!m) return { body: text, keys: [] };
    const sep = /[;•·|]/.test(m[1]) ? /[;•·|]/ : /[,،]/;
    const keys = m[1].split(sep).map(k => words(k).map(w => w.t).join(' ')).filter(k => k && k.split(' ').length <= 5 && k.length > 2);
    return { body: text.replace(m[0], '\n'), keys: [...new Set(keys)].slice(0, 8) };
  }

  /* Terimler: yazarın anahtar kelimeleri + özette tekrar eden öbekler. [{ term, key }] */
  function terms(text, max = 9) {
    const { body, keys } = splitKeywords(text), toks = words(body), firstLine = body.trim().indexOf('\n');
    const titleEnd = firstLine > 20 && firstLine < 300 ? body.indexOf(body.trim()) + firstLine : 0;
    const found = new Map();
    for (let i = 0; i < toks.length; i++) {
      for (let n = 1; n <= 3; n++) {
        const run = toks.slice(i, i + n);
        if (run.length < n || run.some(w => STOP.has(w.t) || /^\d/.test(w.t) || (w.t.length < 2))) break;
        if (n > 1 && /[^\s]/.test(body.slice(run[n - 2].e, run[n - 1].s))) break;
        const weak = run.filter(w => WEAK.has(w.t)).length;
        if (weak === n || (n === 1 && run[0].t.length < 4) || (weak && WEAK.has(run[0].t) && n < 3)) continue;
        const term = run.map(w => w.t).join(' '), id = stemAll(term), f = found.get(id) || { term, n, weak, count: 0, title: false, at: i };
        f.count++;
        if (run[0].s < titleEnd) f.title = true;
        found.set(id, f);
      }
    }
    const score = f => (f.count + (f.title ? 1 : 0)) * [0, f.count > 2 ? 0.8 : 0.5, 1.5, f.count > 1 ? 1.7 : 0.6][f.n] * (1 - 0.6 * f.weak / f.n);
    const list = [...found.values()].sort((a, b) => score(b) - score(a) || a.at - b.at);
    const out = keys.map(k => ({ term: k, key: true })), ids = out.map(o => ` ${stemAll(o.term)} `);
    for (const f of list) {
      if (out.length >= max) break;
      const id = ` ${stemAll(f.term)} `;
      if (ids.some(x => x.includes(id) || id.includes(x))) continue;
      out.push({ term: f.term }); ids.push(id);
    }
    return out;
  }

  /* OpenAlex arama ifadeleri. Sunucu beşten çok OR/AND içeren aramaları yavaşlattığı için her birinde en çok altı terim var.
     İlk ikisi önemli terimleri birlikte arar, sonuncusu herhangi birini. */
  const quote = t => (/[\s-]/.test(t) ? `"${t.replace(/"/g, '')}"` : t.replace(/"/g, ''));
  function queries(list) {
    const q = list.map(quote), any = a => (a.length > 1 ? `(${a.join(' OR ')})` : a[0]);
    if (q.length < 3) return q.length > 1 ? [q.join(' AND '), any(q)] : q;
    const out = [`${any(q.slice(0, 2))} AND ${any(q.slice(2, 6))}`];
    if (q.length > 6) out.push(`${any(q.slice(0, 3))} AND ${any(q.slice(6, 9))}`);
    return [...out, any(q.slice(0, 6))];
  }

  function abstract(w) {
    const out = [];
    for (const [k, at] of Object.entries(w.abstract_inverted_index || {})) for (const i of at) out[i] = k;
    return Array.from(out, x => x || '').join(' ').replace(/<[^>]*>/g, ' ');
  }
  function bag(text) {
    const c = new Map(), t = words(text).map(w => w.t);
    const add = k => c.set(k, (c.get(k) || 0) + 1);
    t.forEach((w, i) => {
      if (STOP.has(w) || /^\d/.test(w) || w.length < 3) return;
      add(stem(w));
      const v = t[i + 1];
      if (v && !STOP.has(v) && !/^\d/.test(v) && !(WEAK.has(w) && WEAK.has(v))) add(`${stem(w)} ${stem(v)}`);
    });
    return c;
  }
  /* Makalelerin girilen metne benzerliği (TF-IDF, kosinüs). Sıralı [{ w, sim }] döner. */
  function rank(text, works, list) {
    const mine = bag(`${text}\n${(list || []).join('\n')}`), docs = works.map(w => ({ w, b: bag(`${w.title || ''}. ${w.title || ''}. ${abstract(w)}`) }));
    const df = new Map();
    docs.forEach(d => d.b.forEach((_, k) => df.set(k, (df.get(k) || 0) + 1)));
    const N = docs.length + 1, wt = (k, n) => (1 + Math.log(n)) * Math.log(1 + N / (1 + (df.get(k) || 0))) * (WEAK.has(k) ? 0.3 : 1);
    const norm = b => { let s = 0; b.forEach((n, k) => { s += wt(k, n) ** 2; }); return Math.sqrt(s) || 1; };
    const m = norm(mine);
    return docs.map(d => { let s = 0; d.b.forEach((n, k) => { const q = mine.get(k); if (q) s += wt(k, n) * wt(k, q); }); return { w: d.w, sim: s / m / norm(d.b) }; }).sort((a, b) => b.sim - a.sim);
  }
  /* Benzer makalelerin en sık konuları, benzerliğe göre ağırlıklı: [{ id, name, share }] */
  function topics(ranked, top = 40) {
    const by = new Map(); let all = 0;
    for (const r of ranked.slice(0, top)) {
      const t = r.w.primary_topic, v = r.sim ** 2;
      if (!t) continue;
      const x = by.get(t.id) || { id: t.id, name: t.display_name, share: 0 };
      x.share += v; all += v; by.set(t.id, x);
    }
    return [...by.values()].map(x => ({ ...x, share: x.share / all })).sort((a, b) => b.share - a.share).filter((x, i) => !i || x.share > 0.15).slice(0, 3);
  }
  /* En benzer makaleleri dergilere toplar. counts: derginin aynı konulardaki yayın sayısı (Map).
     Yakın makaleler sırayı belirler, konuda düzenli yayın yapan dergi öne geçer. */
  function journals(ranked, counts = new Map(), top = 100) {
    const by = new Map(), best = ranked.length ? ranked[0].sim : 1, most = Math.max(1, ...counts.values());
    for (const r of ranked.slice(0, top)) {
      const s = r.w.primary_location && r.w.primary_location.source;
      if (!s || r.sim < best * 0.15) continue;
      const j = by.get(s.id) || { id: s.id, name: s.display_name, works: [], near: 0 };
      j.works.push(r); j.near += (r.sim / best) ** 2; by.set(s.id, j);
    }
    const list = [...by.values()];
    list.forEach(j => { if (j.works.length === 1) j.near *= 0.6; });
    const max = Math.max(...list.map(j => j.near), 0.001);
    list.forEach(j => { j.topical = counts.get(j.id) || 0; j.score = j.near / max + 0.6 * Math.log(1 + j.topical) / Math.log(1 + most); });
    return list.sort((a, b) => b.score - a.score);
  }
  return { terms, splitKeywords, queries, rank, topics, journals, words, stemAll };
})();
