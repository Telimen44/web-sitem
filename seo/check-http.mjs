import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { games } from './oyunlar.mjs';

const origin = 'https://www.telimenegitim.com';
const [base, ...options] = process.argv.slice(2);
if (!base) throw new Error('Kullanım: npm run test:seo -- http://127.0.0.1:3010 [--vercel] [--preview]');
const expectedPreview = options.includes('--preview');
const hasRedirects = options.includes('--vercel');
const headers = {};
if (process.env.VERCEL_OIDC_TOKEN) headers['x-vercel-trusted-oidc-idp-token'] = process.env.VERCEL_OIDC_TOKEN;
if (process.env.SEO_PREVIEW_COOKIE) headers.cookie = process.env.SEO_PREVIEW_COOKIE;

function request(path) {
    return fetch(new URL(path, base), {
        redirect: 'manual', headers, signal: AbortSignal.timeout(20000)
    });
}

async function get(path, mime) {
    const response = await request(path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get('content-type') ?? '', mime, path);
    if (expectedPreview && hasRedirects) assert.match(response.headers.get('x-robots-tag') ?? '', /noindex/i, path);
    return response;
}

async function batches(values, check) {
    for (let index = 0; index < values.length; index += 6) {
        await Promise.all(values.slice(index, index + 6).map(check));
    }
}

const sitemap = await (await get('/sitemap.xml', /xml/)).text();
assert.equal(sitemap, readFileSync(new URL('../.site/sitemap.xml', import.meta.url), 'utf8'));
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => {
    const parsed = new URL(url);
    assert.equal(parsed.origin, origin);
    return parsed.pathname;
});
assert.equal(paths.length, new Set(paths).size);
assert.equal(sitemap.includes('/index.html'), false);

const robots = await (await get('/robots.txt', /text\/plain/)).text();
assert.match(robots, /^User-agent: \*\nAllow: \/$/m);
assert.match(robots, /^Sitemap: https:\/\/www\.telimenegitim\.com\/sitemap\.xml$/m);
assert.doesNotMatch(robots, /^Disallow:/mi);

const links = new Set();
const images = new Set();
const pdfs = new Set();
await batches(paths, async path => {
    const html = await (await get(path, /text\/html/)).text();
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1, `${path} H1`);
    assert.match(html, /<html lang="tr">/, path);
    assert.match(html, /<title>[^<]+<\/title>/, path);
    assert.match(html, /<meta name="description" content="[^"]+">/, path);
    assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`), path);
    assert.ok(html.includes(`property="og:url" content="${origin}${path}"`), path);
    assert.match(html, /property="og:image" content="https:\/\//, path);
    assert.match(html, /name="twitter:card" content="summary_large_image"/, path);
    assert.equal(/<meta name="robots" content="noindex/.test(html), expectedPreview, path);
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1]);
    assert.equal(schema['@context'], 'https://schema.org');
    if (path === '/') {
        assert.match(html, /name="google-site-verification" content="[^"]+"/);
        assert.ok(schema['@graph'].some(node => node['@type'] === 'WebSite'));
    } else {
        const trail = schema['@graph'].find(node => node['@type'] === 'BreadcrumbList');
        const items = trail.itemListElement;
        assert.equal(items.at(-1).item, origin + path, path);
        assert.deepEqual(items.map(item => item.position), items.map((_, index) => index + 1), path);
    }
    if (path.startsWith('/oyunlar/') && path !== '/oyunlar/'
        || path.startsWith('/materyaller/') && path !== '/materyaller/'
        || path === '/matematik-calisma-kagidi.html') {
        const resource = schema['@graph'].find(node => node['@type'] === 'LearningResource');
        assert.equal(resource.url, origin + path, path);
        assert.ok(resource.educationalLevel && resource.teaches.length, path);
    }
    if (path.startsWith('/materyaller/') && path !== '/materyaller/') {
        assert.match(html, /<details>\s*<summary>[^<]+<\/summary>\s*<p>[^<]+/);
        assert.match(html, /<img[^>]+alt="[^"]+"/);
        for (const [, url] of html.matchAll(/(?:href|src|data-preview)="(\/materyaller\/[^"]+\.(?:jpe?g|webp))"/g)) {
            images.add(url);
        }
    }
    for (const [, url] of html.matchAll(/<a\b[^>]*\bhref="(\/[^"#]*)"/g)) {
        if (url.endsWith('.pdf')) pdfs.add(url);
        else if (!/\.(?:jpe?g|webp)$/.test(url)) links.add(url);
    }
});

const launches = games.map(game => game.path);
for (const path of links) assert.ok(paths.includes(path) || launches.includes(path), `Katalog dışındaki bağlantı: ${path}`);
await batches([...images, '/assets/images/vitrin/paylasim.jpg'], async url => {
    const response = await get(url, /image\//);
    await response.body.cancel();
});
await batches([...pdfs], async url => {
    const response = await get(url, /application\/pdf/);
    const reader = response.body.getReader();
    const { value } = await reader.read();
    assert.equal(Buffer.from(value.subarray(0, 5)).toString(), '%PDF-', url);
    await reader.cancel();
});
await batches(launches, async path => {
    const html = await (await get(path, /text\/html/)).text();
    assert.match(html, /<meta name="robots" content="noindex, follow">/, path);
});

const admin = await (await get('/yonetici.html', /text\/html/)).text();
assert.match(admin, /name="robots" content="noindex, nofollow"/);
const missing = await request('/seo-dogrulama-yok/');
assert.equal(missing.status, 404);

let redirectCount = 0;
if (hasRedirects) {
    const redirects = [
        ['/index.html', '/'],
        ['/materyaller', '/materyaller/'],
        ['/materyaller/okudugunu-anlama-cumleleri/', '/materyaller/5n1k-calisma-kagidi/'],
        ['/materyaller/okudugunu-anlama-cumleleri/index.html', '/materyaller/5n1k-calisma-kagidi/'],
        ['/materyaller/5n1k-calisma-kagidi/index.html?ornek=1', '/materyaller/5n1k-calisma-kagidi/?ornek=1'],
        ['/oyunlar/mahalle-marketi', '/oyunlar/mahalle-marketi/'],
        ['/ne-eksildi/index.html', '/ne-eksildi/'],
        ['/mahalle-marketi/', '/mahalle-marketi/dist/'],
        ['/mahalle-marketi/index.html', '/mahalle-marketi/dist/'],
        ['/mahalle-marketi/dist/index.html', '/mahalle-marketi/dist/'],
        ['/oyun.html/', '/oyun.html']
    ];
    redirectCount = redirects.length;
    await batches(redirects, async ([from, to]) => {
        const response = await request(from);
        assert.equal(response.status, 308, from);
        assert.equal(new URL(response.headers.get('location'), base).href, new URL(to, base).href, from);
    });
}

console.log(`${paths.length} HTML, ${launches.length} oyun, ${pdfs.size} PDF, ${images.size + 1} görsel, robots/sitemap, 404${hasRedirects ? ` ve ${redirectCount} yönlendirme` : ''} doğrulandı.`);
