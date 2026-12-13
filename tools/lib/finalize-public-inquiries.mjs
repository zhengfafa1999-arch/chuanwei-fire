import fs from 'node:fs';
import { parseDocument, DomUtils } from 'htmlparser2';
import { SITE_ROUTES, resolveSiteRoute } from '../../site-src/_data/siteRoutes.js';
import { addLocalizedModelLinks } from './russian-model-links.mjs';
import { localizeDraftHref } from './russian-drafts.mjs';
import { arabicDraftCopy } from './arabic-draft-copy.mjs';

const catalogRequests = {
  es: "Hola, ¿podrían enviarme el catálogo actualizado de CHUANWEI FIRE e indicarme qué familias de productos y documentos técnicos están disponibles para el modelo que me interesa?",
  fr: "Bonjour, merci de m’envoyer le dernier catalogue CHUANWEI FIRE. Pouvez-vous préciser les familles de produits disponibles et les documents techniques proposés pour le modèle qui m’intéresse ?",
  tr: "Merhaba, güncel CHUANWEI FIRE ürün kataloğunu rica ediyorum. Mevcut ürün grupları ve ilgilendiğim modele ait teknik belgeler hakkında bilgi verebilir misiniz?",
  ms: "Salam, sila hantar katalog produk CHUANWEI FIRE yang terkini. Mohon maklumat tentang kumpulan produk yang tersedia dan dokumen teknikal bagi model yang saya perlukan.",
  vi: "Xin chào, vui lòng gửi cho tôi danh mục sản phẩm mới nhất của CHUANWEI FIRE cùng thông tin về các nhóm sản phẩm hiện có và tài liệu kỹ thuật cho mẫu tôi cần.",
  id: "Halo, mohon kirimkan katalog produk CHUANWEI FIRE terbaru. Mohon informasikan kelompok produk yang tersedia dan dokumen teknis untuk model yang saya perlukan.",
  th: "สวัสดี ขอแค็ตตาล็อกสินค้าฉบับล่าสุดของ CHUANWEI FIRE กรุณาแจ้งกลุ่มสินค้าที่มีจำหน่ายและเอกสารทางเทคนิคสำหรับรุ่นที่ต้องการ",
  ar: "مرحباً، أرجو إرسال أحدث كتالوج منتجات CHUANWEI FIRE. يرجى توضيح فئات المنتجات المتاحة والملفات الفنية المرتبطة بالموديلات المطلوبة.",
  ru: "Здравствуйте! Пришлите, пожалуйста, актуальный каталог CHUANWEI FIRE. Подскажите, какие серии доступны и какую техническую документацию можно получить для интересующих нас моделей.",
  en: "Hello, please send the current CHUANWEI FIRE product catalog. Please confirm the available product families and model-specific technical files."
};

function contactForm(html, language, path) {
  const form = /<form\b[^>]*\bdata-inquiry-form\b[^>]*>[\s\S]*?<\/form>/u;
  if (!form.test(html)) throw new Error('Missing inquiry form on ' + path);
  return html.replace(form, source => {
    if (source.includes('data-product-prefill')) return source;
    const doc = parseDocument(source);
    addLocalizedModelLinks(doc, 'contact', path, language, text => text);
    return DomUtils.getOuterHTML(doc, { decodeEntities: true })
      .replace(/&#x([a-f0-9]+);/gi, (entity, hex) => parseInt(hex, 16) > 126 ? String.fromCodePoint(parseInt(hex, 16)) : entity);
  });
}

function catalogLinks(html, language) {
  const message = catalogRequests[language];
  if (!message) throw new Error('Missing catalog request for ' + language);
  const href = 'https://wa.me/8617326528368?text=' + encodeURIComponent(message);
  return html.replace(/<a\b[^>]*(?:\bdata-catalog-request\b|class="social-float")[^>]*>/gu,
    tag => tag.replace(/href="[^"]*"/u, () => 'href="' + href + '"'));
}

function arabicProductLinks(html, routeId, path) {
  const heading = parseDocument(html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/u)?.[0] || '');
  const title = DomUtils.textContent(heading).trim().replace(/\s+/gu, ' ');
  const page = resolveSiteRoute(routeId, 'ar', path).canonical;
  return html.replace(/<a\b[^>]*href="(https:\/\/wa\.me\/[^"]+)"[^>]*>/gu, (tag, href) => {
    if (tag.includes('social-float__item--whatsapp')) return tag;
    const message = new URL(href).searchParams.get('text');
    if (!message?.startsWith('Hello,')) return tag;
    const product = message.split(/\.(?:\s+|$)/u, 1)[0].replaceAll('&amp;', '&')
      .replace(/^Hello, (?:I am interested in |I need a quotation for |I need )(?:your |the |an? )?/iu, '');
    const translated = new URL(localizeDraftHref(href, {
      routeId, copy: arabicDraftCopy,
      translate(text) {
        if (title && text === product) return title;
        throw new Error('Missing Arabic inquiry phrase on ' + path + ': ' + text);
      }
    }));
    const body = translated.searchParams.get('text');
    if (!body.includes(page)) translated.searchParams.set('text', body + '\nصفحة المنتج: ' + page);
    return tag.replace(href, () => translated.href.replace(/\+/gu, '%20'));
  });
}

function productLinks(html, path) {
  if (!html.includes('social-float__item--whatsapp')) return html;
  // Use the page's primary CTA. Never copy a variant from a table or the first model row.
  const inquiry = html.match(/<section\b[^>]*\bid="inquiry"[^>]*>[\s\S]*?<\/section>/u)?.[0];
  const href = inquiry?.match(/<a\b[^>]*href="(https:\/\/wa\.me\/[^"]+)"/u)?.[1];
  if (!href || !new URL(href).searchParams.get('text')) throw new Error('Missing product WhatsApp draft on ' + path);
  return html.replace(/<a\b[^>]*\bsocial-float__item--whatsapp\b[^>]*>/gu,
    tag => tag.replace(/href="[^"]*"/u, () => 'href="' + href + '"'));
}

export function finalizeInquiryPage(html, routeId, language) {
  const route = SITE_ROUTES[routeId];
  const path = route.locales[language].outputPath;
  if (routeId === 'contact') return contactForm(html, language, path);
  if (routeId === 'downloads') return catalogLinks(html, language);
  if (route.kind === 'product') {
    if (language === 'ar') html = arabicProductLinks(html, routeId, path);
    return productLinks(html, path);
  }
  return html;
}

// After generating every locale, so that catalog labels, drafts and canonical URLs are final.
export function finalizePublicInquiries() {
  for (const [id, route] of Object.entries(SITE_ROUTES)) {
    if (!['contact', 'downloads'].includes(id) && route.kind !== 'product') continue;
    for (const [language, { outputPath, status }] of Object.entries(route.locales)) {
      if (status !== 'published') continue;
      const original = fs.readFileSync(outputPath, 'utf8');
      const result = finalizeInquiryPage(original, id, language);
      if (result !== original) fs.writeFileSync(outputPath, result);
    }
  }
}
