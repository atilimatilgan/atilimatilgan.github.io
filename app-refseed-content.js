/* RefSeed: arayüz metinleri (TR/EN) */
window.RS_CONTENT = {
  tr: {
    input: 'Kaynakçan', label: 'Kaynakçanı veya makalenin tamamını yapıştır', ph: 'Wilson, B. S., Finley, C. C., … (1991). Better speech recognition with cochlear implants. Nature, 352(6332), 236–238.',
    help: 'Kaynakça hangi biçimde yazılmış olursa olsun okunur. Makalenin tamamını yapıştırırsan metinde anılmayan kaynaklar ile listede olmayan atıflar da gösterilir.',
    privacy: 'Yalnızca kaynakçadaki satırlar Crossref\'e, orada bulunmayanların başlığı ile DOI\'si de OpenAlex\'e gönderilir. Makalenin metni tarayıcından çıkmaz.',
    go: 'Kaynakları denetle', stop: 'Durdur', open: 'Dosya aç', sample: 'Örnekle dene', clear: 'Temizle',
    fileBad: 'Bu dosya açılamadı. Word (.docx), .txt veya .md dosyası seç.', fileEmpty: 'Dosyada metin bulunamadı.', noRefs: 'Kaynak bulunamadı. Her kaynağı ayrı satıra yaz veya listenin üstüne "Kaynaklar" başlığını ekle.',
    busy: '{n} kaynak denetleniyor, {i} tanesi bitti…', busyHelp: 'Crossref saniyede bir aramaya izin veriyor. DOI\'siz kaynaklar bu yüzden sırayla aranır.',
    results: 'Sonuç', allOk: '{n} kaynağın hepsi kayıtlarla uyuşuyor.', some: '{n} kaynağın {k} tanesine bakman gerekiyor.', stopped: 'Denetim durduruldu. {n} kaynağın {i} tanesi denetlendi.', failSome: '{k} kaynak için yanıt alınamadı. Biraz sonra yeniden dene, biten sorgular tekrarlanmaz.',
    count: 'Listeden {n} kaynak ayrıldı. Sayı tutmuyorsa kaynakların arasına boş satır koyup yeniden dene.',
    filters: { look: 'Bakılacaklar', retracted: 'Geri çekme', doi: 'DOI sorunu', diff: 'Künye farkı', none: 'Bulunamayan', uncited: 'Metinde yok', corrected: 'Düzeltmesi var', ok: 'Uyuşan', all: 'Tümü' },
    status: { retracted: 'Geri çekilmiş', unsure: 'Geri çekme notu var', concern: 'Editör uyarısı var', doiOther: 'DOI başka bir yayına ait', diff: 'Künye farklı', close: 'Kesin eşleşme yok', none: 'Kayıtlarda bulunamadı', ok: 'Kayıtla uyuşuyor', fail: 'Denetlenemedi', wait: 'Bekliyor', copy: 'Tekrar', uncited: 'Metinde anılmıyor' },
    diff: {
      first: 'İlk yazar: kayıtta {to}.', order: 'Yazar sırası: kayıtta ilk yazar {to}.', extra: 'Kayıtta görünmeyen ad: {from}.', missing: 'Listende eksik yazar: {to}.', title: 'Başlık: kayıtta "{to}".',
      year: 'Yıl: sende {from}, kayıtta {to}.', volume: 'Cilt: sende {from}, kayıtta {to}.', issue: 'Sayı: sende {from}, kayıtta {to}.', pages: 'Sayfa: sende {from}, kayıtta {to}.', journal: 'Dergi: kayıtta {to}.', press: '"Baskıda" yazıyor, ancak {to} tarihli kaydı var.'
    },
    updates: { retracted: 'Bu makale geri çekilmiş{y}.', unsure: 'Kayıtta bu makaleye bağlı bir geri çekme notu var{y}, ancak doğrulanamadı. Not başka bir yazıya ait olabilir, makalenin sayfasına bak.', partial: 'Bu makalenin bir bölümü geri çekilmiş{y}.', concern: 'Bu makale için editör uyarısı yayımlanmış{y}.', corrected: 'Bu makale için düzeltme yayımlanmış{y}.' }, notice: 'Duyuruyu aç',
    doiOther: 'Yazdığın DOI şu yayına ait: "{t}".', doiNone: 'Yazdığın DOI Crossref\'te ve OpenAlex\'te bulunamadı: {d}.', doiUnsure: 'Yazdığın DOI Crossref\'te bulunamadı: {d}. OpenAlex\'e sorulamadı.', doiTry: 'DOI\'yi aç', doiAdd: 'DOI\'si: {d}',
    noneText: 'Bu, kaynağın uydurma olduğunu kanıtlamaz. Kitaplar, tezler, kongre bildirileri, raporlar ve bazı Türkçe dergiler bu kayıtlarda yer almayabilir. Aslını bulup aç.', closeText: 'En yakın kayıt aşağıda. Aynı yayın mı, aç ve bak.', oaSkip: 'İkinci kaynak OpenAlex\'e sorulamadı.',
    copyOf: '{n} numaralı kaynakla aynı yayın.', record: 'Kayıt', scholar: 'Google Scholar\'da ara', web: 'Yazdığın adresi aç', etal: 've ark.',
    cites: 'Metindeki atıflar', missing: 'Metinde anılan ama listede bulunamayanlar', missingHelp: 'Ad veya yıl farklı yazılmış da olabilir.', uncitedList: 'Listede olup metinde anılmayanlar', citesOk: 'Metindeki atıflarla liste uyuşuyor.', citesUnknown: 'Metindeki atıf biçimi tanınamadı. Üst simge numaralar düz metinde ayırt edilemez, bu bölümü elle denetle.', citesNone: 'Makalenin metnini de kaynakçayla birlikte yapıştırırsan atıflar burada karşılaştırılır.',
    prompt: 'Düzeltme promptu', promptHelp: 'Bulguları ve kayıtlardaki doğru künyeleri yapay zekâna taşır. Yapay zekâ yalnızca bu bilgilere dayanarak listeni düzeltir.', copy: 'Promptu kopyala', copied: 'Prompt kopyalandı.', copyFail: 'Kopyalanamadı. Metni seçip elle kopyala.',
    about: 'Nasıl çalışır?', aboutText: ['Her kaynak Crossref kayıtlarında, bulunamazsa OpenAlex\'te aranır. Yazar, yıl, başlık, dergi, cilt, sayı ve sayfa karşılaştırılır. Geri çekme bilgisi Crossref\'in yayımladığı Retraction Watch verisinden gelir.', 'Kayıtlar da hatalı veya eksik olabilir. Fark gördüğünde makalenin kendisine bak. Bu araç kaynağın var olup olmadığını denetler, cümleni destekleyip desteklemediğini denetlemez.', 'OpenAlex\'e anahtarsız günde yaklaşık 100 arama yapılabilir. PhraseSeed\'e bir OpenAlex anahtarı eklediysen burada da o kullanılır.']
  },
  en: {
    input: 'Your references', label: 'Paste your reference list or the whole manuscript', ph: 'Wilson, B. S., Finley, C. C., … (1991). Better speech recognition with cochlear implants. Nature, 352(6332), 236–238.',
    help: 'Any reference style works. If you paste the whole manuscript, you also see references that are never cited and citations missing from the list.',
    privacy: 'Only the lines of the reference list are sent to Crossref. For those not found there, the title and DOI are also sent to OpenAlex. Your manuscript text stays in the browser.',
    go: 'Check references', stop: 'Stop', open: 'Open a file', sample: 'Try an example', clear: 'Clear',
    fileBad: 'Could not open this file. Choose a Word (.docx), .txt or .md file.', fileEmpty: 'No text was found in the file.', noRefs: 'No references found. Put each reference on its own line, or add a "References" heading above the list.',
    busy: 'Checking {n} references, {i} done…', busyHelp: 'Crossref allows one search per second, so references without a DOI are searched one by one.',
    results: 'Result', allOk: 'All {n} references match the records.', some: '{k} of {n} references need a look.', stopped: 'Check stopped. {i} of {n} references were checked.', failSome: 'No answer for {k} references. Try again shortly; finished queries are not repeated.',
    count: '{n} references were read from the list. If the number is wrong, put a blank line between references and try again.',
    filters: { look: 'Need a look', retracted: 'Retraction', doi: 'DOI problem', diff: 'Details differ', none: 'Not found', uncited: 'Not cited', corrected: 'Has a correction', ok: 'Match', all: 'All' },
    status: { retracted: 'Retracted', unsure: 'Retraction note to check', concern: 'Expression of concern', doiOther: 'DOI belongs to another work', diff: 'Details differ', close: 'No certain match', none: 'Not found in the records', ok: 'Matches the record', fail: 'Could not be checked', wait: 'Waiting', copy: 'Duplicate', uncited: 'Not cited in the text' },
    diff: {
      first: 'First author: the record has {to}.', order: 'Author order: the record lists {to} first.', extra: 'Name not in the record: {from}.', missing: 'Author missing from your list: {to}.', title: 'Title: the record has "{to}".',
      year: 'Year: you have {from}, the record has {to}.', volume: 'Volume: you have {from}, the record has {to}.', issue: 'Issue: you have {from}, the record has {to}.', pages: 'Pages: you have {from}, the record has {to}.', journal: 'Journal: the record has {to}.', press: 'Marked as in press, but there is a record dated {to}.'
    },
    updates: { retracted: 'This article was retracted{y}.', unsure: 'The record links a retraction note to this article{y}, but it could not be confirmed. The note may concern another paper, so check the article page.', partial: 'Part of this article was retracted{y}.', concern: 'An expression of concern was published for this article{y}.', corrected: 'A correction was published for this article{y}.' }, notice: 'Open the notice',
    doiOther: 'Your DOI belongs to this work: "{t}".', doiNone: 'Your DOI was not found in Crossref or OpenAlex: {d}.', doiUnsure: 'Your DOI was not found in Crossref: {d}. OpenAlex could not be asked.', doiTry: 'Open the DOI', doiAdd: 'Its DOI: {d}',
    noneText: 'This does not prove that the reference is made up. Books, theses, conference papers, reports and some local journals may be missing from these records. Find and open the original.', closeText: 'The closest record is below. Open it to see whether it is the same work.', oaSkip: 'The second source, OpenAlex, could not be asked.',
    copyOf: 'Same work as reference {n}.', record: 'Record', scholar: 'Search Google Scholar', web: 'Open the address you gave', etal: 'et al.',
    cites: 'Citations in the text', missing: 'Cited in the text but not found in the list', missingHelp: 'The name or year may simply be written differently.', uncitedList: 'In the list but not cited in the text', citesOk: 'The citations in the text match the list.', citesUnknown: 'The citation style in the text was not recognised. Superscript numbers cannot be told apart in plain text, so check this part by hand.', citesNone: 'Paste the manuscript text together with the list to compare the citations here.',
    prompt: 'Correction prompt', promptHelp: 'Takes the findings and the details from the records to your AI, which corrects your list using only this information.', copy: 'Copy the prompt', copied: 'Prompt copied.', copyFail: 'Could not copy. Select the text and copy it by hand.',
    about: 'How does it work?', aboutText: ['Each reference is looked up in Crossref and, if it is not there, in OpenAlex. Authors, year, title, journal, volume, issue and pages are compared. Retraction data comes from Retraction Watch, as published by Crossref.', 'The records can also be wrong or incomplete. When something differs, check the article itself. This tool checks whether a reference exists, not whether it supports your sentence.', 'OpenAlex allows about 100 searches a day without a key. If you added an OpenAlex key in PhraseSeed, it is used here too.']
  },
  sample: `Wilson, B. S., Finley, C. C., Lawson, D. T., Wolford, R. D., Eddington, D. K., & Rabinowitz, W. M. (1991). Better speech recognition with cochlear implants. Nature, 352(6332), 236–238. https://doi.org/10.1038/352236a0

Litovsky, R. Y., Parkinson, A., & Smith, J. (2008). Spatial hearing and speech intelligibility in bilateral cochlear implant users. Ear and Hearing, 31(4), 419–431.

Wakefield, A. J., Murch, S. H., Anthony, A., et al. (1998). Ileal-lymphoid-nodular hyperplasia, non-specific colitis, and pervasive developmental disorder in children. The Lancet, 351(9103), 637–641.

Example, A., & Sample, B. (2021). Deep neural mapping of cochlear implant electrodes in bilingual toddlers. Ear and Hearing, 42(5), 1123–1135. https://doi.org/10.1038/352236a0`,
  prompts: {
    tr: {
      head: 'Aşağıda makalemin kaynakçasında bulunan sorunlar ve yayın kayıtlarından alınan bilgiler var. Kaynakçamı bunlara göre düzeltmeme yardım et.',
      rules: ['Yalnızca aşağıdaki kayıt bilgilerini kullan. Yazar, yıl, sayfa veya DOI tahmin etme, yeni kaynak ekleme.', 'Kaynakların yazım biçimini (APA, Vancouver vb.) koru.', 'Her düzeltmede neyi değiştirdiğini kısaca yaz. Kayıt ile benim yazdığım arasında kalırsan bana sor.', '"Bulunamadı" işaretli kaynakları düzeltme ve uydurma olduklarını söyleme. Aslını bulup denetlemem için ayrı bir listede topla.', 'Geri çekilmiş makaleleri en başta ayrıca belirt. Metinde neden anıldıklarını sor, yerlerine kendiliğinden başka kaynak koyma.', 'Sonda düzeltilmiş kaynakları tek bir liste olarak ver.'],
      rulesHead: 'Kurallar', items: 'Bakılacak kaynaklar', mine: 'Yazdığım', found: 'Bulgu', rec: 'Kayıt', uncited: 'Metinde anılmayan kaynak numaraları', missing: 'Metinde anılan ama listede bulunamayanlar', nothing: 'Bakılacak bir kaynak yok, prompta gerek kalmadı.',
      fields: { a: 'yazarlar', y: 'yıl', t: 'başlık', j: 'dergi', v: 'cilt', i: 'sayı', p: 'sayfa', d: 'DOI' }
    },
    en: {
      head: 'Below are the problems found in the reference list of my manuscript, with details taken from publication records. Help me correct the list accordingly.',
      rules: ['Use only the record details below. Do not guess authors, years, pages or DOIs, and do not add new references.', 'Keep the reference style I use (APA, Vancouver and so on).', 'For each correction, say briefly what you changed. If you cannot decide between the record and my version, ask me.', 'Do not correct references marked as not found, and do not call them made up. Put them in a separate list so that I can find and check the originals.', 'List retracted articles first and separately. Ask why they are cited, and do not replace them on your own.', 'End with the corrected references as a single list.'],
      rulesHead: 'Rules', items: 'References to look at', mine: 'My version', found: 'Finding', rec: 'Record', uncited: 'Numbers of references not cited in the text', missing: 'Cited in the text but not found in the list', nothing: 'No reference needs a look, so no prompt is needed.',
      fields: { a: 'authors', y: 'year', t: 'title', j: 'journal', v: 'volume', i: 'issue', p: 'pages', d: 'DOI' }
    }
  }
};
