// Tuşe - dersler. Yalnızca veri: anlatım, klavyede gösterim, çalınacak örnek, görev ve sorular.
// Gösterimi app-tuse.js yapar; tests/ders.test.mjs her notanın adını ve yerini denetler.
import * as C from './app-tuse-core.js?v=1.6';

const at = (string, fret, cls = 'scale', text = null) => {
  const pc = C.mod(C.midiAt(string, fret));
  return { string, fret, cls, text: text ?? C.SHARPS[pc] };
};
const cells = (list) => list.map(([string, fret]) => ({ string, fret }));
const ev = (t, string, fret, dur = 1) => ({ t, dur, string, fret, midi: C.midiAt(string, fret) });

const scaleOf = (root, id) => C.buildScale(root, id);
const region = (root, id, i) => C.buildRegions(scaleOf(root, id))[i];
const regionMarks = (r, extra = () => null) => r.notes.map((n) => ({ string: n.string, fret: n.fret, cls: extra(n) || n.role, text: n.name }));
const band = (r) => [r.lo, r.hi];

// Açık akor şekilleri: 6. telden 1. tele, null = çalınmaz
const SHAPES = {
  Em: [0, 2, 2, 0, 0, 0], E: [0, 2, 2, 1, 0, 0], C: [null, 3, 2, 0, 1, 0], G: [3, 2, 0, 0, 0, 3], D: [null, null, 0, 2, 3, 2], B7: [null, 2, 1, 2, 0, 2],
};
const shapeNotes = (name) => SHAPES[name].map((f, i) => (f === null ? null : { string: 6 - i, fret: f })).filter(Boolean);
export function shapeMarks(name) {
  const c = C.parseChord(name);
  return shapeNotes(name).map((n) => {
    const i = c.tones.findIndex((t) => t.pc === C.mod(C.midiAt(n.string, n.fret)));
    return { ...n, cls: i === 0 ? 'root' : i === 1 ? 'chord' : 'scale', text: c.tones[i].name };
  });
}
const strum = (name, t, dur = 3) => shapeNotes(name).map((n, k) => ({ ...ev(t + k * 0.05, n.string, n.fret, dur), vel: 0.32, quiet: k > 0 }));
const arpeggio = (name, t = 0) => shapeNotes(name).map((n, k) => ev(t + k * 0.75, n.string, n.fret, 2));

const Em0 = region(4, 'minpent', 0);
const Em1 = region(4, 'minpent', 1);
const Em2 = region(4, 'minpent', 2);
const Am5 = C.buildRegions(scaleOf(9, 'minpent')).find((r) => r.lo === 5);
const EmNat = region(4, 'minor', 0);
const EmHar = region(4, 'harmonic', 0);
const key = (n) => `${n.string}:${n.fret}`;
const shared = Em0.notes.filter((n) => Em1.notes.some((m) => key(m) === key(n)));
const upDown = (r) => C.patternEvents(r.notes, 'line');
const onlyUp = (r, t0 = 0) => r.notes.map((n, i) => ev(t0 + i * 0.5, n.string, n.fret, i === r.notes.length - 1 ? 2 : 0.5));

const chords = (text) => C.parseProgression(text).chords;
const back = (text) => C.accompaniment(chords(text), 4).map((e) => ({ ...e, bus: 'back' }));
// Akor akor sahne: aynı bölge, değişen duraklar
const scenes = (text, r, scale, only = null) => chords(text).map((c, i) => {
  const hot = (n) => (only ? key(n) === `${only[i][0]}:${only[i][1]}` : c.pcs.has(C.mod(n.midi)));
  return { name: c.name, band: band(r), marks: r.notes.map((n) => ({ string: n.string, fret: n.fret, cls: hot(n) ? 'target' : 'scale', text: n.name })) };
});

const naturals = (string, to = 12) => {
  const out = [];
  for (let f = 0; f <= to; f++) if (C.NATURAL_PCS.has(C.mod(C.midiAt(string, f)))) out.push([string, f]);
  return out;
};
const melody = [
  ev(0, 3, 0, 1), ev(1, 3, 2, 0.5), ev(1.5, 2, 0, 2.5),
  ev(4, 3, 0, 1), ev(5, 3, 2, 0.5), ev(5.5, 3, 0, 2.5),
  ev(8, 2, 0, 1), ev(9, 2, 3, 0.5), ev(9.5, 2, 0, 2.5),
  ev(12, 3, 2, 1), ev(13, 3, 0, 0.5), ev(13.5, 3, 2, 2.5),
  ev(16, 4, 2, 4),
];
const thumb = [ev(0, 6, 0, 4), ev(4, 5, 3, 4), ev(8, 6, 3, 4), ev(12, 4, 0, 4), ev(16, 6, 0, 4)];

export const LESSONS = [
  {
    id: 'akor', title: 'Bildiğin akorun içinde ne var?', sub: 'Em akorundan üç notaya isim ver', steps: [
      {
        say: ['Parmakların hazır, eksik olan yalnızca isimler. O yüzden sıfırdan değil, bildiğin yerden başlıyoruz: açık **Em** akoru.', 'Akoru bas, telleri tek tek çal. Altı tel çınlıyor ama aslında üç farklı nota var: **E**, **G** ve **B**. Geri kalanı aynı notaların tekrarı.'],
        marks: shapeMarks('Em'), play: { bpm: 90, events: arpeggio('Em') },
      },
      {
        say: ['Üçünün de bir görevi var. **E** kök: akorun evi, adını veren nota. **B** beşli: gövdeyi doldurur. **G** ise üçlü: akorun hüzünlü mü neşeli mi olduğunu o söyler.', 'Dene: 3. telin boş G\'sini 1. perdeye, **G♯**\'ye çıkar. Tek nota bir perde oynadı, Em gitti, E majör geldi.'],
        marks: shapeMarks('E'), play: { bpm: 80, events: [...strum('Em', 0), ...strum('E', 4)] },
      },
      {
        say: ['Şimdi sıra sende. Em akorunda parmağının ya da boş telin verdiği bütün **E**\'lere dokun. Üç tane var.'],
        marks: shapeMarks('Em').map((m) => ({ ...m, cls: 'plain', text: '' })),
        task: { cells: cells([[6, 0], [4, 2], [1, 0]]), done: 'Tamam. Üç E\'nin yerini saymadan buldun; 4. telin 2. perdesi artık senin için "Em\'deki parmak" değil, E.', miss: 'O E değil. İpucu: iki E boş telde.' },
      },
      {
        say: ['Bütün dersler böyle gidecek: elinin zaten bildiği bir şekle isim vereceğiz, sonra o isimden yeni yerlere yürüyeceğiz.'],
        marks: shapeMarks('Em'),
        quiz: { ask: 'Akorun minör mü majör mü olduğunu hangi nota belirler?', options: ['Kök (E)', 'Üçlü (G)', 'Beşli (B)'], right: 1, why: 'Üçlü. Kök ve beşli Em\'de de E\'de de aynıdır; yalnızca G ile G♯ değişir.' },
      },
    ],
  },
  {
    id: 'isaret', title: 'Saymayı bırak: işaret perdeleri', sub: '6. ve 5. telde notayı bir bakışta bul', steps: [
      {
        say: ['Notaları eşikten sayarak bulabiliyorsun. Doğru ama yavaş; solo seni beklemez.', 'Önce klavyenin tek kuralı: komşu notaların arası iki perdedir. İki yer dışında: **E ile F** ve **B ile C** yan yanadır. 6. telde bunu gör.'],
        marks: naturals(6).map(([s, f]) => at(s, f, ['E', 'F', 'B', 'C'].includes(C.SHARPS[C.mod(C.midiAt(s, f))]) ? 'chord' : 'scale')), play: { bpm: 100, events: naturals(6).map(([s, f], i) => ev(i * 0.75, s, f, 0.75)) },
      },
      {
        say: ['Şimdi eşikten saymak yerine işaret dikelim. 6. telde: boş **E**, 5. perde **A**, 7. perde **B**, 12. perde yeniden **E**.', 'İki işareti de elin zaten biliyor: F bare 1. perdede, açık G akorunun bası 3. perdede. Bir nota ararken en yakın işarete bak, oradan bir iki adım at.'],
        marks: [at(6, 0, 'root'), at(6, 1, 'chord'), at(6, 3, 'chord'), at(6, 5, 'root'), at(6, 7, 'root'), at(6, 12, 'root')],
      },
      {
        say: ['6. telde **C** nerede? Saymadan. En yakın işaret 7. perdedeki B; B ile C\'nin arası neydi?'],
        marks: [at(6, 5, 'scale'), at(6, 7, 'scale')],
        task: { cells: cells([[6, 8]]), done: 'Evet, 8. perde. B\'nin hemen yanı.', miss: 'Yakın. B 7. perdede, C onun bitişiğinde.' },
      },
      {
        say: ['5. telin işaretleri: boş **A**, 3. perde **C** (açık C akorunun bası), 5. perde **D**, 7. perde **E**, 12. perde yine **A**.', 'Bu telde **F**\'yi bul. E\'nin yanında olduğunu biliyorsun.'],
        marks: [at(5, 0), at(5, 3), at(5, 5), at(5, 7), at(5, 12)],
        task: { cells: cells([[5, 8]]), done: 'Doğru: 5. telin 8. perdesi F.', miss: 'E 7. perdede. F ona bitişik.' },
      },
      {
        say: ['Burası okuyarak değil tekrarla öğrenilir. Notalar ekranında günde üç dakika yeter. Sıra şu: 6. tel, 5. tel, 4, 3, 2. Bir telin noktaları yeşile dönmeden ötekine geçme.', 'Neden 6 ve 5 önce? Çünkü gelecek derste öteki telleri bu ikisinden türeteceğiz.'],
        marks: naturals(6).concat(naturals(5)).map(([s, f]) => at(s, f)),
        go: { label: '6. teli Notalar ekranında çalış', hash: '#notalar', set: { step: 's6', ask: 'name' } },
      },
    ],
  },
  {
    id: 'oktav', title: 'Oktav: bir notadan üç nota çıkar', sub: 'İki teli bilen, klavyenin tamamını bulur', steps: [
      {
        say: ['Bir notanın **oktavı**, aynı adı taşıyan tiz kardeşidir. Klavyede hep aynı şekilde durur.', '6. ya da 5. teldeysen: **iki tel ince, iki perde ileri**. G\'den G\'ye, C\'den C\'ye.'],
        marks: [at(6, 3, 'root'), at(4, 5, 'root'), at(5, 3, 'chord'), at(3, 5, 'chord')], links: [[[6, 3], [4, 5]], [[5, 3], [3, 5]]],
        play: { bpm: 80, events: [ev(0, 6, 3), ev(1, 4, 5, 2), ev(3.5, 5, 3), ev(4.5, 3, 5, 2)] },
      },
      {
        say: ['4. ya da 3. telden başlarsan bir perde fazla: **iki tel ince, üç perde ileri**.', 'Suçlu B teli. Bütün komşu tellerin arası beş perde, yalnızca G ile B\'nin arası dört. B teline uzanan her şekil bir perde kayar. Bunu bir kez anlarsan klavyenin bütün tuhaflıkları açıklanır.'],
        marks: [at(4, 5, 'root'), at(2, 8, 'root'), at(3, 5, 'chord'), at(1, 8, 'chord')], links: [[[4, 5], [2, 8]], [[3, 5], [1, 8]]],
        play: { bpm: 80, events: [ev(0, 4, 5), ev(1, 2, 8, 2), ev(3.5, 3, 5), ev(4.5, 1, 8, 2)] },
      },
      {
        say: ['Oktavı geride de arayabilirsin: 6. telden 3. tele üç perde geri, 5. telden 2. tele iki perde geri, 4. telden 1. tele iki perde geri.', 'Bunları da elin biliyor. Açık G akorunda 6. telin 3. perdesi ile boş 3. tel; açık C akorunda 5. telin 3. perdesi ile 2. telin 1. perdesi. İkisi de oktav.'],
        marks: [at(6, 3, 'root'), at(3, 0, 'root'), at(5, 3, 'chord'), at(2, 1, 'chord'), at(4, 7, 'scale'), at(1, 5, 'scale')], links: [[[6, 3], [3, 0]], [[5, 3], [2, 1]], [[4, 7], [1, 5]]],
        play: { bpm: 80, events: [ev(0, 6, 3), ev(1, 3, 0, 2), ev(3.5, 5, 3), ev(4.5, 2, 1, 2), ev(7, 4, 7), ev(8, 1, 5, 2)] },
      },
      {
        say: ['Sıra sende. 6. telin 5. perdesi **A**. Oktavını iki yerde bul: biri ileride, biri geride.'],
        marks: [at(6, 5, 'root')],
        task: { cells: cells([[4, 7], [3, 2]]), done: 'İkisi de doğru: 4. tel 7. perde ve 3. tel 2. perde. Bir şey fark ettin mi? İkisi birbirinin aynısı gibi duyuluyor. Sonraki ders bunun üzerine.', miss: 'İleri: iki tel ince, iki perde ileri. Geri: üç tel ince, üç perde geri.' },
      },
    ],
  },
  {
    id: 'aynises', title: 'Aynı ses, başka tel', sub: 'Bir sesin klavyedeki öteki adresleri', steps: [
      {
        say: ['Az önce A\'yı iki yerde buldun. Bunlar yalnızca aynı adı taşımıyor, **aynı ses**. Piyanoda her ses tek tuştadır; gitarda üç dört adresi olabilir. Gitarın zorluğu da güzelliği de burada.'],
        marks: [at(4, 7, 'root'), at(3, 2, 'root')], links: [[[4, 7], [3, 2]]], play: { bpm: 80, events: [ev(0, 4, 7, 2), ev(2, 3, 2, 2)] },
      },
      {
        say: ['Kuralı yıllardır kullanıyorsun: gitarı böyle akort ediyorsun. Kalın telin 5. perdesi, yanındaki boş telle aynı sestir. Yalnızca 3. telde 4. perde.', 'Kural şu: **bir kalın tele geçince beş perde ileri**. Tek istisna 2. telden 3. tele: dört perde.'],
        marks: [at(6, 5), at(5, 0), at(5, 5), at(4, 0), at(4, 5), at(3, 0), at(3, 4, 'chord'), at(2, 0, 'chord'), at(2, 5), at(1, 0)],
        links: [[[6, 5], [5, 0]], [[5, 5], [4, 0]], [[4, 5], [3, 0]], [[3, 4], [2, 0]], [[2, 5], [1, 0]]],
      },
      {
        say: ['Boş 1. teldeki **E**\'nin öteki adresleri: 2. tel 5, 3. tel 9, 4. tel 14. perde.', 'Kendi gitarında çal ve dinle: ses aynı, **renk** farklı. Boş tel parlak, 9. perdedeki daha koyu ve yuvarlak. Bir klasik parçanın tab\'ı tiz bir notayı niye 3. telden ister, cevabı bu. Uygulamanın sesi bu rengi veremez, gitarın verir.'],
        marks: [at(1, 0, 'root'), at(2, 5, 'root'), at(3, 9, 'root'), at(4, 14, 'root')], links: [[[1, 0], [2, 5]], [[2, 5], [3, 9]], [[3, 9], [4, 14]]],
      },
      {
        say: ['1. telin 3. perdesi **G**. Aynı sesi 2. ve 3. telde bul.'],
        marks: [at(1, 3, 'root')],
        task: { cells: cells([[2, 8], [3, 12]]), done: 'Tamam: 2. tel 8, 3. tel 12. perde. Aynı G, üç adres.', miss: '2. tele geçerken beş perde, 3. tele geçerken dört perde daha ileri.' },
      },
      {
        say: ['Soloda neye yarar? Elin 5. perdedeyken bir ses için klavyenin başına koşmazsın; aynı ses elinin altındadır. Solo çalan biri klavyede sesin peşinden değil, sesin **en yakın adresine** gider.'],
        marks: [at(2, 3, 'root')],
        quiz: { ask: '2. telin 3. perdesindeki D, 3. telde kaçıncı perdededir?', options: ['5. perde', '7. perde', '8. perde'], right: 1, why: '2. telden 3. tele dört perde: 3 + 4 = 7.' },
      },
    ],
  },
  {
    id: 'pentatonik', title: 'Beş nota yeter', sub: 'E minör pentatonik, Em akorundan doğar', steps: [
      {
        say: ['Em akorunun üç notasını biliyorsun: E, G, B. Aralarına iki nota koy: **A** ve **D**. Oldu sana **E minör pentatonik**.', 'Neden soloya bununla başlanır? Çünkü içinde birbirine sürten bitişik iki nota yok. Minör bir şarkının üstünde neresine bassan ayakta durur.'],
        marks: regionMarks(Em0), band: band(Em0), play: { bpm: 90, events: upDown(Em0) },
      },
      {
        say: ['Koyu noktalar akorun, açık noktalar eklenenler. Gam dediğin şey, akorun boşluklarını doldurmaktan ibaret. Akorda dinlenir, aradakilerden geçersin.', 'Şimdi kalın telden inceye bütün notaları çal ya da dokun. Acele yok; her birinin adını içinden söyle.'],
        marks: Em0.notes.map((n) => at(n.string, n.fret, 'plain', '')), band: band(Em0),
        task: { cells: Em0.notes.map(({ string, fret }) => ({ string, fret })), done: 'On iki nota, bir el pozisyonu. Bu senin ilk bölgen.', miss: 'Orası gamın dışında. Her telde yalnızca iki nota var.' },
      },
      {
        say: ['Bundan sonra gamı hep aynı yerden, hep yukarı çalma; parmak ezberler, kulak uyur. Üç yol dene: üçerli gruplar, atlamalı gidiş ve ortadan başlamak.', 'Bir ölçü koyalım: Gam ekranında "Gizle ve bul" ile notaları kapat. Bölgeyi en çok iki yanlışla tamamladığında o bölge sende demektir.'],
        marks: regionMarks(Em0), band: band(Em0), play: { bpm: 80, events: C.patternEvents(Em0.notes, 'threes') },
        go: { label: 'Bu bölgeyi Gam ekranında çalış', hash: '#gam', set: { root: 4, scale: 'minpent', region: 0, line: 0 } },
      },
    ],
  },
  {
    id: 'kopru', title: 'Bölgeler ve köprüler', sub: 'Klavyede bir yerden ötekine nasıl geçilir?', steps: [
      {
        say: ['Klavyede beş ayrı gam yok, **tek bir** E minör pentatonik var; sen ona beş pencereden bakıyorsun.', 'Pencereler üst üste biner. Bir bölgenin sağ kenarı, sonrakinin sol kenarıdır. Koyu noktalar ilk iki bölgenin ortak notaları.'],
        marks: [...Em0.notes, ...Em1.notes.filter((n) => !shared.some((m) => key(m) === key(n)))].map((n) => at(n.string, n.fret, shared.some((m) => key(m) === key(n)) ? 'target' : 'scale')), band: [Em0.lo, Em1.hi],
      },
      {
        say: ['Ortak notalar senin **köprülerin**. Hepsine dokun: her telde bir tane var.'],
        marks: [...Em0.notes, ...Em1.notes].map((n) => at(n.string, n.fret, 'plain', '')), band: [Em0.lo, Em1.hi],
        task: { cells: shared.map(({ string, fret }) => ({ string, fret })), done: 'Altı köprü. Hangisinin üstündeysen iki bölgedesin demektir.', miss: 'O nota yalnızca bir bölgede. İki bölgenin buluştuğu 2. ve 3. perdelere bak.' },
      },
      {
        say: ['Geçişin kendisi basit: köprüye bas, **parmağı kaldırmadan aynı telde kay**. Dinle: 1. telde 3. perdeden 5. perdeye kayıyor, sonra yeni bölgeden iniyor.', 'Soloda en çok 1., 2. ve 3. teldeki köprüler işine yarar.'],
        marks: [...Em0.notes, ...Em1.notes].map((n) => at(n.string, n.fret, 'scale')).concat([at(1, 3, 'target'), at(1, 5, 'target')]), band: [Em0.lo, Em1.hi], links: [[[1, 3], [1, 5]]],
        play: { bpm: 84, tab: true, events: [ev(0, 2, 0, 0.5), ev(0.5, 2, 3, 0.5), ev(1, 1, 0, 0.5), ev(1.5, 1, 3, 0.5), ev(2, 1, 5, 1.5), ev(3.5, 2, 5, 0.5), ev(4, 2, 3, 0.5), ev(4.5, 3, 4, 0.5), ev(5, 3, 2, 0.5), ev(5.5, 4, 5, 0.5), ev(6, 4, 2, 2)] },
      },
      {
        say: ['Peki ne zaman geçmeli? Üç doğru an var: uzun bir notada, akor değişirken ve sustuğunda. Cümlenin ortasında yer değiştirme; konuşurken kelimenin ortasında nefes almak gibi olur.', 'Kaybolmamak için de tek şey: her bölgede evin, yani **kökün** yerini bil. 4–8. perde bölgesindeki iki E\'yi bul.'],
        marks: Em2.notes.map((n) => at(n.string, n.fret, 'plain', '')), band: band(Em2),
        task: { cells: Em2.notes.filter((n) => n.role === 'root').map(({ string, fret }) => ({ string, fret })), done: 'Doğru: 5. tel 7 ve 2. tel 5. perde. Bu bölgede yolunu kaybedersen buraya dön.', miss: 'E değil. 5. telin 7. perdesi bir işaret noktasıydı; ötekisi boş 1. telin 2. teldeki adresi.' },
      },
    ],
  },
  {
    id: 'kaydir', title: 'Şekli kaydır, tonu değiştir', sub: 'Bir gamı öğrenen on iki gam bilir', steps: [
      {
        say: ['Bu dersin kârı büyük. E minörün açık pozisyondaki şeklini al, beş perde ileri kaydır: **A minör pentatonik**. Boş tellerin işini işaret parmağın görür, gerisi aynı şekil.', 'F bare ile E akoru arasındaki ilişkinin aynısı.'],
        marks: regionMarks(Am5), band: band(Am5), play: { bpm: 100, events: [...onlyUp(Em0), ...onlyUp(Am5, 8)] },
      },
      {
        say: ['Kural tek cümle: **6. telde kökü bul, şekli oraya oturt.** 6. telin notalarını bu yüzden önce öğrendin.', 'Kök G ise 3. perde, A ise 5, B ise 7, C ise 8, D ise 10.'],
        marks: [at(6, 0, 'root'), at(6, 3, 'root'), at(6, 5, 'root'), at(6, 7, 'root'), at(6, 8, 'root'), at(6, 10, 'root')],
      },
      {
        say: ['Şarkı **D minör**. Şekli nereye oturtursun? 6. telde kökü göster.'],
        marks: [],
        task: { cells: cells([[6, 10]]), done: '10. perde. Şekli oraya koy, D minör çalıyorsun.', miss: 'O D değil. 12. perdede E var; D onun iki perde gerisinde.' },
      },
      {
        say: ['Bir iyilik daha: şarkıcı "bana biraz tiz gelsin" der ve akorları iki perde yukarı alırsanız, sen de şekli iki perde kaydırırsın. Yeni bir şey öğrenmezsin.'],
        marks: regionMarks(Am5), band: band(Am5),
        quiz: { ask: 'A minörde 5. perdede çalıyorsun. Şarkı B minöre alındı. Şekil hangi perdeden başlar?', options: ['6. perde', '7. perde', '8. perde'], right: 1, why: 'A ile B\'nin arası iki perde: 5 + 2 = 7.' },
      },
    ],
  },
  {
    id: 'ton', title: 'Bu şarkının evi neresi?', sub: 'Akorlara bakıp hangi gamı çalacağını bul', steps: [
      {
        say: ['Önünde bir şarkı var, yalnızca akorlarını biliyorsun. İlk soru: **ev neresi?** Şarkı çoğu zaman evde başlar, neredeyse her zaman evde biter.', 'Dinle: Em C G D. Dördüncü akorda havada kalıyorsun, kulağın Em\'ye dönmek istiyor. Son Em gelince "tamam" diyorsun. Ev orası.'],
        marks: shapeMarks('Em'), play: { bpm: 84, scenes: ['Em', 'C', 'G', 'D', 'Em'].map((n) => ({ name: n, marks: shapeMarks(n) })), events: back('Em C G D Em') },
      },
      {
        say: ['Her evin bir **ailesi** var. E minörün ailesi: Em, G, Am, Bm, C, D. Altısı da aynı yedi notadan kurulur.', 'Sorduğun sorunun ilk cevabı bu: şarkının akorları aynı ailedense **gam değiştirmezsin**. Em\'de de C\'de de D\'de de aynı haritanın üstündesin.'],
        marks: regionMarks(EmNat), band: band(EmNat), play: { bpm: 100, events: upDown(EmNat) },
      },
      {
        say: ['Aileyi klavyede de görebilirsin. Majör bir evin en yakın iki akrabası hep aynı yerde durur: evden **bir tel ince, aynı perde** dördüncü akor; onun **iki perde ilerisi** beşinci akor.', 'G evindeysen: 6. tel 3 G, 5. tel 3 C, 5. tel 5 D. Yüzlerce şarkı bu üç noktadır. Şekli kaydırırsan başka tondaki yüzlerce şarkı.'],
        marks: [at(6, 3, 'root'), at(5, 3, 'chord'), at(5, 5, 'chord')], links: [[[6, 3], [5, 3]], [[5, 3], [5, 5]]],
        play: { bpm: 90, scenes: ['G', 'C', 'D', 'G'].map((n) => ({ name: n, marks: shapeMarks(n) })), events: back('G C D G') },
      },
      {
        say: ['Bir de ikizler var: **G majör ile E minör** aynı notaları kullanır, yalnızca evleri farklıdır. Şarkı G\'de bitiyorsa aynı noktalarda gezer ama G\'de durursun; Em\'de bitiyorsa E\'de.', 'Bulması kolay: majör kökten üç perde geri git, minör ikizi oradadır.'],
        marks: Em0.notes.map((n) => at(n.string, n.fret, n.name === 'G' ? 'target' : n.name === 'E' ? 'root' : 'scale')), band: band(Em0),
        quiz: { ask: 'Şarkı Am F C G diye dönüyor ve Am ile bitiyor. Üstüne ne çalarsın?', options: ['F majör pentatonik', 'A minör pentatonik', 'G majör pentatonik'], right: 1, why: 'Ev Am. Dört akor da A minörün ailesinden, baştan sona A minör pentatonik yeter.' },
      },
      {
        say: ['Emin olamadığında akorları Solo ekranına yaz; uygulama evi bulur ve gamı önerir. Ama önce kendin tahmin et, sonra bak. Birkaç şarkıdan sonra sormana gerek kalmaz.'],
        marks: regionMarks(Em0), band: band(Em0),
        go: { label: 'Kendi şarkının akorlarını yaz', hash: '#solo', set: {} },
      },
    ],
  },
  {
    id: 'hedef', title: 'Akor değişince ne yaparım?', sub: 'Harita aynı kalır, durak değişir', steps: [
      {
        say: ['Geçişlerin sırrı burada. Akor değişti; gam da mı değişecek? Hayır. **Harita aynı, durak değişti.**', 'Durak, o anki akorun sesleridir. Dinlerken klavyeye bak: Em, C, G, D geldikçe başka noktalar koyulaşıyor, ama gamın noktaları hep aynı yerde.'],
        play: { bpm: 80, scenes: scenes('Em C G D', Em0), events: back('Em C G D') },
      },
      {
        say: ['Her akorda uzağa, köke koşma. **En yakın durağa** git. Bak, tek telde dört akor: Em\'de B, C\'de C, G\'de D, D\'de yine D.', 'Elin neredeyse kımıldamıyor ama dinleyen "akorları takip ediyor" diyor. Uzun notalarla böyle yürümek, hızlı çalmaktan çok daha soloya benzer.'],
        play: { bpm: 80, scenes: scenes('Em C G D', EmNat, null, [[2, 0], [2, 1], [2, 3], [2, 3]]), events: [...back('Em C G D'), ev(0, 2, 0, 3.8), ev(4, 2, 1, 3.8), ev(8, 2, 3, 3.8), ev(12, 2, 3, 3.8)] },
      },
      {
        say: ['Dene. **C** akoru çalıyor: C, E ve G. Bölgenin içindeki duraklardan herhangi birine bas.'],
        marks: regionMarks(Em0, () => 'scale'), band: band(Em0), play: { bpm: 90, events: back('C') },
        task: { any: true, cells: Em0.notes.filter((n) => ['E', 'G'].includes(n.name)).map(({ string, fret }) => ({ string, fret })), done: 'Oturdu. E ve G, hem gamda hem C akorunda.', miss: 'Bu nota gamda var ama C akorunda yok; geçerken güzel, dururken havada kalır. E ya da G\'ye bas.' },
      },
      {
        say: ['Şimdi **D** akoru: D, F♯ ve A. F♯ pentatonikte yok, sorun değil; ikisi yeter.'],
        marks: regionMarks(Em0, () => 'scale'), band: band(Em0), play: { bpm: 90, events: back('D') },
        task: { any: true, cells: Em0.notes.filter((n) => ['D', 'A'].includes(n.name)).map(({ string, fret }) => ({ string, fret })), done: 'Güzel. Demek ki eklediğimiz iki nota, A ve D, tam da D akorunda parlıyor.', miss: 'Bu nota D akorunun içinde değil. A ya da D ara.' },
      },
      {
        say: ['Son parça **geliş**: durağa ışınlanma, yürü. Akor değişmeden hemen önce iki üç komşu nota çal, yeni akorun ilk vuruşunda durağa bas.', 'Tab\'da altı çizili sayılar duraklar, ötekiler geliş. Bütün iyi sololarda bu iskeleti bulursun.'],
        play: { bpm: 80, tab: true, scenes: scenes('Em C G D', Em0), events: [...back('Em C G D'), ...C.makeLick({ chords: chords('Em C G D'), region: Em0, beats: 4, density: 'few', seed: 4 }).map((e) => ({ ...e, mark: e.target }))] },
        go: { label: 'Solo ekranında dene', hash: '#solo', set: { song: 'Em C G D', soloScale: 'minpent', soloRegion: 0, demo: 'on', density: 'few', beats: 4 } },
      },
    ],
  },
  {
    id: 'degisim', title: 'Gam gerçekten ne zaman değişir?', sub: 'Misafir akor, yeni ev ve renk', steps: [
      {
        say: ['Çoğu şarkıda gam hiç değişmez. Değişiyorsa üç sebepten biridir: aileden olmayan bir **misafir akor** gelmiştir, şarkı **başka eve** taşınmıştır ya da sen **renk** katmak istiyorsundur.', 'En sık gelen misafir E minörde **B7**. İçinde D♯ var; oysa E minörde D var.'],
        marks: shapeMarks('B7'), play: { bpm: 84, scenes: ['Em', 'Am', 'B7', 'Em'].map((n) => ({ name: n, marks: SHAPES[n] ? shapeMarks(n) : [[5, 0], [4, 2], [3, 2], [2, 1], [1, 0]].map(([s, f]) => at(s, f, s === 5 || s === 3 ? 'root' : 'scale')) })), events: back('Em Am B7 Em') },
      },
      {
        say: ['Yapacağın iş küçük: yalnızca o ölçüde **D yerine D♯** bas. Bu haritanın adı armonik minör. Klasik gitar parçalarında bu sesi defalarca çaldın.', 'D♯ rahat durmaz, bir perde yukarıdaki E\'ye gitmek ister. B7\'de D♯\'ye bas, Em gelince E\'ye çöz. Dinle.'],
        play: { bpm: 76, tab: true, scenes: [
          { name: 'B7', band: band(EmHar), marks: EmHar.notes.map((n) => at(n.string, n.fret, n.name === 'D♯' ? 'target' : 'scale')) },
          { name: 'Em', band: band(EmHar), marks: EmHar.notes.map((n) => at(n.string, n.fret, n.name === 'E' ? 'target' : 'scale')) },
        ], events: [...back('B7 Em'), ev(0, 2, 0, 1), ev(1, 2, 1, 1), ev(2, 2, 4, 2), ev(4, 1, 0, 3.5)] },
      },
      {
        say: ['İkinci sebep: şarkı taşınır. Nakarat bir anda başka bir ailenin akorlarına geçerse yeni evi bul ve **şekli oraya kaydır**. Haritayı değiştirmiyorsun, adresi değiştiriyorsun.', 'Örnek: kıta E minör, nakarat A minör. Açık pozisyondan 5. perdeye geçersin, parmakların aynı şekli basar.'],
        marks: [...Em0.notes.map((n) => at(n.string, n.fret, n.role === 'root' ? 'root' : 'scale')), ...Am5.notes.map((n) => at(n.string, n.fret, n.role === 'root' ? 'root' : 'scale'))], links: [[[6, 0], [6, 5]]],
      },
      {
        say: ['Üçüncü sebep keyfi: renk. Pentatonik iskelettir. Doğal minörün F♯ ve C\'si onu daha şarkılı yapar, blues notası B♭ daha kirli. Önce iskeletle rahat ol, rengi sonra kat.', 'Aynı bölgede doğal minörü dinle: içi boş noktalar eklenen iki nota.'],
        marks: regionMarks(EmNat), band: band(EmNat), play: { bpm: 90, events: upDown(EmNat) },
        quiz: { ask: 'Em Am B7 Em çalınıyor. D♯\'yi hangi akorda basarsın?', options: ['Em', 'Am', 'B7'], right: 2, why: 'D♯ B7\'nin içindedir. Em ve Am\'de gamın kendi notası D kalır.' },
      },
    ],
  },
  {
    id: 'solo', title: 'İlk solon', sub: 'Az nota, tekrar ve sus', steps: [
      {
        say: ['Solo hızlı çalmak değil, konuşmaktır. Dört kural: bir **durakta** başla, **kısa** söyle, **sus**, söylediğini **tekrar et**.', 'Dinle: ritim her ölçüde aynı, uzun kısa uzun. Yalnızca notalar akora göre kayıyor. Kulak buna cümle der.'],
        play: { bpm: 80, tab: true, scenes: scenes('Em C G D Em', Em0), events: [...back('Em C G D Em'), ...melody.map((e) => ({ ...e, mark: e.t % 4 === 0 }))] },
      },
      {
        say: ['Senin bir üstünlüğün var: klasik gitaristsin. Pena kullanan biri ya akor çalar ya solo; sen **ikisini birden** çalabilirsin. Başparmak akorun basını tutsun, parmaklar melodiyi üst tellerde söylesin.', 'Aynı melodi, bu kez tek gitarla. Tab\'dan çal.'],
        marks: regionMarks(Em0), band: band(Em0), play: { bpm: 72, tab: true, events: [...thumb, ...melody].sort((a, b) => a.t - b.t || b.string - a.string) },
      },
      {
        say: ['Şimdi sıra sende. Solo ekranında "Sırayla" seçili: bir tur uygulama çalar, bir tur altyapı boş kalır, o tur senin. Duyduğunu tekrar etmeye çalış; tıpatıp olmasın, benzesin.', 'İlk hafta tek kural koy: **ölçü başına en çok üç nota**. Şarkı söylerken de yalnızca sözün sustuğu yerlere çal.'],
        marks: regionMarks(Em0), band: band(Em0),
        go: { label: 'Sırayla çalalım', hash: '#solo', set: { song: 'Em C G D', soloScale: 'minpent', soloRegion: 0, demo: 'turns', density: 'few', beats: 4 } },
      },
      {
        say: ['Buradan sonrası tekrar. Önce ikinci bölgeyi aç, köprülerden geçerek çal. Sonra doğal minörün iki notasını ekle. Sonra kendi şarkını yaz.', 'Derslere geri dönmekten çekinme; aynı ders üç hafta sonra başka bir şey anlatır.'],
        marks: [...Em0.notes, ...Em1.notes].map((n) => at(n.string, n.fret, shared.some((m) => key(m) === key(n)) ? 'target' : 'scale')), band: [Em0.lo, Em1.hi],
      },
    ],
  },
];

// Gamların öğrenme sırası. Bir bölge, "Gizle ve bul" en çok iki yanlışla bitince tamam sayılır.
export const SCALE_PATH = [
  { root: 4, id: 'minpent', why: 'Her şeyin iskeleti. En az iki bölgesi rahatlayınca ilerle.' },
  { root: 4, id: 'minor', why: 'Aynı bölgeler, iki yeni nota. Melodi buradan gelir.' },
  { root: 7, id: 'major', why: 'E minörün ikizi: aynı noktalar, ev G. Majör şarkılar için.' },
  { root: 4, id: 'harmonic', why: 'B7 geldiğinde. Klasik parçalardaki tanıdık ses.' },
  { root: 9, id: 'minpent', why: 'Aynı şekil, 5. perdede. Kaydırmayı oturtur.' },
];

// Bugün ne çalışsam? Üç kısa iş: nota, gam, solo. Kayıtlı ilerlemeye göre seçilir.
export function todayPlan({ stats = {}, cleared = {}, lessons = {} }) {
  const strings = C.STEPS.slice(0, 5);
  const open = strings.find((x) => C.quizCells(x).filter((c) => C.mastery(stats[C.cellKey(c)]) === 3).length < 6) || C.STEPS[5];
  const next = LESSONS.find((l) => !lessons[l.id]) || null;
  let scale = null;
  for (const [i, p] of SCALE_PATH.entries()) {
    const done = [0, 1, 2, 3, 4].filter((r) => cleared[`${p.root}:${p.id}:${r}`]);
    if (done.length < (i === 0 ? 2 : 1)) {
      scale = { ...p, region: [0, 1, 2, 3, 4].find((r) => !done.includes(r)) };
      break;
    }
  }
  if (!scale) {
    const p = SCALE_PATH.find((x) => [0, 1, 2, 3, 4].some((r) => !cleared[`${x.root}:${x.id}:${r}`])) || SCALE_PATH[0];
    scale = { ...p, region: [0, 1, 2, 3, 4].find((r) => !cleared[`${p.root}:${p.id}:${r}`]) ?? 0 };
  }
  return { lesson: next, step: open, scale };
}
