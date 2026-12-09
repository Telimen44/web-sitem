# Telimen Eğitim SEO denetimi ve yayın planı

9 Aralık 2026 · Önceki sürüm: `d804b04` · Çalışma dalı: `seo/teknik-seo-ve-icerik`

[Taslak PR #20](https://github.com/Telimen44/web-sitem/pull/20) · [Vercel Preview](https://web-sitem-git-seo-tek-ed2ced-ahmettelimen044-gmailcoms-projects.vercel.app/) · [5N1K Preview](https://web-sitem-git-seo-tek-ed2ced-ahmettelimen044-gmailcoms-projects.vercel.app/materyaller/5n1k-calisma-kagidi/)

## Önceki ve yeni durum

| Alan | Üretimde incelenen sürüm | PR’daki sürüm |
| --- | --- | --- |
| Mimari | Kökte statik HTML, oyun alt klasörleri ve depoya eklenmiş oyun derlemeleri. Özel eğitim yazıları ve materyal galerisi ana sayfadaki fragment’larda. | Vercel tek bir Node derlemesiyle 34 indekslenebilir HTML sayfası üretiyor. Rehberler, materyaller ve özel eğitim yazıları bağımsız URL’lere sahip. Eski fragment’lar yeni sayfalara bağlantı gösteriyor. |
| Oyunlar | 16 vitrin kartı var. Bazı oyunların açıklaması yalnızca vitrin kartlarında, başlangıç ekranında veya JavaScript ile oluşan arayüzde bulunuyor. | Vitrin kartlarının başlıkları rehbere, “Oyunu aç” bağlantıları oynanışa gidiyor. 20 oyun ve simülasyon rehberinde görev açıklaması, hedef beceri, öğrenci düzeyi ve öğretim önerisi ilk HTML’de. Oyun motorları, sesler ve animasyon dosyaları korunuyor. |
| 5N1K | 10 sayfalık galeri “Okuduğunu Anlama Cümleleri” adıyla `/#materials` altındaydı. Sayfa görsellerinde “5N1K Etkinliği” başlığı var. | Materyal arşivinden ve okuduğunu anlama sayfasından “Okuduğunu Anlama Cümleleri – 5N1K PDF” bağlantısıyla tek seri sayfasına ulaşılıyor. Aynı 10 tekil PDF, toplu PDF, WebP önizlemeler ve JPG indirmeler sürüyor. Her sayfadan bir örnek cümle ve soruları HTML olarak okunabiliyor. |
| Meta ve paylaşım | Ana sayfada genel title ve açıklama ile Search Console etiketi vardı. Canonical ve paylaşım metaları sayfalara yayılmamıştı. | Her dizine açık sayfada özgün title, description, canonical, tek H1, Open Graph ve sosyal paylaşım kartı var. Site paylaşım görseli 1200 × 630 JPEG. Mevcut doğrulama etiketi korunuyor. |
| Taranabilirlik | `/robots.txt` ve `/sitemap.xml` 404. `/index.html`, `/` ve bazı oyun klasörlerinin açık `index.html` biçimleri 200 dönüyordu. | Robots 200 ve kanonik sitemap’i bildiriyor. Sitemap katalogdaki 34 HTML adresini içeriyor. Vercel kök ve alt klasör `index.html` adreslerini, son eğik çizgi varyantlarını ve eski seri adını 308 ile normalleştiriyor. PDF yolları doğrudan açılıyor. |
| Alan adları | `https://www.telimenegitim.com` aktif. `https://telimenegitim.com` ve `web-sitem-topaz.vercel.app` canlıda `www` adresine 307 dönüyor. | Canonical, sitemap ve paylaşım adresleri mevcut `www` alanını kullanıyor. Projeye ulaşan eski host’lar için 308 kuralları eklendi. Cloudflare Pages kopyası, yolunu koruyarak kanonik siteye 308 dönecek şekilde yapılandırıldı. Projenin önündeki canlı Vercel alan adı yönlendirmeleri aşağıdaki yayın adımında ele alınıyor. |
| Yapılandırılmış veri | İncelenen ana sayfada JSON-LD bulunmadı. | Ana sayfada `WebSite`, rehber ve materyallerde `LearningResource`, ilgili dizinlerde `CollectionPage` ve `ItemList`, iç sayfalarda görünür gezinme iziyle eşleşen `BreadcrumbList` var. 5N1K, toplu PDF’yi bir `MediaObject` olarak tanımlıyor. |
| Vercel | `web-sitem` projesinde framework seçimi yoktu. Node 24.x ve GitHub `Telimen44/web-sitem` bağlantısı kullanılıyordu. Üretim dalı `main`. SSO, özel alan adlarının dışındaki dağıtımları koruyor. | `vercel.json` build komutunu, çıktı klasörünü ve yönlendirmeleri sürüm kontrolüne alıyor. Preview oturum koruması sürüyor. Preview’da Vercel `X-Robots-Tag: noindex` başlığı ve HTML `noindex` etiketi doğrulandı. |

Oynanış adresleri sitemap’e girmiyor. Google’a sunulan oyun adresleri, oynanışa doğrudan bağlantı veren özgün rehberler. `yonetici.html` sayfasında `noindex, nofollow` var. Robots bu adreslerin taranmasına izin veriyor, böylece arama motorları indeksleme etiketini okuyabiliyor.

## Hedef aramalar

| Arama | Öncelikli sayfa |
| --- | --- |
| Özel eğitim akıllı tahta oyunları | `/` |
| Özel eğitim çalışma kağıtları PDF | `/materyaller/` |
| Özel eğitim etkinlikleri | `/etkinlikler/` |
| 5N1K çalışma kağıdı PDF | `/materyaller/5n1k-calisma-kagidi/` |
| Okuduğunu anlama etkinlikleri | `/etkinlikler/okudugunu-anlama/` |
| Görsel algı etkinlikleri | `/etkinlikler/gorsel-algi/` |
| Otizm eğitici oyunlar | `/etkinlikler/otizm/` |
| Özel eğitim matematik etkinlikleri | `/etkinlikler/matematik/` |

## Yayın öncesi doğrulama

- HTTP denetimi 34 indekslenebilir sayfanın durum kodunu, H1’ini, metadata alanlarını, canonical ve paylaşım URL’lerini, JSON-LD sözdizimini ve iç bağlantılarını kontrol etti. 20 oynanış URL’si, 12 PDF, 31 görsel, robots, sitemap ve bilinmeyen URL için 404 sınandı.
- Vercel Preview’da kök ve iç `index.html`, eksik veya fazla son eğik çizgi, eski materyal adı, Mahalle Marketi adresleri ve sorgu parametresi korunumu dâhil 11 kalıcı yönlendirme doğrulandı.
- 320, 390, 768, 1366 ve 1920 piksel genişliklerde yedi temsilî sayfa yatay taşma olmadan açıldı. Materyal arşivinden ve okuduğunu anlama sayfasından 5N1K serisine geçiş, görsel önizlemeyi açma ve Escape ile kapatma, tek sayfa PDF, JPG ve toplu PDF indirme test edildi.
- JavaScript kapalıyken örnek cümle açıldı, çalışma kâğıdı görseline doğrudan erişildi ve oyun rehberi okundu. Oyun vitrini filtresi, vitrin geçişi, rehberden oyun açma, Ne Eksildi? başlangıcı ve matematik aracı A4 sayfa oluşturma adımı sınandı. 20 oynanış sayfasının açılışında uygulama istisnası veya aynı kaynaktan hatalı ağ yanıtı görülmedi. Oyun girişleri tarayıcıda, akıllı tahta yerleşimi geniş ekran boyutlarında sınandı.
- Cloudflare Pages aynı depodan ikinci bir kopya yayımlıyor. Bu kopyanın önizlemesinde kalıcı yönlendirme sınandı. GitHub’daki ayrı “Workers Builds” kontrolü hem önceki `main` commit’inde hem de bu dalda başarısız. Vercel ve Cloudflare Pages kontrolleri başarılı. [PR kontrolleri](https://github.com/Telimen44/web-sitem/pull/20/checks)
- Var olan PDF’ler için Git karşılaştırmasında dosya değişikliği yok. Dizin sayfasındaki MEB PDF’si hem açma hem indirme bağlantısı sunuyor.
- JSON-LD, sayfa içeriğiyle karşılaştırıldı. `LearningResource` kaynak tipini tanımlar. Google’da zengin sonuç görünümü garanti edilmez. [Google yapılandırılmış veri rehberi](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data)

### Mobil performans

Lighthouse 13, Chromium ve varsayılan mobil yavaşlatma ile aynı makinede her adres için üç yerel ölçüm yapıldı. Aşağıdaki sonuçlar medyanları gösteriyor. Eski galeri `/#materials`, yeni galeri bağımsız 5N1K URL’si üzerinden ölçüldü.

| Adres | LCP | CLS | TBT | Sayfa aktarımı | Lighthouse |
| --- | ---: | ---: | ---: | ---: | ---: |
| Önceki ana sayfa | 3,53 sn | 0,00 | 80 ms | 1.036 KB | 90 |
| Yeni ana sayfa | 2,03 sn | 0,00 | 134 ms | 214 KB | 98 |
| Önceki materyal galerisi | 6,61 sn | 0,00 | 117 ms | 1.898 KB | 76 |
| Yeni 5N1K sayfası | 1,06 sn | 0,00 | 0 ms | 409 KB | 100 |

Ana sayfada ölçülen aktarım yaklaşık %79 azaldı. Aynı dokunma senaryosunda menü açma ve kapatma, iki filtre seçimi ve bir vitrin geçişi için Chrome Event Timing ölçüldü. Üç oturumun en yavaş etkileşim sürelerinin medyanı önceki sürümde 64 ms, yeni sürümde 80 ms idi. Ana sayfada TBT ve bu etkileşim ölçümü önceki sürümden daha yüksek. Bu senaryo, saha INP değerini ölçmez.

Vitrin görselleri 640, 960 ve 1280 piksel WebP seçenekleriyle sunuluyor. Vitrin kartlarında özgün oyun varlıklarına dokunmadan daha küçük WebP kopyaları kullanılıyor. Örneğin karttaki aslan görseli 572.415 bayttan 7.896 bayta indi. Materyaller 300 piksel genişliğinde küçük görseller yüklüyor. Daha büyük WebP yalnızca önizleme açıldığında isteniyor, özgün JPG indirme bağlantısı da korunuyor.

PageSpeed Insights API’si sorgu kotası nedeniyle 429 döndürdü. Bu nedenle sonuçlar laboratuvar ölçümüyle sınırlı. Gerçek kullanıcı LCP, CLS ve INP değerleri yayın sonrasında Search Console veya PageSpeed Insights’ta yeterli saha verisi oluştuğunda değerlendirilebilir. [Google Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)

## Bakım

1. Yeni bir oyunda `seo/oyunlar.mjs` dosyasına kalıcı slug, çalışan oyun adresi, uygun konu, benzersiz başlık ve açıklama, hedef beceriler, öğrenci düzeyi ve öğretim önerisi ekleyin. Oynanış dosyası bağımsız klasördeyse katalog yolu `/klasor/` biçiminde biter ve derleme klasörü otomatik alır. Ana vitrine görselli kart eklemek için `index.html` içindeki mevcut kart yapısı kullanılabilir. Oyun rehberleri dizini ve sitemap katalogdan otomatik güncellenir.
2. Yeni çalışma kâğıdı serisini `seo/icerik.mjs` içindeki `materials` listesine ekleyin. Materyal dizinine seri adını taşıyan toplu PDF, `sayfa-01.pdf`, tam WebP önizleme, `sayfa-01-300.webp` ve varsa özgün JPG dosyalarını yerleştirin. Farklı dosya klasörü için `assetDirectory` verilebilir. Alt metin, örnek soru, hedef beceri ve kullanım önerisi ekleyin. Derleme eksik dosyada hata verir.
3. `npm run build` komutuyla `.site` çıktısını üretin. Yerelde dizini bir HTTP sunucusuyla açın ve `npm run test:seo -- http://127.0.0.1:3010` çalıştırın. Yetkili Vercel Preview’da aynı denetimi `--vercel --preview` seçenekleriyle çalıştırın. Sitemap her derlemede katalogdan oluşur.
4. `www` canonical adresini, mevcut bir slug’ı veya bir PDF yolunu değiştirirken eşdeğer hedefe 308 ekleyin. Sadece içerik gerçekten güncellendiğinde doğru bir tarih kaynağı kullanarak `lastmod` eklenebilir.

## Yayından sonra Google Search Console

1. Onaylanan dal üretime alındıktan sonra Vercel Domains ekranında `www.telimenegitim.com` üretim alanı olarak kalsın. Canlıda 307 dönen kök alanı proje alanı olarak ekleyip `www.telimenegitim.com` hedefine **308 Permanent Redirect** olarak bağlayın. `web-sitem-topaz.vercel.app` yönlendirmesini de 308’e çevirin. Proje önündeki 307 alan adı yönlendirmesi, depodaki host kuralından önce sonuç verebilir. Bu ayarlar canlı üretimi etkilediği için PR sırasında değiştirilmedi. Her iki host’ta `/materyaller/5n1k-calisma-kagidi/` adresini bir sorgu parametresiyle kontrol edin. [Vercel proje alan adları](https://vercel.com/docs/domains/working-with-domains/add-a-domain)
2. Search Console’da **Mülk ekle → Alan adı** ile `telimenegitim.com` mülkünü seçin. Google’ın gösterdiği TXT kaydını, alan adının DNS’i Vercel’de yönetildiği için Vercel DNS’te köke ekleyin ve **Doğrula** düğmesine basın. Zaten doğrulanmış bir alan adı mülkü varsa onu kullanın. [Google mülk doğrulama](https://support.google.com/webmasters/answer/9008080?hl=tr)
3. URL ön ekiyle çalışıyorsanız `https://www.telimenegitim.com/` mülkünü seçin. Mevcut HTML doğrulama etiketi korunuyor. Search Console yeni bir HTML etiketi verirse Vercel’in Production ortamındaki `GOOGLE_SITE_VERIFICATION` değişkenine etiketin yalnızca `content` değerini girin. Yeni üretim derlemesinden sonra **Doğrula** düğmesine basın.
4. **Site Haritaları** bölümüne `https://www.telimenegitim.com/sitemap.xml` adresini gönderin. Durum başarılı olduktan sonra keşfedilen sayfa sayısını kontrol edin. [Google site haritaları](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview)
5. **URL Denetimi** ile ana sayfayı, materyal arşivini, 5N1K sayfasını, okuduğunu anlama sayfasını ve bir oyun rehberini canlı test edin. Tarama iznini, 200 yanıtını ve kullanıcı tarafından belirtilen canonical adresini doğrulayın. Öncelikli yeni sayfalar için **Dizine eklenmesini iste** seçeneğini kullanın. [Google URL Denetimi](https://support.google.com/webmasters/answer/9012289?hl=tr)
6. **Sayfalar** raporunda dizine alınma ve Google’ın seçtiği canonical durumlarını izleyin. **Performans → Arama sonuçları** bölümünde ülkeyi Türkiye olarak filtreleyip hedef sorguları ve açılış sayfalarını 28 günlük aralıklarla karşılaştırın. **Önemli Web Verileri** raporunda mobil ve masaüstü sonuçlarını inceleyin.
