import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseDocument, DomUtils } from 'htmlparser2';
import { SITE_ORIGIN, SITE_ROUTES, MIRRORED_LOCALES } from '../site-src/_data/siteRoutes.js';
import { indonesianIllustrations } from '../site-src/lib/indonesian-media.js';

const { findAll, findOne, textContent } = DomUtils;
const locale = process.argv[2] || 'ru';
assert(MIRRORED_LOCALES.includes(locale), 'Expected locale ' + MIRRORED_LOCALES.join(', '));
const thaiScript = /[\u0e01-\u0e5b]/u;
const vietnameseText = /[ăâđêôơưàảãáạằ-ỹ]/iu;
const languageText = { th: thaiScript, vi: vietnameseText }[locale];
const isLocalizedDraft = locale === 'es' ? /cotización|producto|cantidad|hola|solicitud|envíenme|destino|modelo|catálogo|rociador|conjunto|válvula/iu
  : locale === 'fr' ? /demande|produit|quantité|bonjour|merci|devis|robinet|raccord|livraison|modèle|catalogue|clapet|ensemble|sprinkleur/iu
  : locale === 'tr' ? /teklif|ürün|miktar|talep|bilgi/iu : locale === 'ms' ? /\b(?:sebut harga|produk|kuantiti|keperluan|ingin|sila)\b/iu : languageText ? languageText : locale === 'ru' ? /[А-ЯЁа-яё]/ : /(?:penawaran|permintaan|produk|jumlah|pesan|peralatan|tujuan|katalog|hubungi|ingin|tim|model:|mohon|tolong)/i;
const routes = Object.entries(SITE_ROUTES);
const english = routes.filter(([, route]) => route.locales.en.status === 'published');
const englishUrls = new Set(english.map(([, route]) => pagePath(route.locales.en.outputPath)));
const publishedPages = new Set(routes.flatMap(([, route]) => Object.values(route.locales)
  .filter(target => target.status === 'published').map(target => pagePath(target.outputPath))));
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

const datePatterns = [
  'Jan(?:uari|uary|v(?:ier)?)?|มกราคม|Ocak|Ene(?:ro)?', 'Feb(?:ruari|ruary|rero)?|กุมภาพันธ์|Şubat|Févr?(?:ier)?',
  'Mar(?:et|ch|zo|s)?|Mac|มีนาคม|Mart', 'Apr(?:il)?|เมษายน|Nisan|A[bv]r(?:il)?',
  'May(?:o)?|Mei|พฤษภาคม|Mayıs|Mai', 'Jun(?:e|io?)?|มิถุนายน|Haziran|Juin',
  'Jul(?:y|io?)?|กรกฎาคม|Temmuz|Juill?(?:et)?', 'Aug(?:ust)?|Agustus|Ogos|สิงหาคม|Ağustos|Ago(?:sto)?|Août',
  'Sep(?:t(?:ember|iembre|embre)?)?|กันยายน|Eylül', 'Oct(?:ober|ubre|obre)?|Oktober|ตุลาคม|Ekim',
  'Nov(?:ember|iembre|embre)?|พฤศจิกายน|Kasım', 'Dec(?:ember)?|Desember|Disember|ธันวาคม|Aralık|Dic(?:iembre)?|Déc(?:embre)?'
].map(month =>
    new RegExp(`^(?:(?:${month})\\.? (\\d{1,2}),?|(\\d{1,2}) (?:${month})\\.?) (\\d{4})$`, 'i'));

// Compare table values across decimal punctuation and localized date formats.
function numericValues(cell) {
  const value = textContent(cell).trim().replace(/[\u00a0\u202f]/g, ' ').replace(/ de /gi, ' ');
  if (locale === 'vi') {
    const date = /^(?:ngày )?(\d{1,2}) tháng (\d{1,2}) năm (\d{4})$/i.exec(value);
    if (date) return [date[3], String(Number(date[2])), String(Number(date[1]))];
  }
  if (locale !== 'ru' && / \d{4}$/.test(value)) {
    for (const [index, pattern] of datePatterns.entries()) {
      const date = value.match(pattern);
      if (date) return [date[3], String(index + 1), String(Number(date[1] || date[2]))];
    }
  }
  return (value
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

function checkLocalizedNavigation(html, file, check) {
  function checkDestination(value) {
    const target = url(value, file);
    if (target.origin === SITE_ORIGIN && publishedPages.has(pagePath(target))) {
      check(target.pathname.startsWith('/' + locale + '/'), 'link leaves ' + locale + ' edition: ' + target.pathname);
    }
  }
  for (const anchor of all(html, 'a')) {
    if ('data-site-language-choice' in anchor.attribs || !anchor.attribs.href) continue;
    checkDestination(anchor.attribs.href);
    const target = url(anchor.attribs.href, file);
    if (target.protocol !== 'mailto:' && target.hostname !== 'wa.me') continue;
    const draft = target.searchParams.get('body') || target.searchParams.get('text') || '';
    for (const linkedPage of draft.match(/https?:\/\/[^\s]+/gu) || []) checkDestination(linkedPage);
  }
  for (const option of all(html, 'option')) {
    if (option.attribs['data-product-url']) checkDestination(option.attribs['data-product-url']);
  }
}

function expectedImage(pathname) {
  const localizedImage = locale === 'id' && indonesianIllustrations.get(pathname.slice(1));
  return localizedImage ? '/' + localizedImage : pathname;
}

function documentLinks(main, file) {
  return all(main, 'a').map(anchor => url(anchor.attribs.href || '', file))
    .filter(target => /\.(?:png|jpe?g|pdf|webp|zip|docx?|xlsx?)$/i.test(target.pathname))
    .map(target => target.origin + target.pathname);
}

for (const [id, route] of routes) {
  const localizedFile = route.locales[locale]?.outputPath;
  assert(localizedFile && fs.existsSync(localizedFile), id + ': localized output missing');
  const localized = read(localizedFile);
  const check = (condition, message) => { if (!condition) failures.push(localizedFile + ': ' + message); };
  if (locale !== 'ru') checkLocalizedNavigation(localized.html, localizedFile, check);
  check(localized.html.attribs.lang === locale, 'document language');
  const heading = textContent(first(localized.main, 'h1')).trim();
  check(locale === 'ru' ? /[А-ЯЁа-яё]/.test(heading) : languageText ? languageText.test(heading) : heading.length > 0, 'localized page title');
  if (languageText) {
    const metadata = all(localized.html, 'meta').find(tag => tag.attribs.name === 'description');
    check(languageText.test(textContent(first(localized.html, 'title'))), 'Localized SEO title');
    check(languageText.test(metadata?.attribs.content || ''), 'Localized SEO description');
    for (const node of findAll(node => !['script', 'style'].includes(node.name), [localized.main])) {
      const text = node.children.filter(child => child.type === 'text').map(child => child.data);
      for (const name of ['alt', 'title', 'placeholder', 'aria-label']) {
        if (node.attribs[name]) text.push(node.attribs[name]);
      }
      check(!text.some(value => /[▁\uFFFD]/u.test(value)), 'translation or encoding artifact');
    }
  }
  for (const anchor of all(localized.main, 'a')) {
    const target = url(anchor.attribs.href || '', localizedFile);
    const draft = target.hostname === 'wa.me' ? target.searchParams.get('text')
      : target.protocol === 'mailto:' ? target.searchParams.get('body') : null;
    if (draft) {
      check(isLocalizedDraft.test(draft), 'untranslated inquiry draft');
      check(!/(?:Hello|Quotation inquiry|Dear sales|Could you please|Please quote|Product page:|Destination:)/i.test(draft), 'untranslated text in inquiry draft');
    }
    if (target.origin !== SITE_ORIGIN || anchor.attribs.hreflang) continue;
    if (englishUrls.has(pagePath(target))) failures.push(localizedFile + ': link to English content ' + target.pathname);
  }
  if (route.locales.en.status !== 'published') continue;
  const enFile = route.locales.en.outputPath;
  const en = read(enFile);
  if (['ms', 'tr', 'es', 'fr'].includes(locale)) {
    check(heading !== textContent(first(en.main, 'h1')).trim(), 'localized page heading');
    check(textContent(first(localized.html, 'title')) !== textContent(first(en.html, 'title')), 'localized SEO title');
    const description = html => all(html, 'meta').find(node => node.attribs.name === 'description')?.attribs.content;
    check(description(localized.html) && description(localized.html) !== description(en.html), 'localized SEO description');
  }
  const links = all(en.html, 'a').filter(a => a.attribs['data-site-language-choice'] === locale);
  check(links.length === 1 && pagePath(url(links[0].attribs.href, enFile)) === pagePath(localizedFile), 'counterpart from English');
  const returning = all(localized.html, 'a').filter(a => a.attribs['data-site-language-choice'] === 'en');
  check(returning.length === 1 && pagePath(url(returning[0].attribs.href, localizedFile)) === pagePath(enFile), 'counterpart to English');
  consume(names(all(localized.main, 'section'), 'id'), names(all(en.main, 'section'), 'id'), id + ': missing section');
  for (const tag of ['h2', 'h3', 'table', 'tr', 'td', 'dl', 'dd']) {
    check(all(localized.main, tag).length >= all(en.main, tag).length, 'missing ' + tag + ' elements');
  }
  consume(tableValues(localized.main), tableValues(en.main), id + ': source table row not preserved');
  consume(all(localized.main, 'dd').map(dd => numericValues(dd).join('|')), all(en.main, 'dd').map(dd => numericValues(dd).join('|')), id + ': specification values');
  consume(media(localized.main, localizedFile), media(en.main, enFile).map(expectedImage), id + ': missing product or document image');
  consume(documentLinks(localized.main, localizedFile), documentLinks(en.main, enFile), id + ': missing original document or photo link');

  // Long English sentences repeated verbatim under a localized heading indicate
  // an incomplete translation. Company names and standalone model codes are fine.
  const visible = node => textContent(node).replace(/\s+/gu, ' ').trim();
  const sourceParagraphs = new Set(all(en.main, 'p').map(visible).filter(p => /(?:\b[a-z]+\b\W*){5}/i.test(p)));
  for (const paragraph of all(localized.main, 'p').map(visible)) {
    if (sourceParagraphs.has(paragraph)) failures.push(id + ': untouched English paragraph: ' + paragraph.slice(0, 100));
  }
}

assert.equal(failures.length, 0, failures.join('\n') + '\nTotal: ' + failures.length);
console.log(`${locale} coverage passed: ${english.length} complete English counterparts, ${routes.length} localized pages, with sections, tables, photos, original documents and navigation verified.`);
