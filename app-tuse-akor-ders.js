// Tuşe - akor dersleri. Yalnızca veri; biçimi app-tuse-ders.js ile aynı. Sahnelerin süresi (beats) değişebilir.
import * as C from './app-tuse-core.js?v=1.6';
import { shapeOf, chordEvents } from './app-tuse-akor.js?v=1.6';

const marksOf = (v) => v.notes.map(({ string, fret, cls, name }) => ({ string, fret, cls, text: name }));
const at = (string, fret, cls = 'scale') => ({ string, fret, cls, text: C.SHARPS[C.mod(C.midiAt(string, fret))] });
// 'Am(add9) x02410 2' → iki vuruşluk sahne
const scene = (text) => {
  const [name, frets, beats] = text.split(' ');
  const v = shapeOf(name, frets);
  return { name: v && C.parseChord(name).name, v, beats: Number(beats) || 4, marks: marksOf(v) };
};
const marks = (text) => scene(text).marks;
const play = (texts, bpm = 84, melody = null) => {
  const scenes = texts.map(scene);
  let t = 0;
  const events = scenes.flatMap((x) => {
    const e = chordEvents(x.v, t, x.beats, melody ? { bus: 'back', loud: 0.9, pick: false } : {});
    t += x.beats;
    return e;
  });
  return { bpm, scenes, events: melody ? [...events, ...melody] : events };
};
const mel = (t, string, fret, dur) => ({ t, dur, string, fret, midi: C.midiAt(string, fret), vel: 0.95 });
export const MELODY = [[1, 0], [2, 1], [2, 0], [3, 2]].flatMap(([s, f], bar) => [mel(bar * 4, s, f, 1.5), mel(bar * 4 + 1.5, s, f, 0.5), mel(bar * 4 + 2, s, f, 2)]);

export const CHORD_LESSONS = [
  {
    id: 'ak-renk', title: 'Bir nota, başka bir duygu', sub: 'Bildiğin C ve Am\'ye tek parmakla renk ver', steps: [
      {
        say: ['C, F, G, Am: bunları biliyorsun, onlar şarkının iskeleti. Şarkıyı hüzünlü, canlı ya da öfkeli yapan şey çoğu zaman üstüne konan **tek bir nota**.', 'Dinle: C, Cmaj7, C6, Cadd9. Elin neredeyse yerinden kımıldamıyor ama hava her seferinde değişiyor. Turuncu nokta rengi veren nota.'],
        play: play(['C x32010', 'Cmaj7 x32000', 'C6 x32210', 'Cadd9 x32030']),
      },
      {
        say: ['Adlar korkutucu görünür, mantığı basit: kökten say. C 1, D 2, E 3, F 4, G 5, A 6, B 7. **C6** demek C akoruna A ekle, **Cmaj7** demek B ekle. Yediden sonra baştan sayılır: 9 yine D, 11 yine F, 13 yine A.', 'Tek tuzak düz **7**. O, maj7\'nin yarım ses altıdır: C7\'de B değil, B♭ var. Biri tatlı, öteki huzursuz; art arda dinle.'],
        play: play(['Cmaj7 x32000', 'C7 x32310', 'F xx3211']),
        quiz: { ask: 'Cadd9 akorunda C majöre eklenen nota hangisi?', options: ['A', 'B', 'D'], right: 2, why: 'C\'den say: 8 yine C, 9 da D. add9 "9. sesi ekle" demek.' },
      },
      {
        say: ['Şimdi Am. 3. teldeki parmağını iki perde ileri koy; ötekiler yerinde kalsın. Akorun adı **Am(add9)** oldu ve hüznü inceldi.', 'O yeni notanın yerine dokun.'],
        marks: marks('Am(add9) x02410').filter((m) => m.string !== 3), play: play(['Am x02210', 'Am(add9) x02410'], 76),
        task: { cells: [{ string: 3, fret: 4 }], done: 'Evet: 3. telin 4. perdesi, B. Am\'nin 9. sesi.', miss: '3. telde ara. Am\'de 2. perdedeydin, iki perde ileri.' },
      },
      {
        say: ['Bundan sonra her derste bir duygu var. Hepsinde aynı işi yapacağız: bildiğin akordan başla, bir notayı oynat, ne hissettirdiğini duy.', 'Renk ekranında kendi akorunu seçip bütün dokunuşları yan yana dinleyebilirsin.'],
        marks: marks('Am(add9) x02410'),
        go: { label: 'Renk ekranını aç', hash: '#akor', set: { cMode: 'renk', cRoot: 9, cMinor: true, cPick: 'madd9' } },
      },
    ],
  },
  {
    id: 'ak-huzun', title: 'Hüzün nerede saklanır?', sub: 'add9, sönen majör ve içeriden inen ses', steps: [
      {
        say: ['Minör akor zaten hüzünlü. Onu içe işleten şey, içinde birbirine **yarım ses sürtünen iki nota**. Am(add9)\'da B ile C, Em(add9)\'da F♯ ile G.', 'Vurarak değil, telleri tek tek çalarak dinle. Sürtünme ancak o zaman duyulur; klasik gitar bunun için biçilmiş.'],
        play: play(['Am x02210', 'Am(add9) x02410', 'Em 022000', 'Em(add9) 024000'], 72),
      },
      {
        say: ['İkinci yol: majörün ışığını söndür. **F, Fm, C**. Majör bir şarkıda dördüncü akoru yarım ölçülüğüne minör yap; pek çok şarkının iç çektiği yer burası.', 'Yaptığın iş tek telde: 3. telde A, sonra A♭, sonra G.'],
        play: play(['F xx3211', 'Fm xx3111', 'C x32010'], 72),
      },
      {
        say: ['O inişi kendin bas: 3. telde 2., 1. perde ve boş tel. Üç nota, bütün hikâye.'],
        marks: [at(4, 3), at(2, 1), at(1, 0)],
        task: { cells: [{ string: 3, fret: 2 }, { string: 3, fret: 1 }, { string: 3, fret: 0 }], done: 'İşte bu. Akorları unutsan bile bu üç notayı hatırla: A, A♭, G.', miss: 'Yalnızca 3. telde: 2. perde, 1. perde, boş.' },
      },
      {
        say: ['Üçüncü yol: akor yerinde dururken **içinden bir ses insin**. Am\'de iki ölçü beklemek yerine Am, Am(maj7), Am7, Am6 çal. İnen ses: A, G♯, G, F♯.', 'Şarkı Am\'de çakılıp kaldığında bunu dene. Am(maj7) tek başına tuhaf gelir; geçerken çok güzeldir.'],
        play: play(['Am x02210', 'Am(maj7) x02110', 'Am7 x02010', 'Am6 x04210'], 76),
        quiz: { ask: 'F\'den C\'ye dönerken içini çektirmek istiyorsun. Araya ne koyarsın?', options: ['Fm', 'G7', 'F6'], right: 0, why: 'Fm\'deki A♭, C akorunun G\'sine yarım ses iner. G7 de döndürür ama hüzünle değil, gerginlikle.' },
      },
    ],
  },
  {
    id: 'ak-canli', title: 'Akoru gülümset', sub: 'Tek parmakla hareket, add9, 6 ve 9', steps: [
      {
        say: ['Canlılığın yarısı aydınlık bir nota, yarısı **hareket**. D bas ve 1. telde tek parmağı oynat: 2, 3, 2, boş. D, Dsus4, D, Dsus2.', 'Akor değişmedi, şarkı kıpırdamaya başladı. Halk ve pop şarkılarında bunu sürekli duyarsın.'],
        play: play(['D xx0232 2', 'Dsus4 xx0233 2', 'D xx0232 2', 'Dsus2 xx0230 2'], 104),
      },
      {
        say: ['Aynı oyunu A akorunda sen kur. 2. telde A\'nın notası C♯, yani 2. perde. **Asus4** için bir perde ileri, **Asus2** için boş tel.', 'Üç yere de dokun.'],
        marks: marks('A x02220').filter((m) => m.string !== 2),
        task: { cells: [{ string: 2, fret: 2 }, { string: 2, fret: 3 }, { string: 2, fret: 0 }], done: 'Tamam: B, C♯, D. Parmağın gidip geldikçe akor nefes alır.', miss: 'Yalnızca 2. tel: 2. perde, 3. perde ve boş.' },
      },
      {
        say: ['Aydınlık nota için ilk bakacağın yer **add9**, sonra **6**. Add9 akoru parlatır, 6 ona güler yüz verir. Dinle: Gadd9, Cadd9, D, sonda G6.', 'Şarkının son akorunu 6 yapmak küçük bir göz kırpmadır.'],
        play: play(['Gadd9 3x0203', 'Cadd9 x32030', 'D xx0232', 'G6 320000'], 100),
      },
      {
        say: ['Oynak bir şey istiyorsan düz 7\'yi **9** yap. A9, D9, E9: blues bir anda yürümeye değil, dans etmeye başlar.', 'D9 kaydırılabilir bir şekildir. İki perde ilerisi E9.'],
        play: play(['A9 x02423', 'D9 x5455x', 'A9 x02423', 'E9 x7677x'], 108),
        quiz: { ask: 'Neşeli bir şarkı C ile bitiyor. Son akoru hangisiyle gülümsetirsin?', options: ['Cm', 'C6', 'C°7'], right: 1, why: 'C6 akora A ekler: hafif ve güler yüzlü. Ötekiler ışığı kapatır.' },
      },
    ],
  },
  {
    id: 'ak-havada', title: 'Cevabı geciktir', sub: 'sus2, sus4 ve 11', steps: [
      {
        say: ['Üçlü, akorun yüzüydü: hüzünlü mü neşeli mi, o söylerdi. **sus** akorda üçlü yoktur. Yüzü olmayan bir akor merak uyandırır.', 'Dinle: Asus4, Am, Asus2, Am. sus4 yukarıdan, sus2 aşağıdan aynı kapıya gelir.'],
        play: play(['Asus4 x02230', 'Am x02210', 'Asus2 x02200', 'Am x02210'], 80),
      },
      {
        say: ['Söz girmeden hemen önce işe yarar. E7 yerine önce **E7sus4**, sonra E7, sonra Am. Dinleyen bir vuruş daha bekler, ev daha tatlı gelir.', 'Parmak işi: 3. telin 2. perdesinden 1. perdesine.'],
        play: play(['E7sus4 020200 2', 'E7 020100 2', 'Am x02210'], 76),
      },
      {
        say: ['**11** korkutucu bir sayı ama 4\'ün üst kattaki hâlinden başka bir şey değil. Üstelik en kolayı elinin altında: hiçbir şeye basma, altı teli çal. Bu **Em11**.', 'Bir parmak koy, **Am11** olsun: 2. telin 1. perdesi. Geniş, sakin, biraz uzaklara bakan akorlar. Şarkının girişinde dene.'],
        play: play(['Em11 000000', 'Am11 x00010', 'Em11 000000', 'Cmaj7 x32000'], 76),
        quiz: { ask: 'sus4 akorunda hangi ses eksiktir?', options: ['Kök', 'Üçlü', 'Beşli'], right: 1, why: 'Üçlü kalkar, yerine 4 gelir. O yüzden ne majör ne minör duyulur.' },
      },
    ],
  },
  {
    id: 'ak-ofke', title: 'Gerginlik ve öfke', sub: '7, 7♭9, 7♯9 ve güç akoru', steps: [
      {
        say: ['Gerginliğin kaynağı E7\'nin içindeki iki nota: **G♯ ve D**. Birbirlerine rahat vermezler, ikisi de Am\'nin notalarına kaymak ister: G♯ A\'ya, D C\'ye.', 'Dozu artır: 1. telin 1. perdesine F ekle, **E7♭9** olsun. Şimdi Am\'ye varmak bir rahatlama.'],
        play: play(['E7 020100', 'E7♭9 020101', 'Am x02210'], 76),
      },
      {
        say: ['Öfke daha basit: süsü at. **Güç akorunda** üçlü yok, yalnızca kök ve beşli var. E5, G5, A5.', 'Avucunun kenarını köprüye hafifçe değdir ve başparmakla vur. Klasikte pizzicato dediğin şey, burada homurtu olur.'],
        play: play(['E5 022xxx 2', 'G5 355xxx 2', 'A5 577xxx 2', 'E5 022xxx 2'], 120),
      },
      {
        say: ['En hırçını **E7♯9**. Majör ve minör üçlü aynı akorda, dip dibe: G♯ ile G. Biri gülmek istiyor, öteki kavga.', 'Şeklin içinde bu iki notayı bul.'],
        marks: marks('E7♯9 x7678x').map((m) => ({ ...m, cls: 'plain', text: '' })), play: play(['E7 020100', 'E7♯9 x7678x'], 100),
        task: { cells: [{ string: 4, fret: 6 }, { string: 2, fret: 8 }], done: 'Buldun: 4. telde G♯, 2. telde G. Kök 5. telin 7. perdesinde; şekli kaydırırsan başka kökün 7♯9\'u olur.', miss: 'İpucu: G♯ 4. telde, G 2. telde.' },
      },
      {
        say: ['Bir öfke daha var, İspanyol usulü: bir perde yukarıdan inmek. **F\'den E\'ye**. Am, G, F, E dizisinin son adımı.', 'Orada yarım seslik bir düşüş var, bütün akor birden iner. Rasgueado ile çal, tanıdık gelecek.'],
        play: play(['Am x02210', 'G 320003', 'F 133211', 'E 022100'], 112),
        quiz: { ask: 'Am\'ye dönmeden önce dramı en çok artıran hangisi?', options: ['E7sus4', 'E7♭9', 'G6'], right: 1, why: 'E7♭9\'da G♯, D ve F birden çözülmek ister. sus4 bekletir ama germez.' },
      },
    ],
  },
  {
    id: 'ak-dim', title: 'Dim: iki akorun arasındaki basamak', sub: 'dim7 ve yarım dim nerede işe yarar?', steps: [
      {
        say: ['Dim akoru tek başına çalınca korku filmi gibi gelir. Yeri orası değil: iki akorun **arasıdır**.', 'G ile Am\'nin basları arasında boş bir perde var, G♯. Oraya **G♯°7** koy. Bas yürüsün: G, G♯, A.'],
        play: play(['G 320003', 'G♯°7 4x343x', 'Am x02210'], 80),
      },
      {
        say: ['Dim7\'nin bir sihri var: notaları hep üçer perde arayla. O yüzden şekli **üç perde kaydırırsan aynı akor** çıkar, yalnızca sırası değişir.', 'Bir şekil öğren, klavyenin dört yerinde kullan.'],
        play: play(['G♯°7 xx3434 2', 'G♯°7 xx6767 2', 'G♯°7 xx9a9a 2', 'Am x02210 2'], 92),
        quiz: { ask: 'On iki ayrı kökten dim7 yazabilirsin. Gerçekte kaç farklı dim7 vardır?', options: ['3', '4', '12'], right: 0, why: 'Her dim7\'nin dört notası da onun kökü sayılabilir: 12 bölü 4, üç.' },
      },
      {
        say: ['Sıra sende. **C\'den Dm\'ye** gidiyorsun, bas 5. telde 3. perdeden 5. perdeye çıkıyor. Araya koyacağın dim akorunun kökü nerede?'],
        marks: [at(5, 3, 'root'), at(5, 5, 'root')], play: play(['C x32010', 'C♯°7 x4535x', 'Dm xx0231'], 80),
        task: { cells: [{ string: 5, fret: 4 }], done: 'C♯. Akor C♯°7: x4535x. Dinle, basın yürüyüşünü duy.', miss: '3. perde ile 5. perdenin arasında tek bir yer var.' },
      },
      {
        say: ['Dim7\'nin yumuşak kardeşi **m7♭5**, öteki adıyla yarım dim. Minör eve dönerken V7\'den önce gelir: Bm7♭5, E7♭9, Am.', 'Klasik gitarda çok çaldığın bir yürüyüştür bu; şimdi adını da biliyorsun.'],
        play: play(['Am x02210', 'Bm7♭5 x2323x', 'E7♭9 020101', 'Am(add9) x02410'], 72),
      },
    ],
  },
  {
    id: 'ak-yer', title: 'Aynı akor, klavyenin üç yeri', sub: 'Kökü 6., 5. ve 4. telde olan şekiller', steps: [
      {
        say: ['Am7\'yi üç yerde çalıyorum. Notalar aynı, renk koyulaşıp açılıyor. Koyu mavi noktaya bak: **kök** önce 5. telde, sonra 6. telde, sonra 4. telde.', 'Bir akoru klavyede bulmak için tek soru: kökü hangi telde istiyorum?'],
        play: play(['Am7 x02010', 'Am7 5x555x', 'Am7 xx7988'], 80),
      },
      {
        say: ['Sana en çok yarayacak aile bu: başparmak **6. telde kökte**, i-m-a **4., 3. ve 2. telde**. Dört nota, sağ elin doğal hâli. Bir iki parmak oynar, akor başka türe döner.', 'Kök hep 5. perdede A: Amaj7, A7, Am7, Am7♭5, A°7. Gittikçe kararıyor.'],
        play: play(['Amaj7 5x665x 2', 'A7 5x565x 2', 'Am7 5x555x 2', 'Am7♭5 5x554x 2', 'A°7 5x454x 4'], 76),
      },
      {
        say: ['Aynı iş 5. telde. Kök 5. perdede D: Dmaj9, D9, Dm9. Bu üçü birbirine o kadar yakın ki tek parmak değişiyor.'],
        play: play(['Dmaj9 x5465x', 'D9 x5455x', 'Dm9 x5355x'], 80),
      },
      {
        say: ['Şekiller kayar, kök nereye giderse akor oraya gider. **Am7** 5. perdede: 5x555x. Şarkı **Cm7** istedi.', '6. telde yeni kökü göster.'],
        marks: marks('Am7 5x555x'),
        task: { cells: [{ string: 6, fret: 8 }], done: '8. perde: 8x888x, Cm7. 6. ve 5. telin notalarını bilmek bu yüzden bütün akorları bilmek demek.', miss: 'C\'yi 6. telde ara; 7. perdedeki B\'nin hemen yanında.' },
        go: { label: 'Kütüphanede konumlara bak', hash: '#akor', set: { cMode: 'kutuphane', cLibRoot: 9, cType: 'm7' } },
      },
    ],
  },
  {
    id: 'ak-aile', title: 'Kim kiminle geçinir?', sub: 'Aile, roller ve misafir akorlar', steps: [
      {
        say: ['İki akorun geçinip geçinmediğini **ortak notalar** söyler. C ile Am\'nin iki ortak notası var, birinden ötekine kayıverirsin. C ile F♯\'nin hiç yok; dinle, kapı çarpar gibi.', 'Bu bir yasak değil. Kapı çarpmak istediğin yerler de olur.'],
        play: play(['C x32010', 'Am x02210', 'C x32010', 'F♯ 244322'], 88),
      },
      {
        say: ['Bir evin yedi akoru aynı yedi notadan kurulur, o yüzden hepsi birbiriyle geçinir. C evinde: Cmaj7, Dm7, Em7, Fmaj7, G7, Am7, Bm7♭5.', 'Dikkat et: 7\'yi sen seçmiyorsun, **gam seçiyor**. C ve F\'ye maj7 düşer, G\'ye düz 7. Renk koyarken en çok burada yanılınır.'],
        play: play(['Cmaj7 x32000 2', 'Dm7 xx0211 2', 'Em7 022030 2', 'Fmaj7 xx3210 2', 'G7 320001 2', 'Am7 x02010 2', 'Bm7♭5 x2323x 2', 'Cmaj7 x32000 2'], 84),
        quiz: { ask: 'C evindesin. Hangi akora maj7 rahatça yakışır?', options: ['F', 'G', 'Dm'], right: 0, why: 'F\'nin maj7\'si E, gamın içinde. G\'ninki F♯ olurdu; o C evinin notası değil.' },
      },
      {
        say: ['Ailede üç görev var. **Ev**: C, Am, Em. **Yolculuk**: F, Dm. **Dönüş isteği**: G, Bm7♭5. İyi bir dizi cümle gibidir: evden çık, gez, dönmek iste, dön.', 'Aynı görevdekiler birbirinin yerine geçer. C yerine Am koy, F yerine Dm: cümle aynı, duygu başka.'],
        play: play(['C x32010', 'F xx3211', 'G 320003', 'C x32010', 'Am x02210', 'Dm xx0231', 'G7 320001', 'C x32010'], 100),
      },
      {
        say: ['Peki aileden olmayan akor? Nereye gittiği belliyse kulak onu **misafir** sayar. E7\'nin G♯\'si C evinde yok, ama ardından Am gelince yerini bulur. Fm\'nin A♭\'si de C\'ye inince.', 'Uyumsuz duyulan akorların çoğu, yanlış akor değil, ardından ne geleceği düşünülmemiş akordur.'],
        play: play(['C x32010', 'E7 020100', 'Am x02210', 'Fm xx3111', 'C x32010'], 84),
        go: { label: 'Uyum ekranında evini seç', hash: '#akor', set: { cMode: 'uyum', cHome: 0, cHomeMinor: false, cGuest: null } },
      },
    ],
  },
  {
    id: 'ak-araya', title: 'Araya bir akor koy', sub: 'Geçişi yumuşatan, geren, hüzünlendiren adımlar', steps: [
      {
        say: ['C\'den Am\'ye gidiyorsun. C dört vuruş; **son iki vuruş** senin oyun alanın. Önce sade hâli, sonra araya G/B: bas C, B, A diye yürüyor.', 'Klasik gitarcının elindeki en doğal dokunuş bu, çünkü başparmağın zaten ayrı bir çalgı gibi çalışıyor.'],
        play: play(['C x32010', 'Am x02210', 'C x32010 2', 'G/B x20003 2', 'Am x02210'], 84),
      },
      {
        say: ['Aynı iki vuruşa gerginlik koy: **E7**. Her akorun böyle bir habercisi vardır; bulmak için varacağın akordan beş ses yukarı say. Am için A, B, C, D, **E**.', 'Daha içli olsun dersen iki haberci: Bm7♭5 ve E7♭9, birer vuruş.'],
        play: play(['C x32010 2', 'E7 020100 2', 'Am x02210', 'C x32010 2', 'Bm7♭5 x2323x 1', 'E7♭9 020101 1', 'Am(add9) x02410'], 76),
        quiz: { ask: 'Dm\'ye gidiyorsun. Habercisi olan 7\'li akor hangisi?', options: ['G7', 'A7', 'C7'], right: 1, why: 'D, E, F, G, A: beşinci ses A. A7, Dm\'yi çağırır.' },
      },
      {
        say: ['Yan yana üç dönüş, hepsi F\'den C\'ye. Birincisi **hüzünlü**: Fm6. İkincisi **havada**: G7sus4. Üçüncüsü **canlı**: G13.', 'Şarkının sözüne bak, hangisini istediğini o söyler.'],
        play: play(['F xx3211 2', 'Fm6 xx3534 2', 'C x32010', 'F xx3211 2', 'G7sus4 3x3533 2', 'C x32010', 'F xx3211 2', 'G13 3x345x 2', 'Cadd9 x32030'], 84),
      },
      {
        say: ['Son öğüt: dokunuş az olunca dokunuştur. Dört ölçüde **bir** tane yeter; hepsini doldurursan şarkı nefes alamaz.', 'Geçiş ekranına kendi şarkının akorlarını yaz, iki akorun arasındaki artıya bas, duyguyu seç.'],
        marks: marks('G/B x20003'),
        go: { label: 'Kendi şarkında dene', hash: '#akor', set: { cMode: 'gecis' } },
      },
    ],
  },
  {
    id: 'ak-melodi', title: 'Aynı melodi, dört ruh hâli', sub: 'Melodiye dokunma, altını değiştir', steps: [
      {
        say: ['Bütün öğrendiklerin burada birleşiyor. Dört notalık bir melodi: **E, C, B, A**. Turuncu halka onu gösteriyor. Altında bildiğin akorlar: Am, F, E, Am.', 'Bir melodi notasının altına, **içinde o nota olan** herhangi bir akoru koyabilirsin. Serbestliğin kaynağı bu.'],
        play: play(['Am x02210', 'F xx3211', 'E 022100', 'Am x02210'], 80, MELODY),
      },
      {
        say: ['**Hüzünlü.** Melodi aynı. Am yerine Am(add9), F yerine Fmaj7, E yerine Bm7♭5 ile E7♭9.'],
        play: play(['Am(add9) x02410', 'Fmaj7 xx3210', 'Bm7♭5 x2323x 2', 'E7♭9 020101 2', 'Am(add9) x02410'], 72, MELODY),
      },
      {
        say: ['**Canlı.** Yine aynı dört nota ama ev değişti: C, F, G ve sonda A majör. E notası Am\'nin beşlisiydi, C\'nin üçlüsü oldu; aynı nota başka yüz gösterdi.'],
        play: play(['Cadd9 x32030', 'F xx3211', 'G6 320000', 'A x02220'], 108, MELODY),
      },
      {
        say: ['**Öfkeli.** Üçlüler atıldı, E7♯9 geldi. Melodi hâlâ E, C, B, A.'],
        play: play(['A5 577xxx', 'F5 133xxx', 'E7♯9 x7678x', 'A5 577xxx'], 120, MELODY),
        quiz: { ask: 'Melodide uzun bir E notası var. Altına hangisi uymaz?', options: ['C', 'Am', 'B♭'], right: 2, why: 'E, C akorunun üçlüsü, Am\'nin beşlisi. B♭\'nin sesleri B♭, D, F; E oraya sürtünür.' },
      },
      {
        say: ['Bundan sonrası kulağının işi. Bildiğin bir şarkıyı al, sade çal. Sonra **tek bir** akorunu değiştir ve dinle: şarkı ne tarafa döndü?', 'Dokunuşların şekilleri elinde dursun diye Ezber ekranında yirmi akor var. Günde üç dört tanesi yeter.'],
        marks: marks('Em(add9) 024000'),
        go: { label: 'Ezbere başla', hash: '#akor', set: { cMode: 'ezber' } },
      },
    ],
  },
];
