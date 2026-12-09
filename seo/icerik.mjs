export const reading = '/etkinlikler/okudugunu-anlama/';
export const visual = '/etkinlikler/gorsel-algi/';
export const maths = '/etkinlikler/matematik/';
export const autism = '/etkinlikler/otizm/';
export const overview = '/ozel-egitim/';
export const materialsPath = '/materyaller/';
export const worksheetTool = '/matematik-calisma-kagidi.html';
export const regulation = '/materyaller/06110901_yonetmelik06.02.2025.pdf';
export const fiveQuestions = '/materyaller/5n1k-calisma-kagidi/';

export function materialDirectory(material) {
    return material.assetDirectory || material.slug;
}

export function sheetAssetBase(material, number) {
    return `/materyaller/${materialDirectory(material)}/sayfa-${String(number).padStart(2, '0')}`;
}

const verified5n1kSheetCounts = { sentences: 6, questions: 18 };

export const materials = [
    {
        slug: '5n1k-calisma-kagidi',
        assetDirectory: 'okudugunu-anlama-cumleleri',
        name: '5N1K Çalışma Kâğıdı PDF',
        title: '5N1K Çalışma Kağıtları PDF | Telimen Eğitim',
        listingName: 'Okuduğunu Anlama Cümleleri – 5N1K PDF',
        description: '1. sınıf ve özel eğitim için resimli okuduğunu anlama etkinlikleri. A4’e ölçeklenebilen ücretsiz 5N1K PDF’lerini tek tek veya toplu indirin.',
        intro: 'Okuduğunu Anlama Cümleleri serisindeki her resimli cümlenin altında üç soru bulunur. Öğrenciler kişi, eylem, yer, zaman, neden ve oluş biçimine ilişkin bilgileri cümlede bulup yanıtlar.',
        skills: ['Kısa bir cümlede kişiyi ve eylemi belirleme', 'Yer, zaman, neden ve oluş biçimi hakkında verilen bilgiyi bulma', 'Cevabı kısa ve anlaşılır biçimde yazma'],
        level: '1. sınıf ve özel eğitimde sözcük okumadan tek cümleyi anlamaya geçen öğrenciler. Bağımsız okumaya başlamadan önce aynı sayfayla dinlediğini anlama çalışılabilir.',
        teaching: 'Önce bir cümleyi birlikte okuyun ve görselden yararlanın. Bir soruyu modelleyip yanıtın geçtiği sözcüğü işaretleyin. Öğrencinin sonraki soruyu sözlü veya yazılı yanıtlamasına fırsat verin. Bir çalışma kâğıdını birkaç kısa oturuma bölebilirsiniz.',
        author: { name: 'Ahmet Telimen', jobTitle: 'Özel Eğitim Öğretmeni' },
        levelLabel: '1. sınıf ve özel eğitim',
        format: 'A4’e ölçeklenebilir',
        printNote: 'Yazdırırken A4 kâğıt boyutunu ve “Sayfaya sığdır” seçeneğini kullanın.',
        socialImage: {
            path: '/assets/images/materyaller/5n1k-paylasim.png',
            alt: 'Telimen Eğitim’in resimli 5N1K serisinden iki çalışma kâğıdı',
            headline: ['5N1K', 'Çalışma Kağıtları'],
            subtitle: 'Resimli okuduğunu anlama etkinlikleri',
            sheets: [1, 6]
        },
        related: [
            { path: '/oyunlar/gor-ve-sec/', description: 'Cümle okumadan önce yazılı kelimeleri tanıma ve görsellerle eşleştirme çalışın.' },
            { path: '/oyunlar/okuma-seruveni/', description: 'Tek cümlede bilgi bulabilen öğrencilerle kısa metinlere ve anlama sorularına geçin.' },
            { path: reading, description: 'Tek cümleden kısa paragrafa geçiş için uygulama önerilerini inceleyin.' }
        ],
        pages: [
            {
                counts: verified5n1kSheetCounts,
                alt: 'Sude’nin marketten süt aldığı cümle ve diğer görselli 5N1K alıştırmaları',
                text: 'Sude dün marketten süt aldı.',
                questions: ['Kim süt aldı?', 'Ne zaman aldı?', 'Nereden aldı?']
            },
            {
                counts: verified5n1kSheetCounts,
                alt: 'Emre’nin bisiklete binmesi ve başka günlük olaylara ilişkin 5N1K soruları',
                text: 'Emre bugün bisikletine bindi.',
                questions: ['Kim bisikletine bindi?', 'Ne zaman bindi?', 'Neye bindi?']
            },
            {
                counts: verified5n1kSheetCounts,
                alt: 'Mert’in annesiyle pazara gittiği cümle ve diğer kısa cümle alıştırmaları',
                text: 'Mert sabah annesiyle pazara gitti.',
                questions: ['Kim pazara gitti?', 'Mert ne zaman pazara gitti?', 'Mert kiminle pazara gitti?']
            },
            {
                counts: verified5n1kSheetCounts,
                alt: 'Parkta top oynama ve kitap okuma gibi durumları anlatan cümleler ve sorular',
                text: 'Ali parkta arkadaşıyla top oynadı.',
                questions: ['Kim top oynadı?', 'Ali nerede top oynadı?', 'Ali kiminle oynadı?']
            },
            {
                counts: verified5n1kSheetCounts,
                alt: 'Pazar alışverişi, okulda şiir okuma ve başka kısa cümleler üzerine alıştırmalar',
                text: 'Ayşe sabah okulda şiir okudu.',
                questions: ['Kim şiir okudu?', 'Ayşe ne zaman okudu?', 'Ayşe nerede okudu?']
            },
            {
                counts: verified5n1kSheetCounts,
                alt: 'Rüya’nın babasıyla pazara yürümesi ve başka günlük olaylarla ilgili 5N1K alıştırmaları',
                text: 'Rüya sabah babasıyla pazara yürüdü.',
                questions: ['Kim yürüdü?', 'Rüya ne zaman yürüdü?', 'Rüya nereye yürüdü?']
            },
            {
                counts: verified5n1kSheetCounts,
                alt: 'Doruk’un fidan diktiği cümle ve diğer görselli kısa cümle alıştırmaları',
                text: 'Doruk bugün bahçede fidan dikti.',
                questions: ['Kim fidan dikti?', 'Doruk nerede fidan dikti?', 'Doruk ne zaman dikti?']
            },
            {
                counts: verified5n1kSheetCounts,
                alt: 'Süt içme ve parkta top oynama gibi olayları anlatan kısa cümleler ve 5N1K soruları',
                text: 'Taha parkta mavi topla oynadı.',
                questions: ['Kim top oynadı?', 'Taha nerede top oynadı?', 'Taha ne ile oynadı?']
            },
            {
                counts: verified5n1kSheetCounts,
                alt: 'Simit yeme, sınıfta resim çizme ve başka günlük olaylarla ilgili alıştırmalar',
                text: 'Bora sınıfta resim çizdi.',
                questions: ['Kim resim çizdi?', 'Bora nerede resim çizdi?', 'Bora ne yaptı?']
            },
            {
                counts: verified5n1kSheetCounts,
                alt: 'Kedi görme, muz yeme ve başka günlük olayları anlatan kısa cümleler ve sorular',
                text: 'Mina sabah muz yedi.',
                questions: ['Kim muz yedi?', 'Mina ne zaman muz yedi?', 'Mina ne yedi?']
            }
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
            { title: 'Okuduğunu anlama cümleleri', text: 'Kısa cümlede kişiyi ve eylemi bulmayla başlayın. 5N1K çalışma kâğıdında farklı sorularla yer, zaman, neden ve oluş biçimine geçin. Paragrafa geçmeye hazır öğrencilerle Okuma Serüveni’nde aynı stratejiyi uygulayın.', links: [fiveQuestions, '/oyunlar/okuma-seruveni/'] },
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
