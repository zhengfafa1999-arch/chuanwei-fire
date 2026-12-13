import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { productEmailDraft, withInquiryDrafts, listingInquiryDrafts, russianInquiryQuery } from "../site-src/lib/inquiry.js";

const helper = fs.readFileSync(new URL("../assets/js/inquiry.js", import.meta.url), "utf8");
const canonical = "https://chuanweifire.com/products/消防喷头/standard-response-fire-sprinkler.html";
const productName = "Sprinkler & valve + 68°C";
for (const locale of ["en", "ar", "ru", "fr", "es"]) {
  const href = productEmailDraft(productName, canonical, locale);
  const parameters = new URLSearchParams(href.split("?")[1]);
  assert(parameters.get("subject").includes(productName));
  assert(parameters.get("body").includes(`: ${canonical}`));
  assert(parameters.get("body").includes("\n"));
  assert(!href.includes("\n"));
  const source = { inquiry: { email: "mailto:zhengcolin1@gmail.com?subject=Old" }, facts: { pressure: 1.2 } };
  const enriched = withInquiryDrafts(source, productName, canonical, locale);
  assert.equal(source.inquiry.email, "mailto:zhengcolin1@gmail.com?subject=Old");
  assert.equal(enriched.inquiry.email, href);
  assert.equal(enriched.facts.pressure, 1.2);
  const listing = listingInquiryDrafts(productName, canonical, locale);
  const emailParameters = new URLSearchParams(listing.emailHref.split('?')[1]);
  const whatsappParameters = new URL(listing.whatsappHref).searchParams;
  assert.equal(emailParameters.get('body'), whatsappParameters.get('text'));
  assert(emailParameters.get('body').includes(productName));
  assert(emailParameters.get('body').includes(canonical));
  const optional = { en: "when available", ar: "عند توفرها", ru: "если известны", fr: "si connus", es: "si se conocen" };
  assert(emailParameters.get('body').includes(optional[locale]));
}

function element(tag) {
  return { tagName: tag.toUpperCase(), children: [], attributes: {}, listeners: {}, style: {}, classList: { add() {} },
    append(...items) { this.children.push(...items); },
    setAttribute(key, value) { this.attributes[key] = value; },
    getAttribute(key) { return this.attributes[key]; },
    hasAttribute(key) { return Object.hasOwn(this.attributes, key); },
    addEventListener(key, handler) { this.listeners[key] = handler; }
  };
}

const validationMessages = {
  fr: ["Veuillez saisir votre nom ou celui de votre entreprise.", "Veuillez sélectionner un produit ou une famille de produits."],
  es: ["Indique su nombre o el de su empresa.", "Seleccione un producto o una familia de productos."],
  en: ["Please enter your name or company name.", "Please select a product or product family."],
  ar: ["يرجى إدخال اسمك أو اسم الشركة.", "يرجى اختيار منتج أو فئة منتجات."],
  zh: ["请输入您的姓名或公司名称。", "请选择产品或产品类别。"],
  ru: ["Укажите ваше имя или название компании.", "Выберите изделие или группу продукции."]
};
for (const [locale, messages] of Object.entries(validationMessages)) {
  const form = element("form");
  form.values = { name: "Client & شركة + 客户", product: "sprinkler", destination: "", quantity: "500 + 25", details: "DN 15\n68°C & chrome + OEM" };
  const names = { en: "Fire Sprinklers", ar: "رشاشات الحريق", zh: "消防喷头", ru: "Спринклеры", fr: "Sprinkleurs", es: "Rociadores" };
  const product = { tagName: "SELECT", selectedOptions: [{ textContent: names[locale] }] };
  const note = element("p");
  form.querySelector = selector => selector === "[data-inquiry-note]" ? note : product;
  const required = ["name", "product"].map(name => ({
    ...element(name === "name" ? "input" : "select"), name,
    validity: { valueMissing: true },
    setCustomValidity(message) { this.validationMessage = message; }
  }));
  form.querySelectorAll = selector => selector === "[required]" ? required : [];
  const document = { ...element("document"), documentElement: { dataset: {}, lang: locale }, body: { dataset: { siteLanguage: locale, siteRouteId: "home" } },
    querySelector: () => ({ href: canonical }), querySelectorAll: selector => selector === "[data-inquiry-form]" ? [form] : [], createElement: element };
  const location = { href: canonical, pathname: "/" };
  const opens = [];
  const FakeFormData = class { constructor(target) { this.values = target.values; } get(key) { return this.values[key]; } };
  vm.runInNewContext(helper, { document, location, window: { open(...args) { opens.push(args); } }, FormData: FakeFormData });
  for (const [index, field] of required.entries()) {
    field.listeners.invalid();
    assert.equal(field.validationMessage, messages[index]);
    field.listeners.input();
    assert.equal(field.validationMessage, "");
  }
  const namePattern = new RegExp(required[0].pattern);
  assert(!namePattern.test("   ") && namePattern.test(form.values.name));
  const preview = form.children[0].children[1];
  assert(preview.readOnly);
  assert(preview.value.includes(names[locale]));
  assert(preview.value.includes(form.values.name));
  assert(preview.value.includes(form.values.details));
  const unchanged = JSON.stringify(form.values);
  let prevented = 0;
  form.listeners.submit({ preventDefault() { prevented++; }, submitter: { dataset: { inquiryChannel: "email" } } });
  assert.equal(opens.length, 0);
  const emailBody = new URLSearchParams(location.href.split("?")[1]).get("body");
  assert.equal(emailBody, preview.value);
  form.listeners.submit({ preventDefault() { prevented++; }, submitter: { dataset: { inquiryChannel: "whatsapp" } } });
  assert.equal(opens.length, 1);
  assert.equal(new URL(opens[0][0]).searchParams.get("text"), emailBody);
  assert.equal(JSON.stringify(form.values), unchanged);
  assert.equal(prevented, 2);
  form.values.details = "Updated #request?";
  form.listeners.input();
  assert(preview.value.includes("Updated #request?"));
  vm.runInNewContext(helper, { document, location, window: { open() { throw new Error("No duplicate binding"); } } });
  assert.equal(form.children.length, 1);
}

for (const locale of ["en", "ar", "tr"]) {
  const mail = element("a");
  const prepared = `K80 / DN15\nOrientation:\nTemperature:\nThread form:\nProduct page: ${canonical}`;
  mail.href = mail.attributes.href = locale === "en"
    ? "mailto:zhengcolin1@gmail.com?subject=Old"
    : "mailto:zhengcolin1@gmail.com?body=" + encodeURIComponent(prepared);
  mail.closest = () => true;
  const section = element("section");
  const cta = { parentElement: section };
  const document = { documentElement: { dataset: {}, lang: locale }, body: { dataset: { siteLanguage: locale, siteRouteId: "product:legacy" } },
    querySelector(selector) {
      if (selector === 'link[rel="canonical"]') return { href: canonical };
      if (selector === "main h1, h1") return { textContent: productName };
      if (selector === "#inquiry[data-model-inquiry]") return null;
      if (selector.startsWith("#inquiry a[")) return mail;
      return cta;
    },
    querySelectorAll: selector => selector === 'a[href^="mailto:"]' ? [mail] : [], createElement: element };
  vm.runInNewContext(helper, { URL, document, location: { href: "file:///local.html", pathname: "/local.html" } });
  const parameters = new URLSearchParams(mail.href.split("?")[1]);
  assert(parameters.get("subject").includes(productName));
  assert(parameters.get("body").includes(canonical));
  assert.equal(section.children.length, 1);
  if (locale !== "en") assert.equal(parameters.get("body"), prepared);
  const fallback = section.children[0].children[1].children[1];
  assert.equal(fallback.value, parameters.get("body"));
}

// A customer opens a Russian product's quote link, then edits and opens the draft.
const ruContact = "https://chuanweifire.com/ru/contact.html";
const products = [
  ["product:russian-pattern-hydrant", "Наружный пожарный гидрант", "CW-RU-AG-2V"],
  ["product:russian-pattern-fire-department-connection", "Пожарный патрубок", "65-16K-65"],
  ["product:gost-fire-hose-coupling", "Рукавная соединительная головка", "RHC-010"],
  ["product:gost-fire-hose-coupling", "Рукавная соединительная головка", "RHC-011"]
];
function testRussianPrefill(routeId, title, model, query = russianInquiryQuery(routeId, model)) {
  const selected = { value: routeId, textContent: title, dataset: { productUrl: `products/${routeId.slice(8)}/` } };
  const prompt = { value: "", textContent: "Выберите изделие", dataset: {} };
  const form = element("form"), product = element("select"), modelInput = { value: "" };
  product.options = [prompt, selected];
  product.value = "";
  Object.defineProperty(product, "selectedOptions", { get: () => [product.options.find(option => option.value === product.value)] });
  form.attributes["data-product-prefill"] = "";
  form.querySelector = selector => selector === '[name="product"]' ? product : null;
  const buttons = [{ disabled: true }, { disabled: true }];
  form.querySelectorAll = () => buttons;
  form.elements = { namedItem: () => modelInput };
  const contact = new URL(ruContact + query);
  const location = { href: contact.href, pathname: contact.pathname, search: contact.search };
  const opens = [];
  const document = {
    ...element("document"),
    documentElement: { dataset: {}, lang: "ru" }, body: { dataset: { siteLanguage: "ru", siteRouteId: "contact" } },
    querySelector: () => ({ href: ruContact }), querySelectorAll: () => [form], createElement: element
  };
  const FakeFormData = class {
    get(key) { return { name: "Покупатель", model: modelInput.value, product: product.value }[key]; }
  };
  vm.runInNewContext(helper, { URLSearchParams, URL, document, location, window: { open(href) { opens.push(href); } }, FormData: FakeFormData });
  const preview = form.children[0].children[1];
  assert(buttons.every(button => !button.disabled));
  assert.equal(opens.length, 0);
  if (!product.value) {
    assert(!modelInput.value && !preview.value.includes(model));
    return;
  }
  assert.equal(product.value, routeId);
  assert.equal(modelInput.value, model);
  assert(preview.value.includes(`Изделие: ${title}`));
  assert(preview.value.includes(`Модель / артикул: ${model}`));
  assert(preview.value.includes(new URL(selected.dataset.productUrl, ruContact).href));
  form.listeners.submit({ preventDefault() {}, submitter: { dataset: { inquiryChannel: "email" } } });
  const mail = new URL(location.href);
  assert.equal(mail.protocol, "mailto:");
  assert.equal(mail.pathname, "zhengcolin1@gmail.com");
  assert(mail.searchParams.get("subject").includes(model));
  assert.equal(mail.searchParams.get("body"), preview.value);
  form.listeners.submit({ preventDefault() {}, submitter: { dataset: { inquiryChannel: "whatsapp" } } });
  const chat = new URL(opens[0]);
  assert.equal(chat.origin + chat.pathname, "https://wa.me/8617326528368");
  assert.equal(chat.searchParams.get("text"), preview.value);
  product.value = "";
  product.listeners.change();
  form.listeners.change();
  assert(!preview.value.includes(model));
}
for (const [routeId, title, model] of products) testRussianPrefill(routeId, title, model);
testRussianPrefill(...products[0], russianInquiryQuery("unknown-product", products[0][2]));

// Exercise the same explicit language-change handoff on home and contact forms.
const entries = new Map();
const sessionStorage = {
  setItem(key, value) { entries.set(key, value); },
  getItem(key) { return entries.get(key); },
  removeItem(key) { entries.delete(key); }
};
function visit(locale, url, route = "contact") {
  const fields = Object.fromEntries(["name", "destination", "quantity", "model", "details"].map(name => [name, { value: "" }]));
  const product = fields.product = element("select");
  product.value = "";
  product.options = [
    { value: "", dataset: {} }, { value: "Fire Hose Reels", dataset: {} },
    { value: products[2][0], textContent: "GOST", dataset: { productUrl: "products/gost/" } }
  ];
  Object.defineProperty(product, "selectedOptions", { get: () => product.options.filter(option => option.value === product.value) });
  const form = element("form");
  if (route === "contact") form.attributes["data-product-prefill"] = "";
  else delete fields.model;
  form.elements = { namedItem: name => fields[name] };
  form.querySelector = selector => selector === '[name="product"]' ? product : null;
  form.querySelectorAll = () => [];
  const document = { ...element("document"), documentElement: { dataset: {} }, body: { dataset: { siteLanguage: locale, siteRouteId: route } },
    querySelector: () => ({ href: url.origin + url.pathname }), querySelectorAll: () => [form], createElement: element };
  const FakeFormData = class { get(key) { return fields[key]?.value; } };
  vm.runInNewContext(helper, { URL, URLSearchParams, document, location: url, sessionStorage, FormData: FakeFormData });
  return { fields, preview: form.children[0].children[1],
    edit(name, text) { fields[name].value = text; form.listeners.input(); },
    switchTo(language) {
      const target = new URL(url);
      target.pathname = "/" + language + (route === "home" ? "/" : "/contact.html");
      document.listeners["site-language-target"]({ detail: target });
      const link = { href: target.href, dataset: { siteLanguageChoice: language } };
      document.listeners.click({ target: { closest: () => link } });
      return target;
    }
  };
}
const english = visit("en", new URL("https://chuanweifire.com/contact.html?product=product%3Agost-fire-hose-coupling&model=RHC-010&request=datasheet"));
assert.match(english.fields.details.value, /technical data sheet/);
english.edit("name", "PrivateCo");
english.edit("destination", "PrivateCity");
english.edit("quantity", "840");
english.edit("model", "PrivateRef");
assert.equal(entries.size, 0);
const frenchUrl = english.switchTo("fr");
assert(!/Private|840|RHC-010/.test(frenchUrl.href));
assert.equal(frenchUrl.hash, "#inquiry");
const french = visit("fr", frenchUrl);
assert.equal(entries.size, 0);
for (const text of ["fiche technique", "PrivateCo", "PrivateCity", "840", "PrivateRef", "GOST"]) assert(french.preview.value.includes(text));
french.edit("details", "Private details");
const spanish = visit("es", french.switchTo("es"));
assert.match(spanish.preview.value, /Requisitos: Private details/);
const next = spanish.switchTo("ar");
next.searchParams.set("model", "RHC-011");
const arabic = visit("ar", next);
assert.match(arabic.preview.value, /RHC-011/);
assert(!arabic.preview.value.includes("Private"));
assert.equal(entries.size, 0);
const home = visit("en", new URL("https://chuanweifire.com/"), "home");
home.edit("product", "Fire Hose Reels");
home.edit("details", "Private details");
const homeUrl = home.switchTo("ar");
assert.equal(homeUrl.hash, "#contact");
assert(!homeUrl.href.includes("Private"));
const homeArabic = visit("ar", homeUrl, "home");
assert.equal(homeArabic.fields.product.value, "Fire Hose Reels");
assert(homeArabic.preview.value.includes("Private details"));
assert.equal(entries.size, 0);
console.log("Inquiry tests passed: localized fields, form handoff and isolation, product prefill, email, WhatsApp and manual-copy drafts. No messages sent.");
