import { closeSync, openSync, readFileSync, readdirSync, readSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { materialsPath } from './icerik.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const catalogPath = join(root, 'seo/materyal-katalogu');
const order = new Intl.Collator('tr', { numeric: true });
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const imageTypes = new Map([
    ['.webp', 'image/webp'], ['.jpg', 'image/jpeg'], ['.jpeg', 'image/jpeg'], ['.png', 'image/png']
]);
export const listPageSize = 24;

function json(path) {
    return JSON.parse(readFileSync(path, 'utf8'));
}

function checkRecord(record, seen, type) {
    if (!slugPattern.test(record.slug ?? '') || seen.has(record.slug)
        || typeof record.name !== 'string' || !record.name.trim()
        || typeof record.description !== 'string' || !record.description.trim()) {
        throw new Error(`${type} için benzersiz slug, ad ve açıklama gerekli: ${record.slug}`);
    }
    seen.add(record.slug);
}

function localAsset(directory, filename) {
    return `${materialsPath}${encodeURIComponent(directory)}/${encodeURIComponent(filename)}`;
}

function readCover(cover, slug, validate) {
    if (!cover?.path?.startsWith('/') || !cover.alt || !cover.path.endsWith('.png')
        || cover.path.split('/').includes('..')) {
        throw new Error(`Geçersiz paylaşım görseli: ${slug}`);
    }
    const image = { ...cover, type: 'image/png', width: 1200, height: 630 };
    if (!validate) return image;
    const header = Buffer.alloc(24);
    const file = openSync(join(root, cover.path), 'r');
    try {
        readSync(file, header);
    } finally {
        closeSync(file);
    }
    if (header.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a'
        || header.readUInt32BE(16) !== 1200 || header.readUInt32BE(20) !== 630) {
        throw new Error(`Paylaşım görseli 1200 × 630 PNG olmalı: ${cover.path}`);
    }
    return image;
}

function readMaterial(record, validateCovers) {
    const directory = record.assetDirectory || record.slug;
    if (!directory || /[\\/]/.test(directory) || directory === '..' || directory === '.') {
        throw new Error(`Geçersiz materyal klasörü: ${directory}`);
    }
    const files = readdirSync(join(root, 'materyaller', directory), { withFileTypes: true })
        .filter(file => file.isFile())
        .map(file => file.name)
        .sort(order.compare);
    const pdfs = files.filter(file => extname(file).toLowerCase() === '.pdf');
    if (record.bundle && !pdfs.includes(record.bundle)) {
        throw new Error(`Toplu PDF bulunamadı: ${record.bundle}`);
    }

    const images = new Map();
    for (const file of files) {
        const extension = extname(file);
        const type = extension.toLowerCase();
        if (!imageTypes.has(type)) continue;
        const stem = file.slice(0, -extension.length);
        if (!images.has(stem)) images.set(stem, new Map());
        images.get(stem).set(type, file);
    }

    const items = pdfs.filter(file => file !== record.bundle).map(file => {
        const id = file.slice(0, -extname(file).length);
        const details = record.items?.[id];
        const numbered = /^sayfa-(\d+)$/i.exec(id);
        const name = details?.name || (numbered ? `Sayfa ${Number(numbered[1])}` : id.replace(/[-_]+/g, ' '));
        const sources = images.get(id);
        const thumbnail = images.get(`${id}-300`)?.get('.webp');
        const original = sources?.get('.jpg') || sources?.get('.jpeg') || sources?.get('.png') || sources?.get('.webp') || thumbnail;
        const preview = sources?.get('.webp') || original;
        return {
            id, name, pdf: localAsset(directory, file),
            image: original && {
                original: localAsset(directory, original),
                preview: localAsset(directory, preview),
                thumbnail: localAsset(directory, thumbnail || preview),
                type: imageTypes.get(extname(original).toLowerCase()),
                alt: details?.alt || `${record.name} – ${name}`
            }
        };
    });
    if (!items.length) throw new Error(`Materyal klasöründe tekil PDF bulunamadı: ${directory}`);
    if (record.author && !record.author.name) throw new Error(`Eksik hazırlayan adı: ${record.slug}`);

    const cover = items.find(item => item.image)?.image;
    return {
        ...record, path: `${materialsPath}${record.slug}/`, intro: record.intro || record.description,
        items, bundle: record.bundle ? localAsset(directory, record.bundle) : null,
        socialImage: record.socialImage ? readCover(record.socialImage, record.slug, validateCovers)
            : cover && { path: cover.original, type: cover.type, alt: cover.alt }
    };
}

export function readMaterialCatalog({ validateCovers = true } = {}) {
    const categories = json(join(catalogPath, 'kategoriler.json'));
    const categorySlugs = new Set();
    const categoryBySlug = new Map(categories.map(category => {
        checkRecord(category, categorySlugs, 'Kategori');
        return [category.slug, { ...category, path: `${materialsPath}kategori/${category.slug}/`, materials: [] }];
    }));
    const materialSlugs = new Set();
    const entriesPath = join(catalogPath, 'kayitlar');
    const materials = readdirSync(entriesPath, { withFileTypes: true })
        .filter(file => file.isFile() && file.name.endsWith('.json'))
        .map(file => {
            const record = json(join(entriesPath, file.name));
            checkRecord(record, materialSlugs, 'Materyal');
            return readMaterial(record, validateCovers);
        })
        .sort((a, b) => order.compare(a.listingName || a.name, b.listingName || b.name));

    for (const material of materials) {
        for (const slug of new Set(material.categories || [])) {
            const category = categoryBySlug.get(slug);
            if (!category) throw new Error(`Kategori bulunamadı: ${slug} (${material.slug})`);
            category.materials.push(material);
        }
    }
    return { materials, categories: [...categoryBySlug.values()].filter(category => category.materials.length) };
}

export function listingPath(path, number) {
    return number === 1 ? path : `${path}sayfa/${number}/`;
}

export function paginate(page, entries) {
    const total = Math.max(1, Math.ceil(entries.length / listPageSize));
    return Array.from({ length: total }, (_, index) => ({
        ...page,
        path: listingPath(page.path, index + 1),
        ...(index > 0 && {
            name: `${page.name} · Sayfa ${index + 1}`,
            listingName: undefined,
            title: `${page.name} · Sayfa ${index + 1} | Telimen Eğitim`,
            description: `${page.description} Liste sayfası ${index + 1}.`
        }),
        entries: entries.slice(index * listPageSize, (index + 1) * listPageSize),
        pagination: { path: page.path, current: index + 1, total }
    }));
}
