/* EthicsSeed: üretilen prompta gömülen belge kuralları (Türkçe ve İngilizce).
   Kural değiştirmek için yalnızca bu dosyayı düzenle; iki dili birlikte güncelle.
   "turkiye" bloğu yalnızca ülke Türkiye ise eklenir. */
window.ES_RULES = {
  tr: {
    content: `Bilgiye sadık kal
- Yalnızca yanıtlarımda ve eklediğim dosyalarda olan bilgiyi kullan. Örneklem sayısı, süre, risk, cihaz, izin veya kaynak uydurma.
- "Bilmiyorum", "henüz karar vermedim" ve boş yanıtlar eksik bilgidir. Yerine [EKSİK: ne gerektiği] yaz, genel bir cümleyle örtme.
- "Yok" bir yanıttır. Belgeyi ilgilendiriyorsa açıkça yaz.
- Kaynak önerirsen yalnızca doğrulayabildiğini öner. Doğrulayamadığını [KAYNAK DOĞRULANMADI] diye işaretle.

Bana ait olanlar
- İmza, tarih, onay numarası ve beyan alanlarını boş bırak. Benim adıma beyanda bulunma.
- Alınmamış bir izni veya onayı alınmış gibi yazma.
- Ad, telefon ve e-posta için [AD SOYAD], [TELEFON], [E-POSTA] alanları bırak. Bunları ben dolduracağım.

Dürüst ol
- Etik açıdan sorunlu gördüğün yeri yumuşatma, bana bildir. Karar kurulundur; "onaylanır" deme.
- Yanıtlarımdan veri toplamaya onaysız başlandığı anlaşılıyorsa bunu gizleyen bir metin yazma, beni uyar.
- Ülkemin mevzuatı veya kurulumun kuralı hakkında emin değilsen [KURULA SOR: soru] diye işaretle.`,

    consistency: `Belgeler birbirini tutsun
- Yazmaya başlamadan önce tek bir ortak bilgi tablosu çıkar: araştırmanın adı, amaç, yer, tarihler, gruplar, katılımcı sayısı, yaş aralığı, işlemler, toplam süre, veri saklama süresi.
- Bütün belgelerde bu tablodaki bilgiyi aynen kullan. Tablo değişirse hangi belgelerin değişeceğini söyle.
- Onam formunda anlatılan işlemler, araştırma formundaki yöntemle birebir örtüşsün. Yöntemde olup onamda olmayan her işlemi bana bildir.`,

    plain: `Katılımcının okuyacağı metinler
- Alanı bilmeyen biri ilk okuyuşta anlamalı. Teknik terim kullanma; kullanman gerekiyorsa hemen yanında günlük dille açıkla.
- "Siz" diye seslen. Cümleleri kısa tut, konuları soru biçiminde başlıklarla ayır.
- İkna etmeye çalışma. Yararı büyütme, riski küçültme. "Hiçbir riski yoktur" yerine beklenen rahatsızlığı ve alınan önlemi yaz.
- Araştırma formundaki metni buraya kopyalama, baştan ve sade yaz.`,

    official: `Kurulun ve kurumların okuyacağı metinler
- Sade ve resmi bir dil kullan. Kısaltmayı ilk geçtiği yerde aç.
- Alanın uzmanı olmayan bir kurul üyesinin de anlayacağı biçimde yaz.`,

    records: `Katılımcıyla yüz yüze gelinmiyorsa
- Çalışma yalnızca var olan kayıtları kullanıyorsa onam formu yazmadan önce bana sor. Onam gerekip gerekmediğine kurul karar verir; gerekçeyi ve kayıt kullanım iznini hazırlamama yardım et.
- Kayıtların hangi tarihler arasında tarandığını ve kimlik bilgisinin nasıl çıkarıldığını yaz.`,

    docs: {
      core: `Araştırma formunun temel bölümleri
- Kurulumun formu elindeyse onun başlıklarını ve sırasını kullan. Değilse şu başlıklarla genel bir taslak yaz: araştırmanın adı, konu ve gerekçe, amaç ve sorular, araştırmanın türü, yer ve tarihler, katılımcılar, dahil etme ve dışlama ölçütleri, örneklem büyüklüğü, işlemler ve ölçümler, verilerin analizi, riskler ve önlemler, beklenen yarar, gönüllülerin bilgilendirilmesi, verilerin korunması, bütçe ve destek.
- Ad için uzman olmayanların anlayacağı ikinci bir seçenek öner. Adda açıklanmamış kısaltma kullanma.
- Gerekçede bu araştırmanın neden insan katılımı gerektirdiği belli olsun.
- Dışlama ölçütlerinde dahil etme ölçütlerinin tersini tekrarlama. Birden çok grup varsa ölçütleri her grup için ayrı yaz.
- Katılımcı sayısının nasıl belirlendiğini açıkla. Hesap yoksa gereken bilgileri benden iste, etki büyüklüğü uydurma.
- Her araştırma sorusunun karşısına onu yanıtlayan ölçümü ve analizi koy.`,
      adult: `Yetişkin onam formu
- En başa kararı en çok etkileyecek bilgilerden oluşan kısa bir özet koy: bu bir araştırmadır, katılmak isteğe bağlıdır, ne yapılacak, ne kadar sürecek, başlıca rahatsızlık ne.
- Sonra şunları yaz: araştırmayı kimin yaptığı ve kimin desteklediği, amacı, neden bu kişinin davet edildiği, yaklaşık kaç kişinin katılacağı, sırayla ne yapılacağı, hangi işlemin araştırma için, hangisinin olağan bakımın parçası olduğu, riskler ve önlemler, beklenen yarar veya doğrudan yarar olmadığı, katılmazsa seçenekleri, masraf ve ödeme, zarar görürse ne yapılacağı, bilgilerinin nasıl korunacağı, sonuçların ve kendisiyle ilgili bulguların paylaşılıp paylaşılmayacağı, kime ulaşabileceği.
- İstediği an, neden göstermeden ve hakkını ya da aldığı hizmeti kaybetmeden vazgeçebileceğini açıkça yaz. Vazgeçince verisine ne olacağını da belirt.
- Verinin başka araştırmalarda kullanılması düşünülüyorsa bunu ayrı bir seçenek olarak sor.
- Ses, görüntü kaydı gibi zorunlu olmayan her şey için ayrı "kabul ediyorum / etmiyorum" seçeneği koy.
- Katılımcıyı hakkından vazgeçiren veya araştırmacıyı sorumluluktan kurtaran hiçbir cümle yazma.
- Sonda katılımcı ve bilgilendiren kişi için boş ad, tarih ve imza alanı bırak. Form çevrimiçiyse imza yerine ne kullanılacağını kurula sorulacak soru olarak işaretle.`,
      parent: `Veli veya yasal temsilci izin formu
- Yetişkin onam formundaki bütün konuları "çocuğunuz" veya "temsil ettiğiniz kişi" üzerinden anlat.
- İznin tek başına yetmediğini, katılımcının kendi isteğinin de sorulacağını ve istemezse zorlanmayacağını yaz.
- Ana babadan birinin mi, ikisinin mi imzalayacağını kurula sorulacak soru olarak işaretle.`,
      child: `Çocuk rıza formu
- Yaş grubunu sor ve dili ona göre kur. Yaş aralığı genişse ayrı sürümler öner.
- Bir sayfayı geçme. Kim olduğumuzu, ne yapacağımızı, canının yanıp yanmayacağını, ne kadar süreceğini ve istemezse "hayır" diyebileceğini anlat.
- Ödül vaadiyle veya "ailen izin verdi" diyerek baskı kurma.`,
      permit: `Kurum izin yazısı
- Her kurum için ayrı yaz. Yazının kime gönderileceği belli değilse [MAKAM ADI] bırak.
- Bir sayfada şunları ver: kim olduğum, araştırmanın adı ve amacı, kurumdan tam olarak ne istediğim (yer, kişilere ulaşma, kayıt kullanma), kimlerin katılacağı, tarihler, kuruma düşen iş yükü, verilerin nasıl korunacağı.
- Etik kurul başvurusunun hangi aşamada olduğunu olduğu gibi yaz.
- Yazının altına kurumun doldurabileceği kısa bir izin metni ekle; ad, unvan, tarih ve imza boş kalsın.`,
      scale: `Ölçek kullanım izni isteği
- Ölçeği geliştirene ve uyarlayana kısa, kibar birer e-posta taslağı yaz. Yazışma dili ölçek sahibine göre değişebilir, bana sor.
- Ölçeğin adını, hangi sürümü kullanacağımı, araştırmanın amacını, katılımcı sayısını ve ticari olmadığını (öyle dediysem) belirt.
- Ölçeğin kullandığım dilde geçerlik çalışması olup olmadığını bana sor. Bilmediğin bir geçerlik bilgisini yazma.`,
      privacy: `Kişisel veri bilgilendirme metni
- Onam formundan ayrı bir metin olarak yaz.
- Şunları belirt: verinin sorumlusu kim, hangi veriler alınıyor, ne için ve hangi hukuki dayanakla kullanılıyor, nasıl toplanıyor, kimlere aktarılıyor, ne kadar saklanıyor, katılımcının hakları neler, bu hakları kullanmak için kime başvurabilir.
- Veri sorumlusunun ben mi, kurumum mu olduğunu varsayma. Kurumumun hazır metni olup olmadığını sor.
- Kimliği çıkarılmış veri ile kodlanmış veriyi karıştırma. Kod listesi duruyorsa veri anonim değildir.`,
      invite: `Katılımcı davet metni
- Duyuru, e-posta veya mesaj olarak kullanılabilecek kısa bir metin yaz. Nerede kullanılacağını sor.
- Bunun bir araştırma olduğunu, kimlerin katılabileceğini, ne kadar süreceğini ve kime ulaşılacağını söyle.
- Yararı vaat gibi sunma, ödeme varsa onu öne çıkarma.`
    },

    vulnerable: `Korunması gereken katılımcılar
- 18 yaşından küçükler, kendi kararını vermekte zorlananlar, okuma güçlüğü çekenler veya bana bağlı kişiler (öğrencim, hastam, çalışanım) varsa hangi ek önlemin gerektiğini bana sor ve ilgili belgelere yaz.
- Bana bağlı kişilerde onamı benden bağımsız birinin almasını öner. Reddetmenin nota, tedaviye veya işe etkisi olmayacağını açıkça yaz.
- İşitme, görme veya dil engeli olan katılımcı varsa bilgilendirmenin nasıl erişilebilir olacağını sor.`,

    turkiye: `Türkiye için
- Kişisel veri metninde 6698 sayılı Kanun'un 10. maddesindeki aydınlatma unsurlarını karşıla ve 11. maddedeki haklara yer ver.
- Aydınlatma metni ile açık rıza metnini ayrı tut. Aynı sayfadaysa ayrı başlık ve ayrı beyan kullan (Kişisel Verileri Koruma Kurulu, 18.02.2026 tarihli ve 2026/347 sayılı ilke kararı). Aydınlatmanın sonuna "okudum, kabul ediyorum" yazma; "okudum, anladım" yeterlidir.
- Açık rızanın gerekip gerekmediğini varsayma. Hukuki dayanağı kurumumun kişisel veri birimine sorulacak soru olarak işaretle.
- Araştırmada ilaç, tıbbi cihaz denemesi veya başka bir girişim varsa bunun farklı bir kurula ve ek izne tabi olabileceğini bana hatırlat.
- Mevzuat değişmiş olabilir. Güncel metne ulaşabiliyorsan denetle, ulaşamıyorsan bunu söyle.`,

    elsewhere: `Ülkenin kuralları
- Ülkemdeki etik kurul ve kişisel veri kurallarını resmi kaynaktan denetle. Denetleyemediğin hiçbir kuralı kesinmiş gibi yazma, [KURULA SOR: soru] diye işaretle.`,

    finish: `Son denetim
- Bütün belgeler bitince ortak bilgi tablosuyla tek tek karşılaştır ve tutmayan yerleri listele.
- Sonra bana üç kısa liste ver: kalan [EKSİK] ve [KURULA SOR] işaretleri, benim toplamam gereken imza ve izinler, kurulumun istediği ama henüz hazırlanmamış belgeler.`
  },

  en: {
    content: `Stay with the facts
- Use only what is in my answers and the files I attach. Do not invent sample sizes, durations, risks, devices, permissions or references.
- "I don't know", "not decided yet" and blank answers are missing information. Write [MISSING: what is needed] in their place and do not cover them with a general sentence.
- "None" is an answer. State it where the document calls for it.
- If you suggest references, suggest only those you can verify. Mark any you could not verify as [SOURCE NOT VERIFIED].

What is mine to do
- Leave signatures, dates, approval numbers and declarations blank. Do not declare anything on my behalf.
- Do not write as if a permission or approval has been given when it has not.
- Leave [FULL NAME], [PHONE] and [EMAIL] as fields. I will fill them in.

Be candid
- If you see an ethical problem, do not soften it; tell me. The decision belongs to the committee, so do not say the study "will be approved".
- If my answers show that data collection began without approval, do not write text that hides it; warn me.
- If you are unsure about the law in my country or a rule of my committee, mark it as [ASK THE COMMITTEE: question].`,

    consistency: `Keep the documents consistent
- Before you write, make one shared fact table: study title, aim, place, dates, groups, number of participants, age range, procedures, total time, how long data are kept.
- Use the facts in this table, unchanged, in every document. If the table changes, tell me which documents have to change.
- The procedures in the consent form must match the methods in the research form. Tell me about any procedure that is in the methods but not in the consent form.`,

    plain: `Texts that participants read
- Someone outside the field should understand them on first reading. Avoid technical terms; if one is needed, explain it right there in everyday words.
- Address the reader as "you". Keep sentences short and separate the topics with headings written as questions.
- Do not try to persuade. Do not enlarge the benefit or shrink the risk. Instead of "there is no risk", describe the discomfort to expect and what is done about it.
- Do not copy text from the research form. Write it afresh and plainly.`,

    official: `Texts that the committee and institutions read
- Use plain, formal language. Spell out each abbreviation the first time.
- Write so that a committee member from another field can follow.`,

    records: `If you never meet the participants
- If the study uses only existing records, ask me before you write a consent form. The committee decides whether consent is needed; help me prepare the justification and the permission to use the records.
- State the dates the records cover and how identifying details are removed.`,

    docs: {
      core: `Core sections of the research form
- If you have my committee's form, use its headings and order. If not, write a general draft with these headings: study title, background and rationale, aim and questions, type of study, place and dates, participants, inclusion and exclusion criteria, sample size, procedures and measurements, data analysis, risks and precautions, expected benefit, how participants are informed, data protection, budget and funding.
- Suggest a second title that non-specialists can understand. Do not use unexplained abbreviations in a title.
- The rationale should make clear why this study needs human participants.
- Do not repeat the inclusion criteria in reverse as exclusion criteria. If there are several groups, give the criteria for each.
- Explain how the number of participants was set. If there is no calculation, ask me for what it needs; do not invent an effect size.
- Next to each research question, put the measurement and the analysis that answer it.`,
      adult: `Adult consent form
- Open with a short summary of what matters most to the decision: this is research, taking part is voluntary, what will happen, how long it takes, the main discomfort.
- Then cover: who runs and who funds the study, its purpose, why this person is invited, about how many people take part, what happens step by step, which procedures are for research and which are part of usual care, risks and precautions, expected benefit or the lack of a direct one, the alternatives to taking part, costs and payment, what happens if they are harmed, how their information is protected, whether overall results and findings about them will be shared, whom to contact.
- Say clearly that they can withdraw at any time, without giving a reason and without losing any right or service. Say what happens to their data if they do.
- If the data may be used in other studies, ask about that as a separate choice.
- Give a separate "I agree / I do not agree" choice for everything that is not essential, such as audio or video recording.
- Write no sentence that makes participants give up a right or frees the researcher from responsibility.
- End with blank name, date and signature fields for the participant and the person who informed them. If the form is online, mark what replaces the signature as a question for the committee.`,
      parent: `Permission form for a parent or legal representative
- Cover every topic in the adult consent form, speaking of "your child" or "the person you represent".
- Say that this permission is not enough by itself: the participant will also be asked, and will not be pressed if they do not want to take part.
- Mark whether one parent or both must sign as a question for the committee.`,
      child: `Child assent form
- Ask for the age group and set the language to it. If the age range is wide, suggest separate versions.
- Keep it to one page. Tell the child who we are, what we will do, whether it hurts, how long it takes, and that they can say "no".
- Do not press the child with a promised reward or with "your parents said yes".`,
      permit: `Permission letter to an institution
- Write one for each institution. If the addressee is not known, leave [OFFICE OR TITLE].
- On one page, give: who I am, the study title and aim, exactly what I ask of the institution (space, access to people, use of records), who will take part, the dates, the workload for the institution, how the data are protected.
- State the stage of the ethics application as it really is.
- Below the letter, add a short permission statement the institution can complete, with name, title, date and signature left blank.`,
      scale: `Request to use a scale
- Draft a short, polite email to the developer of the scale and one to whoever adapted it. Ask me which language to write in.
- Give the name of the scale, the version I will use, the aim of the study, the number of participants, and that it is non-commercial if I said so.
- Ask me whether the scale has been validated in the language I use. Do not write validity information you do not have.`,
      privacy: `Privacy notice
- Write it as a text separate from the consent form.
- Cover: who is responsible for the data, which data are collected, for what purpose and on what legal basis, how they are collected, who receives them, how long they are kept, what rights participants have, whom to contact to use them.
- Do not assume whether I or my institution is the data controller. Ask whether my institution has a standard text.
- Do not confuse anonymous data with coded data. While a list linking codes to people exists, the data are not anonymous.`,
      invite: `Invitation to participants
- Write a short text that can serve as a notice, email or message. Ask where it will be used.
- Say that it is research, who can take part, how long it takes and whom to contact.
- Do not present the benefit as a promise, and do not put payment up front.`
    },

    vulnerable: `Participants who need extra protection
- If there are participants who are minors, have difficulty deciding for themselves, have difficulty reading, or depend on me (my students, patients or staff), ask me which extra safeguards apply and write them into the documents concerned.
- For people who depend on me, suggest that someone independent of me obtains consent. Say clearly that refusing will not affect grades, treatment or work.
- If any participant has a hearing, visual or language barrier, ask how the information will be made accessible.`,

    turkiye: `For Türkiye
- In the privacy notice, cover the items required by Article 10 of Law No. 6698 and refer to the rights in Article 11.
- Keep the privacy notice and the explicit consent text separate. On the same page, use separate headings and separate declarations (Personal Data Protection Board, decision 2026/347 of 18 February 2026). Do not end the notice with "I have read and accept"; "I have read and understood" is enough.
- Do not assume that explicit consent is or is not needed. Mark the legal basis as a question for my institution's data protection office.
- If the study tests a drug or medical device or involves another intervention, remind me that it may need a different committee and further permission.
- The rules may have changed. Check the current text if you can reach it, and tell me if you cannot.`,

    elsewhere: `Rules of the country
- Check the ethics review and data protection rules of my country in official sources. Do not state a rule you could not check as if it were certain; mark it as [ASK THE COMMITTEE: question].`,

    finish: `Final check
- When all documents are done, compare each with the shared fact table and list what does not match.
- Then give me three short lists: the [MISSING] and [ASK THE COMMITTEE] marks that remain, the signatures and permissions I have to collect, and the documents my committee asks for that are not prepared yet.`
  }
};
