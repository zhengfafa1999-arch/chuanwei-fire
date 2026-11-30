import fs from 'node:fs';
import { parseDocument, DomUtils } from 'htmlparser2';
import { Element, Text } from 'domhandler';
import { SITE_ROUTES, resolveSiteRoute } from '../../site-src/_data/siteRoutes.js';
import { russianProducts } from '../../site-src/lib/russian-products.js';
import { russianInquiryQuery } from '../../site-src/lib/inquiry.js';
import { translateRussian } from '../../site-src/lib/russian-text.js';

const couplingId = 'product:gost-fire-hose-coupling';
const collectionId = 'product:catalog-fire-hose-couplings-page-20';
const modelAnchor = 'configuration-p20-02';
const russianProduct = new Map(russianProducts.map(product => [product.routeId, product]));
const find = (root, predicate) => DomUtils.findOne(predicate, root.children);
const getRoute = (id, from) => resolveSiteRoute(id, 'ru', from);

function element(name, attributes, label) {
  const node = new Element(name, attributes);
  if (label) DomUtils.appendChild(node, new Text(label));
  return node;
}

function productName(id, route, translate) {
  if (route.locales.en?.status !== 'published') return russianProduct.get(id).title;
  const en = parseDocument(fs.readFileSync(route.locales.en.outputPath, 'utf8'));
  const h1 = find(en, node => node.name === 'h1');
  if (!h1) throw new Error(`Missing inquiry product heading: ${id}`);
  return translate(DomUtils.textContent(h1).trim().replace(/\s+/gu, ' '));
}

function addProductPicker(doc, from, translate) {
  const form = find(doc, node => node.name === 'form' && 'data-inquiry-form' in node.attribs);
  const select = form && find(form, node => node.name === 'select' && node.attribs.name === 'product');
  if (!select) throw new Error('Russian contact page needs the source inquiry form and product field.');
  if ('data-product-prefill' in form.attribs) return;
  form.attribs['data-product-prefill'] = '';
  form.attribs.id = 'inquiry';
  const label = select.parent.children.find(node => node.type === 'text' && node.data.trim());
  if (label) label.data = 'Продукт или группа продукции';
  const products = element('optgroup', { label: 'Изделия по каталогу' });
  const choices = Object.entries(SITE_ROUTES)
    .filter(([, route]) => route.kind === 'product' && route.locales.ru?.status === 'published')
    .map(([id, route]) => ({id, title:productName(id, route, translate), url:getRoute(id, from).canonical}))
    .sort((a, b) => a.title.localeCompare(b.title, 'ru'));
  for (const item of choices) {
    DomUtils.appendChild(products, element('option', {value:item.id, 'data-product-url':item.url}, item.title));
  }
  DomUtils.appendChild(select, products);
  const model = element('label', {}, 'Модель или артикул');
  DomUtils.appendChild(model, element('input', { name:'model' }));
  const requirement = find(form, node => node.name === 'textarea' && node.attribs.name === 'details');
  if (requirement) DomUtils.prepend(requirement.parent, model);
  else DomUtils.appendChild(form, model);
}

function quoteLink(id, model, from, cssClass) {
  const href = getRoute('contact', from).href + russianInquiryQuery(id, model);
  return element('a', {href, class:cssClass}, `Запросить цену на ${model}`);
}

function addProductInquiry(doc, id, from) {
  const inquiry = find(doc, node => node.attribs.id === 'inquiry');
  if (!inquiry) throw new Error(`Missing product inquiry section: ${id}`);
  inquiry.attribs['data-model-inquiry'] = '';
  const actions = find(inquiry, node => node.attribs.class?.split(/\s+/u).includes('pdp-actions')) || inquiry;
  for (const code of russianProduct.get(id).modelCodes) {
    const button = quoteLink(id, code, from, 'pdp-btn');
    if (!find(actions, node => node.attribs.href === button.attribs.href)) DomUtils.appendChild(actions, button);
  }
}

function linkCouplingConfiguration(doc, id, from) {
  const dedicated = getRoute(couplingId, from);
  const collection = getRoute(collectionId, from);
  for (const link of DomUtils.getElementsByTagName('a', doc.children)) {
    const value = link.attribs.href || '';
    if (!value.endsWith('#' + modelAnchor)) continue;
    const target = new URL(value, getRoute(id, from).canonical);
    if (target.pathname.replace(/\/index\.html$/u,'/') === new URL(collection.canonical).pathname && id !== collectionId) {
      link.attribs.href = dedicated.href;
    }
  }
  if (id !== collectionId) return;
  const card = find(doc, node => node.attribs.id === modelAnchor);
  if (!card) throw new Error('Russian hose coupling collection is missing RHC-010 / RHC-011.');
  if (find(card, node => node.attribs['data-russian-coupling-details'] !== undefined)) return;
  const row = element('div', {class:'pdp-actions','data-russian-coupling-details':''});
  DomUtils.appendChild(row, element('a', {href:dedicated.href, class:'pdp-btn'}, 'Подробнее о соединительных головках RHC-010 и RHC-011'));
  for (const code of russianProduct.get(couplingId).modelCodes) {
    DomUtils.appendChild(row, quoteLink(couplingId, code, from, 'pdp-btn pdp-btn--ghost'));
  }
  DomUtils.appendChild(card, row);
}

export function addRussianModelLinks(doc, routeId, ruOutputPath, translate = translateRussian) {
  if (routeId === 'contact') {
    addProductPicker(doc, ruOutputPath, translate);
  }
  if (russianProduct.has(routeId) && routeId !== couplingId) addProductInquiry(doc, routeId, ruOutputPath);
  linkCouplingConfiguration(doc, routeId, ruOutputPath);
}
