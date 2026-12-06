# Türkçe ses envanteri

Ücretli üretim kullanıcı kararıyla bekliyor. Oyun yalnızca yerel, kabul edilmiş dosyaları çalar. Kaynak metin src/cues.ts, etkin kayıt listesi assets/voices.json. Hazır listesi değişince bu belgeyi yeniden üret.

## Kayıt ve kabul

1. Aynı Türkçe metinle adayların sayı vurgusu, hız ve düzeltme tonu dinlenir. Ücretli işlem için ayrıca maliyet ve onay gerekir.
2. Seçilen anlatıcının kullanılabilir lisansı, üretim tarihi ve kaynak kimliği her dosya için assets/voice/sources.json içine kaydedilir.
3. WAV ana kaydı dinle; FFmpeg loudnorm ile başlangıç hedefi −18 LUFS, gerçek tepe en çok −1.5 dBTP. Tek kelime kayıtlarını kulakla eşle. MP3 dışa aktar. Kesilme, tıklama, söyleyiş ve sahne senkronunu kontrol et.
4. İncelenen dosyanın kimliğini assets/voices.json listesine ekle ve node --experimental-strip-types tools/audio_inventory.mjs çalıştır.

## Katalog

| Kimlik | Metin | Aşama | Bölge | Konuşan | Dosya | Durum | Kaynak ve lisans |
|---|---|---|---|---|---|---|---|
| readIndependent | Etikete bak. Sepeti etikette yazan miktarda doldur. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/readIndependent.mp3 | Üretim bekliyor | Seçim bekliyor |
| labelIndependent | Gruba bak. Bu gruba uygun etiketi seç. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/labelIndependent.mp3 | Üretim bekliyor | Seçim bekliyor |
| singleIndependent | Tek başına olanı bul. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/singleIndependent.mp3 | Üretim bekliyor | Seçim bekliyor |
| matchIndependent | Her fidana su ver. Bitirince hazır işaretine dokun. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/matchIndependent.mp3 | Üretim bekliyor | Seçim bekliyor |
| countIndependent | Daldakini bir kez say. Hazır olduğunda teslim et. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/countIndependent.mp3 | Üretim bekliyor | Seçim bekliyor |
| sameIndependent | Ada’nın getirdiğiyle aynı olanı bul. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/sameIndependent.mp3 | Üretim bekliyor | Seçim bekliyor |
| symbolIndependent | Bir işaretini bul. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/symbolIndependent.mp3 | Üretim bekliyor | Seçim bekliyor |
| welcome | Sayma Bahçesi’ne hoş geldin. Bahçıvan Ada seni bekliyor. | Gezinme | Sayma Bahçesi | Bahçıvan Ada | assets/voice/welcome.mp3 | Üretim bekliyor | Seçim bekliyor |
| next | Şimdi sıra sende. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/next.mp3 | Üretim bekliyor | Seçim bekliyor |
| same | Elimdekine bakalım. Aynısını bulalım. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/same.mp3 | Üretim bekliyor | Seçim bekliyor |
| single | Burada bir tane var. Burada birkaç tane var. Bir tane olanı bul. | Tanıtım ve model | Sayma Bahçesi | Öğretici | assets/voice/single.mp3 | Üretim bekliyor | Seçim bekliyor |
| match | Her fidana bir damla su ver. Önce suyu seç, sonra bir fidana dokun. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/match.mp3 | Üretim bekliyor | Seçim bekliyor |
| count | Bir. Bu nesneye bir kez dokunduk. Burada bir tane var. | Tanıtım ve model | Sayma Bahçesi | Öğretici | assets/voice/count.mp3 | Üretim bekliyor | Seçim bekliyor |
| symbol | Bu, bir rakamı. Bir tane olduğunu gösterir. Bir işaretini bul. | Tanıtım ve model | Sayma Bahçesi | Öğretici | assets/voice/symbol.mp3 | Üretim bekliyor | Seçim bekliyor |
| read | Etikette bir yazıyor. Sepete bir tane koy. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/read.mp3 | Üretim bekliyor | Seçim bekliyor |
| label | Burada bir tane var. Bir yazan etiketi seç. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/label.mp3 | Üretim bekliyor | Seçim bekliyor |
| write | Yukarıdan aşağıya doğru çiziyorum. Bu, bir rakamı. | Tanıtım ve model | Sayma Bahçesi | Öğretici | assets/voice/write.mp3 | Üretim bekliyor | Seçim bekliyor |
| writeGuided | Başlangıç noktasından aşağıya doğru çiz. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/writeGuided.mp3 | Üretim bekliyor | Seçim bekliyor |
| writeAlone | Etiketin üzerine bir yaz. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/writeAlone.mp3 | Üretim bekliyor | Seçim bekliyor |
| retry | Birlikte bakalım. | Hata düzeltme | Sayma Bahçesi | Öğretici | assets/voice/retry.mp3 | Üretim bekliyor | Seçim bekliyor |
| sameHint | Elimdeki nesnenin biçimine bak. | Hata düzeltme | Sayma Bahçesi | Öğretici | assets/voice/sameHint.mp3 | Üretim bekliyor | Seçim bekliyor |
| singleHint | Tek başına duran gruba bakalım. | Hata düzeltme | Sayma Bahçesi | Öğretici | assets/voice/singleHint.mp3 | Üretim bekliyor | Seçim bekliyor |
| matchHint | Henüz sulanmamış fidana bakalım. | Hata düzeltme | Sayma Bahçesi | Öğretici | assets/voice/matchHint.mp3 | Üretim bekliyor | Seçim bekliyor |
| repeat | Yönergeyi tekrar dinleyebilirsin. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/repeat.mp3 | Üretim bekliyor | Seçim bekliyor |
| empty | Sepet boş. İçine bir tane koy. | Hata düzeltme | Sayma Bahçesi | Öğretici | assets/voice/empty.mp3 | Üretim bekliyor | Seçim bekliyor |
| over | Sepette birkaç tane var. Bize bir tane gerekiyor. Birini bırakıp diğerlerini geri koyalım. | Hata düzeltme | Sayma Bahçesi | Öğretici | assets/voice/over.mp3 | Üretim bekliyor | Seçim bekliyor |
| one | Bir. | Tanıtım ve model | Sayma Bahçesi | Öğretici | assets/voice/one.mp3 | Üretim bekliyor | Seçim bekliyor |
| total | Bir tane oldu. | Sonuç | Sayma Bahçesi | Öğretici | assets/voice/total.mp3 | Üretim bekliyor | Seçim bekliyor |
| finish | Hazır olduğunda teslim et. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/finish.mp3 | Üretim bekliyor | Seçim bekliyor |
| correct | Tam istediğim gibi. Teşekkür ederim. | Sonuç | Sayma Bahçesi | Bahçıvan Ada | assets/voice/correct.mp3 | Üretim bekliyor | Seçim bekliyor |
| paired | Her fidan suyunu aldı. | Sonuç | Sayma Bahçesi | Bahçıvan Ada | assets/voice/paired.mp3 | Üretim bekliyor | Seçim bekliyor |
| writingHint | Önce başlangıç noktasına bakalım. Sonra aşağıya doğru çizelim. | Hata düzeltme | Sayma Bahçesi | Öğretici | assets/voice/writingHint.mp3 | Üretim bekliyor | Seçim bekliyor |
| pause | Mola zamanı. | Gezinme | Sayma Bahçesi | Öğretici | assets/voice/pause.mp3 | Üretim bekliyor | Seçim bekliyor |
| resume | Bahçeye dön. | Gezinme | Sayma Bahçesi | Öğretici | assets/voice/resume.mp3 | Üretim bekliyor | Seçim bekliyor |
| play | Oyuna başla. | Gezinme | Sayma Bahçesi | Öğretici | assets/voice/play.mp3 | Üretim bekliyor | Seçim bekliyor |
| listen | Tekrar dinle. | Gezinme | Sayma Bahçesi | Öğretici | assets/voice/listen.mp3 | Üretim bekliyor | Seçim bekliyor |
| hint | Birlikte yapalım. | Gezinme | Sayma Bahçesi | Öğretici | assets/voice/hint.mp3 | Üretim bekliyor | Seçim bekliyor |
| basket | Sepet. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/basket.mp3 | Üretim bekliyor | Seçim bekliyor |
| done | Hazır. | Gezinme | Sayma Bahçesi | Öğretici | assets/voice/done.mp3 | Üretim bekliyor | Seçim bekliyor |
| undo | Geri al. | Gezinme | Sayma Bahçesi | Öğretici | assets/voice/undo.mp3 | Üretim bekliyor | Seçim bekliyor |
| town | Kasabaya dön. | Gezinme | Sayma Bahçesi | Öğretici | assets/voice/town.mp3 | Üretim bekliyor | Seçim bekliyor |
| delivery | Sepet hazır. Bahçemiz büyüyor. | Sonuç | Sayma Bahçesi | Bahçıvan Ada | assets/voice/delivery.mp3 | Üretim bekliyor | Seçim bekliyor |
| take | Önce bir nesne seç. Sonra sepete dokun. | Hata düzeltme | Sayma Bahçesi | Öğretici | assets/voice/take.mp3 | Üretim bekliyor | Seçim bekliyor |
| symbolHint | Uzun, dik duran bir işaretini bul. | Hata düzeltme | Sayma Bahçesi | Öğretici | assets/voice/symbolHint.mp3 | Üretim bekliyor | Seçim bekliyor |
| helpModel | Beni izle. Sonra birlikte yapacağız. | Hata düzeltme | Sayma Bahçesi | Öğretici | assets/voice/helpModel.mp3 | Üretim bekliyor | Seçim bekliyor |
| more | Birden fazla. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/more.mp3 | Üretim bekliyor | Seçim bekliyor |
| water | Su. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/water.mp3 | Üretim bekliyor | Seçim bekliyor |
| mark | Bahçe etiketi. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/mark.mp3 | Üretim bekliyor | Seçim bekliyor |
| make-apple | Sepete bir elma koy. Hazır olduğunda teslim et. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/make-apple.mp3 | Üretim bekliyor | Seçim bekliyor |
| transfer-apple | Bahçe tezgâhına bir elma götürelim. Sepeti sen hazırla. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/transfer-apple.mp3 | Üretim bekliyor | Seçim bekliyor |
| model-apple | Bir elma alıyorum. Sepete koyuyorum. Sepette bir tane var. | Tanıtım ve model | Sayma Bahçesi | Öğretici | assets/voice/model-apple.mp3 | Üretim bekliyor | Seçim bekliyor |
| make-pear | Sepete bir armut koy. Hazır olduğunda teslim et. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/make-pear.mp3 | Üretim bekliyor | Seçim bekliyor |
| transfer-pear | Bahçe tezgâhına bir armut götürelim. Sepeti sen hazırla. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/transfer-pear.mp3 | Üretim bekliyor | Seçim bekliyor |
| model-pear | Bir armut alıyorum. Sepete koyuyorum. Sepette bir tane var. | Tanıtım ve model | Sayma Bahçesi | Öğretici | assets/voice/model-pear.mp3 | Üretim bekliyor | Seçim bekliyor |
| make-seedling | Sepete bir fidan koy. Hazır olduğunda teslim et. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/make-seedling.mp3 | Üretim bekliyor | Seçim bekliyor |
| transfer-seedling | Bahçe tezgâhına bir fidan götürelim. Sepeti sen hazırla. | Görev ve yönlendirme | Sayma Bahçesi | Öğretici | assets/voice/transfer-seedling.mp3 | Üretim bekliyor | Seçim bekliyor |
| model-seedling | Bir fidan alıyorum. Sepete koyuyorum. Sepette bir tane var. | Tanıtım ve model | Sayma Bahçesi | Öğretici | assets/voice/model-seedling.mp3 | Üretim bekliyor | Seçim bekliyor |

57 kayıt planlandı. 0 kayıt kullanıma açık.
