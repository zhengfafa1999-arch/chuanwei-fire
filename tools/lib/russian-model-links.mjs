import fs from 'node:fs';
import { parseDocument, DomUtils } from 'htmlparser2';
import { Element, Text } from 'domhandler';
import { SITE_ROUTES, resolveSiteRoute } from '../../site-src/_data/siteRoutes.js';
import { russianProducts } from '../../site-src/lib/russian-products.js';
import { russianInquiryQuery } from '../../site-src/lib/inquiry.js';
import { indonesianCoupling } from '../../site-src/lib/indonesian-coupling.js';
import { thaiCoupling } from '../../site-src/lib/thai-coupling.js';
import { vietnameseCoupling } from '../../site-src/lib/vietnamese-coupling.js';
import { malayCoupling } from '../../site-src/lib/malay-coupling.js';
import { turkishCoupling } from '../../site-src/lib/turkish-coupling.js';

const couplingId = 'product:gost-fire-hose-coupling';
const collectionId = 'product:catalog-fire-hose-couplings-page-20';
const modelAnchor = 'configuration-p20-02';
const russianProduct = new Map(russianProducts.map(product => [product.routeId, product]));
const find = (root, predicate) => DomUtils.findOne(predicate, root.children);
const labels = {
  en: {
    product: 'Product or product family', catalog: 'Products in the catalog', model: 'Model or reference number',
    coupling: 'GOST fire hose couplings'
  },
  ar: {
    product: 'المنتج أو فئة المنتجات', catalog: 'منتجات الكتالوج', model: 'الموديل أو الرقم المرجعي',
    coupling: 'وصلات خراطيم الحريق من نوع GOST'
  },
  fr: {
    product: 'Produit ou famille de produits', catalog: 'Produits du catalogue', model: 'Modèle ou référence',
    quote: 'Demander un devis pour', details: 'Voir les raccords de tuyaux RHC-010 et RHC-011',
    marker: 'data-french-coupling-details', coupling: 'Raccords de tuyaux d’incendie de type GOST'
  },
  es: {
    product: 'Producto o familia de productos', catalog: 'Productos del catálogo', model: 'Modelo o referencia',
    quote: 'Solicitar cotización para', details: 'Ver los acoples de manguera RHC-010 y RHC-011',
    marker: 'data-spanish-coupling-details', coupling: 'Acoples de manguera contra incendios tipo GOST'
  },
  tr: {
    product: 'Ürün veya ürün grubu', catalog: 'Katalogdaki ürünler', model: 'Model veya referans numarası',
    quote: 'Teklif isteyin —', details: 'RHC-010 ve RHC-011 hortum rakorlarının ayrıntılarını görüntüleyin',
    marker: 'data-turkish-coupling-details', coupling: turkishCoupling.title
  },
  ms: {
    product: 'Produk atau kumpulan produk', catalog: 'Produk dalam katalog', model: 'Model atau nombor rujukan',
    quote: 'Minta sebut harga untuk', details: 'Lihat butiran gandingan hos RHC-010 dan RHC-011',
    marker: 'data-malay-coupling-details', coupling: malayCoupling.title
  },
  vi: {
    product: 'Sản phẩm hoặc nhóm sản phẩm', catalog: 'Sản phẩm trong danh mục', model: 'Mã mẫu hoặc mã tham chiếu',
    quote: 'Yêu cầu báo giá cho', details: 'Xem chi tiết khớp nối vòi RHC-010 và RHC-011',
    marker: 'data-vietnamese-coupling-details', coupling: vietnameseCoupling.title
  },
  th: {
    product: 'สินค้าหรือกลุ่มสินค้า', catalog: 'สินค้าในแค็ตตาล็อก', model: 'รุ่นหรือรหัสสินค้า',
    quote: 'ขอใบเสนอราคาสำหรับ', details: 'ดูรายละเอียดข้อต่อสายส่งน้ำรุ่น RHC-010 และ RHC-011',
    marker: 'data-thai-coupling-details', coupling: thaiCoupling.title
  },
  ru: {
    product: 'Продукт или группа продукции', catalog: 'Изделия по каталогу', model: 'Модель или артикул',
    quote: 'Запросить цену на', details: 'Подробнее о соединительных головках RHC-010 и RHC-011',
    marker: 'data-russian-coupling-details', coupling: russianProduct.get(couplingId).title
  },
  id: {
    product: 'Produk atau kelompok produk', catalog: 'Produk dalam katalog', model: 'Model atau nomor referensi',
    quote: 'Minta penawaran untuk', details: 'Lihat detail kopling selang RHC-010 dan RHC-011',
    marker: 'data-indonesian-coupling-details', coupling: indonesianCoupling.title
  }
};

function element(name, attributes, label) {
  const node = new Element(name, attributes);
  if (label) DomUtils.appendChild(node, new Text(label));
  return node;
}

function productName(id, route, { language, translate, copy }) {
  // The dedicated GOST page is built separately. EN and AR use its catalog card.
  const native = id === couplingId || language === 'ar';
  const source = route.locales[native ? language : 'en'];
  if (id === couplingId && (source.status !== 'published' || !fs.existsSync(source.outputPath))) return copy.coupling;
  const doc = parseDocument(fs.readFileSync(source.outputPath, 'utf8'));
  const h1 = find(doc, node => node.name === 'h1');
  if (!h1) throw new Error(`Missing inquiry product heading: ${id}`);
  const title = DomUtils.textContent(h1).trim().replace(/\s+/gu, ' ');
  return native ? title : translate(title);
}

function addProductPicker(doc, from, context) {
  const { copy, language, getRoute } = context;
  const form = find(doc, node => node.name === 'form' && 'data-inquiry-form' in node.attribs);
  const select = form && find(form, node => node.name === 'select' && node.attribs.name === 'product');
  if (!select) throw new Error('Localized contact page needs the source inquiry form and product field.');
  if ('data-product-prefill' in form.attribs) return;
  form.attribs['data-product-prefill'] = '';
  form.attribs.id = 'inquiry';
  const label = select.parent.children.find(node => node.type === 'text' && node.data.trim());
  if (label) label.data = copy.product;
  const products = element('optgroup', { label: copy.catalog });
  const choices = Object.entries(SITE_ROUTES)
    .filter(([id, route]) => route.kind === 'product' && (route.locales[language]?.status === 'published' || id === couplingId))
    .map(([id, route]) => {
      const { canonical, href } = getRoute(id, from);
      const url = canonical || new URL(href, getRoute('contact', from).canonical).href;
      return { id, title: productName(id, route, context), url };
    })
    .sort((a, b) => a.title.localeCompare(b.title, language));
  for (const item of choices) {
    DomUtils.appendChild(products, element('option', {value:item.id, 'data-product-url':item.url}, item.title));
  }
  DomUtils.appendChild(select, products);
  const model = element('label', {}, copy.model);
  DomUtils.appendChild(model, element('input', { name:'model' }));
  const requirement = find(form, node => node.name === 'textarea' && node.attribs.name === 'details');
  if (requirement) DomUtils.prepend(requirement.parent, model);
  else DomUtils.appendChild(form, model);
}

function quoteLink(id, model, from, cssClass, { copy, getRoute }) {
  const href = getRoute('contact', from).href + russianInquiryQuery(id, model);
  return element('a', {href, class:cssClass}, `${copy.quote} ${model}`);
}

function addProductInquiry(doc, id, from, context) {
  const inquiry = find(doc, node => node.attribs.id === 'inquiry');
  if (!inquiry) throw new Error(`Missing product inquiry section: ${id}`);
  inquiry.attribs['data-model-inquiry'] = '';
  const actions = find(inquiry, node => node.attribs.class?.split(/\s+/u).includes('pdp-actions')) || inquiry;
  for (const code of russianProduct.get(id).modelCodes) {
    const button = quoteLink(id, code, from, 'pdp-btn', context);
    if (!find(actions, node => node.attribs.href === button.attribs.href)) DomUtils.appendChild(actions, button);
  }
}

function linkCouplingConfiguration(doc, id, from, context) {
  const { copy, getRoute } = context;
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
  if (!card) throw new Error('Localized hose coupling collection is missing RHC-010 / RHC-011.');
  // The English card promotes the Russian detail page. The localized row below
  // already links to the current language's detail page and model-specific inquiries.
  if (context.language !== 'ru') {
    const promotion = find(card, node => node.name === 'a' && node.attribs.lang === 'ru');
    if (promotion) DomUtils.removeElement(promotion);
  }
  if (find(card, node => node.attribs[copy.marker] !== undefined)) return;
  const row = element('div', {class:'pdp-actions',[copy.marker]:''});
  DomUtils.appendChild(row, element('a', {href:dedicated.href, class:'pdp-btn'}, copy.details));
  for (const code of russianProduct.get(couplingId).modelCodes) {
    DomUtils.appendChild(row, quoteLink(couplingId, code, from, 'pdp-btn pdp-btn--ghost', context));
  }
  DomUtils.appendChild(card, row);
}

export function addLocalizedModelLinks(doc, routeId, from, language, translate) {
  const context = { language, copy: labels[language], translate, getRoute: (id, path) => resolveSiteRoute(id, language, path) };
  if (routeId === 'contact') return addProductPicker(doc, from, context);
  if (russianProduct.has(routeId) && routeId !== couplingId) addProductInquiry(doc, routeId, from, context);
  linkCouplingConfiguration(doc, routeId, from, context);
}
