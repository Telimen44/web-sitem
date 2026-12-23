import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { games } from './oyunlar.mjs';
import {
    articles, materialsPath, overview,
    regulation, reading, fiveQuestions, visual, maths, worksheetTool
} from './icerik.mjs';
import { listingPath, listPageSize, paginate, readMaterialCatalog } from './materyaller.mjs';

const origin = 'https://www.telimenegitim.com';
const siteName = 'Telimen Eğitim';
const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, '.site');
const preview = ['preview', 'development'].includes(process.env.VERCEL_ENV);
const defaultSocialImage = {
    path: '/assets/images/vitrin/paylasim.jpg',
    type: 'image/jpeg',
    width: 1200,
    height: 630,
    alt: 'Telimen Eğitim · Özel eğitim oyunları ve materyalleri'
};

const home = {
    path: '/', name: 'Ana sayfa', title: 'Özel Eğitim Akıllı Tahta Oyunları | Telimen Eğitim',
    description: 'Özel eğitim ve sınıf öğretmenleri için Türkçe akıllı tahta oyunları, okuduğunu anlama etkinlikleri ve yazdırılabilir PDF çalışma kâğıtları.'
};
const gamesIndex = {
    path: '/oyunlar/', name: 'Oyun Rehberleri',
    description: 'Türkçe eğitici oyunların hedef becerilerini, uygun öğrenci düzeylerini ve sınıfta kullanım önerilerini inceleyin.',
    intro: 'Her oyun için görevleri, gerekli ön becerileri ve bir öğretim önerisini inceleyin. Rehberlerden oyunu akıllı tahtada, tablette veya bilgisayarda açabilirsiniz.'
};
const materialsIndex = {
    path: materialsPath, name: 'Özel Eğitim Çalışma Kâğıtları ve Materyalleri',
    title: 'Özel Eğitim Çalışma Kâğıtları PDF | Telimen Eğitim',
    description: 'Özel eğitim çalışma kâğıtlarını ve yazdırılabilir etkinlikleri konuya göre inceleyin. Materyalleri önizleyin ve PDF olarak indirin.',
    intro: 'Çalışma kâğıtlarını ve yazdırılabilir etkinlikleri konuya göre bulun, önizleyin ve PDF olarak indirin.'
};
const worksheet = {
    path: worksheetTool, name: 'Matematik Çalışma Kâğıdı Oluşturucu',
    description: '1–4. sınıflara uygun matematik etkinlikleri oluşturun. Konuyu ve zorluğu seçin, A4 önizlemesini inceleyin, yazdırın veya PDF kaydedin.',
    skills: ['Ritmik sayma ve sayı karşılaştırma', 'Toplama, çıkarma, çarpma ve bölme', 'Kesirleri okuma'],
    level: '1–4. sınıf konularına veya bu konular üzerinde çalışan öğrencilere uygun.',
    teaching: 'Sınıf görünümünü öğrencinin hazırbulunuşluğuna göre seçin. İlk çalışmada bir konuyu ve az sayıda soru belirleyin. A4 önizlemeyi kontrol edip “Yazdır / PDF Kaydet” düğmesini kullanın.'
};
const topics = {
    okuma: { name: 'Okuma ve dil', path: reading },
    gorsel: { name: 'Görsel algı ve dikkat', path: visual },
    matematik: { name: 'Matematik ve günlük yaşam', path: maths },
    fen: { name: 'Fen' }
};

const gamePages = games.map(game => ({ ...game, launch: game.path, path: `/oyunlar/${game.slug}/` }));
const { materials, categories } = readMaterialCatalog();
const archivePages = paginate(materialsIndex, materials);
const categoryPages = categories.flatMap(category => paginate({
    ...category, category: category.slug, name: `${category.name} materyalleri`,
    listingName: category.name, intro: category.description
}, category.materials));
const categoryIndex = {
    path: `${materialsPath}kategoriler/`, name: 'Materyal kategorileri',
    description: 'Materyal arşivindeki konuları inceleyin.',
    intro: 'Bir konu seçerek ilgili çalışma kâğıtlarını ve etkinlikleri görüntüleyin.'
};
const categoryDirectoryPages = categories.length > listPageSize ? paginate(categoryIndex, categories) : [];
const materialPages = materials.flatMap(material => paginate(material, material.items));
const pages = [
    home, gamesIndex, ...gamePages, ...archivePages, ...categoryPages, ...categoryDirectoryPages,
    ...materialPages, ...articles, worksheet
];
const labels = new Map(pages.map(page => [page.path, page.listingName || page.name]));
labels.set(regulation, 'Özel Eğitim Hizmetleri Yönetmeliği PDF');

function escape(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
}

function fileFor(path) {
    return path.endsWith('/') ? `${path.slice(1)}index.html` : path.slice(1);
}

function write(path, contents) {
    const destination = join(output, fileFor(path));
    mkdirSync(dirname(destination), { recursive: true });
    // Measure only public pages on the production deployment. Never send URL parameters or hashes.
    if (process.env.VERCEL_ENV === 'production'
        && path !== '/yonetici.html' && path !== '/404.html'
        && (path.endsWith('/') || path.endsWith('.html'))
        && !contents.includes('/_vercel/insights/script.js')) {
        const analytics = `<script>
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    window.va('beforeSend', function (event) {
        try {
            const url = new URL(event.url, location.origin);
            if (url.hostname !== 'www.telimenegitim.com' || url.pathname === '/yonetici.html') return null;
            url.search = '';
            url.hash = '';
            return { ...event, url: url.toString() };
        } catch { return null; }
    });
    </script>
    <script defer src="/_vercel/insights/script.js"></script>`;
        contents = contents.replace(/<\/head>/i, closing => analytics + '\n' + closing);
    }
    // GA4 only on public material pages, after explicit analytics consent.
    // Enhanced measurement supplies file_download events; do not duplicate them.
    if (process.env.VERCEL_ENV === 'production' && path.startsWith(materialsPath)
        && path.endsWith('/') && !contents.includes('G-RLPS9JW040')) {
        const ga4 = `<aside id="te-analytics-preferences" aria-label="İstatistik tercihleri" style="max-width:64rem;margin:1rem auto;padding:0 1rem;font:inherit;color:inherit">
    <p id="te-analytics-description" style="margin:.4rem 0">İzin verirseniz PDF bağlantılarına yapılan tıklamaları Google Analytics ile ölçeriz. Reddetmeniz materyalleri kullanmanızı engellemez.</p>
    <button type="button" id="te-analytics-yes" style="padding:.55rem .8rem;margin:.25rem">İstatistiklere izin ver</button>
    <button type="button" id="te-analytics-no" style="padding:.55rem .8rem;margin:.25rem">Reddet</button>
    <button type="button" id="te-analytics-change" hidden style="padding:.55rem .8rem">İstatistik tercihleri</button>
</aside>
<script>
(function () {
    if (location.hostname !== 'www.telimenegitim.com') {
        document.getElementById('te-analytics-preferences').hidden = true;
        return;
    }
    const id = 'G-RLPS9JW040';
    const key = 'te-analytics-consent-v1';
    const description = document.getElementById('te-analytics-description');
    const yes = document.getElementById('te-analytics-yes');
    const no = document.getElementById('te-analytics-no');
    const change = document.getElementById('te-analytics-change');
    let started = false;
    const denyAds = {ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
    function readChoice() { try { return localStorage.getItem(key); } catch { return null; } }
    function storeChoice(value) { try { localStorage.setItem(key,value); } catch {} }
    function showChoices(open) {
        description.hidden = !open; yes.hidden = !open; no.hidden = !open; change.hidden = open;
    }
    function start() {
        if (started) return;
        started = true;
        window['ga-disable-' + id] = false;
        window.dataLayer = window.dataLayer || [];
        window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
        window.gtag('consent','default',{...denyAds,analytics_storage:'denied'});
        window.gtag('consent','update',{...denyAds,analytics_storage:'granted'});
        window.gtag('js',new Date());
        let referrer = '';
        try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch {}
        window.gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,
            page_location:location.origin+location.pathname,page_referrer:referrer});
        const tag = document.createElement('script');
        tag.async = true; tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
        document.head.appendChild(tag);
    }
    yes.addEventListener('click',function () { storeChoice('granted'); start(); showChoices(false); });
    no.addEventListener('click',function () {
        storeChoice('denied');
        if (started) {
            window['ga-disable-' + id] = true;
            window.gtag('consent','update',{...denyAds,analytics_storage:'denied'});
            // Remove analytics cookies set on the site and its parent domain.
            document.cookie.split(';').forEach(function (item) {
                const name = item.split('=')[0].trim();
                if (name === '_ga' || name.startsWith('_ga_')) {
                    ['', '; domain=www.telimenegitim.com', '; domain=telimenegitim.com'].forEach(function (domain) {
                        document.cookie = name+'=; Max-Age=0; path=/'+domain;
                    });
                }
            });
            location.reload();
        } else showChoices(false);
    });
    change.addEventListener('click',function () { showChoices(true); });
    const choice = readChoice();
    if (choice === 'granted') { start(); showChoices(false); }
    else showChoices(choice !== 'denied');
})();
</script>`;
        contents = contents.replace('</body>', () => ga4 + '</body>');
    }
    writeFileSync(destination, contents);
}

function read(path) {
    return readFileSync(join(root, fileFor(path)), 'utf8');
}

function copy(path) {
    cpSync(join(root, path), join(output, path), { recursive: true });
}

function pageTitle(page) {
    return page.title || `${page.name} | ${siteName}`;
}

function absolute(path) {
    return origin + path;
}

function anchor(path, label = labels.get(path)) {
    if (!label) throw new Error(`Bağlantı başlığı bulunamadı: ${path}`);
    return `<a href="${escape(path)}">${escape(label)}</a>`;
}

function links(paths) {
    const available = paths.filter(path => !path.startsWith(materialsPath) || labels.has(path));
    return available.length ? `<ul class="resource-links">${available.map(path => `<li>${anchor(path)}</li>`).join('')}</ul>` : '';
}

function metadata(page, schema = [], indexable = true) {
    const title = escape(pageTitle(page));
    const description = escape(page.description);
    const canonical = escape(absolute(page.path));
    const socialImage = page.socialImage || defaultSocialImage;
    const imageUrl = escape(absolute(socialImage.path));
    const imageAlt = escape(socialImage.alt);
    const jsonLd = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': schema
    }).replace(/</g, '\\u003c');

    return [
        `<title>${title}</title>`,
        `<meta name="description" content="${description}">`,
        `<link rel="canonical" href="${canonical}">`,
        ...(preview || !indexable ? ['<meta name="robots" content="noindex, follow">'] : []),
        '<meta property="og:locale" content="tr_TR">',
        '<meta property="og:type" content="website">',
        `<meta property="og:site_name" content="${siteName}">`,
        `<meta property="og:title" content="${title}">`,
        `<meta property="og:description" content="${description}">`,
        `<meta property="og:url" content="${canonical}">`,
        `<meta property="og:image" content="${imageUrl}">`,
        `<meta property="og:image:type" content="${socialImage.type}">`,
        ...(socialImage.width ? [
            `<meta property="og:image:width" content="${socialImage.width}">`,
            `<meta property="og:image:height" content="${socialImage.height}">`
        ] : []),
        `<meta property="og:image:alt" content="${imageAlt}">`,
        '<meta name="twitter:card" content="summary_large_image">',
        `<meta name="twitter:title" content="${title}">`,
        `<meta name="twitter:description" content="${description}">`,
        `<meta name="twitter:image" content="${imageUrl}">`,
        `<meta name="twitter:image:alt" content="${imageAlt}">`,
        ...(schema.length ? [`<script type="application/ld+json">${jsonLd}</script>`] : [])
    ].join('\n    ');
}

function breadcrumbs(page, parent) {
    const trail = parent && parent !== '/' ? [home, { path: parent, name: labels.get(parent) }, page] : [home, page];
    return {
        html: `<nav class="breadcrumbs" aria-label="Sayfa konumu"><ol>${trail.map((item, index) =>
            `<li>${index === trail.length - 1 ? `<span aria-current="page">${escape(item.name)}</span>` : anchor(item.path, item.name)}</li>`
        ).join('')}</ol></nav>`,
        schema: {
            '@type': 'BreadcrumbList',
            itemListElement: trail.map((item, index) => ({
                '@type': 'ListItem', position: index + 1, name: item.name, item: absolute(item.path)
            }))
        }
    };
}

function collection(page, items) {
    return {
        '@type': 'CollectionPage', url: absolute(page.path), name: page.name, inLanguage: 'tr',
        description: page.description,
        mainEntity: {
            '@type': 'ItemList',
            itemListElement: items.map((item, index) => ({
                '@type': 'ListItem', position: index + 1, url: absolute(item.path), name: item.listingName || item.name
            }))
        }
    };
}

function learningResource(page, resourceType, extra = {}) {
    return {
        '@type': 'LearningResource', '@id': `${absolute(page.path)}#kaynak`,
        name: page.name, description: page.description, url: absolute(page.path),
        inLanguage: 'tr', learningResourceType: resourceType,
        ...(page.level ? { educationalLevel: page.level } : {}),
        ...(page.skills?.length ? { teaches: page.skills } : {}),
        isAccessibleForFree: true, ...extra
    };
}

function learningSections(page) {
    const skills = page.skills?.length ? `<section class="resource-section">
      <h2>Hedef beceriler</h2>
      <ul class="learning-list">${page.skills.map(skill => `<li>${escape(skill)}</li>`).join('')}</ul>
    </section>` : '';
    const guidance = page.level || page.teaching ? `<section class="resource-section">
      ${page.level ? `<h2>Uygun öğrenci düzeyi</h2><p>${escape(page.level)}</p>` : ''}
      ${page.teaching ? `<h2>Sınıfta ve evde kullanım</h2><p>${escape(page.teaching)}</p>` : ''}
    </section>` : '';
    return skills + guidance;
}

const brand = `<a class="brand" href="/">
      <img src="/assets/images/vitrin/logo.webp" alt="" width="54" height="54">
      <span><strong>Telimen Eğitim</strong><small>Özel Eğitim ve Oyun</small></span>
    </a>`;

function navigation(label, current) {
    return `<nav aria-label="${label}">${[
        ['/', 'Oyunlar'], [materialsPath, 'Materyaller'], ['/etkinlikler/', 'Etkinlikler'], [overview, 'Özel eğitim']
    ].map(([path, name]) =>
        `<a href="${path}"${current === path ? ' aria-current="page"' : ''}>${name}</a>`
    ).join('')}</nav>`;
}

function layout(page, parent, body, { lead = '', schema = [], script = '', indexable = true } = {}) {
    const trail = breadcrumbs(page, parent);
    const nav = navigation('Ana menü', page.path).replace('<nav ', '<nav class="nav" ');
    return `<!doctype html>
<html lang="tr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    ${metadata(page, indexable ? [trail.schema, ...schema] : [], indexable)}
    <link rel="stylesheet" href="/css/oyun-vitrini.css?v=parca-atolyesi-1">
    <link rel="stylesheet" href="/css/icerik.css?v=4">
    ${script}
</head>
<body>
  <header class="top">
    <div class="head shell">
      ${brand}
      ${nav}
      <details class="mobile-nav"><summary>Menü</summary>${navigation('Mobil menü', page.path)}</details>
    </div>
  </header>
  <main class="resource shell">
    ${trail.html}
    <header class="resource-header">
      <h1>${escape(page.name)}</h1>
      <p>${escape(page.intro)}</p>
      ${lead}
    </header>
    ${body}
  </main>
  <footer class="site-footer"><div class="shell footer-inner">
    <a class="footer-brand" href="/">Telimen Eğitim</a>
    <a class="footer-contact" href="mailto:ahmettelimen044@gmail.com">İletişim · Ahmet Telimen</a>
  </div></footer>
</body>
</html>
`;
}

function cards(items) {
    return `<ul class="resource-card-list">${items.map(item => `<li>
      ${anchor(item.path, item.listingName || item.name)}
      <p>${escape(item.description)}</p>
    </li>`).join('')}</ul>`;
}

function paginationNav({ pagination: { path, current, total } }) {
    if (total <= 1) return '';
    const numbers = [...new Set([1, current - 1, current, current + 1, total])]
        .filter(number => number > 0 && number <= total);
    return `<nav class="material-pagination" aria-label="Sayfalar"><ul>
      ${current > 1 ? `<li><a rel="prev" href="${listingPath(path, current - 1)}">Önceki</a></li>` : ''}
      ${numbers.map((number, index) => {
          const gap = index && number - numbers[index - 1] > 1 ? '<li aria-hidden="true">…</li>' : '';
          const label = number === current ? `<span aria-current="page">${number}</span>`
              : `<a href="${listingPath(path, number)}" aria-label="Sayfa ${number}">${number}</a>`;
          return `${gap}<li>${label}</li>`;
      }).join('')}
      ${current < total ? `<li><a rel="next" href="${listingPath(path, current + 1)}">Sonraki</a></li>` : ''}
    </ul></nav>`;
}

function categoryNav(page) {
    if (!categories.length) return '';
    const visible = categories.slice(0, listPageSize);
    const links = [{ path: materialsPath, name: 'Tümü' }, ...visible];
    if (categoryDirectoryPages.length) links.push({ path: categoryIndex.path, name: 'Tüm kategoriler' });
    const current = page.category ? `${materialsPath}kategori/${page.category}/` : materialsPath;
    return `<nav class="material-categories" aria-label="Materyal kategorileri"><ul class="resource-links">
      ${links.map(({ path, name }) =>
          `<li><a href="${path}"${path === current ? ' aria-current="true"' : ''}>${escape(name)}</a></li>`
      ).join('')}
    </ul></nav>`;
}

function materialContent(page) {
    const hasImages = page.entries.some(item => item.image);
    const previews = page.entries.map(item => {
        const name = escape(item.name);
        const preview = item.image
            ? `<a class="activity-page" href="${item.image.original}" data-preview="${item.image.preview}" data-pdf="${item.pdf}">
            <img src="${item.image.thumbnail}" alt="${escape(item.image.alt)}" width="300" height="425" loading="lazy" decoding="async">
            <span>${name}</span>
          </a>`
            : `<a class="activity-page activity-file" href="${item.pdf}"><span>${name}</span><small>PDF’yi aç</small></a>`;
        return `<li class="activity-item">
          ${preview}
          <a href="${item.pdf}" download aria-label="${name} PDF indir">PDF indir</a>
        </li>`;
    }).join('\n');
    const byline = page.author && `<p class="material-byline"><strong>Hazırlayan</strong> ${escape(page.author.name)}${page.author.jobTitle ? ` – ${escape(page.author.jobTitle)}` : ''}</p>`;
    const bundleLink = page.bundle && `<a class="resource-play activity-bundle" href="${page.bundle}" download>Tümünü tek PDF olarak indir</a>`;
    const firstPage = page.pagination.current === 1;
    const related = (page.related || []).filter(item => labels.has(item.path));
    const hasTeaching = page.skills?.length || page.level || page.teaching;
    const pdfFiles = page.bundle ? [page.bundle] : page.entries.map(item => item.pdf);
    const encoding = pdfFiles.map(path => ({ '@type': 'MediaObject', contentUrl: absolute(path), encodingFormat: 'application/pdf' }));
    const cover = page.socialImage;
    return {
        lead: [byline, bundleLink].filter(Boolean).join('\n'),
        body: `<section class="resource-section activity-collection">
      <h2>${escape(page.galleryTitle || 'Dosyalar')}</h2>
      ${hasImages ? '<p>Önizlemek için sayfanın görseline dokunun. Her dosyayı ayrıca PDF olarak indirebilirsiniz.</p>' : ''}
      <ul class="activity-grid">${previews}</ul>
      ${paginationNav(page)}
    </section>
    ${firstPage && hasTeaching ? learningSections(page) : ''}
    ${firstPage && related.length ? `<section class="resource-section"><h2>İlgili etkinlikler</h2>
      ${cards(related.map(item => ({ ...item, name: labels.get(item.path) })))}
    </section>` : ''}
    ${hasImages ? `<dialog class="activity-dialog" aria-label="Çalışma kâğıdı önizlemesi">
      <header class="activity-dialog-header">
        <div class="activity-downloads">
          <a data-download="pdf" download>PDF indir</a>
          <a data-download="image" download>Görseli indir</a>
          ${page.bundle ? `<a href="${page.bundle}" download>Tümünü tek PDF olarak indir</a>` : ''}
        </div>
        <form method="dialog"><button class="activity-close" type="submit" aria-label="Önizlemeyi kapat" autofocus>×</button></form>
      </header>
      <div class="activity-preview"></div>
    </dialog>` : ''}`,
        schema: [learningResource(page, page.resourceType || 'Eğitim materyali', {
            ...(page.author ? { author: { '@type': 'Person', ...page.author } } : {}),
            ...(cover ? {
                image: { '@type': 'ImageObject', url: absolute(cover.path), caption: cover.alt,
                    ...(cover.width ? { width: cover.width, height: cover.height } : {}) }
            } : {}),
            encoding: encoding.length === 1 ? encoding[0] : encoding
        })],
        script: hasImages ? '<script defer src="/js/materyal-onizleme.js?v=3"></script>' : ''
    };
}

function replaceHead(html, head) {
    return html
        .replace(/<title\b[^>]*>[\s\S]*?<\/title>\s*/i, '')
        .replace(/<meta\s+name=["']description["'][^>]*>\s*/i, '')
        .replace('</head>', `    ${head}\n</head>`);
}

function copyPublicFiles() {
    const gameDirectories = gamePages
        .filter(page => page.launch.endsWith('/'))
        .map(page => page.launch.slice(1, -1));
    for (const directory of new Set([
        'assets', 'css', 'img', 'js', 'materyaller', ...gameDirectories,
        'mahalle-marketi/art', 'renk-atolyesi/art', 'renk-atolyesi/dist', 'renk-atolyesi/licenses'
    ])) copy(directory);
    for (const path of [
        'matematik-calisma-kagidi.js', 'matematik-calisma-kagidi.css', 'matematik-calisma-kagidi-print.css',
        'math-grid.js', 'math-grid.css', 'okuma-anlama-modulleri.json'
    ]) copy(path);
}

if (new Set(pages.map(page => page.path)).size !== pages.length
    || new Set(pages.map(pageTitle)).size !== pages.length
    || new Set(pages.map(page => page.description)).size !== pages.length) {
    throw new Error('Site kataloğunda yinelenen URL, başlık veya açıklama var.');
}
rmSync(output, { recursive: true, force: true });
mkdirSync(output);
copyPublicFiles();

const site = {
    '@type': 'WebSite', '@id': `${origin}/#website`, url: `${origin}/`, name: siteName, inLanguage: 'tr'
};
const verificationToken = process.env.GOOGLE_SITE_VERIFICATION?.trim();
const forestPuzzle = gamePages.find(page => page.slug === 'parca-atolyesi');
const puzzleCover = forestPuzzle.socialImage;
function forestPuzzleCard({ wide = false } = {}) {
    return `<article class="card category-memory${wide ? ' forest-puzzle-card' : ''}" data-category="memory">
  <div class="game-art puzzle-art${wide ? ' forest-puzzle-art' : ''}" aria-hidden="true">
    <img src="${puzzleCover.path}" alt="" width="${puzzleCover.width}" height="${puzzleCover.height}" loading="lazy">
    <b>45 bölüm</b>
  </div>
  <div class="card-copy">
    <p class="category">Hayvan yapbozu</p>
    <h3>${anchor(forestPuzzle.path, forestPuzzle.name)}</h3>
    <p>Ormanın hayvanlarını parça parça birleştir. Her hayvan tamamlanınca canlanır.</p>
    <div class="card-foot">
      <strong>Akıllı tahta uyumlu</strong>
      <a href="${forestPuzzle.launch}" aria-label="Parça Atölyesi oyununu aç">Oyuna başla <span aria-hidden="true">→</span></a>
    </div>
  </div>
</article>`;
}

const homeHtml = read('/').replace('<!-- SEO -->', metadata(home, [site]))
    .replace('<!-- LEGACY FRAGMENTS -->', [
        ['materials', materialsPath], ['special-ed', overview],
        ['disabilities', '/ozel-egitim/yetersizlik-turleri/'], ['bep', '/ozel-egitim/bep/'], ['rights', '/ozel-egitim/yasal-haklar/']
    ].map(([id, path]) => `<section id="${id}" class="content-section">
      <h2>${escape(labels.get(path))}</h2>
      <p>${anchor(path, 'Sayfayı aç')}${id === 'materials' && labels.has(fiveQuestions) ? ` · ${anchor(fiveQuestions)}` : ''} · <a href="/">Oyunlara dön</a></p>
    </section>`).join('\n'))
    .replace(/(<article class="card\b[\s\S]*?<\/article>)/g, card => {
        const launch = card.match(/class="card-foot">[\s\S]*?<a href="([^"]+)"/)?.[1];
        const path = launch && ('/' + launch).replace(/index\.html$/, '');
        const page = gamePages.find(game => game.launch === path);
        if (!page) throw new Error(`Vitrin oyununa katalog girişi gerekli: ${launch}`);
        return card.replace(/<h3>([^<]+)<\/h3>/, (_, name) => `<h3>${anchor(page.path, name)}</h3>`)
            .replace(`href="${launch}"`, `href="${page.launch}"`);
    })
    .replace('<!-- FEATURED PUZZLE -->', forestPuzzleCard())
    .replace('href="mahalle-marketi/dist/index.html"', 'href="/mahalle-marketi/dist/"');
write('/', verificationToken && !homeHtml.includes(escape(verificationToken))
    ? homeHtml.replace('</head>', `    <meta name="google-site-verification" content="${escape(verificationToken)}">\n</head>`)
    : homeHtml);

const gameGroups = Object.entries(topics).map(([key, topic]) => ({
    name: topic.name,
    pages: gamePages.filter(game => game.topic === key)
}));
write(gamesIndex.path, layout(gamesIndex, '/', panelFeed('games') + gameGroups.map(group =>
    `<section class="resource-section"><h2>${escape(group.name)}</h2>${group.pages.includes(forestPuzzle) ? forestPuzzleCard({ wide: true }) : ''}
      ${cards(group.pages.filter(page => page !== forestPuzzle))}</section>`
).join(''), { schema: [collection(gamesIndex, gameGroups.flatMap(group => group.pages))] }));

for (const page of gamePages) {
    const topic = topics[page.topic];
    write(page.path, layout(page, gamesIndex.path, `${learningSections(page)}
      <section class="resource-section"><h2>İlgili oyun ve etkinlikler</h2>
        ${links([...(page.related || []), ...(topic.path ? [topic.path] : []), gamesIndex.path])}
      </section>
      ${page === forestPuzzle ? '<p><a href="/assets/atolye/ses/kaynaklar.txt">Ses kayıtlarının kaynakları ve lisansları</a></p>' : ''}`, {
        lead: `<a class="resource-play" href="${page.launch}">${page.topic === 'fen' ? 'Simülasyonu aç' : 'Oyunu aç'}</a>`,
        schema: [learningResource(page, page.topic === 'fen' ? 'Simülasyon' : 'Eğitici oyun')]
    }));

    const launch = {
        path: page.launch, name: page.name,
        title: `${page.name} · ${page.topic === 'fen' ? 'Simülasyonu Aç' : 'Oyunu Aç'} | ${siteName}`,
        description: page.description
    };
    write(launch.path, replaceHead(read(launch.path), metadata(launch, [], false)));
}

const teacherResources = `<section class="resource-section"><h2>Öğretmen kaynakları</h2>
      ${cards([worksheet])}
      <h3>Özel Eğitim Hizmetleri Yönetmeliği</h3>
      <p>Millî Eğitim Bakanlığı yönetmelik dosyası (6 Şubat 2025).</p>
      <ul class="resource-links">
        <li><a href="${regulation}">Yönetmelik PDF’sini aç</a></li>
        <li><a href="${regulation}" download="ozel-egitim-yonetmeligi.pdf">Yönetmelik PDF’sini indir</a></li>
      </ul>
    </section>`;


/** Published copies only. Keep the static archive usable if storage is unavailable. */
function publicPanel(kind) {
    const target = document.querySelector('[data-telimen-feed]');
    if (!target) return;
    const origin = 'https://oa5qn48k8kkipxob.public.blob.vercel-storage.com';
    const element = (tag, label) => {
        const el = document.createElement(tag);
        if (label) el.textContent = label;
        return el;
    };
    const link = (url, label, download = false) => {
        const u = new URL(url);
        if (u.protocol !== 'https:') throw Error();
        const a = element('a', label);
        if (download && u.origin === origin) u.searchParams.set('download','1');
        a.href = u.href;
        if (download) a.setAttribute('download','');
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        return a;
    };
    fetch(origin + '/yayin/katalog.json', {credentials:'omit',cache:'no-store'})
        .then(r => r.ok ? r.json() : [])
        .then(rows => {
            const selected = rows.filter(row => (row.cat === 0) === (kind === 'games'));
            if (!selected.length) return;
            const ul = element('ul');
            ul.className = 'resource-card-list';
            const more = element('button', 'Daha fazla göster');
            more.type = 'button';
            more.style.cssText='padding:12px 18px;cursor:pointer;border:1px solid #b1d8cf;background:white;border-radius:10px;font:inherit';
            let index=0;
            function show() {
                for (const row of selected.slice(index,index+24)) {
                    const li = element('li');
                    const first = row.cat === 0 ? row.url : row.pdf || row.pages[0].pdf;
                    li.append(link(first,row.name),element('p',[row.level,row.skill].join(' · ')));
                    if (row.cat === 0 && row.guide) li.append(link(row.guide,'Oyun rehberi'));
                    if (row.pdf) li.append(link(row.pdf,row.pages.length?'Tümünü PDF indir':'PDF indir',true));
                    if (row.pages.length) {
                        const list=element('details');
                        list.append(element('summary','Sayfalar (' + row.pages.length + ')'));
                        for (const page of row.pages) {
                            const p=element('p');
                            p.append(link(page.pdf,page.name),document.createTextNode(' · '),link(page.pdf,'İndir',true));
                            list.append(p);
                        }
                        li.append(list);
                    }
                    ul.append(li);
                }
                index+=24;
                more.hidden=index>=selected.length;
            }
            more.onclick=show;
            show();
            target.append(element('h2',kind==='games'?'Yeni ve güncellenen oyunlar':'Yeni ve güncellenen materyaller'),ul,more);
            target.hidden=false;
        }).catch(()=>{});
}
function panelFeed(kind) {
    return '<section class="resource-section" hidden data-telimen-feed></section><script>(' + publicPanel.toString() + ')(' + JSON.stringify(kind) + ')</script>';
}

for (const page of [...archivePages, ...categoryPages]) {
    const parent = page.path === materialsPath ? '/' : page.pagination.current === 1 ? materialsPath : page.pagination.path;
    write(page.path, layout(page, parent, `
      ${categoryNav(page)}
      ${page.path === materialsPath ? panelFeed('materials') : ''}
      ${page.entries.length ? `<section class="resource-section"><h2>Materyaller</h2>
        ${cards(page.entries)}
        ${paginationNav(page)}
      </section>` : ''}
      ${page.path === materialsPath ? teacherResources : ''}`, {
        schema: [collection(page, page.path === materialsPath ? [...page.entries, worksheet] : page.entries)]
    }));
}

for (const page of categoryDirectoryPages) {
    const parent = page.pagination.current === 1 ? materialsPath : categoryIndex.path;
    write(page.path, layout(page, parent, `<section class="resource-section"><h2>Kategoriler</h2>
      ${cards(page.entries)}
      ${paginationNav(page)}
    </section>`, { schema: [collection(page, page.entries)] }));
}

for (const page of materialPages) {
    const { lead, body, schema, script } = materialContent(page);
    const parent = page.pagination.current === 1 ? materialsPath : page.pagination.path;
    write(page.path, layout(page, parent, body, { lead, schema, script }));
}

for (const page of articles) {
    const parent = page.path.split('/').filter(Boolean).length > 1 ? `/${page.path.split('/')[1]}/` : '/';
    write(page.path, layout(page, parent, page.sections.map(section =>
        `<section class="resource-section">
          <h2>${escape(section.title)}</h2>
          <p>${escape(section.text)}</p>
          ${section.links ? links(section.links) : ''}
        </section>`
    ).join(''), { schema: [{
        '@type': 'WebPage', url: absolute(page.path), name: page.name,
        description: page.description, inLanguage: 'tr'
    }] }));
}

const worksheetTrail = breadcrumbs(worksheet, materialsPath);
const toolGuide = `<aside class="worksheet-guide" aria-labelledby="worksheet-guide-title">
    ${worksheetTrail.html}
    <h2 id="worksheet-guide-title">Özel eğitimde matematik çalışma kâğıdı hazırlama</h2>
    <p>${escape(worksheet.level)} Ritmik sayma, sayı karşılaştırma ve temel işlemler gibi konular seçilebilir.</p>
    <p>${escape(worksheet.teaching)}</p>
    <p>${anchor(maths)} · ${anchor(materialsPath, 'PDF materyalleri')}</p>
</aside>`;
write(worksheet.path, replaceHead(read(worksheetTool), metadata(worksheet, [
    worksheetTrail.schema, learningResource(worksheet, 'Çalışma kâğıdı oluşturucu')
])).replace('href="index.html"', 'href="/"')
    .replace('width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no', 'width=device-width, initial-scale=1')
    .replace('</main>', `</main>\n${toolGuide}`));

const adminPath = '/yonetici.html';
write(adminPath, read(adminPath).replace('</head>', '    <meta name="robots" content="noindex, nofollow">\n</head>'));

write('/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
const materialsByPath = new Map(materialPages.map(page => [page.path, page.entries]));
const sitemap = pages.map(page => {
    const items = materialsByPath.get(page.path) || [];
    const images = items.filter(item => item.image).map(item =>
        `\n    <image:image><image:loc>${escape(absolute(item.image.original))}</image:loc></image:image>`
    ).join('');
    return `  <url><loc>${escape(absolute(page.path))}</loc>${images}${images ? '\n  ' : ''}</url>`;
}).join('\n');
write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${sitemap}\n</urlset>\n`);
write('/404.html', layout({
    path: '/404.html', name: 'Sayfa Bulunamadı', description: 'Aradığınız sayfa bulunamadı.',
    intro: 'Ana sayfaya dönebilir veya materyal arşivini açabilirsiniz.'
}, '/', links(['/', materialsPath]), { indexable: false }));

console.log(`${pages.length} dizine açık sayfa ve ${gamePages.length} oyun başlangıç adresi derlendi.`);
