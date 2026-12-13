// Run after npm run build. All traffic, including app handoffs, stays local.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const origin = 'https://chuanweifire.com';

async function check(browser, width) {
  const errors = [];
  const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: width < 500, hasTouch: width < 500 });
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const file = path.resolve(root, decodeURIComponent(url.pathname).slice(1));
    if (!file.startsWith(root + path.sep)) return route.abort();
    if (/\/(k80-quote|wet-alarm-inquiry|wet-alarm-valve-product)\.(js|css)$/.test(url.pathname)) {
      errors.push('Dependent on unavailable file ' + file);
      return route.fulfill({ status: 403 });
    }
    if (url.pathname === '/assets/js/inquiry-list.js') {
      const source = await fs.readFile(file, 'utf8');
      return route.fulfill({contentType:'application/javascript', body:source.replace('location.href = "mailto:', 'window.mail = "mailto:')
        .replace("location.href = 'mailto:", "window.mail = 'mailto:")});
    }
    return route.fulfill({ path:file });
  });
  await context.addInitScript(() => { window.open = url => { window.sent = url; }; });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror', error => errors.push(error.message));
  const open = file => page.goto(origin + file, {waitUntil:'domcontentloaded'});
  const preview = page.locator('.ql-preview');
  const cards = page.locator('.ql-card');
  const qty = page.locator('.ql-card input[type=number]');
  const close = () => page.locator('.ql-more').click();
  const add = () => page.locator('main .ql-add').first().click();
  const dialog = page.locator('dialog.ql-dialog');
  const lang = async locale => {
    await page.locator('.global-languages summary').click();
    await page.locator('[data-site-language-choice="' + locale + '"]').click();
    await page.locator('body[data-site-language="' + locale + '"]').waitFor();
  };
  try {
    await open('/es/products/standard-response-fire-sprinkler/index.html');
    for (const [name,value] of Object.entries({orientation:'pendent',temperature:'68',thread:'BSPT'})) {
      await page.selectOption('#k80-quote select[name=' + name + ']', value);
    }
    await lang('fr');
    await add();
    await qty.fill('5000');
    await page.locator('.ql-card input:not([type=number])').fill('OEM <sample> & carton');
    assert.match(await preview.inputValue(), /68°C.*BSPT/);
    await close();
    await add();
    assert.equal(await cards.count(), 1);
    assert.equal(await qty.inputValue(), '5000');
    await close();
    await open('/fr/products/wet-alarm-check-valve/index.html?alarm-model=ZSFZ100(G)');
    await add();
    assert.match(await preview.inputValue(), /ZSFZ100\(G\)/);
    await close();
    await page.locator('[data-alarm-model="ZSFZ150(G)"] .ql-add').click();
    await qty.last().fill('20');
    assert.equal(await cards.count(), 3);
    await page.locator('.ql-remove').nth(1).click();
    assert.doesNotMatch(await preview.inputValue(), /ZSFZ100\(G\)/);
    assert.match(await preview.inputValue(), /DN150.*ZSFZ150\(G\)/);
    await dialog.locator(':scope > .ql-field input').fill('Lyon');
    await close();
    await lang('es');
    await open('/es/products/indonesian-pattern-hydrant/index.html');
    await add();
    assert.match(await preview.inputValue(), /CW-ID-WB-2/);
    assert.match(await preview.inputValue(), /rociador/i);
    assert.match(await preview.inputValue(), /ranurad/i);
    assert.doesNotMatch(await preview.inputValue(), /sprinkleur|rainuré/i);
    await qty.last().fill('0');
    await page.locator('.ql-send').click();
    assert.equal(await page.evaluate(() => window.sent), undefined);
    await qty.last().fill('10');
    const message = await preview.inputValue();
    for (const value of ['5000','20','10','68°C','BSPT','ZSFZ150(G)','Lyon','OEM <sample> & carton']) assert(message.includes(value),value);
    assert.equal(await cards.count(),3);
    assert(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth + 1));
    if (process.env.QUOTE_SCREENSHOT) {
      await dialog.evaluate(node => { node.scrollTop = 0; document.activeElement.blur(); });
      await page.screenshot({path:path.join(root,'tmp','quote-' + width + '.png')});
    }
    await page.locator('.ql-send').click();
    await page.locator('.ql-mail').click();
    const [whatsapp,mail] = await page.evaluate(() => [window.sent,window.mail]);
    assert.equal(new URL(whatsapp).searchParams.get('text'),message);
    assert.equal(new URL(mail).searchParams.get('body'),message);
    await page.keyboard.press('Escape');
    await open('/ar/index.html');
    await page.locator('.ql-shortcut').click();
    assert.equal(await cards.count(),3);
    assert(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth + 1));
    for (let i = 0; i < 3; i++) await page.locator('.ql-remove').first().click();
    assert(!await dialog.isVisible());
    assert(!await page.locator('.ql-shortcut').isVisible());
    assert.deepEqual(errors,[]);
    console.log(width + 'px: list variants, duplicate handling, quantity, persistence, RTL, drafts and removal passed.');
  } finally { await context.close(); }
}
(async () => {
  const browser = await chromium.launch(process.env.EDGE_PATH ? {executablePath:process.env.EDGE_PATH} : {channel:'msedge'});
  try { for (const width of [390,1440,320]) await check(browser,width); }
  finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
