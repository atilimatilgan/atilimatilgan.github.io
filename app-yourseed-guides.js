/* YourSeed: raporlama rehberlerinin madde numaraları ve konuları (gönderim kontrolü sekmesi).
   Numaralar resmî listelerden alınmıştır; konular kendi sözlerimizle kısaltılmıştır, resmî metnin yerini tutmaz.
   Satır biçimi: numara | Türkçe konu | English topic. Rehber güncellenirse numaraları resmî listeden yenile. */
window.YS_GUIDES = [
  { id: 'strobe', name: 'STROBE', tr: 'Gözlemsel çalışma', en: 'Observational study', url: 'https://www.equator-network.org/reporting-guidelines/strobe/', items: `
1a | Başlıkta veya özette çalışma deseni | Study design in the title or abstract
1b | Ne yapıldığını ve bulunduğunu dengeli anlatan özet | Abstract that fairly sums up what was done and found
2 | Bilimsel arka plan ve gerekçe | Background and rationale
3 | Amaçlar ve önceden kurulan hipotezler | Objectives and hypotheses set in advance
4 | Çalışma deseninin temel öğeleri | Key elements of the design
5 | Yer, ortam, katılım, izlem ve veri toplama tarihleri | Setting, locations and dates of recruitment, follow-up and data collection
6a | Uygunluk ölçütleri ve katılımcıların nasıl seçildiği (kohortta izlem, olgu-kontrolde grup seçiminin gerekçesi) | Eligibility and selection of participants (follow-up in cohorts, choice of groups in case-control studies)
6b | Eşleştirme yapıldıysa ölçütleri ve sayılar (kohort ve olgu-kontrol) | Matching criteria and numbers, if matched (cohort and case-control)
7 | Sonuç, maruziyet, yordayıcı, karıştırıcı ve etki değiştiricilerin tanımı | Definitions of outcomes, exposures, predictors, confounders and effect modifiers
8 | Her değişkenin veri kaynağı ve ölçüm yöntemi, gruplar arasında karşılaştırılabilirliği | Data source and measurement of each variable, and comparability between groups
9 | Yanlılığı azaltmak için yapılanlar | Steps taken against bias
10 | Örneklem büyüklüğüne nasıl ulaşıldığı | How the study size was reached
11 | Nicel değişkenlerin analizde nasıl ele alındığı, gruplamaların nedeni | Handling of quantitative variables and reasons for any grouping
12a | İstatistik yöntemleri ve karıştırıcıların denetimi | Statistical methods, including control of confounding
12b | Alt grup ve etkileşim analizleri | Methods for subgroups and interactions
12c | Eksik verinin nasıl ele alındığı | Handling of missing data
12d | Desene özgü: izlem kaybı (kohort), eşleştirme (olgu-kontrol), örnekleme yöntemi (kesitsel) | Design-specific: loss to follow-up (cohort), matching (case-control), sampling strategy (cross-sectional)
12e | Duyarlılık analizleri | Sensitivity analyses
13a | Her aşamadaki katılımcı sayısı | Number of participants at each stage
13b | Her aşamada katılmama nedenleri | Reasons for non-participation at each stage
13c | Akış şeması | Flow diagram
14a | Katılımcı özellikleri, maruziyetler ve karıştırıcılar | Participant characteristics, exposures and confounders
14b | Her değişkende eksik veri sayısı | Number with missing data for each variable
14c | İzlem süresi (kohort) | Follow-up time (cohort)
15 | Sonuç olayları veya özet ölçüler | Outcome events or summary measures
16a | Düzeltilmemiş ve düzeltilmiş tahminler, kesinlikleri ve hangi karıştırıcılara göre düzeltildiği | Unadjusted and adjusted estimates, their precision and the confounders adjusted for
16b | Gruplanan sürekli değişkenlerin sınırları | Category boundaries of grouped continuous variables
16c | Uygunsa göreli riskin mutlak risk karşılığı | Absolute risk alongside relative risk, where relevant
17 | Yapılan diğer analizler | Other analyses done
18 | Ana sonuçların amaçlara göre özeti | Key results in relation to the objectives
19 | Sınırlılıklar, olası yanlılığın yönü ve büyüklüğü | Limitations, with direction and size of possible bias
20 | Temkinli genel yorum | Cautious overall interpretation
21 | Genellenebilirlik | Generalisability
22 | Destek ve destekleyenin rolü | Funding and the role of the funders` },

  { id: 'consort', name: 'CONSORT 2025', tr: 'Randomize çalışma', en: 'Randomised trial', url: 'https://www.equator-network.org/reporting-guidelines/consort/', items: `
1a | Başlıkta randomize çalışma olduğu | Identified as a randomised trial in the title
1b | Yapılandırılmış özet | Structured summary
2 | Kayıt yeri, numarası ve tarihi | Registry, registration number and date
3 | Protokole ve istatistik planına erişim | Access to the protocol and statistical analysis plan
4 | Veri, kod ve diğer gereçlerin paylaşımı | Sharing of data, code and materials
5a | Destek ve destekleyenin rolü | Funding and the role of the funders
5b | Yazarların çıkar ilişkileri | Conflicts of interest of the authors
6 | Bilimsel arka plan ve gerekçe | Background and rationale
7 | Yarar ve zararla ilgili amaçlar | Objectives on benefits and harms
8 | Hasta veya halk katılımı | Patient or public involvement
9 | Çalışma deseni, atama oranı ve çerçevesi (üstünlük, eşdeğerlik gibi) | Trial design, allocation ratio and framework (such as superiority or equivalence)
10 | Başladıktan sonraki önemli değişiklikler | Important changes after the trial began
11 | Ortam ve yerler | Settings and locations
12a | Katılımcıların uygunluk ölçütleri | Eligibility criteria for participants
12b | Varsa merkezler ve uygulayıcılar için ölçütler | Criteria for sites and for those delivering the intervention, if any
13 | Müdahalenin ve karşılaştırmanın yinelenebilir ayrıntısı | Intervention and comparator in enough detail to repeat
14 | Önceden belirlenen birincil ve ikincil sonuçlar | Prespecified primary and secondary outcomes
15 | Zararların tanımı ve değerlendirilmesi | How harms were defined and assessed
16a | Örneklem hesabı ve varsayımları | Sample size calculation and its assumptions
16b | Ara analizler ve durdurma kuralları | Interim analyses and stopping rules
17a | Rastgele sıranın nasıl ve kimce üretildiği | Who generated the random sequence and how
17b | Randomizasyon türü ve kısıtlamaları | Type of randomisation and any restriction
18 | Atamanın gizlenmesi | Allocation concealment
19 | Kaydeden ve atayanların sıraya erişip erişmediği | Whether staff who enrolled and assigned had access to the sequence
20a | Kimlerin kör olduğu | Who was blinded
20b | Körlemenin nasıl sağlandığı | How blinding was achieved
21a | Grupları karşılaştıran istatistik yöntemleri | Statistical methods for comparing groups
21b | Her analize kimin, hangi grupta girdiği | Who was included in each analysis, and in which group
21c | Eksik verinin nasıl ele alındığı | Handling of missing data
21d | Ek analizler, önceden planlanan ve sonradan yapılan ayrımıyla | Additional analyses, planned or post hoc
22a | Gruplara göre atanan, müdahaleyi alan ve analiz edilen sayısı | Numbers randomised, treated and analysed in each group
22b | Gruplara göre kayıplar, çıkarmalar ve nedenleri | Losses and exclusions in each group, with reasons
23a | Katılım ve izlem tarihleri | Dates of recruitment and follow-up
23b | Gerekliyse çalışmanın neden bittiği veya durduğu | Why the trial ended or stopped, if relevant
24a | Müdahalenin gerçekte nasıl uygulandığı | Intervention as it was actually delivered
24b | Eşlik eden bakım | Concomitant care
25 | Gruplara göre başlangıç özellikleri tablosu | Table of baseline characteristics by group
26 | Her sonuç için sayı, etki tahmini ve kesinliği | Numbers, effect estimate and precision for each outcome
27 | Tüm zararlar ve istenmeyen olaylar | All harms and unintended events
28 | Diğer analizlerin sonuçları | Results of other analyses
29 | Yarar ve zararı dengeleyen yorum | Interpretation that weighs benefits and harms
30 | Sınırlılıklar: yanlılık, kesinlik, genellenebilirlik, çoklu analiz | Limitations: bias, imprecision, generalisability, multiplicity` },

  { id: 'prisma', name: 'PRISMA 2020', tr: 'Sistematik derleme', en: 'Systematic review', url: 'https://www.prisma-statement.org/prisma-2020-checklist', items: `
1 | Başlıkta sistematik derleme olduğu | Identified as a systematic review in the title
2 | Özet (ayrı bir özet listesi vardır) | Abstract (it has its own checklist)
3 | Gerekçe | Rationale
4 | Amaç veya sorular | Objectives or questions
5 | Dahil etme ve dışlama ölçütleri, çalışmaların gruplanması | Inclusion and exclusion criteria and grouping of studies
6 | Taranan kaynaklar ve son tarama tarihi | Sources searched and date of last search
7 | Her kaynak için tam arama stratejisi | Full search strategy for every source
8 | Çalışmaların seçilme süreci | Study selection process
9 | Verinin çalışmalardan toplanma süreci | Data collection process
10a | Veri aranan sonuçlar | Outcomes for which data were sought
10b | Veri aranan diğer değişkenler ve varsayımlar | Other variables sought, and assumptions
11 | Yanlılık riskinin nasıl değerlendirildiği | How risk of bias was assessed
12 | Etki ölçüleri | Effect measures
13a | Hangi çalışmanın hangi senteze girdiğinin kararı | How studies were assigned to each synthesis
13b | Verinin senteze hazırlanması | Preparing data for synthesis
13c | Sonuçların tablo veya görselle sunulması | Tabulating or displaying results
13d | Sentez yöntemi ve gerekçesi | Synthesis methods and their rationale
13e | Heterojenliğin nedenlerinin araştırılması | Exploring causes of heterogeneity
13f | Duyarlılık analizleri | Sensitivity analyses
14 | Eksik sonuçlardan doğan yanlılığın değerlendirilmesi | Assessing bias due to missing results
15 | Kanıtın kesinliğinin değerlendirilmesi | Assessing certainty of evidence
16a | Arama ve seçim sonuçları, tercihen akış şemasıyla | Search and selection results, ideally with a flow diagram
16b | Uygun görünüp dışlanan çalışmalar ve nedenleri | Studies that looked eligible but were excluded, and why
17 | Dahil edilen çalışmaların özellikleri | Characteristics of included studies
18 | Çalışmalardaki yanlılık riski | Risk of bias in the studies
19 | Her çalışmanın sonuçları | Results of individual studies
20a | Her sentezdeki çalışmaların özellikleri ve yanlılık riski | Characteristics and risk of bias of the studies in each synthesis
20b | İstatistiksel sentezlerin sonuçları | Results of statistical syntheses
20c | Heterojenlik incelemelerinin sonuçları | Results of heterogeneity investigations
20d | Duyarlılık analizlerinin sonuçları | Results of sensitivity analyses
21 | Eksik sonuçlardan doğan yanlılık riski | Risk of bias due to missing results
22 | Her sonuç için kanıtın kesinliği | Certainty of evidence for each outcome
23a | Bulguların diğer kanıtlarla birlikte yorumu | Interpretation alongside other evidence
23b | Kanıtın sınırlılıkları | Limitations of the evidence
23c | Derleme sürecinin sınırlılıkları | Limitations of the review process
23d | Uygulama, politika ve araştırma için sonuçlar | Implications for practice, policy and research
24a | Kayıt bilgisi veya kayıtlı olmadığı | Registration, or a statement that there was none
24b | Protokole erişim veya protokol olmadığı | Access to the protocol, or a statement that there was none
24c | Kayıtta veya protokolde yapılan değişiklikler | Amendments to the registration or protocol
25 | Destek ve destekleyenin rolü | Support and the role of the funders
26 | Çıkar ilişkileri | Competing interests
27 | Veri, kod ve diğer gereçlere erişim | Availability of data, code and other materials` },

  { id: 'prismascr', name: 'PRISMA-ScR', tr: 'Kapsam derlemesi', en: 'Scoping review', url: 'https://www.equator-network.org/reporting-guidelines/prisma-scr/', items: `
1 | Başlıkta kapsam derlemesi olduğu | Identified as a scoping review in the title
2 | Yapılandırılmış özet | Structured summary
3 | Gerekçe ve neden kapsam derlemesi seçildiği | Rationale, and why a scoping review suits it
4 | Sorular ve amaçlar | Questions and objectives
5 | Protokol ve kayıt | Protocol and registration
6 | Uygunluk ölçütleri ve gerekçesi | Eligibility criteria and their rationale
7 | Taranan kaynaklar ve son tarama tarihi | Sources searched and date of last search
8 | En az bir veri tabanı için tam arama stratejisi | Full search strategy for at least one database
9 | Kaynakların seçilme süreci | Selection process
10 | Verinin çizelgeye aktarılma süreci | Data charting process
11 | Aranan değişkenler ve varsayımlar | Variables sought, and assumptions
12 | Yapıldıysa kaynakların eleştirel değerlendirmesi | Critical appraisal of sources, if done
13 | Sonuçların nasıl özetlendiği | How results were summarised
14 | Taranan, değerlendirilen ve dahil edilen sayısı, dışlama nedenleri | Numbers screened, assessed and included, with reasons for exclusion
15 | Kaynakların özellikleri | Characteristics of the sources
16 | Yapıldıysa eleştirel değerlendirmenin sonucu | Results of critical appraisal, if done
17 | Her kaynağın sonuçları | Results of individual sources
18 | Sonuçların sorulara göre özeti | Results summarised against the questions
19 | Ana sonuçlar ve ilgili gruplar için anlamı | Main results and their relevance to key groups
20 | Derleme sürecinin sınırlılıkları | Limitations of the review process
21 | Genel yorum ve sonraki adımlar | Overall interpretation and next steps
22 | Kaynakların ve derlemenin desteği | Funding of the sources and of the review` },

  { id: 'stard', name: 'STARD 2015', tr: 'Tanı testi doğruluğu', en: 'Diagnostic accuracy', url: 'https://www.equator-network.org/reporting-guidelines/stard/', items: `
1 | Tanı doğruluğu çalışması olduğu, en az bir doğruluk ölçüsüyle | Identified as a diagnostic accuracy study, with at least one accuracy measure
2 | Yapılandırılmış özet | Structured summary
3 | Arka plan, incelenen testin amacı ve klinik yeri | Background, intended use and clinical role of the index test
4 | Amaçlar ve hipotezler | Objectives and hypotheses
5 | Verinin testlerden önce mi sonra mı planlanıp toplandığı | Whether data collection was planned before or after the tests
6 | Uygunluk ölçütleri | Eligibility criteria
7 | Uygun olabilecek katılımcıların neye göre belirlendiği | Basis on which possible participants were identified
8 | Nerede ve ne zaman belirlendikleri | Where and when they were identified
9 | Ardışık, rastgele veya kolay ulaşılan bir grup olup olmadığı | Whether they were a consecutive, random or convenience series
10a | İncelenen testin yinelenebilir ayrıntısı | Index test in enough detail to repeat
10b | Referans standardın yinelenebilir ayrıntısı | Reference standard in enough detail to repeat
11 | Referans standardın seçilme nedeni | Reason for choosing the reference standard
12a | İncelenen testin eşikleri, önceden belirlenip belirlenmediği | Cut-offs of the index test, and whether set in advance
12b | Referans standardın eşikleri, önceden belirlenip belirlenmediği | Cut-offs of the reference standard, and whether set in advance
13a | İncelenen testi yapanların klinik bilgiyi ve referans sonucunu bilip bilmediği | Whether those doing the index test knew clinical information and reference results
13b | Referansı değerlendirenlerin klinik bilgiyi ve test sonucunu bilip bilmediği | Whether those judging the reference standard knew clinical information and index results
14 | Doğruluğu tahmin etme veya karşılaştırma yöntemi | Methods for estimating or comparing accuracy
15 | Belirsiz test sonuçlarının nasıl ele alındığı | Handling of indeterminate results
16 | Eksik verinin nasıl ele alındığı | Handling of missing data
17 | Doğruluktaki değişkenliğin analizi | Analysis of variability in accuracy
18 | Hedeflenen örneklem ve hesabı | Intended sample size and how it was set
19 | Katılımcı akış şeması | Participant flow diagram
20 | Başlangıç özellikleri | Baseline characteristics
21a | Hastalığı olanlarda şiddet dağılımı | Distribution of severity in those with the condition
21b | Hastalığı olmayanlarda diğer tanıların dağılımı | Distribution of other diagnoses in those without it
22 | İki test arasındaki süre ve yapılan girişimler | Time and interventions between the two tests
23 | Test sonuçlarının referansa göre çapraz tablosu | Cross-tabulation of index results against the reference
24 | Doğruluk tahminleri ve kesinlikleri | Accuracy estimates and their precision
25 | Testlerden doğan istenmeyen olaylar | Adverse events from the tests
26 | Sınırlılıklar: yanlılık, belirsizlik, genellenebilirlik | Limitations: bias, uncertainty, generalisability
27 | Uygulama için anlamı | Implications for practice
28 | Kayıt numarası ve yeri | Registration number and registry
29 | Protokole erişim | Access to the protocol
30 | Destek ve destekleyenin rolü | Funding and the role of the funders` },

  { id: 'care', name: 'CARE', tr: 'Olgu sunumu', en: 'Case report', url: 'https://care-statement.org/checklist', items: `
1 | Başlıkta ana tanı veya girişim ve "olgu sunumu" ifadesi | Main diagnosis or intervention and the words "case report" in the title
2 | Tanı veya girişimi belirten anahtar kelimeler | Keywords naming the diagnosis or intervention
3 | Özet: giriş, olgu, sonuç ve çıkarılan ders | Abstract: introduction, case, conclusion and lesson
4 | Olgunun neden özgün olduğu | Why the case is unusual
5 | Kimliği gizli hasta bilgisi, yakınma ve öykü | De-identified patient information, main concern and history
6 | Önemli klinik bulgular | Important clinical findings
7 | Zaman çizelgesi | Timeline
8 | Tanısal değerlendirme, güçlükler, düşünülen diğer tanılar | Diagnostic assessment, challenges and other diagnoses considered
9 | Girişimin türü, uygulanışı ve değişiklikler | Type, delivery and changes of the intervention
10 | İzlem, sonuçlar, uyum ve istenmeyen olaylar | Follow-up, outcomes, adherence and adverse events
11 | Tartışma: güçlü yanlar, sınırlılıklar, yayınlar ve çıkarılan ders | Discussion: strengths, limitations, literature and lesson
12 | Hastanın bakış açısı | Patient perspective
13 | Bilgilendirilmiş onam | Informed consent` },

  { id: 'srqr', name: 'SRQR', tr: 'Nitel araştırma', en: 'Qualitative research', url: 'https://www.equator-network.org/reporting-guidelines/srqr/', items: `
S1 | Konuyu ve nitel yaklaşımı belirten başlık | Title naming the topic and the qualitative approach
S2 | Özet | Abstract
S3 | Problemin önemi ve ilgili kuram | Importance of the problem and related theory
S4 | Amaç veya araştırma sorusu | Purpose or research question
S5 | Nitel yaklaşım, paradigma ve gerekçesi | Qualitative approach, paradigm and rationale
S6 | Araştırmacıların özellikleri ve etkileri | Researcher characteristics and reflexivity
S7 | Bağlam | Context
S8 | Örnekleme ve ne zaman durulduğu | Sampling and when it stopped
S9 | Etik onay, onam ve gizlilik | Ethics approval, consent and confidentiality
S10 | Veri toplama yöntemi | Data collection methods
S11 | Veri toplama araçları | Data collection instruments
S12 | Katılımcı, belge veya olayların sayısı ve özellikleri | Number and features of participants, documents or events
S13 | Verinin işlenmesi | Data processing
S14 | Veri analizi | Data analysis
S15 | Güvenilirliği artıran yöntemler | Techniques for trustworthiness
S16 | Ana bulgular ve yorum | Main findings and interpretation
S17 | Bulguları destekleyen alıntı ve örnekler | Quotes and examples that support the findings
S18 | Önceki çalışmalarla ilişki, katkı ve aktarılabilirlik | Links to earlier work, contribution and transferability
S19 | Sınırlılıklar | Limitations
S20 | Çıkar ilişkileri | Conflicts of interest
S21 | Destek | Funding` }
].map(g => ({ ...g, items: g.items.trim().split('\n').map(l => { const [n, tr, en] = l.split(' | '); return { n, tr, en }; }) }));
