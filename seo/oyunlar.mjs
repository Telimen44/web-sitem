import { fiveQuestions } from './icerik.mjs';

export const games = [
    {
        slug: 'parca-atolyesi', path: '/parca-atolyesi/', name: 'Parça Atölyesi',
        topic: 'gorsel', title: 'Parça Atölyesi | 45 Hayvan Yapbozu',
        description: 'Hayvan resimlerini 3 parçadan 14 parçaya ilerleyen 45 bölümde tamamlayın. Akıllı tahtada parçaları sürükleyin veya seçip yerlerine dokunun.',
        socialImage: {
            path: '/assets/atolye/kapak.webp', type: 'image/webp', width: 840, height: 420,
            alt: 'Orman yapbozundaki baykuş, tilki ve sincap'
        },
        intro: 'Öğrenci parçaların dış çizgilerini ve renklerini karşılaştırarak hayvanı tamamlar. Öğretmen, bölümler menüsünden silik görseli açabilir. Son dokuz bölümde parça sınırları kaybolur. Örneği gör düğmesi tamamlanmış resmi üç saniye gösterir.',
        skills: ['Parça ve bütün ilişkisi kurma', 'Görsel ayrıntıları karşılaştırma', 'El-göz koordinasyonu'],
        level: 'Okul öncesi ve ilkokul öğrencileri ile görsel eşleştirme çalışan öğrenciler.',
        teaching: 'Önce kulak veya kuyruk gibi ayırt edici bir ayrıntıyı buldurun. Öğrenci parçayı yerleştirmeden önce hangi kenarın uyduğunu göstersin. Sırayla birer parça yerleştirerek sınıfça oynayın.'
    },
    {
        slug: 'gor-ve-sec', path: '/gor-ve-sec.html', name: 'Gör ve Seç',
        topic: 'okuma', title: 'Gör ve Seç | Kelime–Görsel Eşleştirme Oyunu',
        description: 'Gösterilen Türkçe kelimeye uygun resmi bulun. Gör ve Seç, kelime tanıma ve görsel eşleştirme için akıllı tahta etkinliğidir.',
        intro: 'Öğrenci hedef kelimeyi okuyup seçenekler arasından ona karşılık gelen görseli seçer. Örneğin “elma” kelimesini meyve ve nesne resimleri arasından elma görseliyle eşleştirir.',
        skills: ['Yazılı kelimeyi tanıma', 'Kelime ile görsel arasında anlam ilişkisi kurma', 'Benzer seçenekleri ayırt etme'],
        level: 'Tanıdık nesne ve hayvanları adlandırabilen, tek kelime okumaya başlayan öğrenciler.',
        related: [fiveQuestions],
        teaching: 'İlk turda hedef sözcüğü birlikte okuyun. Öğrenciden seçimden sonra resmi adlandırmasını ve sözcüğü kısa bir cümlede kullanmasını isteyin.'
    },
    {
        slug: 'ne-eksildi', path: '/ne-eksildi/', name: 'Ne Eksildi?',
        topic: 'gorsel', title: 'Ne Eksildi? | Görsel Hafıza ve Dikkat Oyunu',
        description: 'Nesneleri inceleyip hangisinin kaybolduğunu bulun. Üç seviye ve ayarlanabilir inceleme süresiyle görsel hafıza çalışması yapın.',
        intro: 'Öğrenci ekrandaki nesnelere belirli bir süre bakar. Bir nesne kaybolunca seçeneklerden eksik olanı gösterir. Başlangıçta üç nesne vardır ve inceleme süresi ayarlanabilir.',
        skills: ['Görsel kısa süreli bellek', 'Birden fazla nesneye dikkat etme', 'Eksik nesneyi tanıma'],
        level: 'Tanıdık nesneleri resimlerinden ayırt edebilen okul öncesi ve ilkokul öğrencileri veya bu beceriyi çalışan öğrenciler.',
        teaching: 'Üç nesneyle başlayın ve öğrenciye nesneleri tek tek adlandırması için yeterli süre verin. Başarılı turlardan sonra yalnızca bir değişkeni değiştirin: nesne sayısını ya da süreyi.'
    },
    {
        slug: 'sayma-bahcesi',
        path: '/sayma-bahcesi/',
        name: 'Sayma Bahçesi',
        topic: 'matematik',
        title: 'Sayma Bahçesi | 1–9 Rakam Öğretimi ve Nesne Sayma Oyunu',
        description: 'Duru ile 1’den 9’a kadar rakamları tanıyın, nesneleri tek tek sayın ve istenen miktarı kasaya koyun.',
        intro: 'Öğreniyorum bölümünde bir rakam seçin. Duru önce rakamı tanıtır, ardından nesneleri tek tek sayar. Öğrenci nesnelere dokunarak sayı ile miktarı eşler. Alıştırma Yapıyorum bölümünde sayı aralığını ve sekiz etkinlikten birini seçebilirsiniz.',
        skills: ['Rakam öğretimi','Rakam tanıma','Bire bir sayma','Toplam miktarı belirleme','Rakam ve miktarı eşleme'],
        level: 'Rakamları ve nesne saymayı öğrenen okul öncesi, ilkokul ve özel eğitim öğrencileri.',
        teaching: 'Örneğin 3 için Duru ile birlikte sayın. Sonra Kasaya Koy etkinliğinde öğrencinin üç nesne seçmesini bekleyin. Hazır düğmesine basmadan önce fazla nesneyi geri alabilir. Öğretmen panelinde bağımsız ve destekli yanıtları ayrı inceleyin. Kayıtlar bu tarayıcıda tutulur. Cihaz değiştirirken profil yedeğini kullanın.'
    },
    {
        slug: 'ritmik-sayma', path: '/ritmik-sayma.html', name: 'Ritmik Sayma',
        topic: 'matematik', title: 'Ritmik Sayma Oyunu | Eksik Sayıyı Bul',
        description: 'Ritmik Uzay Yolu’nda sayı dizilerinin kuralını bulup eksik sayıyı seçin. Akıllı tahtada ritmik sayma pratiği yapın.',
        intro: 'Ritmik Uzay Yolu’nda öğrenci bir sayı dizisini inceler ve dizide boş kalan yere hangi sayının gelmesi gerektiğini seçer.',
        skills: ['Ritmik sayma', 'Sayı dizisindeki artış kuralını fark etme', 'Verilen kuralla diziyi tamamlama'],
        level: 'Ekrandaki sayıları okuyabilen ve ileriye birer saymadan farklı adımlarla saymaya geçen öğrenciler.',
        teaching: 'Yıldızlar veya sayaçlar üzerinde aynı artışı gösterin. Öğrenci diziye yanıt vermeden önce ilk üç sayıyı sesli söylesin ve her adımda ne kadar eklediğini açıklasın.'
    },
    {
        slug: 'okuma-seruveni', path: '/okuma-seruveni.html', name: 'Okuma Serüveni',
        topic: 'okuma', title: 'Okuma Serüveni | Metinle Okuduğunu Anlama Oyunu',
        description: 'Kısa Türkçe metinleri okuyun, çoktan seçmeli soruları yanıtlayın ve cümlelerdeki boşlukları tamamlayın.',
        intro: 'Öğrenci düzeyine uygun bir modül seçer. Kısa metni okuduktan sonra metinle ilgili soruları yanıtlar ve modüldeki boşluk doldurma alıştırmalarını tamamlar.',
        skills: ['Metinde açıkça verilen bilgiyi bulma', 'Soruyu metne dayanarak yanıtlama', 'Bağlama uygun sözcüğü seçme'],
        level: 'Tek cümleyi okuyup anlayabilen ve kısa paragraflara geçen öğrenciler.',
        related: [fiveQuestions],
        teaching: 'Bir soruyu birlikte okuyup metindeki kanıtı parmakla gösterin. Sonraki soruda öğrenci kanıtı bağımsız bulsun. Gerekirse önce sözlü yanıt alın.'
    },
    {
        slug: 'anlam-koprusu', path: '/anlam-koprusu.html', name: 'Anlam Köprüsü',
        topic: 'okuma', title: 'Anlam Köprüsü | Eş ve Zıt Anlamlı Kelime Oyunu',
        description: 'Anlam Köprüsü’nde eş anlamlı veya zıt anlamlı Türkçe kelime çiftlerini eşleştirin ve kelime bilginizi pekiştirin.',
        intro: 'Öğrenci eş anlamlı veya zıt anlamlı kelime modunu seçer. Ekrandaki kelimeler arasında anlam ilişkisi kurup doğru çiftleri bir araya getirir.',
        skills: ['Eş anlamlı kelimeleri tanıma', 'Zıt anlamlı kelimeleri ayırt etme', 'Kelime dağarcığını genişletme'],
        level: 'Tek kelimeleri okuyabilen ve temel sıfatları ya da günlük sözcükleri bilen öğrenciler.',
        teaching: 'Eş veya zıt anlamdan yalnızca birini seçerek başlayın. “Büyük–küçük” gibi somut bir çifti sınıftan iki nesneyle gösterin, ardından öğrenciden bir örnek cümle alın.'
    },
    {
        slug: 'deney-topu', path: '/deney-topu/', name: 'Renk Laboratuvarı',
        topic: 'gorsel', title: 'Renk Laboratuvarı | Renkleri Ayırma ve Planlama Oyunu',
        description: 'Renkli topları tüpler arasında taşıyıp her rengi bir araya getirin. Renk Laboratuvarı ile 24 seviyede hamlelerinizi planlayın.',
        intro: 'Öğrenci önce bir tüpü, ardından boş veya en üstte aynı rengi taşıyan bir tüpü seçer. Üst üste duran aynı renkli toplar hedefteki boş yer kadar taşınır. Dört eş renk bir araya geldiğinde tüp kapanır.',
        skills: ['Renkleri sınıflandırma', 'Hamle sırasını planlama', 'Bir seçimin sonucunu öngörme'],
        level: 'Renkleri ayırt edebilen ve iki aşamalı yönergeleri izleyebilen ilkokul öğrencileri.',
        teaching: 'İlk hamleden önce öğrenciden boş tüpe hangi rengi koyacağını ve altında hangi rengin açılacağını söylemesini isteyin. Sonraki turda iki hamleyi birlikte planlayın.'
    },
    {
        slug: 'durma-ciz', path: '/durma-ciz/', name: 'Tek Çizgi',
        topic: 'gorsel', title: 'Tek Çizgi | Tek Çizgi ve El-Göz Koordinasyonu Oyunu',
        description: 'Her yoldan bir kez geçerek şekli tamamlayın. 18 şekille görsel takip ve çizgi kontrolü çalışın.',
        intro: 'Öğrenci önce şeklin yollarını inceler. Başlangıç noktası işaretliyse oradan başlayıp çizgileri izler. Her yoldan bir kez geçer ve gerekirse mavi noktadan devam eder.',
        skills: ['El-göz koordinasyonu', 'Görsel takip', 'Bir rota planlama'],
        level: 'Parmağıyla veya fareyle çizgi takip edebilen okul öncesi ve ilkokul öğrencileri.',
        teaching: 'Önce öğrencinin şekli havada çizmesini isteyin. Birden çok yolun birleştiği noktada hangi yöne gideceğini birlikte konuşun. Ardından ekranda aynı yolu denemesine fırsat verin.'
    },
    {
        slug: 'sihirli-bardaklar', path: '/sihirli-bardaklar/', name: 'Sihirli Bardaklar',
        topic: 'gorsel', title: 'Sihirli Bardaklar | Görsel Takip ve Dikkat Oyunu',
        description: 'Yer değiştiren bardakların altında saklanan topu takip edin. Sekiz seviyeli görsel takip oyunu.',
        intro: 'Top bir bardağın altına saklanır. Öğrenci bardakların yer değiştirmesini izler ve hareket sona erdiğinde topu saklayan bardağa dokunur.',
        skills: ['Hareketli hedefi gözle izleme', 'Görsel dikkati sürdürme', 'Hedefin konumunu akılda tutma'],
        level: 'Hareketli nesneye kısa süreyle odaklanabilen ve ekranda tek bir seçim yapabilen öğrenciler.',
        teaching: 'Önce masada gerçek bardaklarla bir tur gösterin. Öğrenci izlemeye hazır olduğunda ekrana geçin ve zorlandığı yerde aynı basamakta kalın.'
    },
    {
        slug: 'esini-bul', path: '/hayvan-eslestirme.html', name: 'Eşini Bul',
        topic: 'gorsel', title: 'Eşini Bul | Görsel, Rakam ve Harf Hafıza Oyunu',
        description: 'Kapalı kartları çevirip aynı görselleri, rakamları veya harfleri bulun. Türkçe sesli geri bildirimle görsel hafıza çalışın.',
        intro: 'Öğrenci kapalı kartları ikişer ikişer açar ve aynı simgenin bulunduğu iki kartı bulur. Kart içeriği görsel nesneler, rakamlar veya harflerden seçilebilir.',
        skills: ['Kartın yerini hatırlama', 'Aynı görsel veya sembolü eşleştirme', 'Sıra bekleme'],
        level: 'Aynı nesneyi iki görselde tanıyabilen öğrenciler. Rakam ve harf kategorileri için ilgili sembollere aşinalık gerekir.',
        teaching: 'Tanıdık görsellerle başlayın ve ilk iki kartın yerini birlikte söyleyin. Akıllı tahtada öğrenciler sırayla kart açarken her çifti adlandırabilir.'
    },
    {
        slug: 'matematik-defteri', path: '/matematik.html', name: 'Matematik Defteri',
        topic: 'matematik', title: 'Matematik Defteri | El Yazısıyla Temel İşlemler',
        description: 'Akıllı tahtada veya dokunmatik ekranda temel işlemlerin sonuçlarını yazın. Matematik Defteri’yle işlem basamaklarını çalışın.',
        intro: 'Öğrenci ekrandaki toplama, çıkarma veya çarpma gibi işlemleri çözer ve sonucu yazı alanına parmak, kalem ya da fareyle yazar.',
        skills: ['Seçilen temel işlemi uygulama', 'İşlem sonucunu rakamla yazma', 'Basamakları hizalama'],
        level: 'Rakamları yazabilen ve seçilen işlemin anlamını somut örneklerle öğrenmiş ilkokul öğrencileri.',
        teaching: 'İlk işlemi somut nesnelerle modelleyin. Tahtada bir öğrenci sonucu yazarken başka bir öğrenci sonucu nasıl bulduğunu anlatsın.'
    },
    {
        slug: 'sekilleri-taniyalim', path: '/oyun.html', name: 'Şekilleri Tanıyalım',
        topic: 'matematik', title: 'Şekilleri Tanıyalım | Geometrik Şekil Eşleştirme',
        description: 'Daire, kare ve üçgen gibi geometrik şekilleri verilen hedefe göre bulun. İlk geometri çalışmaları için etkileşimli oyun.',
        intro: 'Öğrenci verilen hedefi inceler ve seçenekler arasından istenen geometrik şekli bulur. Oyun, temel şekilleri ekranda ayırt etmeye fırsat verir.',
        skills: ['Daire, kare ve üçgeni ayırt etme', 'Şekil adıyla görselini eşleştirme', 'Temel şekil özelliklerini fark etme'],
        level: 'Okul öncesi veya ilkokulda temel geometrik şekilleri yeni öğrenen öğrenciler.',
        teaching: 'Bir şekli sınıftaki benzer bir nesneyle ilişkilendirin. Öğrenci doğru şekli seçtikten sonra aynı şekli farklı boyda veya renkte bir nesnede göstersin.'
    },
    {
        slug: 'gorsel-algi-dunyasi', path: '/gorsel-algi-oyunu/', name: 'Görsel Algı Dünyası',
        topic: 'gorsel', title: 'Görsel Algı Dünyası | Gölge ve Örüntü Etkinliği',
        description: 'Nesneleri gölgeleriyle eşleştirin, farklı olanı bulun ve örüntüyü tamamlayın. Üç görevli görsel algı etkinliği.',
        intro: 'Üç görevde öğrenci nesneyi gölgesiyle eşleştirir, benzer görseller arasındaki farklı olanı arar ve görsel örüntüde eksik olan ögeyi tamamlar.',
        skills: ['Dış çizgileri ve silüetleri karşılaştırma', 'Görseller arasındaki farkı bulma', 'Görsel örüntüyü sürdürme'],
        level: 'Nesneleri görsellerinden tanıyabilen ve basit eşleme görevlerine hazır öğrenciler.',
        teaching: 'Gölge eşleştirmede önce dış çizgiyi parmakla izleyin. Örüntü aşamasında diziyi birlikte adlandırın ve öğrenciden sıradaki ögeyi seçmeden önce söylemesini isteyin.'
    },
    {
        slug: 'renkleri-bul', path: '/renkler.html', name: 'Renkleri Bul',
        topic: 'gorsel', title: 'Renkleri Bul | Renk Öğretimi ve Eşleştirme Oyunu',
        description: 'Oyuncakları renklerine göre tanıyın ve eşleştirin. Yazılı veya sesli yönergeyle rehberli ve bağımsız renk denemeleri yapın.',
        intro: 'Öğrenci renk örneklerine ve oyuncaklara dokunarak renkleri çalışır. Öğrenme modunda rehberli denemeyi bağımsız seçim ve yeni bir nesneyle genelleme izler. Öğretmen hedef rengi ve sunum biçimini seçebilir.',
        skills: ['Hedef rengi tanıma', 'Renklere göre görsel ayırt etme', 'Aynı rengi farklı nesnelerde tanıma'],
        level: 'Tek adımlı yönergeyi izleyebilen ve temel renkleri öğrenmeye başlayan öğrenciler.',
        teaching: 'Tek hedef renkle başlayın. Tahta hareketi veya cihaz yükü sorun oluyorsa hafif görünümü seçin. Oyundan sonra aynı renkte iki sınıf nesnesi bulun.'
    },
    {
        slug: 'basara-okuma-yazma', path: '/okuma-yazma.html', name: 'BaSaRa Okuma Yazma',
        topic: 'okuma', title: 'BaSaRa | Hece ve Kelime Okuma Yazma Oyunu',
        description: 'BaSaRa okuma yazma oyununda ses ve heceleri çalışın, kelime ve cümle etkinlikleriyle öğrendiklerinizi pekiştirin.',
        intro: 'BaSaRa oyununda öğrenci seçilen içerik grubundaki ses, hece ve kelime etkinlikleriyle çalışır. Okuma ve yazmaya geçiş için farklı görevler bulunur.',
        skills: ['Ses ve harf arasında bağ kurma', 'Hece ve kelime tanıma', 'Öğrenilen heceleri yeni kelimelerde kullanma'],
        level: 'İlk okuma yazma öğretiminde ses ve hece çalışmalarına başlayan öğrenciler.',
        teaching: 'Öğrencinin sınıfta çalıştığı ses grubunu seçin. Bir heceyi birlikte okuyun, ardından aynı heceyi içeren bir kelimeyi öğrenciye okutun.'
    },
    {
        slug: 'farkli-olani-bul', path: '/farkli-olani-bul.html', name: 'Farklı Olanı Bul',
        topic: 'gorsel', title: 'Farklı Olanı Bul | Görsel Dikkat ve Ayırt Etme',
        description: 'Görsel seçenekleri tek tek karşılaştırın ve gruba uymayanı seçin. Görsel dikkat için kısa bir akıllı tahta oyunu.',
        intro: 'Öğrenci bir görsel grubundaki seçenekleri inceler ve diğerlerinden farklı olanı seçer. Yanıt öncesi hangi özelliğin değiştiğini söylemek oyunu bir karşılaştırma etkinliğine dönüştürür.',
        skills: ['Görsel tarama', 'Benzerlik ve farkları karşılaştırma', 'Seçimin gerekçesini ifade etme'],
        level: 'Aynı ve farklı kavramlarını somut nesnelerle çalışmış, ekranda görsel seçim yapabilen öğrenciler.',
        teaching: 'Seçenekleri soldan sağa birlikte tarayın. Öğrenciden işaretlemeden önce veya sonra seçenekler arasındaki farkı göstermesini isteyin.'
    },
    {
        slug: 'sayilari-karsilastir', path: '/sayilari-karsilastir.html', name: 'Sayıları Karşılaştır',
        topic: 'matematik', title: 'Sayıları Karşılaştır | Büyük, Küçük ve Eşit Oyunu',
        description: 'Büyük, küçük ve eşit ilişkilerini etkileşimli sayı karşılaştırma sorularıyla pekiştirin. Zorluk düzeyini seçerek başlayın.',
        intro: 'Öğrenci bir oyun ve zorluk düzeyi seçer, ekrandaki sayıları karşılaştırır ve istenen büyüklük ilişkisini belirler.',
        skills: ['Sayıların büyüklüğünü karşılaştırma', 'Eşitliği tanıma', 'Sayı büyüklüğünü sözle ifade etme'],
        level: 'Kullanılan sayı aralığındaki rakamları okuyabilen ve nicelikleri karşılaştırmaya başlamış öğrenciler.',
        teaching: 'Önce iki küçük nesne grubuyla “daha çok” ve “daha az”ı gösterin. Oyun turunda öğrenciye karşılaştırmayı tam cümleyle söyletin.'
    },
    {
        slug: 'mahalle-postasi', path: '/mahalle-postasi/', name: 'Mahalle Postası',
        topic: 'okuma', title: 'Mahalle Postası | Ses, Yazma ve Okuma Oyunu',
        description: 'Sesleri dinleyin, parmağınızla yazın ve posta görevini tamamlayın. İlk okuma yazma için kısa, yönergeli etkinlikler.',
        intro: 'Öğrenci posta görevinde sesleri dinler, ekranda parmağı veya kalemiyle yazar ve öğrendiklerini paketi teslim ederken kullanır. Oyun ses ve hareket ayarları sunar.',
        skills: ['Ses ile yazılı işaret arasında ilişki kurma', 'Dokunmatik ekranda yazma', 'Sıralı yönergeleri izleme'],
        level: 'Temel ses ve harf çalışmasına başlayan, örneği takip ederek çizgi veya harf çizebilen öğrenciler.',
        teaching: 'Dinleme ve yazma adımlarını ilk turda ayrı ayrı modelleyin. Dokunma hareketi güçse aynı harfi önce kâğıt ya da geniş bir yüzeyde çalışın.'
    },
    {
        slug: 'mahalle-marketi', path: '/mahalle-marketi/dist/', name: 'Mahalle Marketi',
        topic: 'matematik', title: 'Mahalle Marketi | Para Kullanma ve Para Üstü Oyunu',
        description: 'Alışveriş listesini takip edin, Türk lirasıyla ödeme yapın ve para üstünü hesaplayın. Üç düzeyli günlük yaşam oyunu.',
        intro: 'Öğrenci listedeki ürünleri raftan alır, kasada banknotlarla ödeme yapar ve düzeye göre para üstünü oluşturur veya kontrol eder. İlk düzeyde liste açık kalır ve öğrenciye tam para verilir.',
        skills: ['Alışveriş listesini izleme', 'Türk lirası kupürlerini kullanma', 'Toplam ve para üstü hesaplama'],
        level: 'Sayı ve para tanımaya başlayan öğrencilerden toplama ve çıkarma ile para üstü çalışabilen öğrencilere kadar farklı düzeyler.',
        teaching: 'İlk Alışverişim düzeyinde bir veya iki ürünle başlayın. Tahtadaki bir alışverişi sınıfta etiketli nesneler ve oyun parasıyla tekrar edin.'
    },
    {
        slug: 'sayi-treni-seferi', path: '/sayi-treni-seferi/', name: 'Sayı Treni Seferi',
        topic: 'matematik', title: 'Sayı Treni Seferi | Sayı Sırası ve Ritmik Sayma',
        description: 'Sayıları sıraya koyup eksik vagonu tamamlayın. Sayı Treni Seferi’nde sayı dizilerini ve ritmik saymayı çalışın.',
        intro: 'Öğrenci tren ve vagonlarla verilen sayı görevlerini tamamlar. Sayı sırasını ve örüntüyü doğru tamamlayarak treni hedefe ulaştırır.',
        skills: ['Sayıları sıralama', 'Dizideki eksik sayıyı bulma', 'Dizi kuralına göre ritmik sayma'],
        level: 'Rakamları tanıyan ve ileriye doğru sayı sırası üzerinde çalışan öğrenciler.',
        teaching: 'İlk görevden önce sayı kartlarını masaya sırayla dizin. Tahtada öğrenciden vagonu seçmeden önce eksik sayıyı sesli söylemesini isteyin.'
    },
    {
        slug: 'dikkat-becerileri', path: '/dikkat.html', name: 'Dikkat Becerileri',
        topic: 'gorsel', title: 'Dikkat Becerileri | Hayvan Kartı Hafıza Oyunu',
        description: 'Kapalı hayvan kartlarını ikişer ikişer açın ve sekiz çifti tamamlayın. Kart konumlarını hatırlayarak görsel bellek çalışın.',
        intro: 'On altı kapalı kartta sekiz hayvan çifti bulunur. Öğrenci her hamlede iki kart açar ve aynı hayvanı bulduğunda bir eşleşme tamamlar.',
        skills: ['Kart konumlarını hatırlama', 'Aynı hayvan görselini ayırt etme', 'Görsel tarama'],
        level: 'Tanıdık hayvan simgelerini ayırt edebilen ve on altı kartlık ekranda seçim yapmaya hazır öğrenciler.',
        teaching: 'Eşleşmeyen kartları “üst sıra, ikinci kart” gibi konum sözcükleriyle tarif edin. Öğrenciden sonraki hamlesinde önceki konumu hatırlamasını isteyin.'
    },
    {
        slug: 'sihirli-orman-hazineleri', path: '/sihirli-orman-hazineleri.html', name: 'Sihirli Orman Hazineleri',
        topic: 'matematik', title: 'Sihirli Orman Hazineleri | 3B Nesne Sayma Oyunu',
        description: 'Üç boyutlu orman sahnesindeki nesneleri sayın ve doğru sayıyı seçin. Nesne sayma ve rakam tanıma alıştırması.',
        intro: 'Öğrenci animasyonlu orman sahnesindeki nesne grubuna bakar. Örneğin ağaçtaki elmaları sayar ve bulduğu sayıyı ekrandaki seçeneklerden seçer.',
        skills: ['Nesneleri birer birer sayma', 'Nesne miktarını rakamla eşleştirme', 'Görsel bir sahneyi tarama'],
        level: 'Küçük nesne gruplarını sayabilen ve cevabını rakam olarak tanıyabilen öğrenciler.',
        teaching: 'Öğrenciden saydığı nesneyi işaret ederek ilerlemesini isteyin. Aynı miktarı masa üstünde sayaçlarla kurup ekran cevabıyla karşılaştırın.'
    },
    {
        slug: 'gunes-sistemi', path: '/gunes-sistemi.html', name: 'Güneş Sistemi',
        topic: 'fen', title: 'Güneş Sistemi | Etkileşimli 3B Gezegen Simülasyonu',
        description: 'Güneş Sistemi’nin gezegenlerini 3B simülasyonda inceleyin. Gezegenleri seçerek fen dersinde gözlem ve karşılaştırma yapın.',
        intro: 'Simülasyon Güneş’i ve gezegenleri üç boyutlu bir sahnede gösterir. Öğrenciler sahneyi inceleyebilir ve gezegenler hakkında ekrandaki bilgileri okuyabilir.',
        skills: ['Gezegenleri tanıma', 'Gezegenlerin Güneş’e göre sırasını inceleme', 'Model üzerinde gözlem yapma'],
        level: 'Güneş ve gezegen kavramlarına giriş yapan veya sınıf içi fen dersi görsel desteği kullanan öğrenciler.',
        teaching: 'Önce Güneş’i bulun ve iki gezegeni seçerek konumlarını karşılaştırın. Öğrenciden simülasyondaki sıralamayı basit bir kâğıt çiziminde göstermesini isteyin.'
    }
];
