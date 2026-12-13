/* Temel Odyoloji rehberi: bölüm soruları (q: soru, o: seçenekler, a: doğru seçenek sırası, w: açıklama)
   ve hatırlama kartları ([ön yüz, arka yüz]). Seçenekler ekranda karıştırılır. */
window.RG_DATA = {
    quiz: {
        m1: [
            { q: 'Ses en doğru şekilde nasıl tanımlanır?', o: ['Esnek bir ortamda yayılan mekanik dalga', 'Boşlukta yayılabilen elektromanyetik dalga', 'Hava moleküllerinin kaynaktan kulağa taşınması', 'Yalnızca gazlarda oluşan basınç değişimi'], a: 0, w: 'Ses katı, sıvı ya da gaz gibi esnek bir ortama ihtiyaç duyar; moleküller yerinde titreşip enerjiyi aktarır, kaynaktan kulağa taşınmaz.' },
            { q: '1000 Hz bir saf sesin periyodu kaçtır?', o: ['1 ms', '10 ms', '0,1 ms', '1 s'], a: 0, w: 'T = 1/f = 1/1000 s = 1 ms.' },
            { q: 'Havada (c ≈ 343 m/s) 250 Hz bir sesin dalga boyu yaklaşık kaçtır?', o: ['1,37 m', '0,34 m', '13,7 m', '0,14 m'], a: 0, w: 'λ = c/f = 343/250 ≈ 1,37 m. Düşük frekansların dalga boyu uzundur.' },
            { q: 'Eşiği 30 dB HL olan bir hastaya 40 dB SL ses verilecek. Odyometrede hangi düzey seçilir?', o: ['70 dB HL', '40 dB HL', '10 dB HL', '30 dB HL'], a: 0, w: 'dB SL kişinin kendi eşiğine göredir: 30 + 40 = 70 dB HL.' },
            { q: 'Ses basıncı 10 katına çıkarsa ses basınç düzeyi kaç dB artar?', o: ['20 dB', '10 dB', '6 dB', '100 dB'], a: 0, w: 'dB SPL = 20·log₁₀(P/P₀). Basınç 10 kat → +20 dB; 2 kat → yaklaşık +6 dB.' },
            { q: 'Odyogramda her frekansta normal işitmenin referansı olan ölçek hangisidir?', o: ['dB HL', 'dB SPL', 'dB SL', 'dB A'], a: 0, w: 'dB HL\'de 0, normal işiten genç yetişkinlerin o frekanstaki ortalama eşiğidir.' },
            { q: 'Düşük frekanslarda (< 1500 Hz) lokalizasyonun birincil ipucu hangisidir?', o: ['Kulaklar arası zaman farkı (ITD)', 'Kulaklar arası şiddet farkı (ILD)', 'Pinna spektral ipuçları', 'Oklüzyon etkisi'], a: 0, w: 'Düşük frekansların dalga boyu başın çapından uzundur; baş gölgesi oluşmaz, zaman farkı kullanılır.' },
            { q: 'Aynı frekans ve genlikteki iki saf ses 180° faz farkıyla karşılaşırsa ne olur?', o: ['Birbirini sönümler', 'Genlik iki katına çıkar', 'Frekans iki katına çıkar', 'Hiçbir şey değişmez'], a: 0, w: 'Zıt fazdaki dalgalar yıkıcı girişim yapar. Aynı fazdakiler birbirini güçlendirir.' },
            { q: 'Kaynak–filtre teorisine göre formantları oluşturan nedir?', o: ['Ses yolunun (ağız, yutak, burun) filtreleme özelliği', 'Ses tellerinin titreşim hızı', 'Akciğer basıncı', 'Kulak yolu rezonansı'], a: 0, w: 'Ses telleri kaynağı (F0 ve harmonikler) üretir; ses yolu filtre gibi davranıp formantları oluşturur.' },
            { q: 'Kemik yolu iletiminin hangi bileşeni kulak kapatıldığında belirginleşir ve oklüzyon etkisini açıklar?', o: ['Osseotimpanik bileşen', 'Sıkışma bileşeni', 'Atalet bileşeni', 'Faz kilitlemesi'], a: 0, w: 'Kafatası titreşimi kulak yolu duvarını titreştirir; kulak kapanınca bu enerji dışarı kaçamaz ve alçak frekanslarda duyarlılık artar.' }
        ],
        m2: [
            { q: 'Dış kulak yolunun rezonans frekansı yaklaşık kaçtır?', o: ['2500–3000 Hz', '500–750 Hz', '1000 Hz', '6000–8000 Hz'], a: 0, w: 'Bir ucu kapalı ~2,5 cm\'lik tüp: f = c/4L ≈ 343/(4 × 0,025) ≈ 3400 Hz; gerçek kulakta ~2500–3000 Hz, ~10–15 dB kazanç.' },
            { q: 'Orta kulağın empedans uyumlamasında en etkili mekanizma hangisidir?', o: ['Zar ile stapes tabanı arasındaki alan oranı', 'Kemikçik kaldıraç etkisi', 'Zarın eğriliği', 'Östaki borusu'], a: 0, w: 'Alan oranı ~17:1 ile yaklaşık 25 dB sağlar; kaldıraç ~2 dB ekler.' },
            { q: 'Orta kulak olmasaydı ses havadan koklear sıvıya geçerken yaklaşık ne kadar kayıp olurdu?', o: ['30–35 dB', '5–10 dB', '60–70 dB', '0 dB'], a: 0, w: 'Enerjinin ~%99,9\'u yansır; orta kulak bu kaybı telafi eder.' },
            { q: 'Baziler membranın tabanı ile ilgili hangisi doğrudur?', o: ['Dar ve serttir, yüksek frekanslara yanıt verir', 'Geniş ve esnektir, düşük frekanslara yanıt verir', 'Helikotremaya yakındır', 'Yalnızca düşük şiddette titreşir'], a: 0, w: 'Taban (oval pencereye yakın) dar ve sert → yüksek frekans; apeks geniş ve esnek → düşük frekans.' },
            { q: 'Koklear amplifikatörden sorumlu yapı hangisidir?', o: ['Dış tüy hücreleri (prestin)', 'İç tüy hücreleri', 'Spiral gangliyon', 'Stria vaskülaris'], a: 0, w: 'Dış tüy hücreleri elektromotilite ile ~40–50 dB duyarlılık ve keskin frekans seçiciliği sağlar.' },
            { q: 'Stereosilya eğildiğinde tüy hücresini depolarize eden iyon akımı hangisidir?', o: ['Endolenften K⁺ girişi', 'Perilenften Na⁺ girişi', 'Hücreden Cl⁻ çıkışı', 'Endolenften Ca²⁺ çıkışı'], a: 0, w: 'Endolenf yüksek K⁺ içerir ve +80 mV potansiyeldedir; kanallar açılınca K⁺ girer.' },
            { q: 'İki kulaktan gelen bilginin birleştiği ilk merkez hangisidir?', o: ['Süperior oliver kompleks', 'Koklear nükleus', 'İnferior kollikulus', 'Medial genikulat cisim'], a: 0, w: 'SOC binaural işlemenin ilk merkezidir: MSO zaman farkını, LSO şiddet farkını işler.' },
            { q: 'Stapedius kasını hangi sinir uyarır?', o: ['VII. kraniyal sinir (fasiyal)', 'V. kraniyal sinir (trigeminal)', 'VIII. kraniyal sinir', 'IX. kraniyal sinir'], a: 0, w: 'Stapedius VII., tensor timpani V. sinir tarafından uyarılır.' },
            { q: 'MOC efferent sistemi hangi hücrelere sinaps yapar?', o: ['Dış tüy hücreleri', 'İç tüy hücreleri', 'İç tüy hücresi altındaki afferent dendritler', 'Destek hücreleri'], a: 0, w: 'MOC dış tüy hücrelerine, LOC iç tüy hücrelerinin altındaki afferent dendritlere sinaps yapar.' },
            { q: 'Yüksek frekanslarda (4000–5000 Hz\'e kadar) zamanlama kodunu açıklayan ilke hangisidir?', o: ['Volley prensibi', 'Faz kilitlemesi tek başına', 'Recruitment', 'Rezonans'], a: 0, w: 'Tek nöron her döngüde ateşleyemez; nöron grupları sırayla ateşleyip zamanlama bilgisini korur.' }
        ],
        m3: [
            { q: '500, 1000 ve 2000 Hz eşikleri 40, 45 ve 50 dB HL. Üç frekans ortalaması ve derecesi nedir?', o: ['45 dB HL, hafif', '45 dB HL, çok hafif', '50 dB HL, orta', '40 dB HL, çok hafif'], a: 0, w: '(40+45+50)/3 = 45 dB HL → 41–55 aralığı: hafif (moderate).' },
            { q: 'Goodman sınıflamasında 56–70 dB HL hangi dereceye karşılık gelir?', o: ['Orta (moderately-severe)', 'Hafif (moderate)', 'İleri (severe)', 'Çok ileri (profound)'], a: 0, w: '26–40 çok hafif, 41–55 hafif, 56–70 orta, 71–90 ileri, > 90 çok ileri.' },
            { q: 'Hava yolu 45 dB HL, kemik yolu 10 dB HL. Kayıp tipi nedir?', o: ['İletim tipi', 'Sensörinöral', 'Mikst', 'Normal'], a: 0, w: 'Kemik yolu normal (≤ 25), hava–kemik aralığı 35 dB (> 10) → iletim tipi.' },
            { q: 'Hava yolu 70 dB HL, kemik yolu 45 dB HL. Kayıp tipi nedir?', o: ['Mikst', 'İletim tipi', 'Sensörinöral', 'Retrokoklear'], a: 0, w: 'Kemik yolu anormal (45) ve hava–kemik aralığı 25 dB → mikst.' },
            { q: 'Hava yolu 60, kemik yolu 55 dB HL. Tip nedir?', o: ['Sensörinöral', 'Mikst', 'İletim tipi', 'Fonksiyonel'], a: 0, w: 'Her ikisi anormal, aralık 5 dB (≤ 10) → sensörinöral.' },
            { q: 'Orta frekansların daha kötü olduğu odyogram konfigürasyonu hangisidir?', o: ['Kurabiye ısırığı (cookie bite)', 'Yükselen (rising)', 'Köşe (corner)', 'Dik düşüş (precipitous)'], a: 0, w: 'Kurabiye ısırığı tipik olarak orta frekans çöküntüsüdür.' },
            { q: 'Yüksek frekanslara doğru düşen kayıplarda derece hesabında hangisi daha temsilidir?', o: ['4 frekans ortalaması (500–4000 Hz)', 'Yalnızca 1000 Hz', '250–500 Hz ortalaması', 'En iyi eşik'], a: 0, w: '4000 Hz\'i de içeren ortalama yüksek frekans kaybını yansıtır; DSÖ de bu ortalamayı kullanır.' },
            { q: '"Ani işitme kaybı" en iyi nasıl tanımlanır?', o: ['Genellikle 72 saat ya da daha kısa sürede gelişen sensörinöral kayıp', 'Yıllar içinde yavaşça ilerleyen kayıp', 'Doğumda var olan kayıp', 'Dalgalanan kayıp'], a: 0, w: 'Ani kayıp kısa sürede gelişir ve acil değerlendirme gerektirir.' },
            { q: 'Odyogramda kırmızı "O" sembolü neyi gösterir?', o: ['Sağ kulak hava yolu', 'Sol kulak hava yolu', 'Sağ kemik yolu', 'Serbest saha'], a: 0, w: 'Sağ HY kırmızı O, sol HY mavi X; maskesiz KY sağ < , sol > .' }
        ],
        m4: [
            { q: 'Hughson-Westlake yönteminde hasta cevap verince ne yapılır?', o: ['Şiddet 10 dB azaltılır', 'Şiddet 5 dB azaltılır', 'Şiddet 5 dB artırılır', 'Bir sonraki frekansa geçilir'], a: 0, w: '"10 azalt, 5 arttır": cevap → 10 dB aşağı; cevap yok → 5 dB yukarı.' },
            { q: 'Eşik nasıl belirlenir?', o: ['Artan sunumların en az 3\'te 2\'sinde cevap verilen en düşük düzey', 'İlk cevap verilen düzey', 'Azalan sunumlarda kaybolan ilk düzey', 'Ortalama cevap düzeyi'], a: 0, w: 'Eşik, artan (ascending) sunumların en az %50\'sinde (3\'te 2) cevap verilen en düşük düzeydir.' },
            { q: 'Hava yolu testinde standart frekans sırası nasıldır?', o: ['1000, 2000, 4000, 6000, 8000, 500, 250 Hz', '250, 500, 1000, 2000, 4000, 8000 Hz', '8000\'den 250\'ye', '500, 1000, 2000, 4000 Hz'], a: 0, w: '1000 Hz\'den başlanır, yüksek frekanslar test edilir, sonra 500 ve 250 Hz. Ardından 1000 Hz yeniden kontrol edilir.' },
            { q: '1000 ve 2000 Hz eşikleri arasında 25 dB fark var. Ne yapılır?', o: ['1500 Hz ara frekansı test edilir', 'Test baştan alınır', 'Maskeleme yapılır', 'Hiçbir şey'], a: 0, w: 'Komşu oktavlar arasında ≥ 20 dB fark varsa ara frekans test edilir.' },
            { q: 'Sol kulakta iletim tipi kayıp var. Weber testinde ses nerede duyulur?', o: ['Sol kulakta', 'Sağ kulakta', 'Ortada', 'Hiç duyulmaz'], a: 0, w: 'İletim tipi kayıpta Weber kötü (hava–kemik aralığı fazla olan) kulağa lateralize olur.' },
            { q: 'Sağ kulakta sensörinöral kayıp var. Weber nereye lateralize olur?', o: ['Sol (iyi) kulağa', 'Sağ kulağa', 'Ortada kalır', 'Önceden tahmin edilemez'], a: 0, w: 'Sensörinöral kayıpta Weber iyi kulağa gider.' },
            { q: 'Rinne testinde HY > KY sonucu neyi gösterir?', o: ['Normal ya da sensörinöral', 'İletim tipi kayıp', 'Mikst kayıp', 'Yalancı negatif'], a: 0, w: 'Rinne pozitif normal ve sensörinöral kayıpta görülür; negatif iletim tipini gösterir.' },
            { q: 'Tek taraflı çok ileri sensörinöral kayıpta kötü kulakta Rinne negatif çıkıyor. Bunun nedeni nedir?', o: ['Kemik yoluyla verilen sesin karşı (iyi) kokleada duyulması', 'Gizli iletim kaybı', 'Diyapazonun kalibrasyonu', 'Oklüzyon etkisi'], a: 0, w: 'Bu yalancı Rinne negatiftir; kemik yolunda IA ≈ 0 dB olduğundan iyi koklea duyar.' },
            { q: 'Schwabach testinde kemik yolu süresinin kısalması neyi düşündürür?', o: ['Sensörinöral kayıp', 'İletim tipi kayıp', 'Normal işitme', 'Östaki disfonksiyonu'], a: 0, w: 'Hasta, normal işiten odyologdan daha kısa süre duyuyorsa koklear/sinirsel kayıp düşünülür.' },
            { q: 'Kulak üstü kulaklık yerine insert kulaklık kullanmanın avantajı hangisidir?', o: ['Daha yüksek IA ve kanal çökmesi riski olmaması', 'Daha düşük IA', 'Kemik yolunu ölçebilmesi', 'Kalibrasyon gerektirmemesi'], a: 0, w: 'İnsertlerde IA 50–55 dB\'dir ve kulak kanalı çökmesini önler; daha az maske gerekir.' },
            { q: 'Günlük (biyolojik) kalibrasyon kontrolü nasıl yapılır?', o: ['Odyolog normal işiten bilinen bir kişide hızlı eşik taraması yapar', 'Yapay kulak ve ses düzeyi ölçerle', 'Yalnızca yılda bir servis tarafından', 'Hastanın şikâyetine göre'], a: 0, w: 'Elektroakustik kalibrasyon periyodiktir; günlük kontrol dinleyerek yapılır.' }
        ],
        m5: [
            { q: 'Konuşmayı alma eşiği (SRT) nasıl tanımlanır?', o: ['Üç heceli kelimelerin %50 doğru tekrar edildiği en düşük düzey', 'Konuşmanın varlığının fark edildiği en düşük düzey', 'Tek heceli kelimelerde doğru yüzde', 'En rahat dinleme düzeyi'], a: 0, w: 'SRT %50 doğru tekrar ölçütüne dayanır; materyal eşit vurgulu üç heceli kelimelerdir.' },
            { q: 'SSO 40 dB HL, SRT 15 dB HL. En olası yorum nedir?', o: ['Abartılı yanıt (fonksiyonel kayıp) ya da test hatası', 'Retrokoklear patoloji', 'Normal uyum', 'Santral işlemleme bozukluğu'], a: 0, w: 'SRT, SSO\'dan 10 dB\'den fazla iyi: odyogram eşikleri güvenilir değil.' },
            { q: 'Konuşmayı fark etme eşiği (SDT) ile SRT arasındaki ilişki nedir?', o: ['SDT her zaman SRT\'den daha iyidir (daha düşük)', 'SDT her zaman SRT\'den daha yüksektir', 'İkisi her zaman eşittir', 'İlişkisizdir'], a: 0, w: 'Fark etmek, anlamaktan daha az ses gerektirir.' },
            { q: 'KAS (WRS) testinde kullanılan materyal hangisidir?', o: ['Fonetik dengeli tek heceli kelimeler', 'Üç heceli kelimeler', 'Cümleler', 'Saf sesler'], a: 0, w: 'PB (fonetik dengeli) tek heceli kelime listeleri kullanılır.' },
            { q: 'PB-max %80, en yüksek şiddette skor %40. Rollover indeksi ve yorumu nedir?', o: ['0,50 → retrokoklear şüphesi', '0,40 → normal', '0,50 → koklear', '0,20 → normal'], a: 0, w: '(80 − 40)/80 = 0,50 > 0,40 → retrokoklear patoloji lehine.' },
            { q: 'Retrokoklear patolojide KAS için hangisi beklenir?', o: ['Saf ses eşiklerinin bekleteceğinden çok daha kötü skor', 'Her zaman %100', 'Eşiklerle tam uyumlu skor', 'İletim tipi kayıptakiyle aynı skor'], a: 0, w: 'Sinirsel senkroni bozulduğu için konuşmayı anlama, odyogramla orantısız biçimde düşer.' },
            { q: 'SRT 20 dB HL, UCL 100 dB HL. Dinamik alan kaçtır?', o: ['80 dB', '120 dB', '20 dB', '100 dB'], a: 0, w: 'DA = UCL − SRT = 100 − 20 = 80 dB.' },
            { q: 'Koklear kayıpta dinamik alanın daralmasının nedeni nedir?', o: ['Eşik yükselirken UCL\'nin pek değişmemesi (recruitment)', 'UCL\'nin yükselmesi', 'SRT\'nin düşmesi', 'Orta kulak sertliği'], a: 0, w: 'Gürlük anormal hızlı artar: sesler zor duyulur ama biraz yükselince rahatsız eder.' },
            { q: 'MCL genellikle SRT\'nin ne kadar üstündedir?', o: ['40–50 dB', '5–10 dB', '80–90 dB', 'SRT ile aynı düzeyde'], a: 0, w: 'En rahat dinleme düzeyi çoğunlukla SRT + 40–50 dB civarındadır.' },
            { q: 'Konuşma testlerinde altın standart sunum yöntemi hangisidir?', o: ['Kayıtlı materyal', 'Canlı ses (MLV)', 'Dudak okuma', 'Serbest konuşma'], a: 0, w: 'Kayıtlı materyal standart ve tekrarlanabilirdir.' }
        ],
        m6: [
            { q: '4 aylık bir bebek için uygun davranışsal test hangisidir?', o: ['Davranışsal gözlem odyometrisi (DGO)', 'Görsel pekiştireçli odyometri (GPO)', 'Şartlı oyun odyometrisi', 'Geleneksel odyometri'], a: 0, w: '0–6 ay gelişimsel yaşta refleksif cevaplar gözlenir.' },
            { q: 'DGO ile elde edilen düzey nasıl adlandırılır?', o: ['Minimal cevap seviyesi (MRL)', 'İşitme eşiği', 'Konuşmayı alma eşiği', 'Refleks eşiği'], a: 0, w: 'DGO bir eşik testi değildir; cevaplar uyaran şiddetine ve habituasyona bağlıdır.' },
            { q: 'GPO için çocuğun hangi beceriye sahip olması gerekir?', o: ['Sese doğru başını çevirebilmek', 'Kelime tekrar edebilmek', 'Butona basabilmek', 'Küp atabilmek'], a: 0, w: 'GPO ~6 ay–30 ay; baş çevirme cevabı görsel ödülle pekiştirilir.' },
            { q: 'Şartlı oyun odyometrisi hangi öğrenme ilkesine dayanır?', o: ['Operant şartlandırma', 'Klasik şartlandırma', 'Habituasyon', 'Refleks'], a: 0, w: 'Ses sinyal, oyun görevi cevaptır; doğru cevap pekiştirilir.' },
            { q: 'Moro refleksi genellikle hangi düzeyde ve üstünde gözlenir?', o: ['≥ 65 dB HL', '≥ 20 dB HL', '≥ 100 dB HL', 'Her düzeyde'], a: 0, w: 'Moro irkilme refleksi yüksek şiddette (≈ 65 dB HL ve üstü) ortaya çıkar.' },
            { q: 'Sosyal pekiştirece yanıt vermeyen, gelişimsel geriliği olan bir çocukta hangi teknik denenebilir?', o: ['TROCA (somut ödül)', 'DGO', 'Geleneksel odyometri', 'PBK-50'], a: 0, w: 'TROCA\'da doğru cevaplar yiyecek ya da jetonla ödüllendirilir.' },
            { q: 'Sayfada 6 resimden (4 test kelimesi, 2 çeldirici) birini gösterdiren pediatrik test hangisidir?', o: ['WIPI', 'NU-CHIPS', 'PBK-50', 'SRT'], a: 0, w: 'NU-CHIPS 4 resim kullanır; PBK-50 açık set tekrar testidir.' },
            { q: '3 yaşındaki çocuk oyun odyometrisine katılmıyor. En uygun yaklaşım hangisidir?', o: ['GPO\'ya dönmek ve pekiştireci değiştirmek', '"Test edilemez" yazıp göndermek', 'Geleneksel odyometriye geçmek', 'Testi bir yıl ertelemek'], a: 0, w: '"Mevcut koşullarda test edemedim" denir; yöntem, tempo, pekiştireç ve uyaran değiştirilir.' },
            { q: 'Test yöntemi seçilirken esas alınan nedir?', o: ['Gelişimsel yaş ve kooperasyon', 'Yalnızca kronolojik yaş', 'Ebeveynin tercihi', 'Odyometre tipi'], a: 0, w: 'Gelişimsel geriliği olan bir çocuk, kronolojik yaşından küçük bir yönteme ihtiyaç duyabilir.' }
        ],
        m7: [
            { q: 'Kemik yolunda kulaklar arası azalma (IA) kaçtır?', o: ['0 dB', '40 dB', '50 dB', '10 dB'], a: 0, w: 'Kemik vibratörü tüm kafatasını titreştirir; iki koklea aynı anda uyarılabilir.' },
            { q: 'Kulak üstü kulaklıkla sağ HY 70 dB HL, sol KY 10 dB HL. Sağ HY için maske gerekir mi?', o: ['Evet, 70 − 10 = 60 ≥ 40', 'Hayır, fark 40\'tan az', 'Yalnızca insert kullanılırsa', 'Hayır, KY maskesi yeterli'], a: 0, w: 'TK HY − TEK KY ≥ IA (40) → maske gerekir.' },
            { q: 'Kemik yolunda ne zaman maske gerekir?', o: ['Test kulağında hava–kemik aralığı > 10 dB ise', 'Her zaman', 'Hiçbir zaman', 'Yalnızca 4000 Hz\'de'], a: 0, w: 'IA 0 dB olduğundan maskesiz KY daha iyi kokleayı gösterir; TK\'de ABG > 10 dB ise maske gerekir.' },
            { q: 'Kulak üstü kulaklıkla 500 Hz\'de oklüzyon etkisi kaç dB alınır?', o: ['15 dB', '10 dB', '0 dB', '30 dB'], a: 0, w: 'Kulak üstü: 250 ve 500 Hz 15, 1000 Hz 10, 2000–4000 Hz 0 dB.' },
            { q: 'TEK HY 20 dB HL, 500 Hz kemik yolu maskesi, kulak üstü kulaklık. Başlangıç maske düzeyi kaçtır?', o: ['45 dB EM', '30 dB EM', '35 dB EM', '60 dB EM'], a: 0, w: 'MBS (KY) = TEK HY + 10 + OE = 20 + 10 + 15 = 45 dB EM.' },
            { q: 'Test edilmeyen kulakta iletim tipi kayıp varsa oklüzyon etkisi ne alınır?', o: ['0 dB', '15 dB', '10 dB', '20 dB'], a: 0, w: 'Kulak zaten tıkalı gibi davranır; kulaklık eklemek ek bir etki yaratmaz.' },
            { q: 'Plato yönteminde plato ne zaman kabul edilir?', o: ['Gürültü en az 3 adım (15–20 dB) arttığı halde eşik değişmiyorsa', 'Eşik bir kez değişmezse', 'Gürültü 100 dB\'e ulaşınca', 'Hasta yorulunca'], a: 0, w: 'Sabit kalan eşik, test kulağının gerçek (maskeli) eşiğidir.' },
            { q: 'Aşırı maskelemenin üst sınırı (Mmaks) nasıl hesaplanır?', o: ['TK KY + IA', 'TEK HY + 10', 'TK HY − IA', 'TEK KY + OE'], a: 0, w: 'Gürültü bu düzeyi geçerse karşıya (test kokleasına) geçip eşiği yapay olarak yükseltir.' },
            { q: 'Maskeleme ikilemi en çok hangi durumda ortaya çıkar?', o: ['İki kulakta belirgin iletim tipi kayıp', 'İki kulakta hafif sensörinöral kayıp', 'Tek taraflı hafif kayıp', 'Normal işitme'], a: 0, w: 'Gerekli minimum maske, aşırı maske sınırını aşar. İnsert kulaklık ya da SAL düşünülür.' },
            { q: 'Konuşma testinde TEK\'e verilecek maske düzeyi nasıl belirlenir?', o: ['Sunum düzeyi − 20 (ya da 25) dB', 'TEK HY + 10', 'Plato yöntemiyle', 'Her zaman 80 dB'], a: 0, w: 'Konuşmada plato kullanılmaz; sunum düzeyinden 20–25 dB çıkarılır.' }
        ],
        m8: [
            { q: 'Tip B timpanogram, normal kulak yolu hacmi. En olası durum nedir?', o: ['Orta kulakta sıvı (efüzyon)', 'Zar perforasyonu', 'Otoskleroz', 'Kemikçik kopukluğu'], a: 0, w: 'Düz eğri + normal Vec → sıvı. Vec yüksekse perforasyon ya da açık tüp düşünülür.' },
            { q: 'Tip B timpanogram, kulak yolu hacmi 4,5 ml. En olası durum nedir?', o: ['Perforasyon ya da açık ventilasyon tüpü', 'Seröz otitis media', 'Buşon', 'Östaki disfonksiyonu'], a: 0, w: 'Prob orta kulak hacmini de ölçtüğü için Vec beklenenden yüksektir.' },
            { q: 'TPP −250 daPa, Ytm normal. Timpanogram tipi nedir?', o: ['Tip C', 'Tip As', 'Tip B', 'Tip Ad'], a: 0, w: 'TPP < −100 daPa → Tip C: negatif orta kulak basıncı, Östaki disfonksiyonu.' },
            { q: 'Otosklerozda tipik timpanogram hangisidir?', o: ['Tip As', 'Tip Ad', 'Tip C', 'Tip B'], a: 0, w: 'Stapes fiksasyonu sistemi sertleştirir, statik admitans düşer.' },
            { q: '6 aydan küçük bebekte timpanometri için hangi prob tonu kullanılır?', o: ['1000 Hz', '226 Hz', '678 Hz', '4000 Hz'], a: 0, w: '226 Hz esnek kulak yolu nedeniyle sıvı varken bile yalancı Tip A verebilir.' },
            { q: 'Derste kullanılan adlandırmaya göre "sağ kontralateral refleks" ne anlama gelir?', o: ['Uyaran sağ kulakta, kayıt sol kulakta', 'Uyaran sol kulakta, kayıt sağ kulakta', 'Uyaran ve kayıt sağ kulakta', 'Uyaran ve kayıt sol kulakta'], a: 0, w: 'Refleks, uyaranın verildiği kulağa göre adlandırılır.' },
            { q: 'Sağ VIII. sinir lezyonunda refleks deseni nasıldır?', o: ['Sağ ipsi ve sağ kontra yok; sol ipsi ve sol kontra var', 'Sağ ipsi ve sol kontra yok', 'İki kontra yok, iki ipsi var', 'Yalnızca sağ ipsi yok'], a: 0, w: 'Afferent (uyaran tarafı) lezyon: sağdan uyarılan iki ölçüm de etkilenir.' },
            { q: 'Sağ VII. sinir (fasiyal) lezyonunda hangi refleksler alınamaz?', o: ['Sağ ipsi ve sol kontra', 'Sağ ipsi ve sağ kontra', 'Sol ipsi ve sol kontra', 'Yalnızca iki kontra'], a: 0, w: 'Efferent lezyon: sağ stapediustan yapılan kayıtlar etkilenir; sağ ipsi ve sol uyaranlı kontra (kayıt sağda).' },
            { q: 'İki kontralateral refleks yok, iki ipsilateral refleks var. Lezyon nerededir?', o: ['Beyin sapında, orta hatta (intra-aksiyel)', 'Sağ koklea', 'Sağ orta kulak', 'Sol VII. sinir'], a: 0, w: 'Yalnızca orta hattı çaprazlayan yollar kesilmiştir.' },
            { q: 'Sağ orta kulak patolojisinde (ör. sıvı) refleks deseni nasıldır?', o: ['Sağ ipsi, sağ kontra ve sol kontra yok; sol ipsi var', 'Yalnızca sağ ipsi yok', 'Dört refleks de var', 'Sağ ipsi ve sağ kontra yok, sol kontra var'], a: 0, w: 'Orta kulak hem uyaranı zayıflatır (sağdan uyarılan) hem sağdaki kaydı engeller (sol kontra kaydı sağda yapılır).' },
            { q: 'Refleks erimesi testinde pozitif sonuç nedir?', o: ['Amplitüdün 5 s içinde %50\'den fazla azalması', 'Amplitüdün 10 s boyunca sabit kalması', 'Refleksin hiç alınamaması', 'Eşiğin 100 dB\'i aşması'], a: 0, w: 'Pozitif erime retrokoklear patolojiyi düşündürür; 500 ve 1000 Hz\'de değerlendirilir.' },
            { q: 'Normal işitende akustik refleks eşiği hangi aralıktadır?', o: ['70–100 dB HL', '20–40 dB HL', '40–60 dB HL', '110–130 dB HL'], a: 0, w: 'Stapedius kasılmasının ölçülebilir admitans değişimi (≈ 0,02 mmho) oluşturduğu en düşük düzey.' }
        ],
        m9: [
            { q: 'OAE hangi hücrelerin aktivitesini yansıtır?', o: ['Dış tüy hücreleri', 'İç tüy hücreleri', 'Spiral gangliyon nöronları', 'İşitsel korteks'], a: 0, w: 'Dış tüy hücrelerinin elektromotilitesi (prestin) emisyonların kaynağıdır.' },
            { q: 'f1 = 2000 Hz, f2 = 2400 Hz. En belirgin distorsiyon ürünü (2f1 − f2) kaç Hz\'dir?', o: ['1600 Hz', '2800 Hz', '4400 Hz', '400 Hz'], a: 0, w: '2 × 2000 − 2400 = 1600 Hz.' },
            { q: 'DPOAE\'de klinik olarak tercih edilen f2/f1 oranı yaklaşık kaçtır?', o: ['1,22', '2,0', '1,05', '1,5'], a: 0, w: 'f2/f1 ≈ 1,22 ve L1 = 65, L2 = 55 dB SPL yaygın kullanılır.' },
            { q: 'DPOAE\'de emisyonun "var" kabul edilmesi için ölçüt hangisidir?', o: ['DP düzeyi gürültü tabanından ≥ 6 dB yüksek', 'DP düzeyi > 0 dB SPL', 'Gürültü tabanı < 0 dB', 'Stabilite ≥ %50'], a: 0, w: 'SNR ≥ 6 dB yaygın ölçüttür.' },
            { q: 'TEOAE geçme ölçütlerinden hangisi doğrudur?', o: ['Tekrarlanabilirlik ≥ %70–75 ve en az 3 frekansta SNR ≥ 6 dB', 'Tekrarlanabilirlik ≥ %20', 'Stabilite ≥ %50', 'Tek frekansta SNR ≥ 3 dB'], a: 0, w: 'Ayrıca prob stabilitesi ≥ %90 olmalıdır.' },
            { q: 'Normal işitenlerin yaklaşık ne kadarında SOAE bulunur?', o: ['%50–70', '%100', '%5–10', 'Hiçbirinde'], a: 0, w: 'Bu nedenle SOAE yokluğu patoloji anlamına gelmez; klinik tanıda kullanılmaz.' },
            { q: 'Odyogramda sensörinöral kayıp, OAE normal. En olası lokalizasyon nedir?', o: ['Retrokoklear (sinir ya da beyin sapı)', 'Dış tüy hücreleri', 'Orta kulak', 'Dış kulak yolu'], a: 0, w: 'Dış tüy hücreleri çalışıyor; sorun daha sonraki aşamada. ANSD de ayırıcı tanıda düşünülür.' },
            { q: 'ANSD için tipik bulgu kombinasyonu hangisidir?', o: ['OAE ve koklear mikrofonik var, ABR bozuk', 'OAE yok, ABR normal', 'OAE yok, ABR yok, timpanogram Tip B', 'OAE var, ABR normal'], a: 0, w: 'Dış tüy hücreleri sağlam ama sinirsel senkroni bozuktur; supresyon genellikle yoktur.' },
            { q: 'Hasta odyogramda iki tarafta 65 dB HL veriyor, OAE iki tarafta normal. Ne düşünülür?', o: ['Fonksiyonel (organik olmayan) kayıp olasılığı', 'İleri koklear kayıp', 'Bilateral efüzyon', 'Ölçüm hatası yoktur, odyogram doğrudur'], a: 0, w: 'Çalışan dış tüy hücreleri 30–40 dB\'den kötü koklear kayıpla bağdaşmaz; çapraz kontrol gerekir.' },
            { q: 'Kontralateral supresyon testinde amplitüdün azalması hangi sistemin çalıştığını gösterir?', o: ['Medial olivokoklear (MOC) efferent sistem', 'Stapedial refleks', 'Lateral lemniskus', 'Tensor timpani'], a: 0, w: 'MOC aktivasyonu dış tüy hücresi kazancını düşürür; OAE amplitüdü azalır.' }
        ],
        m10: [
            { q: 'Bilateral iletim tipi kayıp, Tip B timpanogram, refleksler yok, OAE yok. En olası tanı nedir?', o: ['Bilateral efüzyonlu otitis media', 'Bilateral koklear kayıp', 'ANSD', 'Fonksiyonel kayıp'], a: 0, w: 'Sıvı iletim kaybı yapar; Tip B\'de refleks ve OAE beklenmez.' },
            { q: 'Sağda iletim tipi kayıp, sağda Tip As timpanogram, normal otoskopi; sağ ipsi, sağ kontra ve sol kontra refleks yok. En olası tanı nedir?', o: ['Otoskleroz', 'Efüzyon', 'Perforasyon', 'Kemikçik kopukluğu'], a: 0, w: 'Normal zar, sertleşmiş sistem (As) ve iletim kaybı otosklerozu düşündürür.' },
            { q: 'Sol tarafta sensörinöral asimetrik kayıp, sol refleksler yok ya da erime pozitif, KAS orantısız düşük, OAE var. Ne yapılmalı?', o: ['Retrokoklear patoloji şüphesiyle ileri tetkike (ABR/MR) yönlendirme', 'İşitme cihazı uygulayıp takip', 'Bir yıl sonra kontrol', 'Yalnızca maskeli odyometri'], a: 0, w: 'Bu bulgular akustik nörinom gibi retrokoklear patolojiyi düşündürür.' },
            { q: 'SOAP raporunda "A" bölümüne ne yazılır?', o: ['Bulguların sentezi ve yorumu', 'Hastanın şikâyetleri', 'Ölçülen eşikler', 'Kontrol tarihi'], a: 0, w: 'S: subjektif, O: objektif bulgular, A: değerlendirme (yorum), P: plan.' },
            { q: 'Jerger\'in çapraz kontrol ilkesinin özü nedir?', o: ['Bir test sonucu başka bir testle doğrulanmadan tek başına güvenilmemelidir', 'Davranışsal testler her zaman yeterlidir', 'Objektif testler davranışsal testlerin yerini alır', 'Tek bir test tanı için yeterlidir'], a: 0, w: 'Test bataryası yaklaşımının temel ilkesidir.' },
            { q: 'Yüz felci olan hastada sağ ipsi ve sol kontra refleks yok, odyogram normal, timpanogram Tip A. Lezyon nerede?', o: ['Sağ VII. sinir, stapedial dalın proksimalinde', 'Sağ VIII. sinir', 'Sağ koklea', 'Beyin sapı orta hattı'], a: 0, w: 'Sağ stapediustan yapılan iki kayıt etkilenmiş: efferent (VII) lezyon.' },
            { q: 'Bebekte OAE "kaldı", 1000 Hz timpanometri düz. İlk yorum ne olmalı?', o: ['Orta kulak sıvısı OAE\'yi engellemiş olabilir; tedavi sonrası tekrar test', 'Kesin sensörinöral kayıp', 'ANSD', 'Normal sonuç'], a: 0, w: 'OAE iki yönlü orta kulak iletimine ihtiyaç duyar; sonuç orta kulak düzeldikten sonra yeniden değerlendirilir.' }
        ]
    },

    cards: {
        m1: [
            ['Sesin oluşması için cismin hangi iki özelliği gerekir?', 'Kütle ve esneklik.'],
            ['Periyot ile frekans ilişkisi', 'T = 1/f. 1000 Hz → 1 ms.'],
            ['Dalga boyu formülü', 'λ = c / f. Havada c ≈ 343 m/s.'],
            ['dB SPL referansı', '20 µPa.'],
            ['dB HL ile dB SL farkı', 'HL: normal işitenlerin ortalama eşiği referans. SL: kişinin kendi eşiği referans.'],
            ['Basınç 2 kat → kaç dB?', 'Yaklaşık +6 dB (20·log₁₀2).'],
            ['Frekansın algısal karşılığı', 'Perde (tizlik/peslik).'],
            ['Şiddetin algısal karşılığı', 'Gürlük.'],
            ['ITD ve ILD hangi frekanslarda etkin?', 'ITD < 1500 Hz, ILD > 1500 Hz.'],
            ['Ortalama F0 değerleri', 'Erkek ~120 Hz, kadın ~220 Hz, çocuk ~300 Hz.']
        ],
        m2: [
            ['Dış kulak yolu rezonansı', '~2500–3000 Hz, ~10–15 dB kazanç; f = c/4L.'],
            ['Alan oranı kazancı', '~17:1 → ~25 dB.'],
            ['Kemikçik kaldıraç oranı', '~1,3:1 → ~2 dB.'],
            ['Orta kulak olmasaydı kayıp', '~30–35 dB.'],
            ['Baziler membranda yüksek frekans nerede?', 'Tabanda (dar, sert).'],
            ['İç tüy hücresi sayısı ve görevi', '~3500, tek sıra; asıl duyu alıcısı.'],
            ['Dış tüy hücresi motor proteini', 'Prestin (elektromotilite).'],
            ['C-SLIMA', 'Koklear nükleus → SOC → Lateral lemniskus → İnferior kollikulus → MGB → Auditory korteks.'],
            ['MSO ve LSO', 'MSO: zaman farkı (ITD). LSO: şiddet farkı (ILD).'],
            ['Stapedius ve tensor timpani sinirleri', 'Stapedius: VII. Tensor timpani: V.'],
            ['MOC sistemi', 'Dış tüy hücrelerine sinaps; kazancı azaltır; OAE supresyonuyla ölçülür.']
        ],
        m3: [
            ['3 frekans SSO', '(500 + 1000 + 2000) / 3.'],
            ['Goodman: 26–40 dB HL', 'Çok hafif (mild).'],
            ['Goodman: 41–55 dB HL', 'Hafif (moderate).'],
            ['Goodman: 56–70 dB HL', 'Orta (moderately-severe).'],
            ['Goodman: 71–90 dB HL', 'İleri (severe).'],
            ['Goodman: > 90 dB HL', 'Çok ileri (profound).'],
            ['İletim tipi kayıp', 'HY anormal, KY normal, HKA > 10 dB.'],
            ['Mikst kayıp', 'HY ve KY anormal, HKA > 10 dB.'],
            ['Sensörinöral kayıp', 'HY ve KY anormal, HKA ≤ 10 dB.'],
            ['Düz konfigürasyon', 'Eşikler 20 dB aralığında.']
        ],
        m4: [
            ['Hughson-Westlake kuralı', 'Cevap → 10 dB azalt; cevap yok → 5 dB arttır.'],
            ['Eşik ölçütü', 'Artan sunumların en az 3\'te 2\'sinde cevap.'],
            ['Başlangıç düzeyi', '1000 Hz, 30 dB HL; cevap yoksa 50 dB HL, sonra 20 dB adımlar.'],
            ['HY frekans sırası', '1k → 2k → 4k → 6k → 8k → 500 → 250; 1k tekrar (±5 dB).'],
            ['Ara frekans ne zaman?', 'Komşu frekanslar arasında ≥ 20 dB fark varsa.'],
            ['Weber: iletim tipi', 'Kötü kulağa lateralize.'],
            ['Weber: sensörinöral', 'İyi kulağa lateralize.'],
            ['Rinne negatif', 'KY > HY → iletim tipi (ya da yalancı negatif).'],
            ['Schwabach kısalmış', 'Sensörinöral kayıp.'],
            ['İnsert kulaklık IA', '50–55 dB.']
        ],
        m5: [
            ['SRT materyali', 'Eşit vurgulu üç heceli kelimeler.'],
            ['SRT ölçütü', '%50 doğru tekrar.'],
            ['SSO–SRT uyumu', '±10 dB (ideal ±5 dB).'],
            ['SRT < SSO (> 10 dB)', 'Abartılı yanıt ya da test hatası.'],
            ['KAS sunum düzeyi', 'SRT + 30/40 dB SL ya da MCL.'],
            ['Rollover indeksi', '(PB-max − PB-min) / PB-max; > 0,40 retrokoklear.'],
            ['Dinamik alan', 'UCL − SRT.'],
            ['Recruitment', 'Koklear kayıpta gürlüğün anormal hızlı artışı; dar dinamik alan.'],
            ['MCL', 'En rahat dinleme düzeyi; genellikle SRT + 40–50 dB.']
        ],
        m6: [
            ['0–6 ay yöntem', 'DGO (BOA): refleksif cevaplar, MRL.'],
            ['6–30 ay yöntem', 'GPO (VRA): baş çevirme + görsel ödül.'],
            ['30 ay–6 yaş yöntem', 'Şartlı oyun odyometrisi (CPA).'],
            ['DGO\'nun sınırlılıkları', 'Eşik değil, habituasyon, uygulayıcıya bağlı, kulağa özgü değil.'],
            ['GPO\'da şartlandırma tipi', 'Klasik şartlandırma (ses + ödül birlikte, sonra yalnız ses).'],
            ['Oyun odyometrisinde şartlandırma tipi', 'Operant şartlandırma.'],
            ['TROCA', 'Somut ödüllü (yiyecek/jeton) şartlı odyometri.'],
            ['WIPI ve NU-CHIPS', 'WIPI 6 resim; NU-CHIPS 4 resim.'],
            ['Koopere olmayan çocuk için ilke', '"Mevcut koşullarda test edemedim."']
        ],
        m7: [
            ['IA: kemik / kulak üstü / insert', '0 / 40 / 50–55 dB.'],
            ['HY maske ölçütü', 'TK HY − TEK KY ≥ IA.'],
            ['KY maske ölçütü', 'TK\'de HKA > 10 dB.'],
            ['MBS (HY)', 'TEK HY + 10 dB.'],
            ['MBS (KY)', 'TEK HY + 10 + OE.'],
            ['OE kulak üstü', '250: 15, 500: 15, 1000: 10, 2000–4000: 0 dB.'],
            ['OE insert', '250 Hz: ~10 dB; diğerleri 0.'],
            ['Mmaks', 'TK KY + IA.'],
            ['Plato', 'Gürültü 3 adım (15–20 dB) artarken eşik sabit.'],
            ['Konuşmada maske', 'Sunum − 20 (25) dB.']
        ],
        m8: [
            ['Ytm normu (yetişkin)', '0,30–1,70 mmho.'],
            ['Vec normu (yetişkin)', '0,6–2,0 ml.'],
            ['TPP normu', '−100 ile +50 daPa.'],
            ['Tip As', 'Düşük Ytm → otoskleroz, zar kalınlaşması.'],
            ['Tip Ad', 'Yüksek Ytm → kemikçik kopukluğu, zar incelmesi.'],
            ['Tip B + yüksek Vec', 'Perforasyon ya da açık tüp.'],
            ['Tip C', 'TPP < −100 daPa → Östaki disfonksiyonu.'],
            ['Refleks adlandırma (ders)', 'Uyaranın verildiği kulağa göre.'],
            ['Afferent lezyon deseni', 'O kulaktan uyarılan ipsi + kontra yok (satır).'],
            ['VII. sinir lezyon deseni', 'O kulağın ipsisi + karşı kulağın kontrası yok (çapraz).'],
            ['Beyin sapı orta hat deseni', 'İki kontra yok, iki ipsi var.'],
            ['Refleks erimesi pozitif', '5 s içinde > %50 azalma (500/1000 Hz) → retrokoklear.']
        ],
        m9: [
            ['OAE kaynağı', 'Dış tüy hücreleri (prestin).'],
            ['Kemp', '1978\'de OAE\'yi gösterdi.'],
            ['DPOAE frekansı', '2f1 − f2.'],
            ['f2/f1 oranı', '≈ 1,22; L1 65 / L2 55 dB SPL.'],
            ['DPOAE var ölçütü', 'DP − gürültü tabanı ≥ 6 dB.'],
            ['TEOAE geçme', 'Stabilite ≥ %90, tekrarlanabilirlik ≥ %70–75, ≥ 3 frekansta SNR ≥ 6 dB.'],
            ['SOAE görülme sıklığı', 'Normal işitenlerin %50–70\'i.'],
            ['OAE hangi kayıpta kaybolur?', 'Genellikle > 30–40 dB koklear kayıpta.'],
            ['ANSD', 'OAE/CM var, ABR bozuk.'],
            ['Kontralateral supresyon', 'MOC sistemi; amplitüd azalır.']
        ],
        m10: [
            ['SOAP', 'Subjektif, Objektif, Değerlendirme (Assessment), Plan.'],
            ['Çapraz kontrol ilkesi', 'Hiçbir sonuç başka bir testle doğrulanmadan tek başına güvenilmez (Jerger, 1976).'],
            ['Efüzyon bataryası', 'İletim kaybı + Tip B (normal Vec) + refleks yok + OAE yok.'],
            ['Retrokoklear bataryası', 'Asimetrik SN kayıp + KAS orantısız düşük/rollover + refleks yok/erime + OAE var.'],
            ['Fonksiyonel kayıp bataryası', 'Odyogram kötü ama SRT daha iyi, OAE ve refleks normal.']
        ]
    }
};
