# Mimari ve tekrar üretim
## Başlangıç
Temel commit 107e19526d16e6beb43e89baaf07032cb5fbfbb3. Site statiktir. Mahalle Postası'nın yerel öğrenci kayıtları, desteği ayrı kaydetme, giriş eşleme ve iptal edilebilir ses oynatma ilkeleri incelendi. Harf şekli çıkarıcısının tam dikey çizgide genişlik beklemesi 1 yazımı için ayrı doğrulayıcı gerektirdi. Mahalle Marketi dokun-seç ve dokun-yerleştir ile bağımsız statik oyun dağıtımına örnektir.
## Çalıştırma
Node 22.18+ ile bu klasörde `npm ci`, `npm run build`, `npm test`. Depo kökünde `python -m http.server 4173` ile /sayi-kasabasi/ açılır. Python Playwright, Chromium ve FFmpeg bulunan Cloud ortamında `npm run test:browser` geçici sunucu açar. `python tests/browser.py --capture` belge görüntülerini ve sessiz hareket inceleme videosunu yeniler. Vercel bağımlılık kurmadan HTML, stil, font ve hazır assets/game.js sunar.
## Veri akışı
Öğrenci eylemi → deneme doğrulaması → ilk cevap ve destek kaydı → IndexedDB işlemi → bir sonraki görev. learning.ts içinde ön koşul grafiği, öneri, tohumlu seçenek sırası ve yazım değerlendirmesi bulunur. Görünüm bir görevi yeniden açtığında eldeki nesne, sepet, çizgi, destek ve ilk yanıtı kullanır. İlerleme sayı 1 ve ön koşulları için tasarlanmıştır. Yeni sayı eklenirken beceri anahtarı sayı ve beceri çiftine genişletilecek, mevcut anahtarların v1 geçişi tanımlanacaktır.
## Sahne ve giriş
Blender 4.3 render kaynakları tools içinde bulunur. Nesneler WebP olarak sunulur. PixiJS su hareketini gösterir. WebGL kullanılamayan cihaz sabit kasabayla aynı öğretim akışını kullanır. Çizim Canvas 2D'dir. Öğretim hareketleri nesne ve hedefin gerçek ekran koordinatlarına göre hesaplanır. Sahne değiştirildiğinde eski animasyonun geri çağrısı yeni denemeye işlemez.
## Veri güvenliği
IndexedDB sayi-kasabasi, şema sürümü 1, profiles deposu. Takma ad veya otomatik ad kullanılabilir. Tek profil anlık görüntüsü atomik yazılır. Sıra ve revizyon denetimi eski sekmenin yeni ilerlemeyi ezmesini önler. Kapalı depolamada yalnızca açık oturum sürer. Dışa/içe aktarma ve sürümlü geçiş örnekleri Faz 9 kapsamındadır. Öğrenci verileri sunucuya gönderilmez.
## Kaynak üretimi
Mevcut renderları normal kod değişikliğinde yeniden üretme. Sanat düzenlemesi gerekirse klasörde Blender ile tools/render_art.py veya yalnızca bahçe için tools/garden_scene.py çalıştır. PNG çıktısı alfa korunarak WebP kalite 90–91'e dönüştürülür. Derlemenin parçası olan Blender veya GPU zorunluluğu yoktur.
## Performans
Uygun cihaz hedefi 60 FPS, düşük donanım hedefi kararlı 30 FPS. Dünya efekt döngüsünün üst sınırı 30 FPS'tir. Düşük ve sade profiller, gizli sekme ve öğretim sahnesi bu döngüyü durdurur. Mobilya ve çevre önceden render edilir. Hareketli nesneler ayrı katmanda çizilir. Fiziksel tahta ve uzun süreli bellek profili kabul öncesi alınacaktır.
