# PR #20 yayın öncesi 5N1K denetimi

9 Aralık 2026 · Dal `seo/teknik-seo-ve-icerik` · [PR #20](https://github.com/Telimen44/web-sitem/pull/20)

## Özgün dosyalar ve HTML örnekleri

10 JPG çalışma kâğıdı görsel olarak incelendi. Her sayfada 6 cümle ve her cümlenin altında 3 soru var. Seride toplam **60 cümle ve 180 soru** bulunuyor. Görsel incelemede kullanılan Türkçe OCR, okunması güç görünen yerleri bulmaya yardımcı oldu. Yazım ve noktalama bulguları görsellerden doğrulandı.

Tekil PDF’lerdeki JPEG’ler ve toplu PDF’nin sayfalarından aynı sırada çıkarılan JPEG’ler, özgün JPG dosyalarıyla on sayfanın tamamında bayt düzeyinde eşleşti. Tam boy WebP önizlemeleri ve küçük WebP görselleri aynı sayfa düzenini ve içeriği gösteriyor. HTML’de sayfa başına bir cümle ve o cümlenin soruları yer alıyor. On örneğin tamamındaki üçer soru denetlendi.

| Sayfa | HTML örneği | Özgün görsel ve PDF bulguları |
| --- | --- | --- |
| 1 | Sude dün marketten süt aldı. Üç soru eşleşiyor. | Altı örnek ve on sekiz soru tamam. Belirgin bir yazım, noktalama veya içerik uyuşmazlığı görülmedi. |
| 2 | Emre bugün bisikletine bindi. Önceki HTML’de eksik olan üçüncü soru **“Neye bindi?”** eklendi. | Özgün sayfada üçüncü soru zaten var. “Annem mutfakta kek yaptı bugün.” devrik sırada. “Elif okula yeni çantasını götürdü” cümlesinin sonunda nokta görünmüyor. |
| 3 | Mert sabah annesiyle pazara gitti. Üç soru eşleşiyor. | “Elif okulda kırmızı resim yaptı.” anlaşılır. “Kırmızı bir resim yaptı” biçimi, 1. sınıf düzeyinde daha doğal bir anlatım seçeneği. |
| 4 | Ali parkta arkadaşıyla top oynadı. Üç soru eşleşiyor. | “Ayşe ne renk kitap okudu?” sorusu metinden yanıtlanabiliyor. “Ayşe’nin okuduğu kitap ne renkti?” renk ile kitap arasındaki ilişkiyi daha doğrudan sorar. |
| 5 | Ayşe sabah okulda şiir okudu. Üç soru eşleşiyor. | Belirgin bir yazım, noktalama veya içerik uyuşmazlığı görülmedi. “Ali neden dinlendi?” sorusunun yanıtı cümlede açıkça veriliyor. |
| 6 | Rüya sabah babasıyla pazara yürüdü. Üç soru eşleşiyor. | Furkan’ın üç sorusunda “oynadi”, Deniz’in birinci ve üçüncü sorularında “topladi” yazıyor. Bu fiillerde noktasız **ı** kullanılmalı. |
| 7 | “Doruk bahçede fidan dikti bugün.” yalnızca HTML’de **“Doruk bugün bahçede fidan dikti.”** olarak düzenlendi. Üç soru ve yanıtlar aynı. | Doruk cümlesi devrik. “Yasin kütüphanede kitap okudu şimdi.” ve “Merve mutfakta kurabiye yaptı dün.” cümlelerinde de zaman ifadesi yüklemden sonra geliyor. Başlangıç düzeyi okuma için kurallı sıra tercih edilebilir. |
| 8 | Taha parkta mavi topla oynadı. Üç soru içerik olarak eşleşiyor. HTML’de “oynadı” yazımı korunuyor. | İlk soruda “Kim top oynadi?” yazıyor. Doğru biçim “Kim top oynadı?” |
| 9 | Bora sınıfta resim çizdi. Üç soru içerik olarak eşleşiyor. HTML’de “yaptı” yazımı korunuyor. | Üçüncü soruda “Bora ne yapti?” yazıyor. Doğru biçim “Bora ne yaptı?” |
| 10 | Mina sabah muz yedi. Üç soru eşleşiyor. | Belirgin bir yazım, noktalama veya içerik uyuşmazlığı görülmedi. |

**Baskı ölçüsü.** 10 tekil PDF’nin ve toplu PDF’deki 10 sayfanın MediaBox ölçüsü **210 × 297 pt**. Bu yaklaşık **74,1 × 104,8 mm**. A4 kâğıdının fiziksel ölçüsü **210 × 297 mm**. En-boy oranları aynı olduğu için sayfada “A4’e ölçeklenebilir” ifadesi ve “Sayfaya sığdır” yazdırma bilgisi kullanılıyor. Özgün PDF ve görseller bu değişiklikte düzenlenmedi.

## SEO ve gezinme

- Başlık **5N1K Çalışma Kağıtları PDF | Telimen Eğitim**. Meta açıklaması 1. sınıf, özel eğitim, resimli okuduğunu anlama, A4’e ölçekleme, ücretsiz PDF ve toplu indirmeyi kapsıyor.
- Sayfa sayısı katalogdan, cümle ve soru toplamları her sayfa için özgün dosyadan doğrulanan sayılardan hesaplanıyor. Yeni bir sayfanın sayıları henüz doğrulanmamışsa eksik toplamlar gösterilmiyor.
- Görünür **Ahmet Telimen – Özel Eğitim Öğretmeni** bilgisi, `LearningResource.author` içindeki `Person.name` ve `Person.jobTitle` ile eşleşiyor.
- 5N1K’ya özel **1200 × 630 PNG** kapak, serinin birinci ve altıncı özgün sayfalarını gösteriyor. Kapak Open Graph, Twitter kartı ve JSON-LD’de aynı URL’yi kullanıyor. Üzerinde sabit sayfa sayısı yer almıyor.
- Tek `sitemap.xml` içindeki `image:image` kayıtları, kanonik 5N1K sayfasını 10 özgün JPG’ye bağlıyor. JPG, WebP ve PDF adresleri korunuyor. Görsel arama için tam çözünürlüklü JPG’ler seçildi, galeri küçük WebP görsellerini yüklemeyi sürdürüyor. [Google görsel site haritaları](https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps)
- 5N1K sayfasından, ön hazırlık için kelime–görsel eşleştiren **Gör ve Seç** ve daha ileri çalışma için kısa metinler sunan **Okuma Serüveni** bağlantıları yer alıyor. İki oyun rehberi de çalışma kâğıtlarına bağlanıyor.

## Test sonuçları

| Ortam | Doğrulama |
| --- | --- |
| Yerel üretim profili | `VERCEL_ENV=production npm run build` ile Vercel’in derleme komutu çalıştırıldı ve `.site` HTTP üzerinden sunuldu. 34 indekslenebilir HTML adresinin her birinde robots ve Googlebot metaları ile `X-Robots-Tag` başlığı denetlendi. Hiçbirinde `noindex` bulunmadı. Bu kontrol yeni içeriği üretime yüklemeden yapılan bir derleme testidir. |
| Vercel Preview | 34 indekslenebilir URL için Preview koruması hem HTML meta hem `X-Robots-Tag` başlığında denetlendi. 20 oyun adresi, 12 PDF, 32 görsel, XML, robots, 404 ve 11 yönlendirme kontrol edildi. |
| Tarayıcı | 320 × 800 ve 390 × 900 mobil, 1440 × 990 masaüstü ve 1920 × 1080 dokunmatik akıllı tahta profiliyle test edildi. Sayfa düzeni, başlıksız önizleme, kapatma, galeriden ve modaldan tekil PDF, toplu PDF ve özgün JPG indirme çalıştı. İndirilen dosyalar özgün dosyalarla bayt düzeyinde eşleşti. Akıllı tahta testi, fiziksel cihaz yerine dokunmatik tarayıcı profiliyle yapıldı. |
| JavaScript kapalı | Okuduğunu anlama sayfasından 5N1K bağlantısı, ikinci sayfadaki üç soru, yedinci sayfadaki düzenlenmiş örnek ve JPG bağlantısı kullanılabildi. |

## Cloudflare Workers kontrolü

PR’ın önceki **b35ae80** commit’inin ve ana dalın **d804b04** commit’inin Cloudflare Workers günlükleri, klonlama aşamasında **`Failed: root directory not found`** ile bitiyor. İki tetikleyicide de kök dizin `website`, fakat bu dizin iki Git ağacında da bulunmuyor. Workers derlemesi ve `wrangler` yüklemesi bu nedenle başlamıyor. [PR sürümünün Workers günlüğü](https://dash.cloudflare.com/12ad02514c0f4be41a4cf51ec7197aaa/workers/services/view/web-sitem/production/builds/4508c415-f62c-4837-8d43-7834f822b61d) · [Ana dalın Workers günlüğü](https://dash.cloudflare.com/12ad02514c0f4be41a4cf51ec7197aaa/workers/services/view/web-sitem/production/builds/06df1489-a2f1-40b4-a29c-4fe7f24947e1)

`www.telimenegitim.com` Vercel’den 200 dönüyor. Cloudflare hesabında `web-sitem` Worker’ı için bağlı özel alan adı listelenmiyor. Cloudflare Pages yönlendirmesi ayrı bir dağıtım. Bulgular Workers hatasının canlı Vercel sitesini veya Vercel Preview’ı engellemediğini gösteriyor. GitHub PR birleştirme durumu `UNSTABLE`, okunabilen dal kurallarında Workers’a ilişkin zorunlu durum kontrolü görünmüyor. Klasik özel dal korumasının ayrıntılarını okumaya mevcut entegrasyon izni yetmedi. Workers proje ayarları bu değişiklikte düzenlenmedi. [PR kontrolleri](https://github.com/Telimen44/web-sitem/pull/20/checks)
