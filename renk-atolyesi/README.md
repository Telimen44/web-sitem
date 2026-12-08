# Renkleri Bul

Site giriş noktası `/renkler.html` dosyasıdır. Depo kökünden statik HTTP sunucusuyla açılır. Vite çıktısı bu dizinin `dist/` klasöründe tutulur. Böylece sitenin diğer oyunlarıyla aynı dağıtımda çalışır.

## Geliştirme ve kontrol

Bu dizinde Node.js 22.18 veya üzeriyle çalıştırın.

```sh
npm ci
npm run build
npx playwright install chromium
npm test
```

Test kendi geçici statik sunucusunu açar. Kurulu bir Chromium için `CHROMIUM_PATH`, ekran görüntülerini saklamak için `SCREENSHOTS` ortam değişkenlerini kullanabilirsiniz.

## İçerik ve ses

Oyuncaklar `src/toys.ts` içinde Three.js geometrilerinden oluşturulur. Menü resimleri aynı geometrilerin WebP çıktılarıdır. Oyun sahneleri tek bir WebGL bağlamında istek üzerine çizilir. Geri bildirimler Web Animations API ile oynatılır.

`src/voices.json` her yönergenin metnini ve MP3 yolunu eşler. 42 yeni kayıt, EMA Lightning Türkçe modelinin ONNX sürümüyle Cloud CPU üzerinde 0,90 hızda üretilmiş ve ses düzeyleri dengelenmiştir. “Tebrikler” kaydı Eşini Bul koleksiyonundan gelir. Kayıt değiştirmek için aynı yoldaki MP3’ü güncelleyin veya manifesti düzenleyip projeyi derleyin. Ses üretimi oyunun kurulumu veya çalışması için gerekli değildir.

[EMA Lightning](https://huggingface.co/canberkkkkkk/ema-lightning) · [ONNX model kartı](https://huggingface.co/ozcancelik/ema-lightning-onnx)

## Değerlendirme

İlk seçimi doğru olan deneme bağımsız doğru sayılır. Hatalı bir ilk seçimden sonra gelen doğru seçim ipuçlu kaydedilir. Her yanlış seçim ayrıca sayılır. Renk bazındaki yüzde, ilk seçimi doğru olan denemelerin renk için başlatılmış değerlendirmelere oranıdır. Renk tanıtımları ayrı tutulur.

Hata düzeltmesinden sonra aynı renk yeni, ipucusuz bir denemede sunulur. Bu tekrar, belirlenen son sorudan sonra da yapılabilir. Oturum her zaman bitirilebilir. Öğretmenin seçtiği renk sayısı etkinlikteki seçenek sayısını sınırlar. Öğretmen panelindeki kaydedilen ilerleme aynı tarayıcının toplamlarını gösterir.
