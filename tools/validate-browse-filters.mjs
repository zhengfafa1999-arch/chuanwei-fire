import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DomUtils, parseDocument } from 'htmlparser2';
import { BROWSE_FILTERS, browseFiltersForProduct } from '../site-src/_data/productBrowseFilters.js';
import { PRODUCT_FAMILIES, flatProducts } from '../site-src/_data/productDirectory.js';
import directoryPages from '../site-src/_data/productIndexPages.js';

const families = new Map(PRODUCT_FAMILIES.map(family => [family.id, family]));
const definitions = new Map(BROWSE_FILTERS.map(filter => [filter.id, filter]));
assert.equal(definitions.size, BROWSE_FILTERS.length, 'Browse filter IDs must be unique');
const filteredFamilyIds = [...new Set(BROWSE_FILTERS.map(filter => filter.familyId))];
for (const familyId of ['hoses-nozzles-couplings', 'fire-department-connections', 'indoor-hydrants']) {
  assert.ok(filteredFamilyIds.includes(familyId), `Missing filters for ${familyId}`);
}

const counts = new Map();
for (const { id, familyId, name } of BROWSE_FILTERS) {
  assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(families.has(familyId), `Unknown family for ${id}`);
  for (const locale of ['en', 'ar', 'zh']) assert.ok(name[locale]?.trim(), `Missing ${locale} label for ${id}`);
}
for (const family of PRODUCT_FAMILIES) {
  for (const product of flatProducts(family)) {
    const ids = browseFiltersForProduct(family.id, product);
    assert.equal(new Set(ids).size, ids.length, `Repeated filter on ${product.name.en}`);
    for (const id of ids) {
      assert.equal(definitions.get(id)?.familyId, family.id, `Wrong filter ownership for ${product.name.en}: ${id}`);
      counts.set(id, (counts.get(id) || 0) + 1);
    }
  }
}
for (const { id } of BROWSE_FILTERS) assert.ok(counts.has(id), `No products match published filter ${id}`);

// Neighboring rows can share a photo page or model reference but serve different functions.
// For outlet filters a single card may list several documented model options.
const referenceRows = [
  ['hoses-nozzles-couplings', 'p21-02', ['hose-couplings']],
  ['hoses-nozzles-couplings', 'p21-03', ['hose-adapters']],
  ['hoses-nozzles-couplings', 'p22-01', ['hose-adapters']],
  ['hoses-nozzles-couplings', 'p25-04', ['hose-caps-plugs']],
  ['hoses-nozzles-couplings', 'p19-04', []],
  ['fire-department-connections', 'p15-02', ['fire-inlet-connections']],
  ['fire-department-connections', 'p15-03', ['hose-distributors']],
  ['fire-department-connections', 'p13-01', []],
  ['indoor-hydrants', 'p11-01', ['indoor-bs336', 'indoor-storz']],
  ['indoor-hydrants', 'p11-05', ['indoor-gost']],
  ['indoor-hydrants', 'p10-02', ['indoor-nh']]
];
for (const [familyId, row, expected] of referenceRows) {
  const product = flatProducts(families.get(familyId)).find(card => card.anchor === 'configuration-' + row);
  assert.ok(product, `Missing catalog row ${row}`);
  assert.deepEqual([...browseFiltersForProduct(familyId, product)].sort(), [...expected].sort(), row);
}

function findClass(node, className) {
  return DomUtils.findAll(child => child.attribs.class?.split(/\s+/).includes(className), node.children);
}

function checkFilterLinks(doc, base, indexUrl, locale, familyId) {
  const navs = DomUtils.findAll(node => node.attribs['data-browse-family'] === familyId, doc.children);
  assert.equal(navs.length, 1, `Missing or duplicate filter menu ${familyId} in ${base.pathname}`);
  const links = DomUtils.findAll(node => node.name === 'a', navs[0].children);
  const filters = BROWSE_FILTERS.filter(filter => filter.familyId === familyId);
  assert.deepEqual(links.map(link => link.attribs['data-browse-filter']).sort(), ['', ...filters.map(f => f.id)].sort());
  for (const link of links) {
    const type = link.attribs['data-browse-filter'];
    const url = new URL(link.attribs.href, base);
    const context = `${locale} directory link for ${familyId}/${type} in ${base.pathname}`;
    assert.equal(url.pathname, indexUrl.pathname, context);
    assert.equal(url.searchParams.get('category'), familyId, context);
    assert.equal(url.searchParams.get('type') || '', type, context);
    if (type) assert.ok(DomUtils.textContent(link).includes(definitions.get(type).name[locale]), context);
  }
}

function checkGenerated(page) {
  const base = pathToFileURL(path.resolve(page.route.outputPath));
  const doc = parseDocument(fs.readFileSync(base, 'utf8'));
  const results = DomUtils.getElementById('product-results', doc.children);
  assert.ok(results, `Missing directory in ${page.route.outputPath}`);
  for (const id of filteredFamilyIds) {
    checkFilterLinks(doc, base, base, page.locale, id);
    const family = families.get(id);
    const expectedProducts = flatProducts(family);
    const listing = page.families.find(entry => entry.id === id);
    const section = DomUtils.getElementById(id, results.children);
    assert.ok(section, `Missing directory section ${id}`);
    const cards = findClass(section, 'product-card');
    assert.equal(cards.length, expectedProducts.length, `Lost category entries for ${id}`);
    cards.forEach((card, i) => {
      const context = `${page.locale} ${id}: ${listing.products[i].name}`;
      const types = (card.attribs['data-browse-types'] || '').split(/\s+/).filter(Boolean);
      assert.deepEqual(types.sort(), [...browseFiltersForProduct(id, expectedProducts[i])].sort(), context);
      const link = findClass(card, 'product-card__link')[0];
      const img = DomUtils.findOne(node => node.name === 'img', card.children);
      assert.equal(link?.attribs.href, listing.products[i].href, `Detail URL or model anchor changed for ${context}`);
      assert.equal(img?.attribs.src, listing.products[i].image, `Thumbnail mismatch for ${context}`);
      for (const ref of [link.attribs.href, img.attribs.src]) {
        const file = fileURLToPath(new URL(ref, base));
        assert.ok(fs.existsSync(file), `Missing file: ${file}`);
      }
    });
    const familyUrl = new URL(listing.href, base);
    const familyDoc = parseDocument(fs.readFileSync(familyUrl, 'utf8'));
    checkFilterLinks(familyDoc, familyUrl, base, page.locale, id);
  }
}

if (process.argv.includes('--generated')) directoryPages.forEach(checkGenerated);
console.log(`Validated ${counts.size} browse filters across ${filteredFamilyIds.length} families`
  + (process.argv.includes('--generated') ? ` and ${directoryPages.length} localized directories.` : '.'));
