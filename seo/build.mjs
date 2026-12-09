import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { games } from './oyunlar.mjs';
import {
    articles, materials, materialDirectory, sheetAssetBase, materialsPath, overview,
    regulation, reading, fiveQuestions, visual, maths, worksheetTool
} from './icerik.mjs';

const origin = 'https://www.telimenegitim.com';
const siteName = 'Telimen Eğitim';
const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, '.site');
const preview = ['preview', 'development'].includes(process.env.VERCEL_ENV);
const defaultSocialImage = {
    path: '/assets/images/vitrin/paylasim.jpg',
    type: 'image/jpeg',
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
    description: 'Özel eğitim için 5N1K okuduğunu anlama çalışma kâğıtlarını önizleyin, tek tek veya toplu PDF olarak indirin. Matematik çalışma kâğıdı aracına ulaşın.',
    intro: 'Okuduğunu anlama için 5N1K çalışma kâğıtlarını önizleyin ve tek sayfa veya tüm seri olarak indirin. Öğrencinin düzeyine göre matematik çalışma kâğıdı da hazırlayabilirsiniz.'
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
const materialPages = materials.map(material => ({ ...material, path: `/materyaller/${material.slug}/` }));
const pages = [home, gamesIndex, ...gamePages, materialsIndex, ...materialPages, ...articles, worksheet];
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
    return `<ul class="resource-links">${paths.map(path => `<li>${anchor(path)}</li>`).join('')}</ul>`;
}

function metadata(page, schema = [], indexable = true) {
    const title = escape(pageTitle(page));
    const description = escape(page.description);
    const canonical = escape(absolute(page.path));
    const socialImage = page.socialImage ? { ...page.socialImage, type: 'image/png' } : defaultSocialImage;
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
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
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
        educationalLevel: page.level, teaches: page.skills,
        isAccessibleForFree: true, ...extra
    };
}

function learningSections(page) {
    return `<section class="resource-section">
      <h2>Hedef beceriler</h2>
      <ul class="learning-list">${page.skills.map(skill => `<li>${escape(skill)}</li>`).join('')}</ul>
    </section>
    <section class="resource-section">
      <h2>Uygun öğrenci düzeyi</h2>
      <p>${escape(page.level)}</p>
      <h2>Sınıfta ve evde kullanım</h2>
      <p>${escape(page.teaching)}</p>
    </section>`;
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
    <link rel="stylesheet" href="/css/oyun-vitrini.css?v=seo-3">
    <link rel="stylesheet" href="/css/icerik.css?v=2">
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

function materialContent(page) {
    if (!page.author?.name || !page.author.jobTitle) throw new Error(`Eksik hazırlayan bilgisi: ${page.path}`);
    if (!page.socialImage?.path || !page.socialImage.alt) throw new Error(`Eksik paylaşım görseli: ${page.path}`);
    const image = readFileSync(join(output, fileFor(page.socialImage.path)));
    if (image.length < 24 || image.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a'
        || image.readUInt32BE(16) !== 1200 || image.readUInt32BE(20) !== 630) {
        throw new Error(`Paylaşım görseli 1200 × 630 PNG olmalı: ${page.socialImage.path}`);
    }
    const directory = materialDirectory(page);
    const bundle = `/materyaller/${directory}/${directory}.pdf`;
    const sheets = page.pages.map((sheet, index) => ({ ...sheet, number: index + 1 }));
    const previews = sheets.map(sheet => {
        const asset = sheetAssetBase(page, sheet.number);
        const pdf = `${asset}.pdf`;
        const full = `${asset}.${page.imageExtension || 'webp'}`;
        const previewImage = `${asset}.webp`;
        const thumb = `${asset}-300.webp`;
        for (const asset of new Set([pdf, full, previewImage, thumb])) {
            if (!existsSync(join(output, fileFor(asset)))) throw new Error(`Eksik materyal dosyası: ${asset}`);
        }
        return `<li class="activity-item">
          <a class="activity-page" href="${full}" data-preview="${previewImage}" data-pdf="${pdf}">
            <img src="${thumb}" alt="${escape(sheet.alt)}" width="300" height="425" loading="lazy" decoding="async">
            <span>Sayfa ${sheet.number}</span>
          </a>
          <a href="${pdf}" download aria-label="Sayfa ${sheet.number} PDF indir">PDF indir</a>
        </li>`;
    }).join('\n');
    if (!existsSync(join(output, fileFor(bundle)))) throw new Error(`Eksik seri PDF’si: ${bundle}`);
    const text = sheets.filter(sheet => sheet.text).map(sheet => `<details>
      <summary>Sayfa ${sheet.number}</summary>
      <p>${escape(sheet.text)}</p>
      <ol>${sheet.questions.map(question => `<li>${escape(question)}</li>`).join('')}</ol>
    </details>`).join('\n');
    const reviewed = sheets.every(sheet => Number.isInteger(sheet.counts?.sentences) && Number.isInteger(sheet.counts?.questions));
    const counts = reviewed ? sheets.reduce((totals, sheet) => ({
        sentences: totals.sentences + sheet.counts.sentences,
        questions: totals.questions + sheet.counts.questions
    }), { sentences: 0, questions: 0 }) : null;
    const facts = [
        `${sheets.length} sayfa`,
        ...(counts ? [`${counts.sentences} cümle`, `${counts.questions} soru`] : []),
        page.format, 'Ücretsiz PDF', page.levelLabel
    ].filter(Boolean);
    return {
        lead: `<ul class="material-facts" aria-label="Seri bilgileri">
        ${facts.map(fact => `<li>${escape(fact)}</li>`).join('')}
      </ul>
      <p class="material-byline"><strong>Hazırlayan</strong> ${escape(page.author.name)} – ${escape(page.author.jobTitle)}</p>
      <a class="resource-play activity-bundle" href="${bundle}" download>Tümünü tek PDF olarak indir</a>
      ${page.printNote ? `<p class="material-print-note">${escape(page.printNote)}</p>` : ''}`,
        body: `<section class="resource-section activity-collection">
      <h2>Çalışma kâğıtları</h2>
      <p>Önizlemek için sayfanın görseline dokunun. Her sayfayı ayrıca PDF olarak indirebilirsiniz.</p>
      <ul class="activity-grid">${previews}</ul>
    </section>
    <section class="resource-section reading-text">
      <h2>Okuduğunu anlama cümleleri ve soru örnekleri</h2>
      <p>Her sayfadan bir örneği ve sorularını metin olarak okuyabilirsiniz.</p>
      ${text}
    </section>
    ${learningSections(page)}
    <section class="resource-section"><h2>İlgili etkinlikler</h2>
      ${page.related ? cards(page.related.map(item => ({ ...item, name: labels.get(item.path) }))) : links([reading])}
    </section>
    <dialog class="activity-dialog" aria-label="Çalışma kâğıdı önizlemesi">
      <header class="activity-dialog-header">
        <div class="activity-downloads">
          <a data-download="pdf" download>PDF indir</a>
          <a data-download="image" download>Görseli indir</a>
          <a href="${bundle}" download>Tümünü tek PDF olarak indir</a>
        </div>
        <form method="dialog"><button class="activity-close" type="submit" aria-label="Önizlemeyi kapat" autofocus>×</button></form>
      </header>
      <div class="activity-preview"></div>
    </dialog>`,
        schema: [learningResource(page, 'Çalışma kâğıdı', {
            author: { '@type': 'Person', ...page.author },
            image: { '@type': 'ImageObject', url: absolute(page.socialImage.path), width: 1200, height: 630, caption: page.socialImage.alt },
            encoding: { '@type': 'MediaObject', contentUrl: absolute(bundle), encodingFormat: 'application/pdf' }
        })],
        script: '<script defer src="/js/materyal-onizleme.js?v=2"></script>'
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
const homeHtml = read('/').replace('<!-- SEO -->', metadata(home, [site]))
    .replace('<!-- LEGACY FRAGMENTS -->', [
        ['materials', materialsPath], ['special-ed', overview],
        ['disabilities', '/ozel-egitim/yetersizlik-turleri/'], ['bep', '/ozel-egitim/bep/'], ['rights', '/ozel-egitim/yasal-haklar/']
    ].map(([id, path]) => `<section id="${id}" class="content-section">
      <h2>${escape(labels.get(path))}</h2>
      <p>${anchor(path, 'Sayfayı aç')}${id === 'materials' ? ` · ${anchor(fiveQuestions)}` : ''} · <a href="/">Oyunlara dön</a></p>
    </section>`).join('\n'))
    .replace(/(<article class="card\b[\s\S]*?<\/article>)/g, card => {
        const launch = card.match(/class="card-foot">[\s\S]*?<a href="([^"]+)"/)?.[1];
        const path = launch && ('/' + launch).replace(/index\.html$/, '');
        const page = gamePages.find(game => game.launch === path);
        if (!page) throw new Error(`Vitrin oyununa katalog girişi gerekli: ${launch}`);
        return card.replace(/<h3>([^<]+)<\/h3>/, (_, name) => `<h3>${anchor(page.path, name)}</h3>`)
            .replace(`href="${launch}"`, `href="${page.launch}"`);
    })
    .replace('href="mahalle-marketi/dist/index.html"', 'href="/mahalle-marketi/dist/"');
write('/', verificationToken && !homeHtml.includes(escape(verificationToken))
    ? homeHtml.replace('</head>', `    <meta name="google-site-verification" content="${escape(verificationToken)}">\n</head>`)
    : homeHtml);

const gameGroups = Object.entries(topics).map(([key, topic]) => ({
    name: topic.name,
    pages: gamePages.filter(game => game.topic === key)
}));
write(gamesIndex.path, layout(gamesIndex, '/', gameGroups.map(group =>
    `<section class="resource-section"><h2>${escape(group.name)}</h2>${cards(group.pages)}</section>`
).join(''), { schema: [collection(gamesIndex, gameGroups.flatMap(group => group.pages))] }));

for (const page of gamePages) {
    const topic = topics[page.topic];
    write(page.path, layout(page, gamesIndex.path, `${learningSections(page)}
      <section class="resource-section"><h2>İlgili oyun ve etkinlikler</h2>
        ${links([...(page.related || []), ...(topic.path ? [topic.path] : []), gamesIndex.path])}
      </section>`, {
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

write(materialsIndex.path, layout(materialsIndex, '/', `
    <section class="resource-section"><h2>PDF çalışma kâğıdı serileri</h2>${cards(materialPages)}</section>
    <section class="resource-section"><h2>Öğretmen kaynakları</h2>
      ${cards([worksheet])}
      <h3>Özel Eğitim Hizmetleri Yönetmeliği</h3>
      <p>Millî Eğitim Bakanlığı yönetmelik dosyası (6 Şubat 2025).</p>
      <ul class="resource-links">
        <li><a href="${regulation}">Yönetmelik PDF’sini aç</a></li>
        <li><a href="${regulation}" download="ozel-egitim-yonetmeligi.pdf">Yönetmelik PDF’sini indir</a></li>
      </ul>
    </section>`, { schema: [collection(materialsIndex, [...materialPages, worksheet])] }));

for (const page of materialPages) {
    const { lead, body, schema, script } = materialContent(page);
    write(page.path, layout(page, materialsPath, body, { lead, schema, script }));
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
const sitemap = pages.map(page => {
    const images = page.pages?.map((_, index) => {
        const imagePath = `${sheetAssetBase(page, index + 1)}.${page.imageExtension || 'webp'}`;
        return `\n    <image:image><image:loc>${escape(absolute(imagePath))}</image:loc></image:image>`;
    }).join('') || '';
    return `  <url><loc>${escape(absolute(page.path))}</loc>${images}${images ? '\n  ' : ''}</url>`;
}).join('\n');
write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${sitemap}\n</urlset>\n`);
write('/404.html', layout({
    path: '/404.html', name: 'Sayfa Bulunamadı', description: 'Aradığınız sayfa bulunamadı.',
    intro: 'Ana sayfaya dönebilir veya materyal arşivini açabilirsiniz.'
}, '/', links(['/', materialsPath]), { indexable: false }));

console.log(`${pages.length} dizine açık sayfa ve ${gamePages.length} oyun başlangıç adresi derlendi.`);
