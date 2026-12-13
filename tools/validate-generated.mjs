import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { PRODUCT_BROWSE_GROUPS } from "../site-src/_data/productBrowseGroups.js";

const root = process.cwd();
const pages = [
  {
    product: "wet-alarm-check-valve",
    relativePath: "products/消防阀/wet-alarm-check-valve-assemblies.html",
    lang: "en",
    dir: "ltr",
    selfHref: "wet-alarm-check-valve-assemblies.html",
    selfCanonical: "https://chuanweifire.com/products/%E6%B6%88%E9%98%B2%E9%98%80/wet-alarm-check-valve-assemblies.html",
    alternate: "https://chuanweifire.com/ar/products/wet-alarm-check-valve/",
    xDefault: "https://chuanweifire.com/products/%E6%B6%88%E9%98%B2%E9%98%80/wet-alarm-check-valve-assemblies.html",
    required: ["1.6 MPa", "ZSFZ250", "ZSFZ200(G)"],
    forbidden: ["ZSFZ150-2.5"]
  },
  {
    product: "wet-alarm-check-valve",
    relativePath: "ar/products/wet-alarm-check-valve/index.html",
    lang: "ar",
    dir: "rtl",
    selfHref: "index.html",
    selfCanonical: "https://chuanweifire.com/ar/products/wet-alarm-check-valve/",
    alternate: "https://chuanweifire.com/products/%E6%B6%88%E9%98%B2%E9%98%80/wet-alarm-check-valve-assemblies.html",
    xDefault: "https://chuanweifire.com/products/%E6%B6%88%E9%98%B2%E9%98%80/wet-alarm-check-valve-assemblies.html",
    required: ["1.6 MPa", "ZSFZ250", "ZSFZ200(G)"],
    forbidden: ["ZSFZ150-2.5"]
  },
  {
    product: "water-curtain-nozzles",
    relativePath: "products/消防喷头/water-curtain-nozzles.html",
    lang: "en",
    dir: "ltr",
    selfHref: "water-curtain-nozzles.html",
    selfCanonical: "https://chuanweifire.com/products/%E6%B6%88%E9%98%B2%E5%96%B7%E5%A4%B4/water-curtain-nozzles.html",
    alternate: "https://chuanweifire.com/ar/products/water-curtain-nozzles/",
    xDefault: "https://chuanweifire.com/products/%E6%B6%88%E9%98%B2%E5%96%B7%E5%A4%B4/water-curtain-nozzles.html",
    required: ["Water Curtain Nozzles", "Available on request", "ZSTMA", "ZSTMB", "DN15", "DN25"],
    forbidden: ["1.2 MPa", "1.6 MPa"]
  },
  {
    product: "water-curtain-nozzles",
    relativePath: "ar/products/water-curtain-nozzles/index.html",
    lang: "ar",
    dir: "rtl",
    selfHref: "index.html",
    selfCanonical: "https://chuanweifire.com/ar/products/water-curtain-nozzles/",
    alternate: "https://chuanweifire.com/products/%E6%B6%88%E9%98%B2%E5%96%B7%E5%A4%B4/water-curtain-nozzles.html",
    xDefault: "https://chuanweifire.com/products/%E6%B6%88%E9%98%B2%E5%96%B7%E5%A4%B4/water-curtain-nozzles.html",
    required: ["فوهات ستارة مائية", "متاح عند الطلب", "ZSTMA", "ZSTMB", "DN15", "DN25"],
    forbidden: ["1.2 MPa", "1.6 MPa"]
  },
  {
    product: "water-mist-nozzles",
    relativePath: "products/消防喷头/water-mist-nozzles.html",
    lang: "en",
    dir: "ltr",
    selfHref: "water-mist-nozzles.html",
    selfCanonical: "https://chuanweifire.com/products/%E6%B6%88%E9%98%B2%E5%96%B7%E5%A4%B4/water-mist-nozzles.html",
    alternate: "https://chuanweifire.com/ar/products/water-mist-nozzles/",
    xDefault: "https://chuanweifire.com/products/%E6%B6%88%E9%98%B2%E5%96%B7%E5%A4%B4/water-mist-nozzles.html",
    required: ["Water Mist Nozzles", "1.2 MPa", "ZSTWB", "ZSTWC", "DN15", "DN25", "impingement-water-mist-nozzle-open-type.jpg"],
    forbidden: ["impingement-water-mist-glass-bulb.jpg"]
  },
  {
    product: "water-mist-nozzles",
    relativePath: "ar/products/water-mist-nozzles/index.html",
    lang: "ar",
    dir: "rtl",
    selfHref: "index.html",
    selfCanonical: "https://chuanweifire.com/ar/products/water-mist-nozzles/",
    alternate: "https://chuanweifire.com/products/%E6%B6%88%E9%98%B2%E5%96%B7%E5%A4%B4/water-mist-nozzles.html",
    xDefault: "https://chuanweifire.com/products/%E6%B6%88%E9%98%B2%E5%96%B7%E5%A4%B4/water-mist-nozzles.html",
    required: ["فوهات ضباب الماء", "1.2 MPa", "ZSTWB", "ZSTWC", "DN15", "DN25", "impingement-water-mist-nozzle-open-type.jpg"],
    forbidden: ["impingement-water-mist-glass-bulb.jpg"]
  }
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function validateLocalReferences(html, relativePath) {
  const directory = path.dirname(path.join(root, relativePath));
  const references = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1]);
  for (const reference of references) {
    if (/^(?:https?:|mailto:|tel:|data:|javascript:|#)/i.test(reference)) continue;
    const cleanReference = decodeURIComponent(reference.split(/[?#]/)[0]);
    const target = path.resolve(directory, cleanReference || ".");
    assert(fs.existsSync(target), `${relativePath} contains a broken local reference: ${reference}`);
  }
}

for (const page of pages) {
  const absolutePath = path.join(root, page.relativePath);
  assert(fs.existsSync(absolutePath), `Generated page is missing: ${page.relativePath}`);
  const html = fs.readFileSync(absolutePath, "utf8");
  assert(html.includes("GENERATED FILE"), `${page.relativePath} is missing the generated-file marker.`);
  assert(html.includes(`<html lang="${page.lang}" dir="${page.dir}">`), `${page.relativePath} has incorrect language direction.`);
  assert(html.includes(`data-site-language="${page.lang}"`), `${page.relativePath} is missing its persistent language marker.`);
  assert(html.includes('data-site-language-choice="en"'), `${page.relativePath} is missing the English language preference control.`);
  assert(html.includes('data-site-language-choice="ar"'), `${page.relativePath} is missing the Arabic language preference control.`);
  assert(html.includes(`<link rel="canonical" href="${page.selfCanonical}">`), `${page.relativePath} has an incorrect canonical URL.`);
  assert(html.includes(`hreflang="${page.lang}" href="${page.selfCanonical}"`), `${page.relativePath} is missing its self hreflang.`);
  assert(html.includes(`href="${page.alternate}"`), `${page.relativePath} is missing the alternate-language URL.`);
  assert(html.includes(`hreflang="x-default" href="${page.xDefault}"`), `${page.relativePath} has an incorrect x-default URL.`);
  assert(html.includes(`href="${page.selfHref}" lang="${page.lang}"`), `${page.relativePath} has an incorrect current-language link.`);
  for (const text of page.required) assert(html.includes(text), `${page.relativePath} is missing required content: ${text}`);
  for (const text of page.forbidden) assert(!html.includes(text), `${page.relativePath} contains forbidden content: ${text}`);
  // Minified media queries end in }}. Exclude only exact, known CSS payloads.
  const markup = html.replace(/<style data-quote-style="(k80-quote|wet-alarm-valve-product)">([\s\S]*?)<\/style>/g,
    (_, name, css) => {
      assert(css.trim() === fs.readFileSync(path.join(root, 'css', name + '.css'), 'utf8').trim(), 'Stale inline quotation styles');
      return '';
    });
  assert(!/[{][{%#]|[%#}][}]/.test(markup), `${page.relativePath} contains an unrendered template marker.`);
  validateLocalReferences(html, page.relativePath);
}

const arabicCategory = fs.readFileSync(path.join(root, "ar/products.html"), "utf8");
assert(arabicCategory.includes('href="#valves-strainers"'), "Arabic product index does not link to the combined valves and strainers group.");
assert(arabicCategory.includes('href="#sprinklers-nozzles"'), "Arabic product index does not link to the combined sprinkler and foam nozzle group.");

const homePage = fs.readFileSync(path.join(root, "index.html"), "utf8");
assert(homePage.includes('href="ar/index.html"'), "Homepage Arabic switch must point to an explicit file for local preview.");
assert(homePage.includes('data-site-language-choice="ar"'), "Homepage Arabic switch must persist the Arabic preference.");
assert(homePage.includes("GENERATED FILE"), "English homepage must be generated from the shared homepage template.");
assert(homePage.includes('data-site-language="en" data-site-route-id="home"'), "English homepage is missing its shared navigation markers.");
assert(homePage.includes('hreflang="zh-CN" href="https://chuanweifire.com/zh/"'), "Homepage is missing its Chinese hreflang.");
assert(homePage.includes('hreflang="x-default" href="https://chuanweifire.com/"'), "Homepage x-default must resolve to English.");
assert(homePage.includes('assets/js/site-navigation.js'), "Homepage must use the shared navigation behavior.");

const chineseHomePage = fs.readFileSync(path.join(root, "zh/index.html"), "utf8");
assert(chineseHomePage.includes("GENERATED FILE"), "Chinese homepage must be generated from the shared homepage template.");
assert(chineseHomePage.includes('data-site-language="zh" data-site-route-id="home"'), "Chinese homepage is missing its shared navigation markers.");
assert(chineseHomePage.includes('<html lang="zh-CN" dir="ltr">'), "Chinese homepage has incorrect language metadata.");
assert(chineseHomePage.includes('<link rel="canonical" href="https://chuanweifire.com/zh/">'), "Chinese homepage has an incorrect canonical URL.");
assert(chineseHomePage.includes("消防喷头与系统组件"), "Chinese homepage is missing build-time localized copy.");
assert(!chineseHomePage.includes('data-zh='), "Chinese homepage copy must come from the dedicated language data source.");

const arabicHomePage = fs.readFileSync(path.join(root, "ar/index.html"), "utf8");
assert(arabicHomePage.includes("GENERATED FILE"), "Arabic homepage must be generated from the shared homepage template.");
assert(arabicHomePage.includes('data-site-language="ar" data-site-route-id="home"'), "Arabic homepage is missing its shared navigation markers.");
assert(!/<base\b/i.test(arabicHomePage), "Arabic homepage must not rebase navigation or fragment links.");
assert(arabicHomePage.includes('href="products.html?q=&amp;category=valves-strainers"'), "Arabic homepage must open the combined valves and strainers directory filter directly.");
assert(arabicHomePage.includes("تصنيع معدات مكافحة الحريق"), "Arabic homepage is missing its localized content data.");
assert(arabicHomePage.includes('hreflang="zh-CN" href="https://chuanweifire.com/zh/"'), "Arabic homepage is missing its Chinese hreflang.");

const expectedHomeFamilies = PRODUCT_BROWSE_GROUPS.map((group) => group.id);
for (const [relativePath, html] of [["index.html", homePage], ["zh/index.html", chineseHomePage], ["ar/index.html", arabicHomePage]]) {
  const cardFamilies = [...html.matchAll(/data-home-family="([^"]+)"/g)].map((match) => match[1]);
  const formFamilies = [...html.matchAll(/data-home-family-option="([^"]+)"/g)].map((match) => match[1]);
  assert(JSON.stringify(cardFamilies) === JSON.stringify(expectedHomeFamilies), `${relativePath} product cards must match the shared browsing groups and order.`);
  assert(JSON.stringify(formFamilies) === JSON.stringify(expectedHomeFamilies), `${relativePath} inquiry options must match the shared browsing groups and order.`);
}
assert(chineseHomePage.includes("消防器材箱"), "Chinese homepage is missing the fire-equipment-cabinet category.");

const detailScript = fs.readFileSync(path.join(root, "assets/js/product-detail.js"), "utf8");
assert(!detailScript.includes("location.replace"), "Product detail behavior must not redirect an explicitly opened language URL.");
const navigationScript = fs.readFileSync(path.join(root, "assets/js/site-navigation.js"), "utf8");
function navigationDestination(href, currentLanguage, storedLanguage) {
  let destination = href;
  const choices = ['en', 'ar', 'zh', 'ru', 'id', 'th', 'vi', 'ms', 'tr', 'es', 'fr'].map(language => ({
    href: new URL(language === 'en' ? '/index.html' : `/${language}/index.html`, href).href,
    dataset: { siteLanguageChoice: language }, addEventListener() {}
  }));
  vm.runInNewContext(navigationScript, {
    URL, URLSearchParams,
    location: { href, replace: target => { destination = target.href; } },
    history: { replaceState: (_state, _title, target) => { destination = target.href; } },
    localStorage: { getItem: () => storedLanguage, setItem() {} },
    document: {
      body: { dataset: { siteLanguage: currentLanguage } },
      querySelectorAll: selector => selector === '[data-site-language-choice]' ? choices : [],
      querySelector: () => null
    },
    window: { addEventListener() {} }
  });
  return new URL(destination);
}
const requestedHome = navigationDestination('https://example.test/?lang=ar', 'en', null);
assert(requestedHome.pathname === '/ar/index.html', 'Legacy homepage language query must open Arabic.');
for (const language of ['zh', 'ar', 'ru']) {
  const home = navigationDestination('https://example.test/', 'en', language);
  assert(home.pathname === `/${language}/index.html`, `A repeat visit to the bare domain must restore ${language}.`);
}
assert(navigationDestination('https://example.test/', 'en', 'en').pathname === '/', 'Remembered English must not redirect to itself.');
const explicitArabic = 'https://example.test/ar/products/test/';
assert(navigationDestination(explicitArabic, 'ar', 'id').href === explicitArabic, 'An explicit language path takes precedence over the Indonesian preference.');
const explicitThai = 'https://example.test/th/products/test/?view=photo#models';
const explicitMalay = 'https://example.test/ms/products/test/?view=photo#models';
assert(navigationDestination(explicitMalay, 'ms', 'vi').href === explicitMalay, 'Malay product links must override the Vietnamese preference.');
const rememberedMalay = navigationDestination('https://example.test/?q=DN150#models', 'en', 'ms');
assert(rememberedMalay.href === 'https://example.test/ms/index.html?q=DN150#models', 'A saved Malay preference must retain search and model state.');
for (const locale of ['es', 'fr']) {
  const explicit = 'https://example.test/' + locale + '/products/test/?view=photo#models';
  assert(navigationDestination(explicit, locale, 'tr').href === explicit, locale + ' product links must override a saved language preference.');
  const remembered = navigationDestination('https://example.test/?q=DN150#models', 'en', locale);
  assert(remembered.href === 'https://example.test/' + locale + '/index.html?q=DN150#models', locale + ' must retain search and model state.');
}
const explicitTurkish = 'https://example.test/tr/products/test/?view=photo#models';
assert(navigationDestination(explicitTurkish, 'tr', 'ms').href === explicitTurkish, 'Turkish product links must override the Malay preference.');
const rememberedTurkish = navigationDestination('https://example.test/?q=DN150#models', 'en', 'tr');
assert(rememberedTurkish.href === 'https://example.test/tr/index.html?q=DN150#models', 'A saved Turkish preference must retain search and model state.');
const explicitVietnamese = 'https://example.test/vi/products/test/?view=photo#models';
assert(navigationDestination(explicitVietnamese, 'vi', 'th').href === explicitVietnamese, 'Vietnamese product links must override the Thai preference.');
const rememberedVietnamese = navigationDestination('https://example.test/?q=DN150#models', 'en', 'vi');
assert(rememberedVietnamese.href === 'https://example.test/vi/index.html?q=DN150#models', 'A saved Vietnamese preference must retain search and model state.');
assert(navigationDestination(explicitThai, 'th', 'id').href === explicitThai, 'Thai product links must work with an Indonesian preference.');
assert(navigationDestination(explicitArabic, 'ar', 'th').href === explicitArabic, 'Arabic product links must work with a Thai preference.');
const rememberedThai = navigationDestination('https://example.test/?q=DN150#models', 'en', 'th');
assert(rememberedThai.href === 'https://example.test/th/index.html?q=DN150#models', 'A saved Thai preference must retain search and model state.');
const explicitEnglish = navigationDestination('https://example.test/?lang=en&q=DN150#models', 'en', 'th');
assert(explicitEnglish.href === 'https://example.test/?q=DN150#models', 'An explicit English choice must override a saved Thai preference.');

const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
for (const page of pages) assert(sitemap.includes(`<loc>${page.selfCanonical}</loc>`), `Sitemap is missing ${page.selfCanonical}.`);
for (const language of ["en", "zh-CN", "ar", "ru", "id", "th", "vi", "ms", "tr", "es", "fr", "x-default"]) {
  assert(sitemap.includes(`hreflang="${language}"`), `Sitemap is missing homepage hreflang ${language}.`);
}
assert(sitemap.includes("<loc>https://chuanweifire.com/zh/</loc>"), "Sitemap is missing the Chinese homepage canonical.");

console.log("Generated-page validation passed: six English and Arabic product outputs are linked and complete.");
