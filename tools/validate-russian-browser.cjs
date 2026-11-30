// Run after the site build with Playwright available and a local Chromium installation.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const origin = "https://chuanweifire.com";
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
  assert.equal(await page.locator("html").getAttribute("lang"), "ru");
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
    await page.locator('[data-site-language-choice="ru"]').click();
    await assertLayout(page, "home");
    const homeHref = await page.locator('[data-site-language-choice="en"]').getAttribute("href");
    assert(!new URL(homeHref, page.url()).pathname.startsWith("/ru/"));
    await page.locator('main a[href*="products.html"]').first().click();
    await assertLayout(page, "directory");
    const cards = page.locator("#product-results .product-card:visible");
    const firstPageCount = await cards.count();
    assert(firstPageCount >= 10, "Russian catalog does not show a complete first page");
    const firstName = await cards.first().locator("h3").textContent();
    await page.locator("[data-page-next]:visible").first().click();
    assert.notEqual(await cards.first().locator("h3").textContent(), firstName);
    assert.match(await page.locator("[data-page-label]:visible").first().textContent(), /Страница 2 из \d+/);
    await page.locator("[data-page-prev]:visible").first().click();
    assert.equal(await cards.first().locator("h3").textContent(), firstName);
    for (const family of ["hoses-nozzles-couplings", "fire-alarm-systems"]) {
      await page.locator("#product-family").selectOption(family);
      assert(await cards.count() > 0, family + " has no products");
      assert.deepEqual(await cards.evaluateAll(nodes => [...new Set(nodes.map(n => n.closest('[data-family]').dataset.family))]), [family]);
    }
    await page.locator("[data-finder-reset]").click();
    await page.locator("#product-search").fill("гидрант");
    assert(await cards.count() > 0, "Russian product-name search failed");
    await page.locator("#product-search").fill("XYZ-00000");
    await page.locator("[data-finder-empty]").waitFor({ state: "visible" });
    assert.equal(await cards.count(), 0);
    await page.locator("[data-finder-reset]").click();
    assert.equal(await cards.count(), firstPageCount);
    for (const [slug, code] of models) {
      await page.locator("#product-search").fill(code);
      const match = cards.locator(`h3 a[href*="${slug}"]`).first();
      await match.click();
      assert(new URL(page.url()).pathname.includes(`/ru/products/${slug}/`));
      await assertLayout(page, slug);
      assert.equal(await page.locator(".inquiry-fallback").count(), 0, "Duplicate generic product inquiry");
      const title = (await page.locator("h1").textContent()).trim();
      const enLink = page.locator('[data-site-language-choice="en"]');
      const alternate = await enLink.getAttribute("href");
      await enLink.click();
      assert.equal(await page.locator("html").getAttribute("lang"), "en");
      const anchor = new URL(alternate, origin).hash;
      if (anchor) assert(await page.locator(anchor).count(), "English model anchor missing");
      await page.goBack();
      await page.locator(`main a[href*="model=${code}"]`).first().click();
      const form = page.locator("[data-product-prefill]");
      await assertLayout(page, "contact");
      assert.equal(await form.locator('[name="product"]').inputValue(), `product:${slug}`);
      assert.equal(await form.locator('[name="model"]').inputValue(), code);
      await form.locator('[name="name"]').fill("Проверка & компания");
      await form.locator('[name="quantity"]').fill("20");
      await form.locator('[data-inquiry-channel="email"]').click();
      await form.locator('[data-inquiry-channel="whatsapp"]').click();
      const drafts = await page.evaluate(() => ({ mail: window.capturedMail, whatsapp: window.capturedWhatsapp }));
      const mail = new URL(drafts.mail), wa = new URL(drafts.whatsapp);
      assert.equal(mail.protocol + mail.pathname, "mailto:zhengcolin1@gmail.com");
      assert.equal(wa.origin + wa.pathname, "https://wa.me/8617326528368");
      const body = mail.searchParams.get("body");
      assert.equal(wa.searchParams.get("text"), body);
      assert(body.includes(title) && body.includes(code) && body.includes("Проверка & компания") && body.includes("Количество: 20"));
      assert(body.includes(`/ru/products/${slug}/`));
      assert(mail.searchParams.get("subject").includes(code));
      await page.goto(origin + "/ru/products.html");
    }
    await page.goto(origin + "/ru/downloads.html");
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
    await page.goto(origin + "/ru/products/heat-detectors/");
    await assertLayout(page, "detectors");
    const pdfs = page.locator('main a[href*=".pdf"]');
    assert(await pdfs.count() > 0, "Detector reference PDF missing");
    assert(new URL(await pdfs.first().getAttribute("href"), page.url()).protocol === "https:");
    await page.locator('[data-site-language-choice="en"]').click();
    await page.locator('[data-site-language-choice="ru"]').click();
    assert.equal(await page.locator("body").getAttribute("data-site-route-id"), "product:heat-detectors");
    await page.goto(origin + "/ru/products/wet-alarm-check-valve/");
    await page.locator('[data-alarm-preview="ZSFZ150(G)"]').click();
    const selection = page.locator('[data-alarm-selection] bdi').first();
    assert.match(await selection.textContent(), /ZSFZ150\(G\)/);
    assert.match(await selection.textContent(), /желобчат|грувлок|муфтов/i);
    assert.deepEqual(errors, []);
    console.log(`Passed at ${width}px: Russian catalog pagination, family and text filters, product links, original certificates, reference PDFs and four model-specific inquiries via both channels.`);
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch(process.env.EDGE_PATH ? { executablePath: process.env.EDGE_PATH } : { channel: "msedge" });
  try {
    for (const width of [1440, 390]) await runViewport(browser, width);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
