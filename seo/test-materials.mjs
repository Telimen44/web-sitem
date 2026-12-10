import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { cp, mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import { chromium } from 'playwright';

import { listPageSize } from './materyaller.mjs';

const run = promisify(execFile);
const root = fileURLToPath(new URL('../', import.meta.url));
const existing = '/materyaller/5n1k-calisma-kagidi/';
const archive = '/materyaller/';
const filtered = '/materyaller/kategori/olcek-etkinlikleri/';
const longSeries = '/materyaller/olcek-uzun-seri/';
const empty = '/materyaller/kategori/bos-deneme/';
const kinds = new Map([
    ['.html', 'text/html; charset=utf-8'], ['.css', 'text/css'], ['.js', 'text/javascript'],
    ['.xml', 'application/xml'], ['.txt', 'text/plain'], ['.pdf', 'application/pdf'],
    ['.jpg', 'image/jpeg'], ['.png', 'image/png'], ['.webp', 'image/webp']
]);

function tinyPdf() {
    const objects = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R >>',
        '<< /Length 0 >>\nstream\nendstream'
    ];
    let data = '%PDF-1.4\n';
    const offsets = [];
    for (const [index, object] of objects.entries()) {
        offsets.push(data.length);
        data += `${index + 1} 0 obj\n${object}\nendobj\n`;
    }
    return data + `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
        + offsets.map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')
        + `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${data.length}\n%%EOF\n`;
}

const fixture = await mkdtemp(join(tmpdir(), 'telimen-material-test-'));
const ignored = new Set(['.git', '.site', '.playwright-cli', 'node_modules', 'output']);
const materialSource = join(fixture, 'materyaller');
const catalogSource = join(fixture, 'seo/materyal-katalogu');
const records = join(catalogSource, 'kayitlar');
const site = join(fixture, '.site');
const fixturePdf = tinyPdf();

async function putJson(path, data) {
    await writeFile(path, JSON.stringify(data, null, 2));
}

async function seed(count) {
    const supplemental = await readFile(join(root, 'assets/images/vitrin/logo.webp'));
    const originalCategories = JSON.parse(await readFile(join(root, 'seo/materyal-katalogu/kategoriler.json'), 'utf8'));
    const extraCategories = count === 1000 ? Array.from({ length: 26 }, (_, index) => ({
        slug: `test-konu-${index + 1}`, name: `Test konusu ${index + 1}`, description: `Konu ${index + 1} test materyalleri.`
    })) : [];
    await putJson(join(catalogSource, 'kategoriler.json'), [...originalCategories,
        { slug: 'olcek-etkinlikleri', name: 'Ölçek etkinlikleri', description: 'Ölçek testi için oluşturulan materyaller.' },
        { slug: 'bos-deneme', name: 'Boş deneme', description: 'Yayımlanmaması gereken boş kategori.' },
        ...extraCategories
    ]);

    const seriesFolder = join(materialSource, 'olcek-uzun-seri');
    await mkdir(seriesFolder, { recursive: true });
    const record = {
        slug: 'olcek-uzun-seri', name: 'Uzun seri', description: `${count} dosyalı test serisi.`,
        categories: ['olcek-etkinlikleri']
    };
    await putJson(join(records, 'olcek-uzun-seri.json'), record);
    for (let index = 1; index <= count; index++) {
        const slug = `olcek-${String(index).padStart(4, '0')}`;
        const folder = join(materialSource, slug);
        await mkdir(folder, { recursive: true });
        await putJson(join(records, `${slug}.json`), {
            slug, name: `Ölçek materyali ${index}`, description: `${index}. bağımsız test materyali.`,
            categories: ['olcek-etkinlikleri', ...(extraCategories[index - 1] ? [extraCategories[index - 1].slug] : [])]
        });
        const stem = `sayfa-${String(index).padStart(4, '0')}`;
        await Promise.all([
            writeFile(join(folder, 'çalışma kağıdı.pdf'), fixturePdf),
            writeFile(join(seriesFolder, `${stem}.pdf`), fixturePdf),
            ...(index === 1 ? [writeFile(join(folder, 'çalışma kağıdı.webp'), supplemental)] : []),
            ...(index !== 2 ? [writeFile(join(seriesFolder, `${stem}.webp`), supplemental)] : [])
        ]);
    }
}

async function serve(req, res) {
    try {
        const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
        const file = join(site, path.endsWith('/') ? path + 'index.html' : path);
        const info = await stat(file);
        if (!info.isFile()) throw new Error('404');
        res.writeHead(200, { 'Content-Type': kinds.get(extname(file)) || 'application/octet-stream', 'Content-Length': info.size });
        const stream = createReadStream(file);
        res.on('close', () => stream.destroy());
        stream.pipe(res);
    } catch {
        res.writeHead(404).end();
    }
}

async function fits(page) {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
}

function lastPath(path, total) {
    const number = Math.ceil(total / listPageSize);
    return number === 1 ? path : `${path}sayfa/${number}/`;
}

async function download(page, link, filename) {
    const [download] = await Promise.all([page.waitForEvent('download'), link.click()]);
    assert.equal(download.suggestedFilename(), filename);
    assert.match(await readFile(await download.path(), 'utf8'), /^%PDF-/);
}

async function checkBrowser(browser, base, count, width, height, touch) {
    const page = await browser.newPage({
        viewport: { width, height }, hasTouch: touch, acceptDownloads: true, reducedMotion: 'reduce'
    });
    try {
        await page.goto(base + archive);
        assert.equal(await page.getByRole('link', { name: 'Boş deneme', exact: true }).count(), 0);
        assert.equal(await page.locator('.resource-section').first().locator('.resource-card-list li').count(), Math.min(count + 2, listPageSize));
        await fits(page);
        if (count === 1000) {
            await page.getByRole('link', { name: 'Tüm kategoriler', exact: true }).click();
            await page.getByRole('link', { name: 'Sonraki', exact: true }).click();
            assert.ok(await page.getByRole('link', { name: 'Test konusu 26', exact: true }).isVisible());
        }
        await page.goto(base + archive);
        await page.getByRole('link', { name: 'Ölçek etkinlikleri', exact: true }).click();
        assert.equal(new URL(page.url()).pathname, filtered);
        const categoryLast = lastPath(filtered, count + 1);
        if (categoryLast !== filtered) await page.locator(`.material-pagination a[href="${categoryLast}"]`).first().click();
        assert.equal(new URL(page.url()).pathname, categoryLast);
        assert.ok(await page.getByRole('link', { name: 'Uzun seri', exact: true }).isVisible());
        await fits(page);

        await page.getByRole('link', { name: 'Uzun seri', exact: true }).click();
        assert.equal(await page.locator('.activity-grid .activity-item').count(), Math.min(count, listPageSize));
        assert.equal(await page.locator('.activity-page').nth(1).getAttribute('data-preview'), null);
        const last = lastPath(longSeries, count);
        if (last !== longSeries) await page.locator(`.material-pagination a[href="${last}"]`).first().click();
        assert.equal(new URL(page.url()).pathname, last);
        assert.equal(await page.locator('.activity-grid .activity-item').count(), (count - 1) % listPageSize + 1);
        await fits(page);
        const material = page.locator('.activity-page').last();
        await (touch ? material.tap() : material.click());
        const dialog = page.getByRole('dialog', { name: 'Çalışma kâğıdı önizlemesi' });
        await dialog.locator('.activity-preview img').evaluate(image => image.decode());
        assert.ok(await dialog.isVisible());
        assert.ok(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth + 1));
        await download(page, dialog.getByRole('link', { name: 'PDF indir', exact: true }), `sayfa-${String(count).padStart(4, '0')}.pdf`);
        await dialog.getByRole('button', { name: 'Önizlemeyi kapat' }).click();

        await page.goto(base + '/materyaller/olcek-0002/');
        const open = page.getByRole('link', { name: 'çalışma kağıdı PDF’yi aç', exact: true });
        assert.match(await open.getAttribute('href'), /\.pdf$/);
        assert.equal(await page.locator('.activity-dialog').count(), 0);
        await download(page, page.getByRole('link', { name: 'çalışma kağıdı PDF indir', exact: true }), 'çalışma kağıdı.pdf');

        await page.goto(base + existing);
        assert.equal(await page.locator('.activity-page').first().getAttribute('href'), '/materyaller/okudugunu-anlama-cumleleri/sayfa-01.jpg');
        await download(page, page.locator('.resource-header [download]'), 'okudugunu-anlama-cumleleri.pdf');
    } finally {
        await page.close();
    }
}

const server = createServer(serve);
let browser;
try {
    await cp(root, fixture, { recursive: true, filter: source => !ignored.has(basename(source)) });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const base = `http://127.0.0.1:${server.address().port}`;
    browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
    for (const count of [10, 100, 1000]) {
        await seed(count);
        const start = performance.now();
        const { stdout } = await run(process.execPath, ['seo/build.mjs'], {
            cwd: fixture, env: { ...process.env, VERCEL_ENV: 'production' }
        });
        const ms = Math.round(performance.now() - start);
        assert.equal((await fetch(base + empty)).status, 404);
        const { stdout: checks } = await run(process.execPath, ['seo/check-http.mjs', base], { cwd: fixture });

        const legacyPath = 'materyaller/okudugunu-anlama-cumleleri/';
        for (const name of ['okudugunu-anlama-cumleleri.pdf', 'sayfa-01.pdf', 'sayfa-01.jpg', 'sayfa-01.webp']) {
            assert.deepEqual(await readFile(join(site, legacyPath, name)), await readFile(join(root, legacyPath, name)));
        }
        for (const [width, height, touch] of [[390, 844, true], [1440, 960, false], [1920, 1080, true]]) {
            await checkBrowser(browser, base, count, width, height, touch);
        }
        console.log(`${count} bağımsız materyal + ${count} dosyalı seri | derleme ${ms} ms | ${stdout.trim()}`);
        console.log(`${checks.trim()} Mobil, masaüstü ve akıllı tahta akışları başarılı.`);
    }

    const noJs = await browser.newPage({ javaScriptEnabled: false });
    await noJs.goto(base + longSeries);
    await noJs.getByRole('link', { name: 'Sonraki', exact: true }).click();
    assert.equal(new URL(noJs.url()).pathname, longSeries + 'sayfa/2/');
    assert.match(await noJs.locator('.activity-page').first().getAttribute('href'), /\.webp$/);
    console.log('JavaScript kapalıyken sayfalama ve doğrudan görsel adresi çalışıyor.');

    await rm(join(records, '5n1k-calisma-kagidi.json'));
    await run(process.execPath, ['seo/build.mjs'], { cwd: fixture });
    const sitemap = await readFile(join(site, 'sitemap.xml'), 'utf8');
    assert.ok(!sitemap.includes(existing));
    assert.ok(!sitemap.includes('/materyaller/kategori/okudugunu-anlama/'));
    assert.equal((await fetch(base + longSeries)).status, 200);
    await run(process.execPath, ['seo/check-http.mjs', base], { cwd: fixture });
    console.log('5N1K kaydı kaldırılan test kopyasında diğer materyaller çalışıyor.');
} finally {
    await browser?.close();
    server.close();
    await rm(fixture, { recursive: true, force: true });
}
