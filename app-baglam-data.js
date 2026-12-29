/* Uygulamayla gelen örnek paketler. Kullanıcı paketleriyle aynı biçimdedir (bkz. Core.buildPrompt).
   Kişisel kelime listeleri buraya KONMAZ: site herkese açık. */
const ORNEK_PAKET = {
  kelimeler: [
    { en: 'reluctant', tr: 'isteksiz, gönülsüz', tur: 'sıfat', ornekler: [
      { en: 'She was *reluctant* to lend him her car after the accident.', tr: 'Kazadan sonra arabasını ona ödünç vermeye isteksizdi.' },
      { en: 'He gave a *reluctant* smile and finally said yes.', tr: 'Gönülsüzce gülümsedi ve sonunda evet dedi.' }] },
    { en: 'abandon', tr: 'terk etmek, bırakmak', tur: 'fiil', ornekler: [
      { en: 'They had to *abandon* the car in the snow and walk home.', tr: 'Arabayı karda bırakıp eve yürümek zorunda kaldılar.' },
      { en: 'The village was *abandoned|abandon* after the river changed its path.', tr: 'Nehir yatağını değiştirince köy terk edildi.' }] },
    { en: 'gradually', tr: 'yavaş yavaş, kademeli olarak', tur: 'zarf', ornekler: [
      { en: 'The room *gradually* became darker as the sun went down.', tr: 'Güneş battıkça oda yavaş yavaş karardı.' },
      { en: 'Start with short walks and *gradually* go further.', tr: 'Kısa yürüyüşlerle başla ve mesafeyi yavaş yavaş artır.' }] },
    { en: 'convince', tr: 'ikna etmek, inandırmak', tur: 'fiil', ornekler: [
      { en: 'It took an hour to *convince* my father to see a doctor.', tr: 'Babamı doktora gitmeye ikna etmek bir saat sürdü.' },
      { en: 'Her clear answers *convinced|convince* everyone in the room.', tr: 'Net cevapları odadaki herkesi ikna etti.' }] },
    { en: 'neglect', tr: 'ihmal etmek', tur: 'fiil', ornekler: [
      { en: 'If you *neglect* your teeth, you will pay for it later.', tr: 'Dişlerini ihmal edersen bedelini sonra ödersin.' },
      { en: 'He worked so much that he *neglected|neglect* his friends.', tr: 'O kadar çok çalıştı ki arkadaşlarını ihmal etti.' }] },
    { en: 'thrive', tr: 'gelişmek, serpilmek', tur: 'fiil', ornekler: [
      { en: 'These plants *thrive* in warm and sunny places.', tr: 'Bu bitkiler sıcak ve güneşli yerlerde iyi gelişir.' },
      { en: 'Small shops can *thrive* when neighbours support them.', tr: 'Komşular destek olunca küçük dükkânlar gelişebilir.' }] },

    { en: 'subtle', tr: 'belli belirsiz, ince', tur: 'sıfat', ornekler: [
      { en: 'There was a *subtle* change in his voice when he heard her name.', tr: 'Onun adını duyunca sesinde belli belirsiz bir değişiklik oldu.' },
      { en: 'The two colours look the same, but the difference is *subtle*.', tr: 'İki renk aynı görünüyor ama aradaki fark çok ince.' }] },
    { en: 'assume', tr: 'varsaymak, sanmak', tur: 'fiil', ornekler: [
      { en: 'Do not *assume* that everyone here speaks English.', tr: 'Buradaki herkesin İngilizce konuştuğunu varsayma.' },
      { en: 'I *assumed|assume* you were at home because the lights were on.', tr: 'Işıklar açık olduğu için evde olduğunu sandım.' }] },
    { en: 'reveal', tr: 'ortaya çıkarmak, açığa vurmak', tur: 'fiil', ornekler: [
      { en: 'The test may *reveal* a problem that nobody has noticed.', tr: 'Test, kimsenin fark etmediği bir sorunu ortaya çıkarabilir.' },
      { en: 'She opened the box to *reveal* an old gold ring.', tr: 'Kutuyu açtı ve içinden eski bir altın yüzük çıktı.' }] },
    { en: 'overlook', tr: 'gözden kaçırmak', tur: 'fiil', ornekler: [
      { en: 'It is easy to *overlook* a small mistake in a long report.', tr: 'Uzun bir raporda küçük bir hatayı gözden kaçırmak kolaydır.' },
      { en: 'We *overlooked|overlook* one detail, and the plan failed.', tr: 'Bir ayrıntıyı gözden kaçırdık ve plan başarısız oldu.' }] },
    { en: 'persistent', tr: 'inatçı, geçmek bilmeyen', tur: 'sıfat', ornekler: [
      { en: 'He went to the doctor because of a *persistent* cough.', tr: 'Geçmek bilmeyen bir öksürük yüzünden doktora gitti.' },
      { en: 'She was *persistent*, and after ten calls she got the job.', tr: 'İnatçıydı ve on telefondan sonra işi aldı.' }] },
    { en: 'relief', tr: 'rahatlama, ferahlama', tur: 'isim', ornekler: [
      { en: 'It was a *relief* to hear that everybody was safe.', tr: 'Herkesin güvende olduğunu duymak büyük bir rahatlamaydı.' },
      { en: 'He smiled with *relief* when he found his passport.', tr: 'Pasaportunu bulunca rahatlayarak gülümsedi.' }] },

    { en: 'inevitable', tr: 'kaçınılmaz', tur: 'sıfat', ornekler: [
      { en: 'With so much traffic, it was *inevitable* that we would be late.', tr: 'Bu kadar trafikte geç kalmamız kaçınılmazdı.' },
      { en: 'Some change is *inevitable* when a city grows.', tr: 'Bir şehir büyürken bazı değişimler kaçınılmazdır.' }] },
    { en: 'stranded', tr: 'mahsur kalmış, yolda kalmış', tur: 'sıfat', ornekler: [
      { en: 'Hundreds of passengers were *stranded* at the airport overnight.', tr: 'Yüzlerce yolcu gece boyunca havaalanında mahsur kaldı.' },
      { en: 'We stopped to help a *stranded* driver.', tr: 'Yolda kalmış bir sürücüye yardım etmek için durduk.' }] },
    { en: 'genuine', tr: 'içten, gerçek', tur: 'sıfat', ornekler: [
      { en: 'Her surprise was *genuine*; nobody had told her about the party.', tr: 'Şaşkınlığı gerçekti; partiden ona kimse söz etmemişti.' },
      { en: 'He showed a *genuine* interest in my work.', tr: 'İşime içten bir ilgi gösterdi.' }] },
    { en: 'hesitate', tr: 'tereddüt etmek, duraksamak', tur: 'fiil', ornekler: [
      { en: 'Do not *hesitate* to call me if you need help.', tr: 'Yardıma ihtiyacın olursa beni aramaktan çekinme.' },
      { en: 'She *hesitated|hesitate* for a second before she opened the door.', tr: 'Kapıyı açmadan önce bir an duraksadı.' }] },
    { en: 'coincidence', tr: 'tesadüf, rastlantı', tur: 'isim', ornekler: [
      { en: 'What a *coincidence*! We were born on the same day.', tr: 'Ne tesadüf! Aynı gün doğmuşuz.' },
      { en: 'They met by *coincidence* in a small café in Rome.', tr: 'Roma’da küçük bir kafede tesadüfen karşılaştılar.' }] },
    { en: 'grateful', tr: 'minnettar', tur: 'sıfat', ornekler: [
      { en: 'I am *grateful* for everything you have done for my family.', tr: 'Ailem için yaptığın her şeye minnettarım.' },
      { en: 'The *grateful* patient sent flowers to the nurses.', tr: 'Minnettar hasta hemşirelere çiçek gönderdi.' }] },

    { en: 'deliberate', tr: 'kasıtlı, bilinçli', tur: 'sıfat', ornekler: [
      { en: 'It was not an accident; it was a *deliberate* choice.', tr: 'Bu bir kaza değildi, bilinçli bir seçimdi.' },
      { en: 'He made a *deliberate* effort to speak more slowly.', tr: 'Daha yavaş konuşmak için bilinçli bir çaba gösterdi.' }] },
    { en: 'abundant', tr: 'bol, bereketli', tur: 'sıfat', ornekler: [
      { en: 'Fish are *abundant* in this part of the lake.', tr: 'Gölün bu kısmında balık boldur.' },
      { en: 'The region has *abundant* sunlight all year.', tr: 'Bölge yıl boyunca bol güneş ışığı alır.' }] },
    { en: 'scarce', tr: 'kıt, az bulunan', tur: 'sıfat', ornekler: [
      { en: 'Food was *scarce* during the war.', tr: 'Savaş sırasında yiyecek kıttı.' },
      { en: 'Good jobs are *scarce* in small towns.', tr: 'Küçük kasabalarda iyi işler az bulunur.' }] },
    { en: 'adapt', tr: 'uyum sağlamak', tur: 'fiil', ornekler: [
      { en: 'It took me a year to *adapt* to life in a big city.', tr: 'Büyük şehirde yaşamaya uyum sağlamam bir yıl sürdü.' },
      { en: 'Animals that cannot *adapt* may disappear.', tr: 'Uyum sağlayamayan hayvanlar yok olabilir.' }] },
    { en: 'resilient', tr: 'dayanıklı, çabuk toparlanan', tur: 'sıfat', ornekler: [
      { en: 'Children are often more *resilient* than we think.', tr: 'Çocuklar çoğu zaman sandığımızdan daha dayanıklıdır.' },
      { en: 'The town was *resilient* and rebuilt everything after the storm.', tr: 'Kasaba çabuk toparlandı ve fırtınadan sonra her şeyi yeniden kurdu.' }] },
    { en: 'outcome', tr: 'sonuç', tur: 'isim', ornekler: [
      { en: 'Nobody could guess the *outcome* of the game.', tr: 'Maçın sonucunu kimse tahmin edemiyordu.' },
      { en: 'A good plan does not always lead to a good *outcome*.', tr: 'İyi bir plan her zaman iyi bir sonuca götürmez.' }] }
  ],
  okumalar: [
    { baslik: 'The Bakery on the Corner', hedef: ['reluctant', 'abandon', 'gradually', 'convince', 'neglect', 'thrive'],
      metin: `When Elif's grandfather died, he left her his old bakery. Nobody had worked there for two years. The windows were dirty, the oven was cold, and most people on the street believed the family had *abandoned|abandon* it.

Elif had a good job in an office, so she was *reluctant* to leave it. "I don't know how to run a shop," she told her mother. But her mother did not stop. She brought old photos, old recipes and one warm loaf of bread. In the end, it was the smell of the bread that *convinced|convince* her.

The first months were hard. Elif worked so late that she *neglected|neglect* her friends, and some days only five people came in. She did not change everything at once. *Gradually*, she painted the walls, fixed the oven and learned the names of her customers.

Today there is a line outside the door every morning. The little bakery is *thriving|thrive*, and Elif has never gone back to the office.`,
      sorular: [
        { soru: 'What finally made Elif decide to open the bakery again?', secenekler: ['The smell of fresh bread', 'A letter from her grandfather', 'Losing her office job', 'The people on the street'], dogru: 0, aciklama: 'Metinde: "it was the smell of the bread that convinced her."' },
        { soru: 'At first Elif was “reluctant” to leave her job. How did she feel?', secenekler: ['She was excited to leave', 'She did not really want to leave', 'She was angry with her boss', 'She had already left'], dogru: 1, kelime: 'reluctant', aciklama: 'reluctant: isteksiz, gönülsüz.' },
        { soru: 'How did Elif change the shop?', secenekler: ['All in one weekend', 'She paid a company to do it', 'Step by step, over time', 'She did not change anything'], dogru: 2, kelime: 'gradually', aciklama: 'gradually: yavaş yavaş. "She did not change everything at once."' },
        { soru: 'The bakery is “thriving” today. Which fact shows this?', secenekler: ['The oven is cold', 'Five people come in each day', 'Elif works in an office', 'There is a line every morning'], dogru: 3, kelime: 'thrive', aciklama: 'thrive: gelişmek, serpilmek. Kapıdaki kuyruk bunun işareti.' }] },
    { baslik: 'The Quiet Child', hedef: ['subtle', 'assume', 'reveal', 'overlook', 'persistent', 'relief'],
      metin: `Mert was seven years old, and his teacher was worried. He never answered when she called him from the back of the room. She *assumed|assume* that he was bored or simply did not like school.

His mother saw something different. At home the signs were *subtle*: Mert turned the television up a little, and he watched people's faces when they spoke. They were small things, and it was easy to *overlook* them. But the feeling that something was wrong was *persistent*. It came back every evening, so she took him to a hearing clinic.

The test took half an hour. Mert sat in a small room with headphones and raised his hand when he heard a sound. The results *revealed|reveal* that he could not hear soft, high sounds well.

His mother cried, but it was from *relief*. Now they knew the reason, and they could do something about it. Two months later, Mert was wearing small blue hearing aids. On his first day back, he put up his hand before anyone else.`,
      sorular: [
        { soru: 'What was the real reason Mert did not answer his teacher?', secenekler: ['He was bored', 'He could not hear her well', 'He did not like school', 'He was afraid of her'], dogru: 1, aciklama: 'Test, tiz ve hafif sesleri iyi duyamadığını gösterdi.' },
        { soru: 'The signs at home were “subtle”. This means they were…', secenekler: ['loud and clear', 'dangerous', 'not easy to notice', 'very funny'], dogru: 2, kelime: 'subtle', aciklama: 'subtle: belli belirsiz. Hemen ardından "small things" deniyor.' },
        { soru: 'The mother’s feeling was “persistent”. What did it do?', secenekler: ['It kept coming back', 'It went away quickly', 'It made her laugh', 'It surprised the teacher'], dogru: 0, kelime: 'persistent', aciklama: 'persistent: geçmek bilmeyen. "It came back every evening."' },
        { soru: 'Why did the mother cry at the clinic?', secenekler: ['She was angry with the teacher', 'The test was too long', 'Mert was in pain', 'She felt better because they knew the reason'], dogru: 3, kelime: 'relief', aciklama: 'relief: rahatlama.' }] },
    { baslik: 'The Last Bus', hedef: ['inevitable', 'stranded', 'genuine', 'hesitate', 'coincidence', 'grateful'],
      metin: `It had been snowing since noon, so it was *inevitable* that the last bus would not come. Deniz looked at the empty road and then at his phone. The battery was dead. He was *stranded* in a town he did not know, and it was almost midnight.

Then a small red car stopped. An old woman opened the window. "Where are you going?" she asked. Deniz *hesitated|hesitate*. He did not usually get into cars with people he had never met. But her smile was *genuine*, and he was very cold.

On the way, they talked about music. She said that her husband had made guitars all his life. Deniz told her about his own guitar, an old one he had bought at a market. There was a name inside it: H. Kaya.

The woman was quiet for a long time. "That was my husband," she said. "What a *coincidence*."

Deniz was *grateful* for the ride, but he knew he owed her more than that. The next week he took the bus back to her town. This time he brought the guitar.`,
      sorular: [
        { soru: 'Why was Deniz stranded?', secenekler: ['He missed his stop', 'The snow stopped the last bus', 'Somebody took his phone', 'His car broke down'], dogru: 1, kelime: 'stranded', aciklama: 'stranded: yolda kalmış. Kar yüzünden son otobüs gelmedi.' },
        { soru: 'Deniz “hesitated” before he got into the car. What did he do?', secenekler: ['He said yes at once', 'He ran away', 'He stopped to think for a moment', 'He called a friend'], dogru: 2, kelime: 'hesitate', aciklama: 'hesitate: duraksamak, tereddüt etmek.' },
        { soru: 'What was the coincidence?', secenekler: ['The woman’s husband had made Deniz’s guitar', 'They lived in the same town', 'They had the same name', 'They both liked snow'], dogru: 0, kelime: 'coincidence', aciklama: 'Gitarın içindeki ad, kadının kocasının adıydı.' },
        { soru: 'Why did Deniz probably bring the guitar the next week?', secenekler: ['To sell it at the market', 'To have it repaired', 'To learn a new song', 'To show it, or give it, to her'], dogru: 3, aciklama: 'Ona daha fazlasını borçlu olduğunu düşünüyordu. Metin bunu açıkça söylemiyor, çıkarım yapman gerekiyor.' }] },
    { baslik: 'Two Gardens', hedef: ['deliberate', 'abundant', 'scarce', 'adapt', 'resilient', 'outcome'],
      metin: `Two sisters, Ada and Selin, had gardens side by side. Every spring, Ada planted beautiful flowers from other countries. They needed a lot of water, but water was *abundant* in those years, so nobody worried.

Selin made a *deliberate* choice to do something else. She planted only what grew on the hills around the village. Her garden was not as colourful, and visitors always took photos of Ada's.

Then came three dry summers. Water became *scarce*, and each family could use only a little. Ada's flowers could not *adapt* to the heat, and by August most of them were dead. Selin's plants turned brown too, but they were *resilient*. After the first rain, they were green again.

Ada was not angry about the *outcome*. She crossed the low wall between the two gardens and sat down next to her sister. "All right," she said. "Teach me the names of these plants."`,
      sorular: [
        { soru: 'Why did Selin have hill plants in her garden?', secenekler: ['She had no money for flowers', 'Ada told her to', 'She chose them on purpose', 'They were there by accident'], dogru: 2, kelime: 'deliberate', aciklama: 'deliberate: bilinçli, kasıtlı.' },
        { soru: 'What changed after three dry summers?', secenekler: ['There was very little water', 'There were more visitors', 'The sisters moved away', 'The flowers grew faster'], dogru: 0, kelime: 'scarce', aciklama: 'scarce: kıt. Baştaki "abundant" (bol) sözcüğünün karşıtı.' },
        { soru: 'Which sentence shows that Selin’s plants were “resilient”?', secenekler: ['Visitors took photos', 'They turned brown', 'They needed a lot of water', 'They were green again after the rain'], dogru: 3, kelime: 'resilient', aciklama: 'resilient: çabuk toparlanan.' },
        { soru: 'How does Ada feel at the end?', secenekler: ['Angry with her sister', 'Ready to learn', 'Bored with gardens', 'Proud of her flowers'], dogru: 1, aciklama: '"Teach me the names of these plants" diyor.' }] }
  ]
};
if (typeof module !== 'undefined') module.exports = ORNEK_PAKET;
