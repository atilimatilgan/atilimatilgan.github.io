# Atılım Atılgan — kişisel akademik web sitesi

Derleme adımı olmayan statik bir site. GitHub Pages `main` dalından yayınlar:
https://atilimatilgan.github.io/ (depo: `atilimatilgan/atilimatilgan.github.io`).

## Yayınlama

- Değişiklik yerelde tarayıcıda denendikten sonra doğrudan `main`'e push edilir; PR açılmaz.
  Site sahibi böyle istiyor.
- Push'tan sonra yayını bekle ve canlı sayfayı aç:
  `gh run list --limit 1 --commit <sha>` ile "pages build and deployment" çalışmasını bul, `gh run watch <id> --exit-status`.
- Yayına alınan metni (yeni yazı, konuşma, yayın) push'tan önce site sahibine göster ve onay al.
  İstenmeden içerik yayınlama.
- Yerel önizleme: depo kökünde `python3 -m http.server 8765`. Menü `fetch` ile yüklendiği için `file://` ile açılmaz.

## Yapı

| Dosya | Ne |
|---|---|
| `index.html` | Ana sayfa (TR/EN karşılama) |
| `publications.html` | Yayınlar, APA 7 |
| `talks.html` | Konuşmalar, APA 7 |
| `blog.html` | **Audio-blog** listesi (İngilizce, odyoloji içerikleri) |
| `posts/<slug>.html` | Her Audio-blog yazısı ayrı sayfa |
| `gunce.html` | **Günce** listesi + yazıların tam metni aynı sayfada (Türkçe, kişisel: düşünce, müzik, satranç...) |
| `apps.html` | Uygulamalar, kategorilere göre satır listesi |
| `header.html` | Kök sayfaların menüsü (`scripts.js` yükler) |
| `posts/post-header.html`, `posts/post-scripts.js` | `posts/` altındaki sayfaların menüsü (`../` bağlantılarıyla) |
| `styles.css`, `scripts.js` | Tüm stiller ve ortak liste kodu |
| `images/` | Görseller |

Menüde blog bağlantısının adı `audio-blog`. Menü değişirse `header.html`, `posts/post-header.html`
ve sayfaların içindeki sabit `<nav>` kopyalarını birlikte güncelle.

## Ortak liste düzeni (yayınlar, konuşmalar, Audio-blog, günce)

Dört sayfa da aynı bileşeni kullanır; yeni öğe eklerken var olan bir öğeyi kopyala.

- Kapsayıcıda `data-year-list` ve `data-empty-text="..."` bulunur. `scripts.js` öğeleri yıla göre gruplar
  (yeni yıl en üstte), yılı solda sabit gösterir ve filtre düğmelerini bağlar.
- Her öğede `data-tags="etiket1 etiket2"` (boşlukla ayrılmış, küçük harf, ASCII slug) bulunur.
  Filtre düğmesi: `<button class="tag" data-tag="slug" aria-pressed="false"><i class="fa-solid fa-..."></i>Ad</button>`.
  Yeni bir etiket kullanılıyorsa düğmesini de ekle (Font Awesome 6.5.1 ikonu ile).
- Yıl sırasıyla `data-year`, `<time datetime="YYYY-MM-DD">` ya da metindeki `(YYYY` kısmından okunur.
- Aynı yıl içinde sıra HTML'deki sıradır: **en yeni öğe en üste** yazılır.
- Başlıktaki sayaçlar kendiliğinden dolar: `data-count="items"`, `data-count="tags"`, `data-count="tag:<slug>"`.

## Yeni Audio-blog yazısı

1. `posts/<kisa-ingilizce-slug>.html` oluştur. Şablon olarak `posts/silent-pathway-cochlear-implant.html` dosyasını kopyala, yapıyı koru:
   - `<title>Başlık - Audio-blog - Atılım Atılgan</title>` ve `<meta name="description">`
   - `.listing__back` geri düğmeleri (üstte "Audio-blog", altta "All Audio-blog posts") → `../blog.html`
   - `article.article` > `aside.article__aside` (yıl, `pub-year__label`) + `.article__main`
   - `header.article__header`: `h1.article__title`, `.entry__meta` içinde `<time datetime>` ve `.entry__tag` etiketleri
   - `.article__body`: `p`, `h2`, `h3`, `ul`, `blockquote`, `figure > img + figcaption` (görsel yolu `../images/...`)
   - Bir makaleye dayanıyorsa sonda `footer.article__ref`: `publications.html` içindeki APA kaynakçasını DOI bağlantısıyla aynen kullan
   - Altta `<script src="post-scripts.js?v=...">`; `styles.css?v=` değeri kök sayfalardakiyle aynı olsun
2. `blog.html` içinde `#blog-list` listesinin en üstüne bir `article.entry` ekle: ikon, `h3.entry__title > a[href="posts/<slug>.html"]`,
   tarih (`February 8, 2025` biçimi, `datetime="2025-02-08"`), etiketler, 1–2 cümlelik `p.entry__excerpt`, isteğe bağlı `img.entry__thumb`.
3. Dil İngilizce. Tarih: bugünün tarihi (aksi söylenmedikçe).

## Yeni günce yazısı

1. `gunce.html` içinde `#gunce-list` listesinin en üstüne bir `article.entry` ekle; başlık bağlantısı `href="#<slug>"`.
   Tarih biçimi `9 Şubat 2025`, `datetime="2025-02-09"`.
2. Tam metni `</main>` öncesine, var olan örnekle aynı yapıda ekle:
   `<div class="article-view hidden" id="<slug>-full">` (geri düğmeleri `href="#"`), içinde `article.article`.
   `id` mutlaka `<slug>-full` olmalı; `scripts.js` adresteki `#<slug>` değerine göre açar.
3. Yapay zekâ yardımıyla derlenen metinlerde başa `blockquote.article__note` ile kısa bir not koy (var olan yazıdaki gibi).
4. Dil Türkçe.

## Yayın ve konuşma ekleme

- APA 7 kullan. Başlıklar cümle düzeninde (yalnızca ilk harf ve özel adlar/kısaltmalar büyük).
  Site sahibinin adı `<strong>Atılgan, A.</strong>`, başlık `span.publication__ref-title` içinde.
- Yayınlar: `article.publication[data-tags="article|book-chapter|oral-presentation"]`, DOI `a.publication__doi` ile.
  Basımdaki ("in press") yayın için `data-year` ver.
- Konuşmalar: `data-tags="ulusal|uluslararasi"`, köşeli parantezde İngilizce tür etiketi ve ikonu:
  Invited talk (`fa-chalkboard-user`), Panel presentation (`fa-users`), Course (`fa-graduation-cap`),
  Symposium presentation (`fa-people-group`), Workshop (`fa-screwdriver-wrench`). Yer: `Şehir, Türkiye.`

## Uygulama ekleme

- `apps.html`: ilgili kategorinin (`section.pub-year`) en üstüne bir `article.entry.app-row` ekle; var olan bir satırı kopyala.
  Tek bağlantılı uygulamada `app-row--link` kullan (satırın tamamı tıklanır); TR/EN ayrı sayfalıysa sağda `a.app-row__lang` düğmeleri olsun.
- Yeni kategori için `section.pub-year` bloğunu kopyala. Satır stilleri `apps.html` içindedir.

## Rok (satranç uygulaması, `app-rok*`)

- Uygulama anonimdir: sayfa başlığında, metinlerde ve kodda site sahibinin adı geçmez; kullanıcıdan kişisel bilgi istenmez.
- İçerik: `app-rok-acilis-1.js` / `-2.js` (açılışlar), `app-rok-strateji.js`, `app-rok-oyunsonu.js`. Biçim dosya başındaki yorumda.
  Kart anahtarları hat, tuzak ve soru adından üretilir; adı değiştirmek kullanıcının o karttaki ilerlemesini düşürür.
- Sık görülen tuzaklar ve ana yoldan sapmalar `app-rok-tuzak.js` içindedir (`?` hata, `~` sapma). `app-rok-tuzak-veri.js` (blitz sıklıkları,
  kabul edilen öteki hamleler) motorla üretilmiştir, elle düzenleme. Verisi olmayan yeni tuzak yine çalışır, yalnızca oranı ve "Tuzağa düşme" hâli olmaz.
- Yeni hamle dizilerini yayından önce hem kural (chess.js) hem motorla denetle.
- `app-rok-bulmaca*.js` ve `app-rok-gezgin.js` Lichess açık verisinden (CC0) üretilmiştir, elle düzenleme.
- `app-rok-stockfish.*` değiştirilmemiş Stockfish.js dosyalarıdır (GPLv3, lisansı yanında); ayrı Worker olarak çalışır.
- Aralıklı tekrar için `app-baglam-fsrs.js` ortak kullanılır.

## Önbellek sürümü

`styles.css` ya da `scripts.js` değişirse, onları yükleyen tüm sayfalarda `?v=` sürümünü birlikte artır
(`publications.html`, `talks.html`, `blog.html`, `gunce.html`, `apps.html`, `posts/*.html`). Yalnızca içerik eklendiyse dokunma.

## Dikkat

- Kaynak, DOI ya da alıntı uydurma; emin olunamayanı site sahibine sor.
- Mobilde (375 px) yatay kaydırma olmamalı.
- Başka oturumlar aynı depoda kendi worktree'lerinde çalışıyor olabilir; ilgisiz dosyalara dokunma.
