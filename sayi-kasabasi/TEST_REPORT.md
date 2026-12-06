# Test ve inceleme raporu
6 Aralık 2026 · Sayma Bahçesi geliştirme dalı
## Tekrarlanabilir kontroller
| Kontrol | Koşul | Sonuç |
|---|---|---|
| TypeScript ve statik paket | npm run build | Başarılı |
| Çekirdek ve öğrenci simülasyonları | npm test | 10/10 geçti |
| Yazı örnekleri | Düz, eğik girişli, kalem kaldırmalı ve hafif sapmalı 4 geçerli; boş/nokta/yatay/ters/kısa/karalama/kesik 7 geçersiz | Bu örneklerde 0/4 yanlış ret, 0/7 yanlış kabul |
| Chromium | 1366×768, 1920×1080, 820×1180, 390×844 | İlk hasat, eksik/fazla miktar, geri alma, bağımsız bitirme, duraklatma, yenileme, ilk yanıt ve profil ayrımı geçti |
| Masaüstü beceri turu | Öğretmen panelinden tek/çok, fidan sulama, sayma, işaret, iki yönde eşleme, genelleme ve yazma | Model ve ardından rehberli uygulama gerçek kontrollerle tamamlandı |
| Giriş | Masaüstünde sürükle-bırak, dokunmatik emülasyonunda iki dokunuş, fareyle çizgi | Sepete doğru nesne geldi; kaydedilmiş dikey 1 kabul edildi |
| Bağımlılık | npm audit --omit=dev | Çalışma zamanı bağımlılıkları için bilinen 0 bulgu |
## Performans örneklemi
tests/session.py, 1366×768 Linux Chromium, yerel HTTP ve yazılım grafik sürücüsü. 120 requestAnimationFrame çağrısında kare aralığı medyan 16,7 ms, p95 16,8 ms. Bu değer tarayıcının çağrı aralığıdır. İlk ölçümde kaynak aktarımı 837.992 bayt, pencere load olayı 274 ms. Ağ önbelleği ve makineye göre değişir.
31 kez mola → kasaba → bahçeye dönüş. Çöp toplama sonrasında 1., 11., 21. ve 31. girişte DOM düğümü 225. JS heap sırasıyla 3.912.704, 4.021.900, 4.026.328 ve 4.056.720 bayt. Bu kısa örnek uzun süreli cihaz pilotunun yerini tutmaz.
## Davranış kanıtları
- Başlangıç öğrencisi yalnızca model ve rehberli tanışma ile başlar. Öğrenme ölçütünü karşılayan simülasyon, 1 sayısının tüm beceri dallarına ulaşır.
- İpucuyla başarı ve tekrar seçilen yanlış cevap ayrı tutulur. Yanlış miktar ve bitirme onayı tarayıcıda kontrol edildi.
- Aynı tohumla aynı seçenek sırası, örnekler arasında konum değişimi, profil ayrımı ve yarım görev devamı sınandı.
- Yazma ve genelleme güçlüğünde diğer beceriler korunur. Başarısız kalıcılık yoklamasından sonra yeniden öğretimden bağımsız denemeye geri dönüş doğrulandı.
- Sayı 2 ve 6/9 ayrımı bu bölümde öğretilmediği için gerçek oyun testleri ilgili faza bırakıldı.
## Görsel ve işitsel inceleme
review/acilis.png ve review/bahce.png çalışan oyunun ekranından alındı. review/oynanis.mp4 Chromium'un gerçek karelerinden üretilen sessiz H.264 oynanış kaydıdır. Öğretici konuşma kaydı ve sınıf içi dinleme testi yok. Fiziksel akıllı tahta ve gerçek öğrenciyle test yapılmadı.
