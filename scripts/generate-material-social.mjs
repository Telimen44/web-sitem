import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

import { readMaterialCatalog } from '../seo/materyaller.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const material = readMaterialCatalog({ validateCovers: false }).materials.find(item => item.slug === process.argv[2]);
const cover = material?.socialImage;
const sheets = cover?.sheets?.map(id => material.items.find(item => item.id === id)?.image?.original);
if (sheets?.length !== 2 || sheets.some(path => !path)) {
    throw new Error('Kullanım: node scripts/generate-material-social.mjs <iki önizleme sayfası tanımlı seri slug’ı>');
}

function escape(value) {
    return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function asset(path) {
    const type = path.toLowerCase().endsWith('.webp') ? 'image/webp' : path.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
    return `data:${type};base64,${readFileSync(join(root, decodeURIComponent(path))).toString('base64')}`;
}

const [first, second] = sheets.map(asset);
const headline = (cover.headline || [material.name]).map(escape).join('<br>');
const destination = join(root, cover.path);
const html = `<!doctype html>
<html lang="tr">
<meta charset="utf-8">
<title>${escape(material.name)}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #fdf9ee; color: #173b2e; }
  main { width: 100%; height: 100%; display: grid; grid-template-columns: 510px 1fr; padding: 49px 53px 48px 58px; gap: 24px; }
  .copy { display: flex; flex-direction: column; justify-content: center; align-items: flex-start; padding-bottom: 6px; }
  .brand { display: flex; align-items: center; gap: 14px; font: 700 25px system-ui, sans-serif; }
  .brand img { width: 53px; height: 53px; object-fit: contain; }
  h1 { margin: 36px 0 24px; font: 700 63px/1.07 Georgia, "DejaVu Serif", serif; letter-spacing: -1.9px; }
  p { margin: 0; font: 600 25px/1.35 system-ui, sans-serif; }
  .art { position: relative; isolation: isolate; border: 1px solid #d6e3cb; border-radius: 32px; background: #e9f0e2; }
  .art img { position: absolute; width: 278px; height: auto; padding: 6px; background: #fff; border: 1px solid #dfdecf; border-radius: 9px; box-shadow: 0 9px 25px #173b2e24; }
  .art img:first-child { top: 53px; right: 35px; transform: rotate(8deg); }
  .art img:last-child { top: 67px; left: 38px; transform: rotate(-7deg); }
</style>
<body><main>
  <div class="copy">
    <div class="brand"><img src="${asset('/assets/images/vitrin/logo.webp')}" alt="">Telimen Eğitim</div>
    <h1>${headline}</h1>
    <p>${cover.subtitle ? `${escape(cover.subtitle)}<br>` : ''}Ücretsiz PDF</p>
  </div>
  <div class="art" aria-hidden="true">
    <img src="${second}" alt="">
    <img src="${first}" alt="">
  </div>
</main></body>
</html>`;

mkdirSync(dirname(destination), { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.setContent(html);
    await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(Array.from(document.images, image => image.decode()));
    });
    await page.screenshot({ path: destination });
} finally {
    await browser.close();
}
console.log(cover.path);
