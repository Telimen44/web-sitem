# Renkleri Bul

Site giriş noktası `/renkler.html` dosyasıdır. Depo kökünden statik HTTP sunucusuyla açılır. Vite çıktısı bu dizinin `dist/` klasöründe tutulur.

## Geliştirme ve kontrol

Bu dizinde Node.js 22.18 veya üzeriyle çalıştırın.

```sh
npm ci
npm run build
npx playwright install chromium
npm test
npm run test:soak
```

Testler kendi geçici statik sunucularını açar. Kurulu bir Chromium için `CHROMIUM_PATH`, ekran görüntüleri için `SCREENSHOTS` ortam değişkenleri kullanılabilir. Uzun kullanım testi 120 sepet yerleştirmesi sırasında JavaScript belleğini ve WebGL kaynaklarını örnekler.

## Görüntü ve ses

`src/toys.ts` oyuncakların geometrilerini tanımlar. `src/table.ts` masayı, oyuncakları ve sepetlere yerleştirilen nesneleri tek bir WebGL sahnesinde çizer. Ortografik kamera sabittir. Yeni deneme, boyut değişikliği veya öğrenci etkileşimi çizimi tetikler. Öğretmen hafif görünümü seçebilir. WebGL kaybında renk ve şekil hedefleri HTML ile çalışır.

`src/voices.json` metinleri 68 ses kaydıyla eşler. V1’de kullanılan 43 kaydın yanına aynı EMA Lightning Türkçe modeliyle 25 kayıt üretildi. Yeni dosyalarda aynı 0,90 konuşma hızı ve ses düzeyi normalizasyonu kullanıldı. Bir kaydı değiştirmek için aynı yoldaki MP3’ü güncelleyin veya manifesti düzenleyip projeyi derleyin. Yalnızca sesli yönerge açıksa bir oynatma hatasında öğretmen tekrar dinleyebilir veya yazılı yönergeyi seçebilir.

[EMA Lightning](https://huggingface.co/canberkkkkkk/ema-lightning) · [ONNX model kartı](https://huggingface.co/ozcancelik/ema-lightning-onnx)

## Öğretim ve kayıtlar

Renkleri Öğren modunda öğrenci renk örneğine ve ardından üç farklı oyuncağa dokunur. Rehberli denemelerde önce doğru seçenek işaretlenir. İpucu kaldırıldıktan sonra bağımsız deneme ve farklı nesneyle genelleme gelir. Tek hedef renk seçildiğinde ayırt etme denemesinde karşılaştırma için farklı bir renk kullanılır. Öğretmen oyun sırasında paneli açıp basamağı değiştirebilir.

Her profil, renk ve mod ayrı izlenir. Hata düzeltmesinin hemen ardından verilen doğru cevap ayrı kaydedilir. Gecikmeli değerlendirme için araya başka renkte bir değerlendirme girmesi veya bir gün geçmesi gerekir. Renk için son bağımsız denemelerdeki başarı, gecikmeli doğru ve genelleme başarısı birlikte ölçüt durumunu belirler. Oturumu bitirerek sonuçları, panelden ilgili modun renk tablosunu görebilirsiniz.

Takma ad ve öğrenci numarası desteklenir. Misafir ve adlandırılmış profillerin kayıtları bu tarayıcının localStorage alanında tutulur. V1 kayıtlarının öğrenci kimliği bulunmadığı için panelde ayrı bir arşiv olarak gösterilir.
