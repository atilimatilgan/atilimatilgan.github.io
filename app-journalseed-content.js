/* JournalSeed: arayüz metinleri (TR/EN) */
window.JS_CONTENT = {
  tr: {
    input: 'Özetin', label: 'Başlık, özet ve varsa anahtar kelimeler', ph: 'Başlığı ilk satıra yaz, altına özeti yapıştır. Anahtar kelimeleri "Anahtar kelimeler:" veya "Keywords:" diye başlayan bir satıra ekle.',
    turkish: 'Özetin Türkçe görünüyor. Türkçe özetle çoğunlukla Türkiye\'deki dergiler bulunur. Uluslararası dergiler için İngilizce özetini yapıştır.',
    terms: 'Arama terimleri', termsHelp: 'Özetinden seçildi. Konunu anlatmayanı sil, eksik olanı ekle. Sonucu en çok bu terimler değiştirir.', remove: '{t} terimini sil', add: 'Terim ekle', addBtn: 'Ekle', undo: 'Silinenleri geri getir',
    scope: 'Hangi dergilerde aransın?', scopes: { all: 'Tüm dergiler', medline: 'MEDLINE', doaj: 'DOAJ (açık erişim)', tr: 'TR Dizin' },
    go: 'Dergi bul', busy: 'Benzer makaleler aranıyor…', example: 'Örnek özetle dene',
    privacy: 'Özetin bu sayfadan çıkmaz. Yalnızca yukarıdaki arama terimleri OpenAlex\'e gönderilir, karşılaştırma tarayıcında yapılır.',
    results: 'Dergiler', found: 'Özetine en yakın {n} makale {j} dergide çıkmış.', topics: 'Bulunan konu: {t}', order: 'Sıralama, benzer makalelerin yakınlığına ve derginin bu konuda ne sıklıkla yayın yaptığına göredir. Kabul olasılığını göstermez.',
    similar: '{n} benzer makale', topical: 'bu konuda {y} yılından beri {n} makale', cited: '2 yıllık ortalama atıf {n}',
    free: 'Açık erişim, yayın ücreti yok', oaFee: 'Açık erişim, liste ücreti yaklaşık {n} dolar', oa: 'Açık erişim, ücret bilgisi yok', hybrid: 'Açık erişim seçilirse liste ücreti yaklaşık {n} dolar', unknown: 'Ücret bilgisi yok, derginin sayfasına bak',
    lists: { doaj: 'DOAJ', medline: 'MEDLINE', 'tr-dizin': 'TR Dizin' }, show: 'Benzer makaleleri gör', more: 'Daha çok dergi', etal: 've ark.', noAuthor: 'Yazar bilgisi yok', open: 'Makaleyi aç',
    few: 'Arama için en az üç terim gerekiyor. Özetin tamamını yapıştır veya terim ekle.', none: 'Bu terimlerle benzer makale bulunamadı. Daha genel terimler ekle veya tüm dergilerde ara.', weak: 'Az sayıda benzer makale bulundu, listeye temkinli yaklaş. Daha genel bir terim eklemek işe yarayabilir.',
    limit: 'Bugünkü ücretsiz arama hakkın doldu. Yarın yenilenir veya aşağıya kendi OpenAlex anahtarını ekleyebilirsin.', slow: 'OpenAlex şu an çok yoğun. Birkaç saniye sonra yeniden dene.', badKey: 'OpenAlex anahtarı kabul edilmedi. Anahtarı denetle veya sil.', fail: 'Arama yapılamadı. İnternet bağlantını denetleyip yeniden dene.', left: 'Bugün yaklaşık {n} dergi araması hakkın kaldı.',
    about: 'Göndermeden önce', aboutText: ['Bu liste bir başlangıç noktasıdır. Derginin amaç ve kapsamını, makale türünü, sözcük sınırını ve güncel ücretini kendi sayfasından doğrula.', 'Bilgiler OpenAlex\'ten gelir, eksik veya eski olabilir. Ortalama atıf OpenAlex\'in hesabıdır, Journal Impact Factor değildir. Web of Science ve Scopus bilgisi burada yoktur. Bir derginin listede olması güvenilir olduğunu göstermez.'],
    check: 'Derginin güvenilirliğini Think. Check. Submit. ile denetle',
    key: 'OpenAlex anahtarı (isteğe bağlı)', keyHelp: 'Anahtarsız günde yaklaşık 30 dergi araması yapılabilir, aynı ağı kullananlar bu hakkı paylaşabilir. Ücretsiz anahtarla sınır yaklaşık 300 olur. Anahtar yalnızca bu tarayıcıda saklanır, OpenAlex\'e gönderilir ve PhraseSeed\'de de geçerlidir.', keyLink: 'Ücretsiz anahtar al'
  },
  en: {
    input: 'Your abstract', label: 'Title, abstract and keywords if you have them', ph: 'Put the title on the first line and paste the abstract below it. Add your keywords on a line that starts with "Keywords:".',
    turkish: 'Your abstract looks Turkish. A Turkish abstract mostly finds journals in Türkiye. Paste the English version to find international journals.',
    terms: 'Search terms', termsHelp: 'Picked from your abstract. Remove any that do not describe your topic and add what is missing. These terms affect the results most.', remove: 'Remove {t}', add: 'Add a term', addBtn: 'Add', undo: 'Restore removed terms',
    scope: 'Which journals should be searched?', scopes: { all: 'All journals', medline: 'MEDLINE', doaj: 'DOAJ (open access)', tr: 'TR Dizin (Türkiye)' },
    go: 'Find journals', busy: 'Looking for similar articles…', example: 'Try a sample abstract',
    privacy: 'Your abstract stays on this page. Only the search terms above are sent to OpenAlex, and the comparison runs in your browser.',
    results: 'Journals', found: 'The {n} articles closest to your abstract appeared in {j} journals.', topics: 'Topic found: {t}', order: 'The order reflects how close the similar articles are and how often the journal publishes on this topic. It does not show your chance of acceptance.',
    similar: '{n} similar articles', topical: '{n} articles on this topic since {y}', cited: '2-year mean citations {n}',
    free: 'Open access, no publication fee', oaFee: 'Open access, list fee about ${n}', oa: 'Open access, fee not listed', hybrid: 'List fee about ${n} if you choose open access', unknown: 'Fee not listed, check the journal\'s page',
    lists: { doaj: 'DOAJ', medline: 'MEDLINE', 'tr-dizin': 'TR Dizin' }, show: 'See similar articles', more: 'More journals', etal: 'et al.', noAuthor: 'No author listed', open: 'Open article',
    few: 'The search needs at least three terms. Paste the full abstract or add terms.', none: 'No similar articles were found with these terms. Add broader terms or search all journals.', weak: 'Only a few similar articles were found, so treat this list with caution. Adding a broader term may help.',
    limit: 'You have used today\'s free searches. They renew tomorrow, or you can add your own OpenAlex key below.', slow: 'OpenAlex is busy right now. Try again in a few seconds.', badKey: 'OpenAlex did not accept the key. Check it or remove it.', fail: 'The search failed. Check your connection and try again.', left: 'About {n} journal searches left today.',
    about: 'Before you submit', aboutText: ['Treat this list as a starting point. Confirm the aims and scope, article type, word limit and current fee on the journal\'s own page.', 'The details come from OpenAlex and may be incomplete or out of date. Mean citations are calculated by OpenAlex and are not the Journal Impact Factor. Web of Science and Scopus coverage is not shown. Being listed here does not mean a journal is trustworthy.'],
    check: 'Check whether a journal is trustworthy with Think. Check. Submit.',
    key: 'OpenAlex key (optional)', keyHelp: 'Without a key you get about 30 journal searches a day, possibly shared with others on your network. A free key raises this to about 300. The key is stored only in this browser, sent only to OpenAlex, and also works in PhraseSeed.', keyLink: 'Get a free key'
  },
  sample: `Music training and speech perception in noise in adult cochlear implant users
Objectives: Cochlear implant users often struggle to understand speech in noise. This study examined whether music training improves speech perception in noise and listening effort in adults with cochlear implants. Design: Adults with cochlear implants were randomly assigned to a 12-week music training program or to a control group. Speech recognition thresholds and pupil dilation were measured before and after training. The analysis will compare the change in speech perception in noise and in listening effort between the two groups.
Keywords: cochlear implant; music training; speech perception in noise; listening effort`
};
