// Run after the site build with Playwright available and a local Chromium installation.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const origin = "https://chuanweifire.com";
const locale = process.argv[2] || "ru";
assert(["ru", "id", "th", "vi", "ms", "tr", "es", "fr"].includes(locale), "Expected locale ru, id, th, vi, ms, tr, es or fr");

async function switchLanguage(page, language) {
  const menu = page.locator("details.global-languages");
  const choice = menu.locator(`[data-site-language-choice="${language}"]`);
  if (!await choice.isVisible()) await menu.locator("summary").click();
  await choice.click();
}

const copy = {
  es: { customer: "Ensayo & Compañía", pageTwo: /Página 2 de \d+/, search: "hidrante", quantity: "Cantidad estimada: 20", grooved: /ranur/i,
    requiredName: "Indique su nombre o el de su empresa.", requiredProduct: "Seleccione un producto o una familia de productos.", caption: /ilustración|imagen|esquema|dibujo/i },
  fr: { customer: "Essai & Société", pageTwo: /Page 2 sur \d+/, search: "incendie", quantity: "Quantité estimée: 20", grooved: /rainur/i,
    requiredName: "Veuillez saisir votre nom ou celui de votre entreprise.", requiredProduct: "Veuillez sélectionner un produit ou une famille de produits.", caption: /illustration|schéma|dessin/i },
  tr: { customer: "Deneme & Şirket", pageTwo: /Sayfa 2 \/ \d+/, search: "hidrant", quantity: "Tahmini miktar: 20", grooved: /yivli/i,
    requiredName: "Lütfen adınızı veya firma adını girin.", requiredProduct: "Lütfen bir ürün veya ürün grubu seçin.", caption: /Ürün detay çizimi/i },
  ms: { customer: "Ujian & Syarikat", pageTwo: /Halaman 2 daripada \d+/, search: "pili bomba", quantity: "Anggaran kuantiti: 20", grooved: /alur/i,
    requiredName: "Sila masukkan nama anda atau nama syarikat.", requiredProduct: "Sila pilih produk atau kumpulan produk.", caption: /ilustrasi ciri/i },
  ru: { customer: "Проверка & компания", pageTwo: /Страница 2 из \d+/, search: "гидрант", quantity: "Количество: 20", grooved: /желобчат|грувлок|муфтов/i },
  id: { customer: "Uji & Mitra", pageTwo: /Halaman 2 dari \d+/, search: "hidran", quantity: "Perkiraan jumlah: 20", grooved: /alur/i,
    requiredName: "Masukkan nama Anda atau nama perusahaan.", requiredProduct: "Pilih produk atau kelompok produk." },
  th: { customer: "ทดสอบ & บริษัท", pageTwo: /หน้า 2 จาก \d+/, search: "หัวจ่ายน้ำ", quantity: "จำนวนโดยประมาณ: 20", grooved: /ร่อง/,
    requiredName: "กรุณากรอกชื่อของคุณหรือชื่อบริษัท", requiredProduct: "กรุณาเลือกสินค้าหรือกลุ่มสินค้า", caption: /ส่วนประกอบ/ },
  vi: { customer: "Kiểm tra & Đối tác", pageTwo: /Trang 2 trên \d+/, search: "trụ nước", quantity: "Số lượng dự kiến: 20", grooved: /rãnh/i,
    requiredName: "Vui lòng nhập tên của bạn hoặc tên công ty.", requiredProduct: "Vui lòng chọn sản phẩm hoặc nhóm sản phẩm.", caption: /cấu tạo/i }
}[locale];
const { customer } = copy;
const models = [
  ["russian-pattern-hydrant", "CW-RU-AG-2V"],
  ["russian-pattern-fire-department-connection", "65-16K-65"],
  ["gost-fire-hose-coupling", "RHC-010"],
  ["gost-fire-hose-coupling", "RHC-011"]
];

// Serve local build output in the browser. Capture drafts just before OS/app handoff.
async function interceptRequests(route) {
  const url = new URL(route.request().url());
  if (url.origin !== origin) return route.abort();
  let relative = decodeURIComponent(url.pathname).replace(/^\//, "");
  if (!relative || relative.endsWith("/")) relative += "index.html";
  const file = path.resolve(root, relative);
  if (!file.startsWith(root + path.sep)) return route.abort();
  if (relative === "assets/js/inquiry.js") {
    const source = await fs.readFile(file, "utf8");
    const assignment = "location.href = mailHref(";
    assert(source.includes(assignment), "Email handoff no longer matches the test interceptor");
    return route.fulfill({ contentType: "application/javascript", body: source.replace(assignment, "window.capturedMail = mailHref(") });
  }
  try {
    await route.fulfill({ path: file });
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await route.fulfill({ status: 404, body: "" });
  }
}

async function assertLayout(page, tag) {
  assert.equal(await page.locator("html").getAttribute("lang"), locale);
  const sizes = await page.evaluate(() => ({
    viewport: window.innerWidth, width: document.documentElement.scrollWidth
  }));
  assert(sizes.width <= sizes.viewport + 1, `${tag} overflow: ${JSON.stringify(sizes)}`);
}

async function runViewport(browser, width) {
  const context = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 }, isMobile: width < 500, hasTouch: width < 500 });
  await context.route("**/*", interceptRequests);
  await context.addInitScript(() => {
    window.open = url => { window.capturedWhatsapp = url; return null; };
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(5000);
  try {
    await page.goto(origin + "/");
    await switchLanguage(page, locale);
    await assertLayout(page, "home");
    const languageMenu = page.locator(".global-languages");
    const summary = languageMenu.locator("summary");
    const currentChoice = languageMenu.locator('a[aria-current="true"]');
    assert(!await currentChoice.isVisible(), "Languages should be collapsed on arrival");
    const expectedLabel = width <= 980 ? locale.toUpperCase() : await currentChoice.textContent();
    assert.equal((await summary.innerText()).trim(), expectedLabel);
    await summary.click();
    assert(await currentChoice.isVisible());
    assert.equal(await currentChoice.getAttribute("data-site-language-choice"), locale);
    await page.keyboard.press("Escape");
    assert(!await currentChoice.isVisible());
    assert(await summary.evaluate(node => node === document.activeElement));
    if (copy.requiredName) {
      for (const entry of [`/${locale}/`, `/${locale}/contact.html`]) {
        await page.goto(origin + entry);
        const form = page.locator("[data-inquiry-form]");
        const name = form.locator('[name="name"]');
        const product = form.locator('[name="product"]');
        await form.locator('[data-inquiry-channel="email"]').click();
        assert.equal(await name.evaluate(field => field.validationMessage), copy.requiredName);
        assert.equal(await product.evaluate(field => field.validationMessage), copy.requiredProduct);
        await name.fill(customer);
        await product.selectOption({ index: 1 });
        assert(await form.evaluate(element => element.checkValidity()));
      }
      await page.goto(origin + `/${locale}/`);
    }
    const homeHref = await page.locator('[data-site-language-choice="en"]').getAttribute("href");
    assert(!new URL(homeHref, page.url()).pathname.startsWith(`/${locale}/`));
    await page.locator('main a[href*="products.html"]').first().click();
    await assertLayout(page, "directory");
    const cards = page.locator("#product-results .product-card:visible");
    const firstPageCount = await cards.count();
    assert(firstPageCount >= 10, "Catalog does not show a complete first page");
    const firstName = await cards.first().locator("h3").textContent();
    await page.locator("[data-page-next]:visible").first().click();
    assert.notEqual(await cards.first().locator("h3").textContent(), firstName);
    assert.match(await page.locator("[data-page-label]:visible").first().textContent(), copy.pageTwo);
    await page.locator("[data-page-prev]:visible").first().click();
    assert.equal(await cards.first().locator("h3").textContent(), firstName);
    for (const family of ["hoses-nozzles-couplings", "fire-alarm-systems"]) {
      await page.locator("#product-family").selectOption(family);
      assert(await cards.count() > 0, family + " has no products");
      assert.deepEqual(await cards.evaluateAll(nodes => [...new Set(nodes.map(n => n.closest('[data-family]').dataset.family))]), [family]);
    }
    await page.locator("[data-finder-reset]").click();
    await page.locator("#product-search").fill(copy.search);
    assert(await cards.count() > 0, "Localized product-name search failed");
    if (locale === "tr") {
      for (const [first, second] of [["yangın", "YANGIN"], ["yivli", "YİVLİ"]]) {
        await page.locator("#product-search").fill(first);
        const expected = await cards.locator("h3").allTextContents();
        assert(expected.length > 0, first);
        await page.locator("#product-search").fill(second);
        assert.deepEqual(await cards.locator("h3").allTextContents(), expected, second);
      }
    }
    for (const [model, anchor] of [
      ["ZSTWB34/120", "#configuration-ss-1"],
      ["QZ3.5/7.5", "#configuration-qz65"],
      ["ZSTDY80-141°C Q5A", "#configuration-zstdy80-141-q5a"]
    ]) {
      await page.locator("#product-search").fill(model);
      assert.equal(await cards.count(), 1, model);
      const links = cards.locator(".product-card__image, h3 a, .product-card__link");
      assert.deepEqual(await links.evaluateAll(nodes => nodes.map(link => link.hash)), [anchor, anchor, anchor], model);
      await cards.locator("h3 a").click();
      assert.equal(new URL(page.url()).hash, anchor);
      assert.equal(await page.locator(anchor).count(), 1, model);
      await page.goBack();
      assert.equal(await page.locator("#product-search").inputValue(), model);
    }
    await page.locator("#product-search").fill("XYZ-00000");
    await page.locator("[data-finder-empty]").waitFor({ state: "visible" });
    assert.equal(await cards.count(), 0);
    await page.locator("[data-finder-reset]").click();
    assert.equal(await cards.count(), firstPageCount);
    for (const [slug, code] of models) {
      await page.locator("#product-search").fill(code);
      const match = cards.locator(`h3 a[href*="${slug}"]`).first();
      await match.click();
      assert(new URL(page.url()).pathname.includes(`/${locale}/products/${slug}/`));
      await assertLayout(page, slug);
      assert.equal(await page.locator(".inquiry-fallback").count(), 0, "Duplicate generic product inquiry");
      const title = (await page.locator("h1").textContent()).trim();
      const enLink = page.locator('[data-site-language-choice="en"]');
      const alternate = await enLink.getAttribute("href");
      await switchLanguage(page, "en");
      assert.equal(await page.locator("html").getAttribute("lang"), "en");
      const anchor = new URL(alternate, origin).hash;
      if (anchor) assert(await page.locator(anchor).count(), "English model anchor missing");
      await page.goBack();
      await page.locator(`main a[href*="model=${code}"]`).first().click();
      const form = page.locator("[data-product-prefill]");
      await assertLayout(page, "contact");
      assert.equal(await form.locator('[name="product"]').inputValue(), `product:${slug}`);
      assert.equal(await form.locator('[name="model"]').inputValue(), code);
      await form.locator('[name="name"]').fill(customer);
      await form.locator('[name="quantity"]').fill("20");
      await form.locator('[data-inquiry-channel="email"]').click();
      await form.locator('[data-inquiry-channel="whatsapp"]').click();
      const drafts = await page.evaluate(() => ({ mail: window.capturedMail, whatsapp: window.capturedWhatsapp }));
      const mail = new URL(drafts.mail), wa = new URL(drafts.whatsapp);
      assert.equal(mail.protocol + mail.pathname, "mailto:zhengcolin1@gmail.com");
      assert.equal(wa.origin + wa.pathname, "https://wa.me/8617326528368");
      const body = mail.searchParams.get("body");
      assert.equal(wa.searchParams.get("text"), body);
      assert(body.includes(title) && body.includes(code) && body.includes(customer) && body.includes(copy.quantity));
      assert(body.includes(`/${locale}/products/${slug}/`));
      assert(mail.searchParams.get("subject").includes(code));
      await page.goto(origin + `/${locale}/products.html`);
    }
    await page.goto(origin + `/${locale}/downloads.html`);
    await assertLayout(page, "downloads");
    for (const standard of ["9001", "14001", "45001"]) {
      const certificate = page.locator(`main a[href*="iso-${standard}.png"]`).first();
      const href = new URL(await certificate.getAttribute("href"), page.url()).href;
      const image = await page.evaluate(async url => {
        const r = await fetch(url);
        return { ok: r.ok, bytes: Array.from(new Uint8Array(await r.arrayBuffer()).slice(0, 8)) };
      }, href);
      assert(image.ok && image.bytes.join(",") === "137,80,78,71,13,10,26,10", "Missing original ISO " + standard + " certificate image");
    }
    await page.goto(origin + `/${locale}/products/heat-detectors/`);
    await assertLayout(page, "detectors");
    const pdfs = page.locator('main a[href*=".pdf"]');
    assert(await pdfs.count() > 0, "Detector reference PDF missing");
    assert(new URL(await pdfs.first().getAttribute("href"), page.url()).protocol === "https:");
    await switchLanguage(page, "en");
    await switchLanguage(page, locale);
    assert.equal(await page.locator("body").getAttribute("data-site-route-id"), "product:heat-detectors");
    await page.goto(origin + `/${locale}/products/wet-alarm-check-valve/`);
    await page.locator('[data-alarm-preview="ZSFZ150(G)"]').click();
    const selection = page.locator('[data-alarm-selection] bdi').first();
    assert.match(await selection.textContent(), /ZSFZ150\(G\)/);
    assert.match(await selection.textContent(), copy.grooved);
    if (locale === "id") {
      await page.goto(origin + "/id/products/indonesian-pattern-hydrant/");
      await assertLayout(page, "Indonesian hydrant");
      assert.match(await page.locator("h1").textContent(), /hidran.*Indonesia/i);
      assert.match(await page.locator("main").textContent(), /CW-ID-WB-2/);
      const draftLink = await page.locator('main a[href*="wa.me"]').first().getAttribute("href");
      assert.match(new URL(draftLink).searchParams.get("text"), /penawaran/i);
      const { indonesianIllustrations } = await import('../site-src/lib/indonesian-media.js');
      for (const relative of indonesianIllustrations.values()) {
        const slug = relative.split('/').at(-2);
        await page.goto(origin + '/id/products/' + slug + '/');
        await page.locator('.pdp-gallery__thumb').filter({ has: page.locator('img[src*="features-id.webp"]') }).click();
        const figure = page.locator('#galleryMain');
        assert.equal(new URL(await figure.getAttribute('src'), page.url()).pathname, '/' + relative);
        assert.equal(await page.locator('#galleryCaption').innerText(), 'Ilustrasi bagian produk');
        await figure.evaluate(img => img.decode());
      }
    }
    if (copy.caption) {
      await page.goto(origin + `/${locale}/products/grooved-equal-tees/`);
      await page.locator('.pdp-gallery__thumb').filter({ has: page.locator('img[src*="/features.webp"]') }).click();
      assert.match(await page.locator('#galleryCaption').innerText(), copy.caption);
      await page.locator('#galleryMain').evaluate(img => img.decode());
    }
    assert.deepEqual(errors, []);
    console.log(`Passed at ${width}px: ${locale} catalog pagination, family and text filters, product links, original certificates, reference PDFs and four model-specific inquiries via both channels.`);
  } finally {
    await context.close();
  }
}

async function checkAllLocalizedPages(browser) {
  const { SITE_ROUTES } = await import('../site-src/_data/siteRoutes.js');
  const context = await browser.newContext();
  // Assets, photos and layout are checked separately in runViewport and the static audit.
  await context.route('**/*', route => ['document', 'script'].includes(route.request().resourceType())
    ? interceptRequests(route) : route.abort());
  try {
    const first = await context.newPage();
    await first.goto(origin);
    await switchLanguage(first, locale);
    await first.locator(`html[lang="${locale}"]`).waitFor();
    const pages = [first, await context.newPage(), await context.newPage()];
    const routes = Object.entries(SITE_ROUTES);
    await Promise.all(pages.map(async (page, worker) => {
      for (let index = worker; index < routes.length; index += pages.length) {
        const [routeId, route] = routes[index];
        const source = route.locales.en.status === 'published' ? route.locales.en : route.locales[locale];
        await page.goto(origin + '/' + source.outputPath, { waitUntil: 'commit' });
        await page.waitForURL(origin + '/' + route.locales[locale].outputPath, { waitUntil: 'domcontentloaded' });
        assert.equal(await page.locator('html').getAttribute('lang'), locale, routeId);
        assert.equal(await page.locator('body').getAttribute('data-site-route-id'), routeId);
        assert((await page.locator('main h1').innerText()).trim(), routeId);
      }
    }));
    console.log(`Verified all ${routes.length} ${locale} routes in the browser after one language selection.`);
  } finally {
    await context.close();
  }
}

async function checkLanguagePreference(browser, base) {
  const context = await browser.newContext();
  const localFiles = base.protocol === 'file:';
  // Only load files from the checkout. Third-party resources are unnecessary.
  await context.route('https://**/*', localFiles ? route => route.abort() : interceptRequests);
  const page = await context.newPage();
  const pageUrl = part => new URL(part, base).href;
  const language = async expected => {
    await page.locator(`html[lang="${expected}"]`).waitFor();
    assert.equal(new URL(page.url()).searchParams.has('lang'), false);
  };
  const product = 'products/室外消防栓/indonesian-pattern-hydrant.html';
  try {
    await page.goto(pageUrl(product + '?view=front#gallery'));
    await language('en');
    await switchLanguage(page, locale);
    await language(locale);
    assert(page.url().endsWith(`/${locale}/products/indonesian-pattern-hydrant/index.html?view=front#gallery`));

    const inquiry = '?product=product%3Aindonesian-pattern-hydrant&model=CW-ID-WB-2#inquiry';
    await page.goto(pageUrl('contact.html' + inquiry));
    await language(locale);
    assert.equal(await page.locator('[name=model]').inputValue(), 'CW-ID-WB-2');
    assert.equal(new URL(page.url()).hash, '#inquiry');
    if (copy.caption) {
      await switchLanguage(page, "id");
      await language('id');
      await switchLanguage(page, locale);
      await language(locale);
    }
    await page.goto(pageUrl('ru/index.html'));
    await language('ru');
    await page.goto(pageUrl('ar/index.html'));
    await language('ar');

    await page.goto(pageUrl(`${locale}/index.html`));
    await switchLanguage(page, "en");
    await language('en');
    await page.goto(pageUrl(product));
    await language('en');
    await page.goto(pageUrl(`${locale}/contact.html`));
    await language(locale);
    await page.goto(pageUrl(product + `?lang=${locale}#gallery`));
    await language(locale);
    await page.goto(pageUrl(product + '?lang=en#gallery'));
    await language('en');
    assert.equal(new URL(page.url()).hash, '#gallery');
    console.log(`${locale} preference, explicit overrides and product context passed (${base.protocol}).`);
  } finally { await context.close(); }
}

(async () => {
  const browser = await chromium.launch(process.env.EDGE_PATH ? { executablePath: process.env.EDGE_PATH } : { channel: "msedge" });
  try {
    for (const width of [1440, 390]) await runViewport(browser, width);
    if (locale !== 'ru') {
      await checkLanguagePreference(browser, new URL(origin));
      await checkLanguagePreference(browser, pathToFileURL(root + path.sep));
      await checkAllLocalizedPages(browser);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
