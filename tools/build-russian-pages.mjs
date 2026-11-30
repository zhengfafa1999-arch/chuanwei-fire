import fs from 'node:fs';
import path from 'node:path';
import { parseDocument, DomUtils } from 'htmlparser2';
import { SITE_ORIGIN, SITE_ROUTES, resolveSiteRoute } from '../site-src/_data/siteRoutes.js';
import { createSiteNavigation, renderSiteHeader } from '../site-src/_data/navigation.js';
import { createSeoMetadata, renderSeoTags } from '../site-src/_data/seo.js';
import { translateRussian } from '../site-src/lib/russian-text.js';
import { russianDraftHref } from './lib/russian-drafts.mjs';
import { addRussianModelLinks } from './lib/russian-model-links.mjs';

const englishPages = Object.entries(SITE_ROUTES).filter(([, route]) => route.locales.en?.status === 'published');
const byOutput = new Map(englishPages.map(([id, route]) => [route.locales.en.outputPath, id]));
const visibleAttributes = new Set([
  'alt', 'title', 'placeholder', 'aria-label', 'aria-description', 'data-gallery-alt',
  'data-gallery-title', 'data-lightbox-alt', 'data-label', 'data-model-name', 'data-model-image-caption',
  'data-alt', 'data-title', 'data-detail', 'data-location', 'data-destination', 'data-quantity',
  'data-reference', 'data-alarm-configuration'
]);
const urlAttributes = new Set(['href', 'src', 'data-src', 'data-lightbox', 'data-model-image', 'data-product-url', 'data-full', 'poster', 'data-zoom']);
const find = (root, predicate) => DomUtils.findOne(predicate, root.children);

function localizedReference(reference, source, destination, isPageLink) {
  if (!reference || /^(?:#|mailto:|tel:|data:|javascript:)/i.test(reference)) return reference;
  const url = new URL(reference, new URL(source, SITE_ORIGIN + '/'));
  if (url.origin !== SITE_ORIGIN) return reference;
  let file = decodeURIComponent(url.pathname.slice(1));
  if (!file || file.endsWith('/')) file += 'index.html';
  const routeId = isPageLink && byOutput.get(file);
  if (routeId) file = SITE_ROUTES[routeId].locales.ru.outputPath;
  return path.posix.relative(path.posix.dirname(destination), file) + url.search + url.hash;
}

function translateElement(node, source, destination) {
  if (node.type === 'text') {
    node.data = node.data.replace(/^(\s*)([\s\S]*?)(\s*)$/u, (_, before, text, after) =>
      before + translateRussian(text) + after);
    return;
  }
  if (!node.name || node.name === 'style' || 'data-global-header' in node.attribs) return;
  for (const [key, value] of Object.entries(node.attribs)) {
    if (urlAttributes.has(key)) {
      node.attribs[key] = localizedReference(value, source, destination, key === 'href' && node.name === 'a');
    } else if (key === 'srcset') {
      node.attribs[key] = value.split(',').map(item => {
        const [src, descriptor] = item.trim().split(/\s+/);
        return [localizedReference(src, source, destination, false), descriptor].filter(Boolean).join(' ');
      }).join(', ');
    } else if (visibleAttributes.has(key) && value && !(key === 'data-reference' && node.name === 'option')) {
      node.attribs[key] = translateRussian(value);
    }
  }
  if (node.name === 'script') return;
  for (const child of node.children || []) translateElement(child, source, destination);
  // Retain the original model/size aliases and add the Russian terms shown on the card.
  for (const attribute of ['data-search', 'data-related-search']) {
    if (attribute in node.attribs) {
      node.attribs[attribute] += ' ' + DomUtils.textContent(node).replace(/\s+/g, ' ').trim();
    }
  }
}

function renderPage(id, route) {
  const source = route.locales.en.outputPath;
  const destination = route.locales.ru.outputPath;
  const canonical = resolveSiteRoute(id, 'ru', destination).canonical;
  const original = fs.readFileSync(source, 'utf8')
    .replace(/<!-- STRUCTURED-DATA:BEGIN -->[\s\S]*?<!-- STRUCTURED-DATA:END -->\s*/g, '');
  const doc = parseDocument(original);
  const html = find(doc, node => node.name === 'html');
  const head = find(doc, node => node.name === 'head');
  const body = find(doc, node => node.name === 'body');
  const meta = key => find(head, node => node.name === 'meta' &&
    (node.attribs.name === key || node.attribs.property === key)).attribs.content;
  const seo = createSeoMetadata(id, 'ru', {
    title: translateRussian(DomUtils.textContent(find(head, node => node.name === 'title'))),
    description: translateRussian(meta('description')),
    image: meta('og:image')
  });
  html.attribs.lang = 'ru';
  html.attribs.dir = 'ltr';
  body.attribs['data-site-language'] = 'ru';
  translateElement(body, source, destination);
  for (const node of head.children.filter(child => ['link','script'].includes(child.name))) {
    for (const key of ['href','src']) {
      if (node.attribs[key] && !/^https?:/i.test(node.attribs[key])) {
        node.attribs[key] = localizedReference(node.attribs[key], source, destination, false);
      }
    }
  }
  const context = {
    routeId: id, title: DomUtils.textContent(find(body, node => node.name === 'h1')).trim(),
    canonical, translate: translateRussian, sourceCanonical: resolveSiteRoute(id,'en',source).canonical
  };
  for (const anchor of DomUtils.findAll(node => node.name === 'a' && node.attribs.href, body.children)) {
    anchor.attribs.href = russianDraftHref(anchor.attribs.href, context);
  }
  addRussianModelLinks(doc, id, destination);
  const header = find(body, node => 'data-global-header' in node.attribs);
  DomUtils.replaceElement(header, parseDocument(renderSiteHeader(createSiteNavigation(id, 'ru', destination))).children[0]);
  const serialized = DomUtils.getOuterHTML(doc, {decodeEntities: true})
    .replace(/&#x([a-f0-9]+);/gi, (entity, hex) => parseInt(hex, 16) > 126 ? String.fromCodePoint(parseInt(hex, 16)) : entity)
    .replace(/<img\b[^>]*>/gi, tag => tag.replace(/\salt(?=\s|\/?>)/i, ' alt=""'));
  if (!serialized.includes('<!-- SEO:BEGIN -->')) throw new Error('Missing SEO block on ' + source);
  const generated = serialized.replace(/<!-- SEO:BEGIN -->[\s\S]*?<!-- SEO:END -->/, renderSeoTags(seo))
    .replace(/<!-- GENERATED FILE[^>]*-->/i,'')
    .replace(/<!doctype html>/i,'<!doctype html>\n<!-- GENERATED FILE. Russian counterpart; edit public page data and the Russian dictionary. -->');
  return [destination, generated];
}

// Complete translation and link resolution for all pages before replacing any output.
const pages = englishPages.map(([id, route]) => renderPage(id, route));
for (const [destination, html] of pages) {
  fs.mkdirSync(path.dirname(destination), {recursive:true});
  fs.writeFileSync(destination, html, 'utf8');
}
console.log('Russian counterparts generated for ' + pages.length + ' full pages.');
