import fs from "node:fs";
import path from "node:path";
import { DomUtils, parseDocument } from "htmlparser2";
import { SITE_ROUTES } from "../site-src/_data/siteRoutes.js";
import { createSiteNavigation, renderProductFooter, renderSiteHeader } from "../site-src/_data/navigation.js";
import { VERSIONED_PUBLIC_ASSETS, versionedPublicAsset } from '../site-src/lib/public-asset-versions.js';

const root = process.cwd();
const managedHeaderPattern = /\s*<!-- NAVIGATION:BEGIN -->[\s\S]*?<!-- NAVIGATION:END -->\s*/i;
const managedFooterPattern = /\s*<!-- PRODUCT-FOOTER:BEGIN -->[\s\S]*?<!-- PRODUCT-FOOTER:END -->\s*/i;
const legacyHeaderPattern = /\s*<header\b[^>]*class=(['"])[^'"]*\bpdp-header\b[^'"]*\1[^>]*>[\s\S]*?<\/header>\s*/i;
const legacyFooterPattern = /\s*<footer\b[^>]*class=(['"])[^'"]*\bpdp-footer\b[^'"]*\1[^>]*>[\s\S]*?<\/footer>\s*/i;

function sectionLinks(html) {
  const managed = html.match(/<nav\b[^>]*class=(['"])[^'"]*\bpdp-section-navigation\b[^'"]*\1[^>]*>[\s\S]*?<div\b[^>]*class=(['"])[^'"]*\bpdp-section-navigation__links\b[^'"]*\2[^>]*>([\s\S]*?)<\/div>[\s\S]*?<\/nav>/i);
  if (managed?.[3]) return managed[3].trim();
  const legacy = html.match(/<nav\b[^>]*class=(['"])[^'"]*\bpdp-nav\b[^'"]*\1[^>]*>([\s\S]*?)<\/nav>/i);
  return legacy?.[2]?.trim() ?? "";
}

function renderSectionNavigation(links) {
  if (!links) return "";
  return `\n<nav class="pdp-section-navigation" aria-label="On this page"><div class="pdp-section-navigation__links">${links}</div></nav>`;
}

function setBodyRoute(html, routeId, locale) {
  return html.replace(/<body\b([^>]*)>/i, (_, attributes) => {
    const cleaned = attributes
      .replace(/\sdata-site-language=(['"])[\s\S]*?\1/gi, "")
      .replace(/\sdata-site-route-id=(['"])[\s\S]*?\1/gi, "")
      .replace(/\sdata-language-alternate=(['"])[\s\S]*?\1/gi, "");
    return `<body${cleaned} data-site-language="${locale}" data-site-route-id="${routeId}">`;
  });
}

function setDocumentLocale(html, locale) {
  const language = locale === "zh" ? "zh-CN" : locale;
  const direction = locale === "ar" ? "rtl" : "ltr";
  return html.replace(/<html\b([^>]*)>/i, (_, attributes) => {
    const cleaned = attributes
      .replace(/\slang=(['"])[\s\S]*?\1/gi, "")
      .replace(/\sdir=(['"])[\s\S]*?\1/gi, "");
    return `<html${cleaned} lang="${language}" dir="${direction}">`;
  });
}

function ensureStylesheet(html, href) {
  if (html.includes(`href="${href}"`) || html.includes(`href='${href}'`)) return html;
  return html.replace(/\s*<\/head>/i, `\n  <link rel="stylesheet" href="${href}">\n</head>`);
}

function ensureScript(html, src) {
  if (html.includes(`src="${src}"`) || html.includes(`src='${src}'`)) return html;
  return html.replace(/\s*<\/body>/i, `\n  <script src="${src}"></script>\n</body>`);
}

let normalizedCount = 0;

for (const [routeId, definition] of Object.entries(SITE_ROUTES)) {
  if (definition.kind !== "product") continue;
  for (const [locale, target] of Object.entries(definition.locales)) {
    if (target.status !== "published") continue;
    const absolutePath = path.join(root, target.outputPath);
    const original = fs.readFileSync(absolutePath, "utf8");
    if (original.includes("GENERATED FILE")) continue;

    const navigation = createSiteNavigation(routeId, locale, target.outputPath);
    const links = sectionLinks(original);
    const headerBlock = `\n<!-- NAVIGATION:BEGIN -->\n${renderSiteHeader(navigation)}${renderSectionNavigation(links)}\n<!-- NAVIGATION:END -->\n`;
    const footerBlock = `\n<!-- PRODUCT-FOOTER:BEGIN -->\n${renderProductFooter(navigation)}\n<!-- PRODUCT-FOOTER:END -->\n`;
    let updated = original;
    if (managedHeaderPattern.test(updated)) updated = updated.replace(managedHeaderPattern, headerBlock);
    else {
      if (!legacyHeaderPattern.test(updated)) throw new Error(`Legacy page '${target.outputPath}' has no replaceable product header.`);
      updated = updated.replace(legacyHeaderPattern, headerBlock);
    }
    if (managedFooterPattern.test(updated)) updated = updated.replace(managedFooterPattern, footerBlock);
    else {
      if (!legacyFooterPattern.test(updated)) throw new Error(`Legacy page '${target.outputPath}' has no replaceable product footer.`);
      updated = updated.replace(legacyFooterPattern, footerBlock);
    }
    updated = setDocumentLocale(updated, locale);
    updated = setBodyRoute(updated, routeId, locale);
    updated = ensureStylesheet(updated, `${navigation.assetPrefix}css/site-navigation.css`);
    updated = ensureScript(updated, `${navigation.assetPrefix}assets/js/site-navigation.js`);
    updated = ensureScript(updated, `${navigation.assetPrefix}assets/js/inquiry.js`);
    if (updated === original) continue;
    fs.writeFileSync(absolutePath, updated, "utf8");
    normalizedCount += 1;
  }
}

console.log(`Legacy navigation normalization passed: ${normalizedCount} hand-maintained product pages updated.`);

// Keep configuration controls usable even on hosts where the individual
// quotation assets are inaccessible. Read from the same source on every build.
const pickerStyles = new Map(['k80-quote', 'wet-alarm-valve-product'].map(name =>
  [name, fs.readFileSync(path.join(root, 'css', name + '.css'), 'utf8').trim()]));
const pickerScripts = new Map(['k80-quote', 'wet-alarm-inquiry'].map(name =>
  [name, fs.readFileSync(path.join(root, 'assets/js', name + '.js'), 'utf8').trim()]));
// Carry only this product's translated names and selectable variants with
// the item. A buyer can then change language on any page, even offline.
function productLabels(definition) {
  const entries = [];
  for (const [locale, target] of Object.entries(definition.locales)) {
    if (target.status !== 'published') continue;
    const html = fs.readFileSync(path.join(root, target.outputPath), 'utf8');
    const heading = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i)?.[0];
    if (!heading) throw new Error('Product name not found: ' + target.outputPath);
    const name = DomUtils.textContent(parseDocument(heading)).trim().replace(/\s+/gu, ' ');
    const options = [];
    for (const [tag] of html.matchAll(/<tr\b[^>]*data-alarm-model="[^"]+"[^>]*>|<option\b[^>]*data-samples="[^"]+"[^>]*>[\s\S]*?<\/option>/gi)) {
      const node = parseDocument(tag).children[0];
      const attrs = node.attribs;
      options.push([attrs['data-alarm-model'] || attrs.value, attrs['data-alarm-configuration'] || DomUtils.textContent(node).trim()]);
    }
    entries.push([locale, name, options]);
  }
  return JSON.stringify(entries).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

const localizedNames = new Map();
function prepareInquiryTools(html, file, definition) {
  const prefix = path.relative(path.dirname(file), root).replaceAll('\\', '/');
  const listScript = (prefix ? prefix + '/' : '') + 'assets/js/inquiry-list.js';
  let result = html.replace(/<link rel="stylesheet" href="[^"]*css\/(k80-quote|wet-alarm-valve-product)\.css(?:\?[^"]*)?">/g,
    (_, name) => '<style data-quote-style="' + name + '">\n' + pickerStyles.get(name) + '\n</style>');
  result = result.replace(/<script(?: defer)? src="[^"]*assets\/js\/(k80-quote|wet-alarm-inquiry)\.js(?:\?[^"]*)?"><\/script>/g,
    (_, name) => '<script data-quote-script="' + name + '">\ndocument.addEventListener("DOMContentLoaded", () => {\n'
      + pickerScripts.get(name) + '\n}, {once:true});\n</script>');
  if (!result.includes('assets/js/inquiry-list.js')) result = ensureScript(result, listScript);
  if (definition.kind === 'product') {
    if (!localizedNames.has(definition)) localizedNames.set(definition, productLabels(definition));
    result = result.replace(/<script\b[^>]*src="[^"]*assets\/js\/inquiry-list\.js[^"]*"[^>]*>/,
      () => '<script src="' + listScript + '" data-quote-labels="' + localizedNames.get(definition) + '">');
  }
  return result;
}

// Content hashes prevent a cached older asset from accompanying new markup.
let versionedCount = 0;
for (const definition of Object.values(SITE_ROUTES)) for (const target of Object.values(definition.locales)) {
  if (target.status !== 'published') continue;
  const file = path.join(root, target.outputPath);
  const original = fs.readFileSync(file, 'utf8');
  const updated = prepareInquiryTools(original, file, definition).replace(/\b(href|src)=(['"])([^'"]+?)\2/g, (match, attribute, quote, reference) => {
    const withoutQuery = reference.split('?')[0];
    const asset = VERSIONED_PUBLIC_ASSETS.find(value => withoutQuery.endsWith(value));
    if (!asset) return match;
    return `${attribute}=${quote}${versionedPublicAsset(asset, withoutQuery.slice(0, -asset.length))}${quote}`;
  });
  if (updated !== original) { fs.writeFileSync(file, updated, 'utf8'); versionedCount++; }
}
console.log(`Public asset versioning passed: ${versionedCount} pages refreshed for current navigation and search assets.`);
