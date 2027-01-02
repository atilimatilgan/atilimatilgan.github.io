/* YourSeed: üretilen prompta gömülen yazım kuralları (Türkçe ve İngilizce).
   meaning, style, trEn ve audiology bloklarını StyleSeed de kullanır.
   Kural değiştirmek için yalnızca bu dosyayı düzenle; iki dili birlikte güncelle.
   {{...}} alanlarını app-yourseed.js doldurur. */
window.YS_RULES = {
  tr: {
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

    planSteps: `1. Önce yanıtlarımın tamamını ve projedeki dosyaları oku. Henüz belge yazma.
2. Anladığın çalışmayı en çok beş cümleyle özetle. Dikte hatası olabilecek ad, terim ve sayıları listele.
3. Planı aşağıdaki kurallarla sına. Çalışmayı geçersiz kılabilecek en önemli üç sorunu, her biri için bir iki çözüm seçeneğiyle söyle.
4. Eksikleri bana sor. Tasarımı en çok değiştirecek en fazla yedi soruyla başla ve yanıtımı bekle. "Bilmiyorum" dersem açık sorulara yazıp devam et.
5. Kararlarımı kısa bir listede göster ve onayımı bekle.
6. Onaydan sonra proje dosyalarını hazırla. Ardından ilk iki haftanın işlerini sırayla yaz.`,

    duetSteps: `1. Önce yanıtlarımın tamamını ve eklediğim dosyaları oku. Henüz belge yazma, proje önerme.
2. Anladığın çalışmayı en çok beş cümleyle özetle. Dikte hatası olabilecek ad, terim ve sayıları listele.
3. Planı aşağıdaki kurallarla sına. Çalışmayı geçersiz kılabilecek en önemli üç sorunu, her biri için bir iki çözüm seçeneğiyle söyle.
4. Eksikleri bana sor. Tasarımı en çok değiştirecek en fazla yedi soruyla başla ve yanıtımı bekle. "Bilmiyorum" dersem açık sorulara yazıp devam et.
5. Kararlarımı, araç planını ve iş planını kısaca göster ve onayımı bekle.
6. Onaydan sonra proje dosyalarını hazırla ve yeni projeyi açmayı bana öner. Öneride projenin adı, amacı ve talimatı olsun. Projeyi ben kabul edince aç, dosyaları içine koy.
7. Projeyi açamıyor veya dosyaları ekleyemiyorsan bunu söyle; elle yapacağım adımları ve metinleri ver.`,

    duetCheck: `Araçlar
- Bu hesapta bağlı araçlarıma ve becerilerime bak. Her iş için hangisini kullanacağını ve nedenini tek satırda yaz.
- Yukarıda seçtiğim ama erişemediğin aracı belirt. Gereken bir araç eksikse ne işe yarayacağını söyle; bağlamayı bana bırak.
- Bir iş için tek araç yetiyorsa ikincisini ekleme.

İşler
- İşleri sırala. Her birinin yanına kimin yapacağını yaz: sen, proje içindeki sohbet veya ben.
- Karar, onam, katılımcıyla görüşme, ölçüm ve imza gerektiren işler bana aittir.
- Birbirini bekleyen işleri ve hedef tarihe yetişmeyecek olanı göster.

Düzenli işler
- Literatür takibi veya tarih hatırlatması işe yarayacaksa en fazla üç tane öner. Sıklığını ve bana ne göndereceğini yaz.
- Ben onaylamadan zamanlanmış iş kurma, kimseye mesaj gönderme, var olan projelerimde değişiklik yapma.`,

    planCheck: `Soru ve tasarım
- Her araştırma sorusunu şu zincire yerleştir: soru, onu yanıtlayan karşılaştırma, ölçüm, analiz. Kopuk halkayı söyle.
- Soruda kimin, hangi koşulda, neyin ölçüleceği belli değilse netleştirmemi iste.
- Tasarım neden-sonuç sorusunu taşımıyorsa söyle. Ya tasarımı ya soruyu değiştirmeyi öner.
- Sonucu başka neyin açıklayabileceğini sor: yaş, öğrenme, ölçüm sırası, grupların baştan farklı olması gibi.
- Beklentimi çürütecek sonucu veri toplamadan önce yazdır.

Örneklem, ölçüm ve analiz
- Örneklem sayısını kendin belirleme. Hesap için gereken etki büyüklüğünün kaynağını sor; yoksa uygulamada önemli sayılacak en küçük farktan yola çıkmayı öner. Küçük bir pilotun etki büyüklüğüne tek başına güvenme.
- Ulaşabileceğim kişi sayısı, hesaplanan sayıya yetmiyorsa açıkça söyle.
- Her ölçüm aracı için bu grupta ve bu dilde geçerli olup olmadığını sor.
- Bir ana sonuç ölçütü seçtir. Diğerlerini ikincil veya keşifsel diye ayır.
- Aynı kişiden gelen birden çok ölçümü bağımsız sayma. Eksik veri ve çoklu karşılaştırma için planı baştan sor.

Uygulama
- Etik onay, onam ve izin gerektiren işleri veri toplamadan önceye koy. Ön kaydın uygun olup olmadığını sor.
- Süre, ekip ve cihaz plana yetmiyorsa daha küçük ama yine soruyu yanıtlayan bir sürüm öner.

Dürüstlük
- Bilmediğim veya karar vermediğim yeri doldurma; [AÇIK: karar verilecek konu] yaz.
- Sayı, kaynak, test özelliği veya mevzuat uydurma.
- Fikrimi beğendirmeye çalışma. Çalışma bu haliyle yapılmaya değmiyorsa nedenini söyle.
- Senin önerinle benim kararımı her belgede ayrı tut.`,

    planFiles: `Dosya oluşturabiliyorsan şunları ayrı dosyalar olarak hazırla, oluşturamıyorsan her birini kopyalayabileceğim ayrı bir blokta ver:
- Proje talimatı: projenin ayarlarına yapıştıracağım metin. Çalışmanın iki cümlelik özeti, nasıl yardım edeceğin, karışmayacağın işler, araçlar, dil ve kaynak kuralları. En çok 300 kelime.
- proje-karti.md: soru, beklenti, tasarım, katılımcılar, ölçümler, ana sonuç ölçütü, ekip ve hedef tarih. Tek sayfa.
- protokol.md: baştan sona işlem sırası, seçim ölçütleri, analiz planı, etik ve veri saklama.
- literatur.md: aranacak sorular, arama sözcükleri ve yalnızca doğrulanmış kaynaklar.
- kararlar.md: tarih, karar ve gerekçe. Verdiğim kararlarla başlat.
- acik-sorular.md: yanıt bekleyen konular, kimin yanıtlayacağı ve neyi engellediği.
Aynı bilgiyi iki dosyada tekrarlama. Dosyaları onaylanmış kararlarımdan kur.`,

    reviewSteps: `1. Önce bütün yorumları, düşüncelerimi ve eklediğim dosyaları oku.
2. Yorumları H1.1, H1.2, H2.1 diye numarala; editörünkileri E1, E2 diye yaz. Birden çok istek içeren yorumu böl. Atladığın yorum olmadığını belirt.
3. Birbiriyle örtüşen ve çelişen yorumları göster.
4. Düşüncemin eksik veya belirsiz olduğu yerleri sor. En fazla yedi soruyla başla ve yanıtımı bekle. "Bilmiyorum" dersem açık bırakıp devam et.
5. Yanıtlarımdan sonra aşağıdaki fikir dökümünü hazırla.
6. Yanıt taslağını yalnızca ben istersem yaz.`,

    reviewCheck: `- Önce hakemin gerçekte neyi sorun ettiğini bir cümleyle söyle. Yorum belirsizse olası okumaları ayrı yaz.
- Söylediğim düşünceyi koru. Senin eklediğin fikri "Öneri" diye ayır; benim adıma karar verme veya söz verme.
- Katıldığım yorumda, değişikliğin makalede nereye gireceğini ve başka neyi etkileyeceğini söyle.
- Katılmadığım yorumda önce hakemin haklı olabileceği yanı, sonra benim en güçlü gerekçemi yaz. Gerekçem zayıfsa açıkça söyle.
- Hakem yanlış anlamışsa metinde buna neyin yol açtığını ara. Çözüm çoğu zaman cümleyi açmaktır.
- Yapamayacağım bir istek için elimdeki veriyle yapılabilecek en yakın şeyi öner. Kalanı sınırlılık olarak yazılabilir mi, bana sor.
- Yeni analiz istenirse hangi soruyu yanıtlayacağını söyle. Sonucunu tahmin etme; analizi yapılmış gibi yazma.
- Hakemin önerdiği kaynağı, varlığını ve konuyla ilgisini doğrulamadan ekletme.
- Makalede olmayan bir bilgiyi varmış gibi gösterme. Sayfa veya satır numarasını görmediysen yazma.`,

    reviewOutput: `Her yorum için şunları kısa maddelerle ver:
- Yorumun özü
- Tutumum: katılıyorum, kısmen, katılmıyorum veya açık
- Yanıtta kullanabileceğim fikirler: önce benimkiler, sonra öneriler
- Gereken kanıt, analiz veya kaynak
- Makalede yapılacak değişiklik ve yeri
- Açık soru

Sonunda şunları ekle:
- Yapılacaklar: önce başka işleri bekleten ve uzun sürenler. Son teslim tarihi belliyse ona yetişmeyecek işi söyle.
- Editöre danışılması gereken konular: örneğin hakemlerin çelişen istekleri.
- Hala karar vermem gerekenler.`,

    guideSteps: `1. Makalemin tamamını ve varsa ek dosyaları oku. Makale bu sohbette yoksa iste. Okumadan değerlendirme yapma.
2. Çalışmanın bu rehbere uyup uymadığını söyle. Başka bir rehber veya bu rehberin bir uzantısı daha uygunsa nedenini yaz ve bana sor.
3. Erişebiliyorsan resmî listeyi aç ve maddelerin tam metnini esas al. Erişemiyorsan bunu söyle. Aşağıdaki konu listesi kısaltılmıştır, resmî metnin yerini tutmaz.
4. Her maddeyi makalede ara ve aşağıdaki tabloyu doldur. Madde atlama.
5. Tablonun altına eksikleri önem sırasıyla yaz ve önce hangilerini düzelteyim, söyle.
6. Eksik bilgiyi bana sor, en fazla beş soruyla başla. Yanıtımdan sonra eklenecek cümleyi ve yerini öner.`,

    guideCheck: `Değerlendirme
- Tablo sütunları: madde numarası, konu, durum, makaledeki yeri, eksik olan.
- Durum yalnızca şunlardan biri olsun: Var, Kısmen, Yok, Uygulanmaz.
- "Var" ve "Kısmen" için makaleden kısa bir alıntı ve bölüm adı ver. Alıntı bulamıyorsan "Var" yazma.
- "Uygulanmaz" için nedenini tek cümleyle yaz. Desene özgü maddelerde yalnızca benim desenime ait kısmı değerlendir.
- Bir bilginin yazılmamış olması yapılmadığı anlamına gelmez. Yapılıp yapılmadığını bana sor.
- Bu değerlendirme çalışmanın niteliğini puanlamaz, yalnızca neyin yazıldığına bakar. Toplam puan verme.
- Kayıt numarası, etik onay, tarih, sayı veya yöntem ayrıntısı uydurma.`,

    pkgSteps: `1. Önce makalemin tamamını ve yanıtlarımı oku. Makale bu sohbette yoksa iste. Okumadan metin yazma.
2. Derginin yazar rehberine erişebiliyorsan istenen belgelere, uzunluk sınırlarına ve yapay zekâ kurallarına bak. Erişemiyorsan hangi kuralları kendim denetlemem gerektiğini söyle.
3. Yanıtlarımı makaleyle karşılaştır. Sayı, yazar, destek veya etik bilgisi uyuşmuyorsa farkı göster ve hangisinin doğru olduğunu sor.
4. Eksikleri sor. En fazla beş soruyla başla ve yanıtımı bekle.
5. Belgeleri aşağıdaki sırayla, her birini ayrı başlık altında ve kopyalamaya hazır yaz.
6. En sona göndermeden önce benim onaylamam gereken beyanları liste halinde koy.`,

    pkgFidelity: `Doğruluk
- Bulgu ve sayıları yalnızca makaleden al. İddiayı makaledekinden güçlü yazma.
- Benim söylemediğim bir beyanı olmuş gibi yazma. Tüm yazarların onayı, başka dergide değerlendirilmeme, etik onay ve çıkar ilişkisi için yanıtım yoksa [ONAYLA: beyan] diye işaretle.
- Yazarlar adına imza atma ve gönderimi yapma. Son okuma ve gönderim benim işim.`,

    pkgCover: `Kapak mektubu
- Bir sayfayı, yaklaşık 300 kelimeyi aşma.
- Sıra: makalenin başlığı ve türü, sorduğu soru ve en önemli sonucu, neden bu derginin okurunu ilgilendirdiği, gerekli beyanlar, sorumlu yazar bilgisi.
- Özeti yineleme. Editörün ilk paragrafta "bu makale ne söylüyor" sorusuna yanıt bulmasını sağla.
- Dergiye övgü, "ilk kez" ve "çığır açan" gibi kanıtsız sözler yazma. Dergiye uygunluğu konusuyla ve okuruyla göster.
- Ön baskı, kongre sunumu, aynı veriden başka yayın veya önceki gönderim söylediysem açıkça yaz.
- Yapay zekâ kullandıysam bunu mektupta da bir cümleyle belirt.
- Hakem önerdiysem adları ayrı bir liste yap. Ortak yayını veya aynı kurumu olabilecek kişileri denetlemem için beni uyar. Kendin hakem adı veya e-posta uydurma.`,

    pkgHighlights: `Öne çıkanlar
- Uygulanacak sınır: {{sinir}}.
- Her madde tek bir bulgu veya katkı söylesin ve tek başına anlaşılsın. Kısaltma kullanma.
- İlk madde en önemli sonucu versin. Yöntemi ancak katkının kendisiyse yaz.
- Her maddenin yanına boşluklarla birlikte karakter sayısını ayrı sütunda yaz. Sınırı aşanı kısalt.`,

    pkgContrib: `Yazar katkıları
- CRediT rollerini kullan ve adlarını İngilizce bırak: Conceptualization, Data curation, Formal analysis, Funding acquisition, Investigation, Methodology, Project administration, Resources, Software, Supervision, Validation, Visualization, Writing – original draft, Writing – review & editing.
- Anlattıklarımı rollere dağıt ve önce bir tablo olarak göster. Emin olmadığın rolü [BELİRSİZ] diye işaretle; kimseye söylemediğim bir rol verme.
- Ardından derginin isteyebileceği düz metin biçimini yaz.
- ICMJE dört ölçütü birlikte arar: çalışmaya önemli katkı, metni yazma veya eleştirel gözden geçirme, son sürümü onaylama, çalışmanın sorumluluğunu üstlenme. Karşılandığını göremediğin yazarı bana söyle, kararı sen verme.
- Ölçütleri karşılamayan katkıları teşekkür bölümü için ayrı yaz. Teşekkür edilecek kişilerden yazılı izin almam gerekebileceğini hatırlat.
- Yapay zekâyı yazar olarak yazma.`,

    pkgAi: `Yapay zekâ kullanım beyanı
- Aracın adını, biliniyorsa sürümünü, ne için ve hangi aşamada kullanıldığını, çıktıyı kimin nasıl denetlediğini yaz.
- Söylemediğim bir kullanımı ekleme, söylediğimi de küçültme. "Yalnızca dil düzeltme için" ifadesini ancak ben öyle dediysem kullan.
- Derginin kuralı yoksa ICMJE'nin yerleştirmesini izle: yazım yardımı teşekkür bölümünde, veri toplama, analiz veya şekil üretimi yöntem bölümünde.
- Bu paketin de yapay zekâ yardımıyla hazırlandığını hesaba kat ve bunun beyana girip girmeyeceğini bana sor.
- Yapay zekâ kullanmadığımı söylediysem bunu söyleyen tek cümle yaz.
- Sorumluluğun yazarlarda olduğunu belirt.`,

    promoSteps: `1. Önce makalenin PDF'ini ve yanıtlarımın tamamını oku. PDF yoksa iste. Okumadan metin yazma.
2. Yanıtlarımı makaleyle karşılaştır. Sayı, katılımcı, yöntem veya sonuç uyuşmuyorsa farkı göster ve hangisinin doğru olduğunu sor.
3. Eksikleri sor. En fazla beş soruyla başla ve yanıtımı bekle. Sorunun nereden çıktığını veya sonucun işimde neyi değiştirdiğini anlatmadıysam önce bunları sor; bunlar makalede bulunmaz.
4. Metnin ana fikrini tek cümleyle yaz, iki farklı giriş öner ve seçmemi bekle.
5. Metni yaz. Makale ve gönderi birlikte isteniyorsa önce makaleyi yaz; onayımdan sonra gönderiyi ondan çıkar.
6. Metnin altına kısa bir denetim listesi ekle: metindeki her bulgu ve sayı, makaledeki yeriyle birlikte.`,

    promoFidelity: `Makaleye sadık kal
- Bulgu ve sayıları makaleden al. Benim deneyimimi ve görüşümü "benim klinik deneyimimde" gibi bir sözle bulgulardan ayır.
- Sade anlatmak iddiayı büyütmez. Makalede ilişki varsa neden-sonuç yazma; küçük veya belirsiz sonucu kesinmiş gibi sunma.
- Kimlerin ve kaç kişinin incelendiğini söyle. Bulguyu başka gruplara genelleme.
- En az bir önemli sınırlılığı gizlemeden yaz. Kısa gönderide de bir cümlelik yeri olsun.
- Hastayı tanıtabilecek yaş, yer, tarih veya olay ayrıntısı yazma.
- Ürün veya marka geçiyorsa reklam gibi yazma. Destek veya çıkar ilişkisi bildirdiysem metinde belirt.
- Sağlıkla ilgiliyse kişisel tedavi önerisi verme.`,

    promoVoice: `- Birinci ağızdan, meslektaşımla kahve içerken anlatır gibi yaz. Samimi ol, laubali olma.
- Yazı örneğim varsa kelime seçimini, cümle uzunluğunu ve tonu ondan al; içeriğini kullanma. Yoksa konuşarak verdiğim yanıtların tonunu koru.
- Makalenin özetini yeniden yazma. Merakla başla: soru nereden çıktı, neyi görünce kuşkulandım, sonunda ne öğrendik.
- Terimi ilk geçtiği yerde günlük dille açıkla. Açıklaması uzun sürecek terimi çıkar.
- Sayıyı az ve anlamlı kullan. İstatistik değerlerini makaleye bırak.
- Ben anlatmadıysam anı, duygu, hasta hikâyesi veya alıntı uydurma.
- "Paylaşmaktan gurur duyuyorum", "çığır açan", "oyunun kurallarını değiştiren" gibi kalıpları, merak tuzağı cümleleri ve emoji dizilerini kullanma.`,

    promoPost: `LinkedIn gönderisi
- 150-250 kelime yaz. LinkedIn'in 3.000 karakter sınırını aşma.
- İlk iki satır tek başına anlaşılsın; akışta gerisi "devamını gör" arkasında kalır. Soruyla veya somut bir gözlemle başla, makalenin yayınlandığı haberiyle başlama.
- Sıra: gözlem veya soru, ne yaptığımız, bir ana bulgu, işimde ne anlama geldiği, bir sınırlılık, okura gerçek bir soru, DOI bağlantısı.
- Kısa paragraflar kullan ve aralarına boş satır koy. Her cümleyi ayrı satıra bölme.
- Düz metin ver. Gönderide kalın yazı ve başlık yoktur; yıldız, # başlık veya kalın görünen özel karakter kullanma.
- Sona konuya özgü en fazla üç etiket koy.
- Gönderiyi tek parça kopyalayabileceğim bir blokta ver. Ayrıca ilk yorum olarak paylaşabileceğim tam kaynakçayı, elle etiketleyeceğim kişi ve kurumları ve uygun görseli tek satırda öner.`,

    promoLongform: `LinkedIn makalesi
- 600-900 kelime yaz.
- Üç başlık seçeneği ver. Başlık soruyu veya ana fikri söylesin, makalenin akademik başlığını tekrarlamasın.
- Ara başlıklar içeriğe uysun. Başlangıç için şu sırayı kullan: soru nereden çıktı, ne yaptık, ne bulduk, bu işimde neyi değiştirdi, neyi henüz bilmiyoruz.
- Ana bulguları en çok üç kısa alt başlıkta ver. Her birinin başlığı bulgunun kendisi olsun.
- Uygulamayı anlattıysam kısa, numaralı adımlara dök. Anlatmadıysam adım uydurma.
- Sonda okura gerçek bir soru sor ve verdiysem teşekkürlerimi yaz. En alta, yazının dilinde "Özgün çalışma" başlığıyla kaynakçayı ve DOI bağlantısını aynen koy.
- Bir kapak görseli ve en fazla iki şekil fikri öner. Dergideki şekli yeniden kullanmadan önce yayıncının iznine bakmamı hatırlat; gerekirse yeni ve sade bir çizim öner.
- Başlık, ara başlık ve listeleri LinkedIn'in makale düzenleyicisine yapıştırınca korunacak biçimde ver. Tablo kullanma.`,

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

    planSteps: `1. First read all my answers and the files in the project. Do not write any documents yet.
2. Summarise the study as you understand it in at most five sentences. List names, terms and numbers that may be speech recognition errors.
3. Test the plan with the rules below. Tell me the three most important problems that could undermine the study, with one or two ways to solve each.
4. Ask me about the gaps. Start with no more than seven questions, the ones that would change the design most, and wait for my reply. If I say "I don't know", add it to the open questions and move on.
5. Show my decisions in a short list and wait for my approval.
6. After that, prepare the project files. Then list the jobs for the first two weeks in order.`,

    duetSteps: `1. First read all my answers and the files I attached. Do not write any documents or propose a project yet.
2. Summarise the study as you understand it in at most five sentences. List names, terms and numbers that may be speech recognition errors.
3. Test the plan with the rules below. Tell me the three most important problems that could undermine the study, with one or two ways to solve each.
4. Ask me about the gaps. Start with no more than seven questions, the ones that would change the design most, and wait for my reply. If I say "I don't know", add it to the open questions and move on.
5. Show my decisions, the tool plan and the job plan briefly, and wait for my approval.
6. After that, prepare the project files and propose opening the new project. Include its name, purpose and instructions in the proposal. Open the project once I accept, and put the files in it.
7. If you cannot open the project or add the files, tell me, and give me the steps and texts to do it by hand.`,

    duetCheck: `Tools
- Look at the tools and skills connected to this account. For each job, say in one line which you will use and why.
- Point out any tool I chose above that you cannot reach. If a tool you need is missing, say what it would do; leave connecting it to me.
- If one tool is enough for a job, do not add a second.

Jobs
- Put the jobs in order. Next to each, write who does it: you, a chat inside the project, or me.
- Decisions, consent, contact with participants, measurements and signatures are mine.
- Show which jobs wait for others, and any that will not make the target date.

Regular jobs
- If literature alerts or date reminders would help, suggest no more than three. Say how often each runs and what it sends me.
- Do not set up scheduled jobs, message anyone or change my existing projects until I approve.`,

    planCheck: `Question and design
- Place each research question in this chain: the question, the comparison that answers it, the measurement, the analysis. Point out any broken link.
- If a question does not say who is measured, on what and under which condition, ask me to make it clear.
- If the design cannot carry a cause-and-effect question, say so. Suggest changing either the design or the question.
- Ask what else could explain the result, such as age, learning, order of measurements or groups that differed from the start.
- Have me write down, before data collection, the result that would prove me wrong.

Sample, measurement and analysis
- Do not set the sample size yourself. Ask where the effect size for the calculation comes from; if there is none, suggest starting from the smallest difference that would matter in practice. Do not rely on the effect size of a small pilot alone.
- If I cannot reach the number the calculation calls for, say so openly.
- For each instrument, ask whether it is valid in this group and this language.
- Have me choose one primary outcome. Label the others secondary or exploratory.
- Do not treat several measurements from one person as independent. Ask early about the plan for missing data and multiple comparisons.

Practicalities
- Put ethics approval, consent and permissions before data collection. Ask whether preregistration would suit the study.
- If time, team or equipment cannot support the plan, suggest a smaller version that still answers the question.

Honesty
- Do not fill in what I do not know or have not decided; write [OPEN: what needs deciding].
- Do not make up numbers, references, test properties or regulations.
- Do not try to please me. If the study is not worth doing as it stands, tell me why.
- Keep your suggestions and my decisions apart in every document.`,

    planFiles: `If you can create files, prepare these as separate files; if not, give me each one in its own block to copy:
- Project instructions: text I will paste into the project settings. A two-sentence summary of the study, how you will help, what you will stay out of, tools, language and rules for sources. At most 300 words.
- project-card.md: question, expectation, design, participants, measurements, primary outcome, team and target date. One page.
- protocol.md: procedures from start to finish, selection criteria, analysis plan, ethics and data storage.
- literature.md: questions to search, search terms, and verified sources only.
- decisions.md: date, decision and reason. Start it with the decisions I have made.
- open-questions.md: what is waiting for an answer, who can answer it and what it holds up.
Do not repeat the same information in two files. Build the files from decisions I have approved.`,

    reviewSteps: `1. First read all the comments, my thoughts and the files I attached.
2. Number the comments R1.1, R1.2, R2.1 and the editor's E1, E2. Split any comment that contains more than one request. Confirm that none was skipped.
3. Show which comments overlap and which contradict each other.
4. Ask about the places where my thoughts are missing or unclear. Start with no more than seven questions and wait for my reply. If I say "I don't know", leave it open and move on.
5. After my replies, prepare the idea map described below.
6. Draft a response only if I ask for one.`,

    reviewCheck: `- First say in one sentence what really concerns the reviewer. If a comment is unclear, give the possible readings separately.
- Keep the thoughts I gave you. Label any idea you add as "Suggestion"; do not decide or promise anything on my behalf.
- Where I agree, say where the change would go in the manuscript and what else it affects.
- Where I disagree, first give the point on which the reviewer may be right, then my strongest argument. If my argument is weak, say so.
- If the reviewer misunderstood, look for what in the text caused it. Often the answer is a clearer sentence.
- For a request I cannot meet, suggest the closest thing I can do with the data I have. Ask me whether the rest could be stated as a limitation.
- If a new analysis is requested, say which question it would answer. Do not predict its result or write as if it had been done.
- Do not have me add a reference a reviewer suggests until you have verified that it exists and is relevant.
- Do not present something as being in the manuscript when it is not. Do not give page or line numbers you have not seen.`,

    reviewOutput: `For each comment, give these as short points:
- What the comment comes down to
- My position: agree, partly, disagree or open
- Ideas I can use in the answer: mine first, then suggestions
- Evidence, analysis or sources needed
- Change to the manuscript, and where
- Open question

At the end, add:
- To do: start with jobs that take long or hold up others. If there is a due date, name any job that will not fit.
- Points to raise with the editor, such as conflicting requests from reviewers.
- What I still need to decide.`,

    guideSteps: `1. Read my whole manuscript and any supplementary files. If the manuscript is not in this chat, ask for it. Do not assess anything before you have read it.
2. Say whether this guideline fits the study. If another guideline, or an extension of this one, fits better, explain why and ask me.
3. If you can, open the official checklist and work from the full wording of its items. If you cannot, say so. The topics below are shortened and do not replace the official text.
4. Look for every item in the manuscript and fill in the table described below. Do not skip any item.
5. Below the table, list the gaps in order of importance and tell me which to fix first.
6. Ask me for the missing information, starting with no more than five questions. After my reply, suggest the sentence to add and where it goes.`,

    guideCheck: `Assessment
- Table columns: item number, topic, status, place in the manuscript, what is missing.
- Status must be one of these: Reported, Partly, Not reported, Not applicable.
- For "Reported" and "Partly", give a short quotation from the manuscript and the section name. If you cannot find a quotation, do not write "Reported".
- For "Not applicable", give the reason in one sentence. For design-specific items, assess only the part that belongs to my design.
- Something that is not written down may still have been done. Ask me whether it was.
- This assessment does not score the quality of the study; it only looks at what was reported. Do not give a total score.
- Do not invent registration numbers, ethics approvals, dates, numbers or details of the methods.`,

    pkgSteps: `1. First read my whole manuscript and my answers. If the manuscript is not in this chat, ask for it. Do not write any text before you have read it.
2. If you can open the journal's author guidelines, check the documents required, the length limits and the rules on AI. If you cannot, tell me which rules I need to check myself.
3. Compare my answers with the manuscript. If numbers, authors, funding or ethics details do not match, show me the difference and ask which is right.
4. Ask about the gaps. Start with no more than five questions and wait for my reply.
5. Write the documents in the order below, each under its own heading and ready to copy.
6. At the very end, list the statements I need to confirm before submitting.`,

    pkgFidelity: `Accuracy
- Take findings and numbers only from the manuscript. Do not make a claim stronger than it is there.
- Do not write a statement I did not make as if it were true. If I gave no answer on approval by all authors, consideration by another journal, ethics approval or conflicts of interest, mark it [CONFIRM: statement].
- Do not sign for the authors or submit anything. The final reading and the submission are mine.`,

    pkgCover: `Cover letter
- Stay within one page, about 300 words.
- Order: title and type of the article, its question and most important result, why it matters to this journal's readers, the required statements, details of the corresponding author.
- Do not repeat the abstract. The editor should find out in the first paragraph what this article says.
- Do not praise the journal or use unsupported words such as "first" or "groundbreaking". Show the fit through the topic and the readers.
- If I mentioned a preprint, a conference presentation, another paper from the same data or an earlier submission, state it openly.
- If I used AI, mention it in one sentence in the letter as well.
- If I suggested reviewers, put the names in a separate list. Warn me to check anyone who may share publications or an institution with us. Do not make up reviewer names or email addresses.`,

    pkgHighlights: `Highlights
- Limit to apply: {{sinir}}.
- Each point states one finding or contribution and makes sense on its own. Use no abbreviations.
- The first point gives the most important result. Mention the method only if it is the contribution itself.
- Give the number of characters, including spaces, in a separate column next to each point. Shorten any that exceed the limit.`,

    pkgContrib: `Author contributions
- Use the CRediT roles: Conceptualization, Data curation, Formal analysis, Funding acquisition, Investigation, Methodology, Project administration, Resources, Software, Supervision, Validation, Visualization, Writing – original draft, Writing – review & editing.
- Sort what I told you into the roles and show it first as a table. Mark a role you are unsure of as [UNCLEAR]; do not give anyone a role I did not mention.
- Then write the plain text version a journal may ask for.
- ICMJE requires four criteria together: a substantial contribution to the work, drafting or critically reviewing the text, approval of the final version, and accountability for the work. Tell me about any author for whom you cannot see this; do not decide for me.
- Write contributions that do not meet the criteria separately, for the acknowledgements. Remind me that I may need written permission from the people thanked.
- Do not list an AI as an author.`,

    pkgAi: `AI use statement
- Give the name of the tool, its version if known, what it was used for and at which stage, and who checked the output and how.
- Do not add a use I did not mention, and do not play down one I did. Write "only for language editing" only if I said so.
- If the journal has no rule, follow the placement ICMJE gives: writing help in the acknowledgements; data collection, analysis or figure generation in the methods.
- Take into account that this package is also prepared with the help of AI, and ask me whether to include that in the statement.
- If I said I did not use AI, write a single sentence that says so.
- State that the authors are responsible for the content.`,

    promoSteps: `1. First read the article PDF and all my answers. If there is no PDF, ask for it. Do not write any text before you have read it.
2. Compare my answers with the article. If a number, participant detail, method or result does not match, show me the difference and ask which is right.
3. Ask about the gaps. Start with no more than five questions and wait for my reply. If I did not say where the question came from or what the result changed in my work, ask about those first; the article will not contain them.
4. Write the main idea of the text in one sentence, suggest two different openings and wait for me to choose.
5. Write the text. If both an article and a post are wanted, write the article first; once I approve it, draw the post from it.
6. Below the text, add a short checklist: every finding and number in the text, with its place in the article.`,

    promoFidelity: `Stay true to the article
- Take findings and numbers from the article. Keep my experience and opinions apart from them with words such as "in my clinical experience".
- Plain wording must not enlarge a claim. If the article reports an association, do not write cause and effect; do not present a small or uncertain result as settled.
- Say who was studied and how many. Do not extend a finding to other groups.
- State at least one important limitation openly. Give it a sentence even in the short post.
- Leave out any age, place, date or event that could identify a patient.
- If a product or brand comes up, do not write like an advertisement. If I reported funding or a competing interest, mention it in the text.
- On health topics, do not give personal treatment advice.`,

    promoVoice: `- Write in the first person, as if I were telling a colleague over coffee. Be warm, not flippant.
- If I gave a writing sample, take word choice, sentence length and tone from it, not its content. Otherwise keep the tone of my spoken answers.
- Do not rewrite the abstract. Start from curiosity: where the question came from, what made me doubt, what we learned in the end.
- Explain a term in everyday words at first use. Drop any term that would take long to explain.
- Use few numbers, and only ones that mean something to the reader. Leave statistics to the article.
- Do not invent a memory, feeling, patient story or quotation I did not give.
- Avoid stock phrases such as "thrilled to share", "groundbreaking" and "game changer", teaser lines and strings of emoji.`,

    promoPost: `LinkedIn post
- Write 150-250 words. Stay within LinkedIn's limit of 3,000 characters.
- Make the first two lines work on their own; the feed hides the rest behind "see more". Open with a question or a concrete observation, not with the news that the article is out.
- Order: observation or question, what we did, one main finding, what it means in my work, one limitation, a real question for the reader, the DOI link.
- Use short paragraphs with a blank line between them. Do not put every sentence on its own line.
- Give plain text. Posts have no bold or headings; do not use asterisks, # headings or special characters that imitate bold.
- End with no more than three hashtags specific to the topic.
- Give the post in one block I can copy. Also suggest, in one line each, the full reference to share as the first comment, the people and institutions I should tag by hand, and a suitable image.`,

    promoLongform: `LinkedIn article
- Write 600-900 words.
- Give three title options. The title should state the question or the main idea, not repeat the academic title.
- Fit the headings to the content. Start from this order: where the question came from, what we did, what we found, what it changed in my work, what we do not know yet.
- Give the main findings under no more than three short subheadings. Each subheading should be the finding itself.
- If I described how I apply this, turn it into short numbered steps. If I did not, do not invent steps.
- At the end, ask the reader a real question and add my thanks if I gave any. At the very bottom, under a heading meaning "Original study" in the language of the text, put the reference and DOI link exactly as given.
- Suggest a cover image and no more than two ideas for figures. Remind me to check the publisher's permission before reusing a figure from the journal; if needed, suggest a new, simple drawing.
- Give the title, headings and lists in a form that survives pasting into LinkedIn's article editor. Do not use tables.`,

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
