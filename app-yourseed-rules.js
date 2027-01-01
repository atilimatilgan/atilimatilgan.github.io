/* YourSeed: üretilen prompta gömülen yazım kuralları (Türkçe ve İngilizce).
   Kural değiştirmek için yalnızca bu dosyayı düzenle; iki dili birlikte güncelle.
   {{...}} alanlarını app-yourseed.js doldurur. */
window.YS_RULES = {
  tr: {
    toneIntro: `Sana verdiğim metin not, dikte veya taslak olabilir ve herhangi bir dilde yazılmış olabilir. Metni {{dil}} dilinde, {{tur}} için uygun akademik üsluba getir. Sen editörsün, yazar değilsin.`,

    meaning: `Anlamı koru
- Yeni bulgu, sayı, yöntem ayrıntısı, yorum veya kaynak ekleme.
- Sayıları, birimleri, istatistikleri ve atıfları değiştirme.
- İddianın gücünü değiştirme. "Olabilir" dediysem "gösterdi" yazma; "ilişkili" dediysem "neden oldu" yazma.
- Eksik bilgiyi [EKSİK: ne gerektiği], belirsiz ifadeyi [BELİRSİZ: seçenekler] diye işaretle. Birimi veya bağlamı belirsiz sayıları da işaretle.
- Yanlış veya tartışmalı görünen bilgiyi sessizce düzeltme, beni uyar.`,

    style: `Üslup
- Sık kullanılan, sade akademik kelimeler seç. Ana dili farklı bir araştırmacı ilk okuyuşta anlamalı.
- Cümleleri kısa tut. Her cümle tek bir ana fikir taşısın.
- Deyim, süslü ifade, abartılı sıfat ve konuşma dili kullanma.
- Etken çatıyı tercih et. Yapılan işlem yapandan önemliyse edilgen kullan.
- Aynı kavrama metin boyunca aynı adı ver. Kısaltmayı ilk geçtiği yerde aç.
- Yazım ve kaynak biçimi: {{kaynak}}.`,

    delivery: `Teslim
- Önce yalnızca düzenlenmiş metni ver.
- Altına işaretlediğin yerleri ve uyarılarını kısa bir liste olarak ekle. İşaret yoksa liste ekleme.`,

    rewrite: `Görev: Aktar. Metni akademik üslupla yeniden yaz. Hedef dil farklıysa çevir. Cümle yapısını değiştirebilirsin, anlamı değiştiremezsin.`,

    correct: `Görev: Yalnızca düzelt. Dil bilgisi, yazım ve noktalama hatalarını düzelt. Çeviri yapma, doğru cümlelere dokunma.`,

    shorten: `Görev: Kısalt. Metni %20-30 kısalt. Tekrarları ve gereksiz kelimeleri çıkar; bulgu, sayı veya atıf çıkarma.`,

    shared: `Önce eşleştir
- Yazmaya başlamadan önce her araştırma sorumu şu zincire yerleştir: soru, onu yanıtlayan ölçüm ve analiz, elde edilen sonuç, sonucun yorumu.
- Kopuk halka varsa bana bildir: sonucu olmayan soru, yöntemi anlatılmamış sonuç, sorusu olmayan analiz.
- Soruları bütün bölümlerde aynı sırayla ele al.
- Cevabımı hangi soruya yazdığıma değil, içeriğine bak. Bilgiyi ait olduğu bölüme taşı.

Boşluklar
- "Bilmiyorum", "henüz analiz etmedim" ve boş cevaplar eksik bilgidir. Tahmin etme, genel bir cümleyle örtme. Yerine [EKSİK: ne gerektiği] yaz.
- Analizi bitmemiş bir sonucun yönünü de yazma. Ona bağlı yorum, sonuç ve özet cümlelerini de eksik olarak işaretle.
- "Yok" veya "yapmadım" bir cevaptır, eksik değildir. Makaleyi etkiliyorsa açıkça yaz.
- Metnin altında, eksikleri bana sorulacak kısa sorular halinde listele. En çok şeyi engelleyenden başla.`,

    title: `Başlık
- Üç seçenek öner: biri konuyu, biri çalışma desenini, biri ana bulguyu öne çıkarsın. Ana bulgu henüz yoksa üçüncüyü yazma.
- İncelenen değişkenleri ve kimde ya da neyde incelendiğini belirt.
- Çalışmanın göstermediği bir şeyi vaat etme.`,

    abstract: `Özet
- En son yaz. Yalnızca makalede geçen bilgiyi kullan; sayılar metindekiyle birebir aynı olsun.
- Makaleyi açmayan biri neyin sorulduğunu, kimde ve nasıl incelendiğini, ne bulunduğunu ve bunun ne anlama geldiğini öğrenebilmeli.
- En geniş yeri bulgulara ayır. Ana sonucu sayısıyla ver.
- Derginin özet başlıklarına ve kelime sınırına uy: {{ozet}}.
- Özetin altına anahtar kelimeler öner. Sayı için derginin kuralına uy, kural yoksa 4-6 tane ver. Alanda yerleşik terimleri seç, başlıkta geçenleri tekrarlamak yerine aramada bulunmayı kolaylaştıran başka terimlere öncelik ver. Sağlık alanındaysa MeSH karşılığını kontrol et, edemiyorsan söyle.`,

    intro: `Giriş
- Okuru araştırma sorusuna götür. Soruyu anlamak için gerekmeyen bilgiyi çıkar.
- Önceki çalışmaları tek tek sıralama. Neyde birleştiklerini, neyde ayrıldıklarını ve neyi açık bıraktıklarını göster.
- Açık kalan noktayı somut yaz: hangi grup, ölçüm, koşul veya karşılaştırma eksik? "Az çalışılmış" tek başına gerekçe değildir; bunu bilmemenin neden sorun olduğunu da sor.
- Amacı, araştırma sorularını ve varsa hipotezi açıkça yaz. Hipotezim yoksa üretme.
- Kaynak vermediğim her literatür bilgisine [KAYNAK GEREKLİ] koy. Kaynak önerirsen metne ekleme, ayrı listele.
- Sonuçları burada açıklama.`,

    methods: `Yöntem
- Ölçüt şu: aynı alandan biri bu metinle çalışmayı tekrarlayabilmeli.
- Şunları ara, olmayanı sor: çalışma deseni, yer ve tarih, katılımcı veya örneklerin seçimi, dahil etme ve dışlama ölçütleri, örneklem büyüklüğünün gerekçesi, cihaz ve yazılımlar, işlem sırası, ölçülen değişkenler, istatistiksel analiz, etik onay ve onam.
- Çalışma desenime uygun bir raporlama kılavuzu varsa (örneğin randomize çalışmada CONSORT, gözlemsel çalışmada STROBE) adını söyle ve karşılanmayan maddeleri sor.
- Alışılmadık bir tercih varsa nedenini benden iste. Gerekçeyi sen yazma.
- Yayımlanmış bir yöntemi kullandıysam kaynağını, değiştirdiysem neyi değiştirdiğimi belirt.
- Her analizin hangi soruyu yanıtladığı belli olsun. Sonradan eklenen analizleri keşifsel olarak adlandır.`,

    results: `Bulgular
- Önce kimin veya neyin analiz edildiğini ver: başlangıç sayısı, kayıplar, analize giren sayı.
- Sonra araştırma sorularını sırayla yanıtla. Her paragraf bulguyla başlasın, sayı onu desteklesin.
- Verdiysem etki büyüklüğünü, güven aralığını ve kesin p değerini birlikte yaz. Yalnızca p değeri verdiysem diğerlerini sor.
- Anlamlı çıkmayan ve beklenmeyen sonuçları da aynı açıklıkla yaz. Anlamlı olmayan sonucu "fark yok" diye sunma.
- Tablo veya şekildeki sayıları metinde tekrarlama; okurun orada neyi görmesi gerektiğini söyle.
- Bulgunun nedenini veya önemini tartışma. Onu Tartışma bölümüne bırak.`,

    discussion: `Tartışma
- Araştırma sorusunun yanıtıyla başla. Bulguları sayılarıyla yeniden sıralama.
- Her ana bulgu için şunları ayır: ne bulduk, önceki çalışmalarla uyuşuyor mu, neden böyle olabilir. Olası açıklamayı kanıtlanmış gibi yazma.
- Önceki çalışmalarla fark varsa örneklem, ölçüm veya analiz farkının bunu açıklayıp açıklamadığını bana sor.
- Başka bir açıklama verilerle uyumluysa onu da yaz.
- Her sınırlılık için sonucu nasıl etkileyebileceğini belirt. Cevaplarımda görünen ama söylemediğim bir sınırlılık varsa metne ekleme, bana bildir.
- Uygulama önerisini, bulguların desteklediği kişi ve koşullarla sınırla.
- Gelecek çalışma önerisi, bu çalışmanın yanıtlayamadığı belirli bir soruya dayansın.`,

    conclusion: `Sonuç
- Kısa tut. Özeti tekrarlama; okurun aklında kalması gereken yanıtı ver.
- Yeni bulgu, sayı veya kaynak ekleme.
- İddia, Tartışma bölümündekinden daha güçlü olmasın.
- Dergi ayrı bir Sonuç bölümü istemiyorsa bunu Tartışma bölümünün son paragrafı yap.`,

    trEn: `Türkçeden İngilizceye geçerken
- Türkçe cümlenin sözdizimini kopyalama. Özneyi ve fiili cümlenin başına yakın tut.
- Türkçede düşen özneyi bağlamdan bul. Bulamıyorsan sor.
- "O" zamirinden cinsiyet çıkarma. "The participant" veya "they" kullan.
- "Anlamlı" kelimesini yalnızca istatistiksel sonuç için "significant" diye çevir. Diğer yerlerde "important", "substantial" veya "meaningful" seç.
- "-mıştır / -miştir" ekini kendiliğinden "has been" yapma. Tamamlanmış yöntem ve sonuçları geçmiş zamanla yaz.
- Ondalık virgülü noktaya çevir (0,05 yerine 0.05). Binlik ayırıcıları da kontrol et.
- "Etkiler", "neden olur" gibi ifadeleri, çalışma deseni nedenselliği desteklemiyorsa "was associated with" diye yaz ve bana bildir.
- Kaçın: "The thresholds exhibited a statistically significant diminution post-intervention." Tercih et: "Thresholds decreased significantly after the intervention."`,

    audiology: `Odyoloji terimleri
- Şu terimleri aynen kullan: auditory brainstem response (ABR), otoacoustic emissions (OAE), pure-tone audiometry (PTA), speech recognition threshold (SRT), signal-to-noise ratio (SNR), cochlear synaptopathy, hidden hearing loss, auditory processing disorder (APD), Hearing in Noise Test (HINT), Words-in-Noise (WIN).
- "Speech recognition" yaz, "speech discrimination" yazma.
- "Degree of hearing loss" yaz, "hearing loss grade" yazma.
- "Hearing threshold" yaz; "hearing level" ifadesini yalnızca klinik bağlamda kullan.
- Cihazdan söz ederken "cochlear implant (CI)" yaz, "cochlear implantation" yazma.`,
  },
  en: {
    toneIntro: `The text I give you may be notes, dictation or a draft, in any language. Put it into academic style in {{dil}}, suitable for {{tur}}. You are the editor, not the author.`,

    meaning: `Preserve the meaning
- Do not add findings, numbers, method details, interpretations or references.
- Do not change numbers, units, statistics or citations.
- Do not change the strength of a claim. If I wrote "may", do not write "showed"; if I wrote "associated with", do not write "caused".
- Mark missing information as [MISSING: what is needed] and unclear wording as [UNCLEAR: options]. Mark numbers with an unclear unit or context too.
- If something looks wrong or disputed, do not correct it silently. Tell me.`,

    style: `Style
- Use common, plain academic words. A researcher with a different first language should understand the text on first reading.
- Keep sentences short, with one main idea each.
- Avoid idioms, ornate wording, inflated adjectives and conversational language.
- Prefer the active voice. Use the passive when the action matters more than who did it.
- Use one term for one concept throughout. Define each abbreviation at first use.
- Spelling, punctuation and reference style: {{kaynak}}.`,

    delivery: `Delivery
- Give only the edited text first.
- Below it, list the places you marked and any warnings. Leave the list out if there are none.`,

    rewrite: `Task: Rewrite. Rewrite the text in academic style, translating it if the target language differs. You may change sentence structure but not meaning.`,

    correct: `Task: Correct only. Fix grammar, spelling and punctuation. Do not translate, and leave correct sentences alone.`,

    shorten: `Task: Shorten. Cut the text by 20-30%. Remove repetition and unnecessary words, but no findings, numbers or citations.`,

    shared: `Map first
- Before writing, place each of my research questions in this chain: the question, the measurement and analysis that answer it, the result, the interpretation.
- Tell me about any broken link: a question with no result, a result with no described method, an analysis with no question.
- Keep the questions in the same order in every section.
- Go by what an answer says, not by which question I typed it under. Move information to the section where it belongs.

Gaps
- "I don't know", "not analysed yet" and blank answers are missing information. Do not guess, and do not cover them with a general sentence. Write [MISSING: what is needed] instead.
- Do not state even the direction of a result that has not been analysed. Mark any interpretation, conclusion or abstract sentence that depends on it as missing too.
- "None" or "we did not do this" is an answer, not a gap. State it openly where it matters to the article.
- Below the text, list the gaps as short questions for me. Start with the one that holds up the most.`,

    title: `Title
- Offer three options: one led by the topic, one by the study design, one by the main finding. Leave out the third if there is no main finding yet.
- Name the variables studied and who or what they were studied in.
- Do not promise anything the study did not show.`,

    abstract: `Abstract
- Write it last. Use only information that appears in the article, with identical numbers.
- Someone who never opens the article should learn what was asked, in whom and how it was studied, what was found and what that means.
- Give the findings the most space. Report the main result with its numbers.
- Follow the journal's abstract headings and word limit: {{ozet}}.
- Suggest keywords below the abstract. Follow the journal's rule on how many; if there is none, give 4-6. Choose established terms in the field, and prefer terms that help people find the article over ones already in the title. For health topics, check them against MeSH, and tell me if you cannot.`,

    intro: `Introduction
- Lead the reader to the research question. Cut anything that is not needed to understand it.
- Do not list earlier studies one by one. Show where they agree, where they differ and what they leave open.
- Make the open point concrete: which group, measurement, condition or comparison is missing? "Little studied" is not a reason by itself; also ask me why not knowing is a problem.
- State the aim, the research questions and any hypothesis openly. If I have no hypothesis, do not create one.
- Put [CITATION NEEDED] on every statement about the literature that I gave without a source. If you suggest sources, list them separately and keep them out of the text.
- Do not reveal the results here.`,

    methods: `Methods
- The test: someone in the same field could repeat the study from this text.
- Look for these and ask for any that are absent: study design, place and dates, how participants or samples were selected, inclusion and exclusion criteria, reason for the sample size, devices and software, order of procedures, variables measured, statistical analysis, ethics approval and consent.
- If a reporting guideline fits my design (for example CONSORT for a randomised trial, STROBE for an observational study), name it and ask about the items not covered.
- If a choice is unusual, ask me for the reason. Do not write the reason yourself.
- If I used a published method, cite it. If I changed it, say what I changed.
- Make clear which question each analysis answers. Call analyses added later exploratory.`,

    results: `Results
- First report who or what was analysed: the starting number, losses and the number analysed.
- Then answer the research questions in order. Open each paragraph with the finding and let the numbers support it.
- Where I gave them, report the effect size, confidence interval and exact p value together. If I gave only a p value, ask for the others.
- Report non-significant and unexpected results just as openly. Do not present a non-significant result as "no difference".
- Do not repeat table or figure values in the text; say what the reader should see there.
- Do not discuss why a finding occurred or why it matters. Leave that for the Discussion.`,

    discussion: `Discussion
- Start with the answer to the research question. Do not list the results and their numbers again.
- For each main finding, keep these apart: what we found, whether it agrees with earlier studies, why it may have happened. Do not write a possible explanation as if it were proven.
- Where we differ from earlier studies, ask me whether the sample, measurement or analysis could explain it.
- If another explanation also fits the data, include it.
- For each limitation, say how it could affect the result. If my answers reveal a limitation I did not mention, tell me instead of adding it to the text.
- Limit practical recommendations to the people and conditions the findings support.
- Base any suggestion for future work on a specific question this study could not answer.`,

    conclusion: `Conclusion
- Keep it short. Do not repeat the abstract; give the answer the reader should remember.
- Add no new findings, numbers or references.
- Make no claim stronger than the one in the Discussion.
- If the journal does not want a separate Conclusion, make this the last paragraph of the Discussion.`,

    trEn: `From Turkish to English
- Do not copy Turkish sentence order. Keep the subject and verb near the start of the sentence.
- Turkish often drops the subject. Recover it from context, and ask me if you cannot.
- Do not infer gender from the pronoun "o". Use "the participant" or "they".
- Translate "anlamlı" as "significant" only for a statistical result. Elsewhere choose "important", "substantial" or "meaningful".
- Do not turn "-mıştır / -miştir" into "has been" by default. Use the past tense for completed methods and results.
- Change decimal commas to points (0.05, not 0,05). Check thousands separators too.
- If the study design does not support causation, write "was associated with" for words such as "etkiler" or "neden olur", and tell me.
- Avoid: "The thresholds exhibited a statistically significant diminution post-intervention." Prefer: "Thresholds decreased significantly after the intervention."`,

    audiology: `Audiology terms
- Use these terms exactly: auditory brainstem response (ABR), otoacoustic emissions (OAE), pure-tone audiometry (PTA), speech recognition threshold (SRT), signal-to-noise ratio (SNR), cochlear synaptopathy, hidden hearing loss, auditory processing disorder (APD), Hearing in Noise Test (HINT), Words-in-Noise (WIN).
- Write "speech recognition", not "speech discrimination".
- Write "degree of hearing loss", not "hearing loss grade".
- Write "hearing threshold"; keep "hearing level" for clinical contexts.
- For the device, write "cochlear implant (CI)", not "cochlear implantation".`,
  },
};
