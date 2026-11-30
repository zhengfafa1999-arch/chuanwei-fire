import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseDocument, DomUtils } from 'htmlparser2';
import { SITE_ORIGIN, SITE_ROUTES } from '../site-src/_data/siteRoutes.js';

const { findAll, findOne, textContent } = DomUtils;
const routes = Object.entries(SITE_ROUTES);
const english = routes.filter(([, route]) => route.locales.en.status === 'published');
const englishUrls = new Set(english.map(([, route]) => pagePath(route.locales.en.outputPath)));
const failures = [];
const all = (root, tag) => findAll(node => node.name === tag, [root]);
const first = (root, tag) => findOne(node => node.name === tag, [root]);
const names = (nodes, attr) => nodes.map(node => node.attribs[attr]).filter(Boolean);

function pagePath(value) {
  return decodeURIComponent(new URL(value, SITE_ORIGIN).pathname).replace(/\/index\.html$/, '/');
}

function url(value, file) {
  return new URL(value, new URL(file, SITE_ORIGIN));
}

function read(file) {
  const doc = parseDocument(fs.readFileSync(file, 'utf8'));
  const html = findOne(node => node.name === 'html', doc.children);
  const main = findOne(node => node.name === 'main', doc.children);
  assert(html && main, file + ': missing page structure');
  return { html, main };
}

// Translation may change decimal punctuation, whitespace and word order.
// Compare the actual numerical values inside each source table row.
function numericValues(cell) {
  return (textContent(cell).replace(/\u00a0|\u202f/g, ' ')
      .replace(/(?<=\d) (?=\d{3}(?:\D|$))/g, '')
      .replace(/(?<=\d),(?=\d)/g, '.')
      .match(/\d+(?:\.\d+)?/g) || []).sort();
}

function tableValues(main) {
  return all(main, 'tr').map(row => all(row, 'td')).filter(cells => cells.length)
    .map(cells => JSON.stringify(cells.map(numericValues)));
}

function consume(items, expected, description) {
  const counts = new Map();
  for (const item of items) counts.set(item, (counts.get(item) || 0) + 1);
  for (const item of expected) {
    const available = counts.get(item);
    if (!available) {
      failures.push(description + ': ' + item);
      return;
    }
    counts.set(item, available - 1);
  }
}

function media(main, file) {
  return names(all(main, 'img'), 'src').map(src => url(src, file).pathname);
}

function documentLinks(main, file) {
  return all(main, 'a').map(anchor => url(anchor.attribs.href || '', file))
    .filter(target => /\.(?:png|jpe?g|pdf|webp|zip|docx?|xlsx?)$/i.test(target.pathname))
    .map(target => target.origin + target.pathname);
}

for (const [id, route] of routes) {
  const ruFile = route.locales.ru?.outputPath;
  assert(ruFile && fs.existsSync(ruFile), id + ': Russian output missing');
  const ru = read(ruFile);
  const check = (condition, message) => { if (!condition) failures.push(ruFile + ': ' + message); };
  check(ru.html.attribs.lang === 'ru', 'document language');
  check(/[А-ЯЁа-яё]/.test(textContent(first(ru.main, 'h1'))), 'Russian page title');
  for (const anchor of all(ru.main, 'a')) {
    const target = url(anchor.attribs.href || '', ruFile);
    const draft = target.hostname === 'wa.me' ? target.searchParams.get('text')
      : target.protocol === 'mailto:' ? target.searchParams.get('body') : null;
    if (draft) {
      check(/[А-ЯЁа-яё]/.test(draft), 'inquiry draft is not in Russian');
      check(!/(?:Hello|Quotation inquiry|Dear sales|Could you please|Please quote|Product page:|Destination:)/i.test(draft), 'untranslated text in inquiry draft');
    }
    if (target.origin !== SITE_ORIGIN || anchor.attribs.hreflang) continue;
    if (englishUrls.has(pagePath(target))) failures.push(ruFile + ': link to English content ' + target.pathname);
  }
  if (route.locales.en.status !== 'published') continue;
  const enFile = route.locales.en.outputPath;
  const en = read(enFile);
  const links = all(en.html, 'a').filter(a => a.attribs['data-site-language-choice'] === 'ru');
  check(links.length === 1 && pagePath(url(links[0].attribs.href, enFile)) === pagePath(ruFile), 'counterpart from English');
  const returning = all(ru.html, 'a').filter(a => a.attribs['data-site-language-choice'] === 'en');
  check(returning.length === 1 && pagePath(url(returning[0].attribs.href, ruFile)) === pagePath(enFile), 'counterpart to English');
  consume(names(all(ru.main, 'section'), 'id'), names(all(en.main, 'section'), 'id'), id + ': missing section');
  for (const tag of ['h2', 'h3', 'table', 'tr', 'td', 'dl', 'dd']) {
    check(all(ru.main, tag).length >= all(en.main, tag).length, 'missing ' + tag + ' elements');
  }
  consume(tableValues(ru.main), tableValues(en.main), id + ': source table row not preserved');
  consume(all(ru.main, 'dd').map(dd => numericValues(dd).join('|')), all(en.main, 'dd').map(dd => numericValues(dd).join('|')), id + ': specification values');
  consume(media(ru.main, ruFile), media(en.main, enFile), id + ': missing product or document image');
  consume(documentLinks(ru.main, ruFile), documentLinks(en.main, enFile), id + ': missing original document or photo link');

  // Long English sentences repeated verbatim under a Russian heading indicate
  // an incomplete translation. Company names and standalone model codes are fine.
  const visible = node => textContent(node).replace(/\s+/gu, ' ').trim();
  const sourceParagraphs = new Set(all(en.main, 'p').map(visible).filter(p => /(?:\b[a-z]+\b\W*){5}/i.test(p)));
  for (const paragraph of all(ru.main, 'p').map(visible)) {
    if (sourceParagraphs.has(paragraph)) failures.push(id + ': untouched English paragraph: ' + paragraph.slice(0, 100));
  }
}

assert.equal(failures.length, 0, failures.join('\n') + '\nTotal: ' + failures.length);
console.log(`Russian coverage passed: ${english.length} complete English counterparts, ${routes.length} Russian pages, with sections, tables, photos, original documents and navigation verified.`);
