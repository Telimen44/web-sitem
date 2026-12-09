import { readFileSync } from 'node:fs';

export const reading = '/etkinlikler/okudugunu-anlama/';
export const visual = '/etkinlikler/gorsel-algi/';
export const maths = '/etkinlikler/matematik/';
export const autism = '/etkinlikler/otizm/';
export const overview = '/ozel-egitim/';
export const materialsPath = '/materyaller/';
export const worksheetTool = '/matematik-calisma-kagidi.html';
export const regulation = '/materyaller/06110901_yonetmelik06.02.2025.pdf';
const sentences = 'okudugunu-anlama-cumleleri';
const questions = '5n1k-calisma-kagidi';
const stories = JSON.parse(readFileSync(new URL('./5n1k.json', import.meta.url), 'utf8'));

export const materials = [
    {
        slug: questions,
        name: '5N1K Çalışma Kâğıdı PDF',
        description: 'Beş kısa Türkçe metinle kim, ne, nerede, ne zaman, neden ve nasıl sorularını çalışın. 5N1K çalışma kâğıtlarını ve cevap anahtarını PDF indirin.',
        intro: 'Beş kısa metnin her biri altı 5N1K sorusu ve yazılı cevap alanları içerir. İlk iki sayfa ikişer cümleden oluşur. Sonraki üç sayfa kısa paragraflar içerir. Altıncı sayfa cevap anahtarıdır.',
        skills: ['Kim, ne, nerede ve ne zaman sorularına metinden yanıt bulma', 'Olayın nedenini ve nasıl gerçekleştiğini açıklama', 'Cevabı kısa ve anlaşılır biçimde yazma'],
        level: 'Kısa cümleleri bağımsız okuyabilen veya yetişkinin okuduğu bir metni dinleyip yanıtlayabilen öğrenciler. Tek cümleyle çalışan öğrenciler için önce Okuduğunu Anlama Cümleleri serisi kullanılabilir.',
        teaching: 'İlk metinde iki soruyu birlikte çözün. Öğrenciden yanıtın geçtiği yeri işaretlemesini isteyin. Gerektiğinde yanıtı sözlü alın ve aynı metni daha sonra yazılı olarak tekrar edin.',
        pages: [...stories.map(story => ({
            name: story.title,
            alt: `“${story.title}” başlıklı metin, altı soru ve cevap satırları`,
            text: story.text,
            questions: story.answers.map(([question]) => question)
        })), {
            name: 'Cevap anahtarı',
            alt: 'Beş kısa metnin 5N1K soruları için örnek yanıtlar'
        }]
    },
    {
        slug: sentences,
        name: 'Okuduğunu Anlama Cümleleri',
        description: 'Günlük yaşamı anlatan kısa, görselli cümleleri okuyup soruları cevaplayın. On sayfalık okuduğunu anlama etkinliğini PDF indirin.',
        intro: 'On çalışma kâğıdı, günlük yaşamdan kısa cümleler ve resimlerle başlar. Öğrenci cümleyi okur, kim, ne, nerede ve ne zaman gibi soruların cevaplarını ilgili satıra yazar.',
        skills: ['Basit cümledeki kişiyi ve eylemi belirleme', 'Yer ve zaman bilgisini bulma', 'Kısa cevap yazma'],
        level: 'Sözcük okumadan tek cümleyi anlamaya geçen öğrenciler. Bağımsız okuma öncesinde aynı sayfayla dinlediğini anlama çalışılabilir.',
        teaching: 'İlk cümleyi sesli okuyup resme bakın. Sonra aynı cümlede bir kişi ve bir yer sorusunun yanıtını buldurun. Öğrenci için gerekli olduğunda, yazmadan önce işaretleme veya sözlü yanıt kullanın.',
        pages: [
            { name: 'Market alışverişi', alt: 'Sude’nin marketten süt almasıyla ilgili cümle ve sorular', text: 'Sude dün marketten süt aldı.', questions: ['Kim süt aldı?', 'Ne zaman aldı?', 'Nereden aldı?'] },
            { name: 'Bisiklete binme', alt: 'Bisiklete binmeyle ilgili kısa cümle ve okuduğunu anlama soruları' },
            { name: 'Pazara gitme', alt: 'Mert’in annesiyle pazara gitmesini anlatan cümle ve sorular' },
            { name: 'Park ve kitap', alt: 'Ali’nin parkta top oynaması ve Ayşe’nin kitap okumasıyla ilgili cümleler' },
            { name: 'Pazar ve şiir', alt: 'Pazardan elma alma ve okulda şiir okuma üzerine iki kısa alıştırma' },
            { name: 'Pazara yürüyüş', alt: 'Rüya’nın babasıyla pazara yürümesine ilişkin cümle ve sorular' },
            { name: 'Fidan dikme', alt: 'Doruk’un bahçede fidan dikmesine ilişkin cümle ve sorular' },
            { name: 'Süt ve top', alt: 'Ekin’in süt içmesi ve Taha’nın top oynamasıyla ilgili cümleler' },
            { name: 'Simit ve resim', alt: 'Lale’nin simit yemesi ve Bora’nın resim çizmesiyle ilgili cümleler' },
            { name: 'Kedi ve muz', alt: 'Kedi görme ve muz yeme hakkında iki kısa okuma alıştırması' }
        ],
        imageExtension: 'jpg'
    }
];

export const articles = [
    {
        path: '/etkinlikler/', name: 'Özel Eğitim Etkinlikleri',
        description: 'Okuduğunu anlama, görsel algı ve özel eğitim matematik etkinliklerini hedef beceriye göre seçin. Akıllı tahta oyunları ve yazdırılabilir PDF’ler.',
        intro: 'Sınıfta, destek eğitim odasında veya evde kullanılabilecek etkinlikleri hedef beceriye göre inceleyin. Her oyun sayfasında öğrencinin ne yapacağı, hangi becerileri çalışacağı ve öğretmen için bir uygulama önerisi bulunur.',
        sections: [
            { title: 'Bir etkinlik seçin', text: 'Önce tek bir öğrenme hedefi yazın. Örneğin kısa cümlede kişiyi bulma, iki sayıyı karşılaştırma veya eksilen nesneyi fark etme. Öğrencinin bildiği örneklerle başlayın.', links: [reading, visual, maths, autism] },
            { title: 'Uygulamayı tamamlayın', text: 'Tahtadaki ilk örneği birlikte çözün. Sonraki iki örnekte öğrencinin bağımsız tepkisini gözleyin. Aynı beceriyi farklı bir görselle, gerçek nesneyle veya kısa bir kâğıt etkinliğiyle tekrar edin.', links: ['/oyunlar/', materialsPath, '/ozel-egitim/bep/'] }
        ]
    },
    {
        path: reading, name: 'Okuduğunu Anlama Etkinlikleri',
        description: 'Tek cümle, kısa metin ve 5N1K sorularıyla okuduğunu anlama çalışın. PDF çalışma kâğıtlarını ve etkileşimli oyunları inceleyin.',
        intro: 'Tek kelimeyle görsel eşleştirmeden kısa metin sorularına geçin. Önce öğrencinin metni okuyup okumadığını ve okuduğu bilgiyi anlayıp anlamadığını ayrı ayrı gözlemleyin.',
        sections: [
            { title: 'Cümleden paragrafa geçiş', text: 'Tek cümlede kişiyi ve eylemi bulmayla başlayın. Birden fazla cümleyi anlamaya hazır öğrencilerle 5N1K sorularındaki yer, zaman, neden ve oluş biçimine geçin. Yanıtın dayandığı ifadeyi birlikte işaretleyin.', links: [`/materyaller/${sentences}/`, `/materyaller/${questions}/`] },
            { title: 'Akıllı tahtada okuma pratiği', text: 'Bir kelimenin görsel karşılığını seçmek için Gör ve Seç’i açın. Kısa paragrafı okuyup soruya kanıt göstermeye hazır öğrencilerle Okuma Serüveni’ne geçin.', links: ['/oyunlar/gor-ve-sec/', '/oyunlar/okuma-seruveni/', '/oyunlar/anlam-koprusu/'] }
        ]
    },
    {
        path: visual, name: 'Görsel Algı Etkinlikleri',
        description: 'Gölge eşleştirme, farklı olanı bulma, görsel takip ve eksilen nesneyi hatırlama için akıllı tahta etkinlikleri.',
        intro: 'Görsel ayırt etme, görsel hafıza ve hareketli hedef takibi ayrı becerilerdir. Öğrencinin ihtiyacına uygun tek bir görevle başlayıp ekrandaki seçenekleri birlikte inceleyin.',
        sections: [
            { title: 'Benzerlikleri ve farklılıkları bulma', text: 'Görsel Algı Dünyası’nın gölge görevinde nesnenin dış çizgisini izleyin. Farklı Olanı Bul’da öğrenciye seçimini bir özellik üzerinden açıklama fırsatı verin.', links: ['/oyunlar/gorsel-algi-dunyasi/', '/oyunlar/farkli-olani-bul/', '/oyunlar/renkleri-bul/'] },
            { title: 'Görsel hafıza ve takip', text: 'Ne Eksildi? oyununda başlangıç düzeyini ve yeterli süreyi seçin. Hareket takibi için Sihirli Bardaklar’a geçmeden önce gerçek bardaklarla bir deneme yapın.', links: ['/oyunlar/ne-eksildi/', '/oyunlar/sihirli-bardaklar/', '/oyunlar/esini-bul/'] }
        ]
    },
    {
        path: maths, name: 'Özel Eğitim Matematik Etkinlikleri',
        description: 'Sayı tanıma, ritmik sayma, temel işlemler ve para kullanma için akıllı tahta oyunları ve matematik çalışma kâğıdı aracı.',
        intro: 'Öğrencinin önce miktarı nesnelerle göstermesini, sonra sayıyı tanımasını ve yazmasını isteyin. Sayı, işlem veya para kullanma hedefi için bildiği aralıktan bir başlangıç örneği seçin.',
        sections: [
            { title: 'Sayı ve işlem becerileri', text: 'Sayı Treni Seferi ile eksik sayıyı bulun, Sayıları Karşılaştır ile iki miktarı kıyaslayın. İşlemin anlamı yerleştikten sonra Matematik Defteri’nde sonucu yazarak çalışın.', links: ['/oyunlar/sayi-treni-seferi/', '/oyunlar/sayilari-karsilastir/', '/oyunlar/ritmik-sayma/', '/oyunlar/matematik-defteri/'] },
            { title: 'Günlük yaşam ve yazdırılabilir tekrar', text: 'Mahalle Marketi’nde listedeki ürünleri bulup tam parayla ödemeden para üstüne geçin. Çalışma kâğıdı aracında hedef konuyu ve soru sayısını seçerek kısa bir yoklama hazırlayın.', links: ['/oyunlar/mahalle-marketi/', worksheetTool] }
        ]
    },
    {
        path: autism, name: 'Otizm İçin Eğitici Oyunlar ve Etkinlikler',
        description: 'Otistik öğrencilerle renk eşleştirme, görsel hafıza ve günlük yaşam etkinliklerini bireysel hedeflere göre uyarlama örnekleri.',
        intro: 'Oyun seçimini öğrencinin ilgi alanı, duyusal tercihleri ve bireysel eğitim hedefleri belirlesin. Aynı oyun, farklı öğrenciler için farklı süre ve destek düzeyi gerektirebilir.',
        sections: [
            { title: 'Eşleştirme ve görsel hafıza', text: 'Renkleri Bul’da tek bir hedef renk ve öğrencinin tercih ettiği yönerge biçimiyle başlayın. Ne Eksildi? oyununda üç nesne ve rahat bir inceleme süresi seçin. Öğrenci isterse oyuna ara verebileceği yeri baştan gösterin.', links: ['/oyunlar/renkleri-bul/', '/oyunlar/ne-eksildi/'] },
            { title: 'Günlük yaşamda sıralı yönerge', text: 'Mahalle Marketi’nde kısa bir listeyle iki adımı modelleyin: ürünü bulma ve sepete koyma. Ardından aynı sırayı sınıftaki gerçek nesnelerle çalışın. Öğrencinin bağımsız yaptığı adımı ve gereken desteği kaydedin.', links: ['/oyunlar/mahalle-marketi/', '/ozel-egitim/bep/'] }
        ]
    },
    {
        path: overview, name: 'Özel Eğitim Nedir?',
        description: 'Özel eğitimin amaçlarını, bireyselleştirilmiş eğitim programını, eğitim ortamlarını ve öğretmenler için etkinlik örneklerini inceleyin.',
        intro: 'Özel eğitim, öğrencinin eğitim performansı ve gereksinimleri dikkate alınarak planlanan öğretim ve destek hizmetlerini kapsar. Amaç, öğrencinin öğrenmeye, iletişime ve günlük yaşama katılımını artırmaktır.',
        sections: [
            { title: 'Okulda planlama', text: 'Öğretim hedefi öğrencinin mevcut performansından hareketle belirlenir. Materyal, yönerge, süre ve yanıt biçimi bu hedefe göre uyarlanabilir. Planlama ve değerlendirmeye aile de katılabilir.', links: ['/ozel-egitim/bep/', '/ozel-egitim/yetersizlik-turleri/'] },
            { title: 'Kaynaklar ve eğitim ortamları', text: 'Eğitsel değerlendirme, yerleştirme ve destek eğitim hakkında okul yönetimi veya Rehberlik ve Araştırma Merkezi’nden (RAM) bilgi alınabilir.', links: ['/ozel-egitim/yasal-haklar/', '/etkinlikler/', materialsPath] }
        ]
    },
    {
        path: '/ozel-egitim/yetersizlik-turleri/', name: 'Özel Eğitimde Yetersizlik Türleri',
        description: 'Özel eğitimde karşılaşılan destek gereksinimlerini ve görsel, işitsel, motor veya öğrenme alanlarına göre sınıf uyarlamalarını inceleyin.',
        intro: 'Özel eğitimde öğrenciler bilişsel, duyusal, fiziksel, iletişimsel veya akademik alanlarda farklı desteklere ihtiyaç duyabilir. Aynı tanıya sahip öğrencilerin sınıf içindeki gereksinimleri değişebilir.',
        sections: [
            { title: 'Duyusal ve motor erişim', text: 'Görme yetersizliğinde erişilebilir metin, yüksek kontrast, ses veya dokunsal materyal değerlendirilebilir. İşitme yetersizliğinde öğrencinin kullandığı iletişim biçimine göre görsel yönerge ve uygun dil desteği sağlanabilir. Motor erişim için kontrol boyutu ve yanıt biçimi uyarlanabilir.' },
            { title: 'İletişim, düşünme ve öğrenme', text: 'Zihinsel yetersizlikte veya özel öğrenme güçlüğünde görev basamakları ve alıştırma biçimi performansa göre planlanabilir. Dil ve konuşma güçlüğü veya otizmle ilgili iletişim gereksinimlerinde öğretmen öğrencinin kullandığı iletişim araçlarını ve yönerge biçimini dikkate alabilir.', links: ['/ozel-egitim/bep/', autism] }
        ]
    },
    {
        path: '/ozel-egitim/bep/', name: 'BEP Nedir? Bireyselleştirilmiş Eğitim Programı',
        description: 'BEP’in içeriğini, ölçülebilir öğretim hedefi yazmayı ve destek eğitimde ilerlemeyi değerlendirmeyi örnekle öğrenin.',
        intro: 'Bireyselleştirilmiş Eğitim Programı (BEP), öğrencinin mevcut performansına ve eğitim gereksinimlerine göre belirlenen hedefleri, sunulacak desteği ve değerlendirme biçimini içerir.',
        sections: [
            { title: 'Performanstan ölçülebilir hedefe', text: 'Önce öğrencinin yardımla ve bağımsız yapabildiği adımları belirleyin. Örneğin “öğrenci kısa bir cümleyi okuduktan sonra dört denemenin üçünde cümledeki kişiyi bağımsız gösterir” gibi gözlenebilir bir hedef yazın.' },
            { title: 'Uygulama ve değerlendirme', text: 'BEP geliştirme birimi, aile ve ilgili eğitimcilerden gelen bilgiyi birlikte değerlendirir. Kullanılan yönergeyi, sağlanan ipucunu ve öğrencinin yanıtını kayıt altına alın. Hedef ve desteği öğrencinin ilerlemesine göre yeniden gözden geçirin.', links: ['/ozel-egitim/yasal-haklar/', reading] }
        ]
    },
    {
        path: '/ozel-egitim/yasal-haklar/', name: 'Özel Eğitim Hakları ve Eğitim Ortamları',
        description: 'Özel eğitimde eğitsel değerlendirme, kaynaştırma veya bütünleştirme ve destek eğitim hakkında temel kaynaklara ulaşın.',
        intro: 'Anayasa’nın 42. maddesi eğitim hakkını düzenler. Özel eğitim hizmetlerine ilişkin eğitsel değerlendirme, yerleştirme ve destek hükümleri için güncel mevzuat ile öğrencinin durumuna ilişkin kararlar esas alınır.',
        sections: [
            { title: 'Değerlendirme ve yönlendirme', text: 'Eğitsel değerlendirme süreci hakkında okul yönetimi ve bağlı bulunulan RAM ile görüşülebilir. Aile okuldan öğrencinin eğitim ortamı, BEP çalışmaları ve varsa destek eğitimin nasıl uygulanacağı hakkında bilgi isteyebilir.' },
            { title: 'Eğitim ortamları ve mevzuat', text: 'Kaynaştırma veya bütünleştirme, özel eğitim sınıfı ve özel eğitim okulu gibi ortamlar ile evde ya da hastanede eğitim hizmetlerinin koşulları mevzuatta belirtilir. Depodaki MEB yönetmeliği PDF’si 6 Şubat 2025 tarihli dosyadır.', links: [regulation, '/ozel-egitim/bep/'] }
        ]
    }
];
