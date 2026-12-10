# Materyal kataloğu

Materyal arşivi ve seri sayfaları Vercel’in mevcut statik derlemesinde üretilir. Arşivdeki kategori ve sayfa bağlantıları HTML’de yer alır ve JavaScript kapalıyken de açılır.

## Yeni bir materyal kaydı

1. PDF dosyalarını `materyaller/<slug>/` klasörüne koyun. Bir PDF tek başına bir materyal olabilir. Aynı kayıttaki birden fazla PDF birlikte listelenir.
2. `seo/materyal-katalogu/kayitlar/<slug>.json` dosyasını oluşturun. Kalıcı bir `slug`, görünen bir `name` ve özgün bir `description` verin. İsterseniz `categories` alanında kategori slug’larını belirtin.
3. Yeni bir kategori gerekiyorsa `seo/materyal-katalogu/kategoriler.json` dosyasına slug, ad ve açıklama ekleyin. Kategori bir materyalce kullanılınca görünür.

Örnek kayıt

```json
{
    "slug": "kisa-cumleler",
    "name": "Kısa Cümleler",
    "description": "Basit cümleleri okuyup kısa soruları yanıtlamaya yönelik çalışma kâğıtları.",
    "categories": ["okudugunu-anlama"]
}
```

`intro`, `author` (`name` ve isteğe bağlı `jobTitle`), `skills`, `level`, `teaching` ve `related` alanları, gerektiğinde materyal hakkında ek bilgi sağlar. `assetDirectory` kullanıldığında klasör adı yayın adresindeki slug’dan farklı olabilir. 5N1K kaydı bunun bir örneğidir. Materyalin adresi JSON dosyasının adından bağımsız olarak `slug` alanına bağlıdır.

## Mevcut seriye PDF ekleme

Kayıtlı klasöre yeni PDF’yi koymak listeye eklemek için yeterlidir. Örneğin `sayfa-11.pdf` arşivde **Sayfa 11** olarak görünür ve tekil indirme bağlantısını alır. Numara içermeyen dosya adları da kabul edilir. Dosyalar sayısal sırayı gözeterek listelenir.

- Aynı isimli `.webp`, `.jpg`, `.jpeg` veya `.png` dosyası görsel önizleme açar. Örneğin `sayfa-11.webp` yeterlidir. İsteğe bağlı `sayfa-11-300.webp` küçük resim olarak kullanılır. Hem WebP hem JPG varsa modal WebP’yi açar ve kullanıcı özgün JPG’yi indirebilir.
- Görsel eklenmemişse **PDF’yi aç** bağlantısı tarayıcının PDF görüntüleyicisini kullanır. Ayrı indirme bağlantısı her iki durumda da üretilir.
- Özelleştirilmiş etiket ve alt metin için kayıttaki `items` nesnesine uzantısız dosya adıyla bir giriş ekleyin. Örneğin `"sayfa-11": { "alt": "Öğrencinin metinden yer bilgisi bulduğu çalışma kâğıdı" }`. Giriş yoksa etiket ve alt metin seri ve dosya adından türetilir.
- Birleştirilmiş PDF varsa dosya adını `bundle` alanına yazın ve seri değiştiğinde bu dosyayı da güncelleyin. Derleme toplu PDF için ayrı bir bağlantı oluşturur. 5N1K'nın mevcut toplu dosya adresi bu yöntemle korunuyor.

## Listeleme ve SEO

Arşiv, kategori sayfaları ve büyük seriler bir HTML sayfasında en çok 24 kayıt veya dosya gösterir. İlk sayfa mevcut seri adresini kullanır. Sonraki sayfalar `sayfa/2/`, `sayfa/3/` gibi bağımsız adreslere sahiptir. Kategori sayfaları `/materyaller/kategori/<slug>/` altında bulunur. 24’ten fazla etkin kategori olduğunda ayrıca sayfalı bir kategori dizini açılır.

Derleme arşivi, dolu kategorileri, detay sayfasını, canonical adreslerini, yapılandırılmış veriyi ve sitemap kayıtlarını katalogdan üretir. Sayfadaki özgün görseller görsel sitemap’e girer. Sosyal paylaşımda isteğe bağlı özel kapak, varsa ilk çalışma kâğıdı görseli veya site kapağı kullanılır. Özel kapak üretmek için kaydın `socialImage` alanına çıktı yolu, alt metin ve iki görsel dosyanın uzantısız kimliğini `sheets` alanında yazın. Ardından `node scripts/generate-material-social.mjs <slug>` çalıştırın. Statik site derlemesi için tarayıcı gerekmez.

## Doğrulama

`npm run build` normal siteyi üretir. `npm run test:seo -- <adres>` yayındaki URL, PDF, görsel ve sitemap bağlantılarını doğrular.

`npm run test:materials` geçici bir klasörde 10, 100 ve 1000 bağımsız materyal üretir. Her senaryo ayrıca aynı sayıda dosyayı tek bir seri içinde sınar. Test kayıtları ve dosyaları siteye eklenmez. Tarayıcı için `npx playwright install chromium` veya kurulu Chromium için `CHROME_PATH` kullanılabilir.

| Bağımsız kayıt | Ek test serisindeki PDF | Denetlenen HTML | Denetlenen PDF |
| ---: | ---: | ---: | ---: |
| 10 | 10 | 47 | 32 |
| 100 | 100 | 149 | 212 |
| 1000 | 1000 | 1188 | 2012 |

Üç senaryo 390 × 844 mobil, 1440 × 960 masaüstü ve 1920 × 1080 dokunmatik akıllı tahta tarayıcı profillerinde açıldı. Boş kategori, son sayfaya erişim, görselli ve görselsiz materyal, PDF indirme ve 5N1K’nın mevcut dosya adresleri kontrol edildi. JavaScript kapalıyken sayfalama ve doğrudan görsel bağlantısı çalıştı. Ayrı bir testte 5N1K katalog kaydı geçici kopyadan çıkarıldığında diğer materyaller yayımlanmaya devam etti. Test, yayın platformundaki dosya boyutu limitlerinden bağımsız olarak katalog ve gezinme davranışını doğrular.
