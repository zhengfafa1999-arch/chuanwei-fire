import { SITE_ORIGIN, SITE_ROUTES, assetPrefixFor, resolveSiteRoute } from './siteRoutes.js';
import { createSiteNavigation } from './navigation.js';
import { createSeoMetadata } from './seo.js';
import { indonesianCoupling } from '../lib/indonesian-coupling.js';
import { thaiCoupling } from '../lib/thai-coupling.js';
import { vietnameseCoupling } from '../lib/vietnamese-coupling.js';
import { malayCoupling } from '../lib/malay-coupling.js';
import { turkishCoupling } from '../lib/turkish-coupling.js';
import { spanishCoupling, frenchCoupling } from '../lib/localized-gost-coupling.js';
import { russianProducts } from '../lib/russian-products.js';

// The English catalog groups these GOST models on a larger page. Keep their
// existing Russian detail URL in addition to the full Russian catalog counterpart.
const product = russianProducts.find(item => item.routeId === 'product:gost-fire-hose-coupling');
const copy = {
  es: {
    skip: 'Saltar al contenido', quote: 'Solicitar cotización de', choose: 'Seleccionar modelo',
    specs: 'Especificaciones técnicas', sizes: 'Modelos y medidas', inquiry: 'Datos para la cotización',
    prepare: 'Preparar solicitud de cotización', chooseQuote: 'Seleccione un modelo para solicitar una cotización'
  },
  fr: {
    skip: 'Aller au contenu', quote: 'Demander un devis pour', choose: 'Choisir un modèle',
    specs: 'Caractéristiques techniques', sizes: 'Modèles et dimensions', inquiry: 'Informations nécessaires au devis',
    prepare: 'Préparer une demande de devis', chooseQuote: 'Choisissez un modèle pour demander un devis'
  },
  tr: {
    skip: 'İçeriğe geç', quote: 'Teklif isteyin —', choose: 'Model seçin',
    specs: 'Teknik özellikler', sizes: 'Modeller ve ölçüler', inquiry: 'Teklif için gerekli bilgiler',
    prepare: 'Teklif talebi hazırla', chooseQuote: 'Teklif için model seçin'
  },
  ms: {
    skip: 'Langkau ke kandungan', quote: 'Minta sebut harga untuk', choose: 'Pilih model',
    specs: 'Spesifikasi teknikal', sizes: 'Model dan saiz', inquiry: 'Maklumat untuk sebut harga',
    prepare: 'Sediakan permintaan sebut harga', chooseQuote: 'Pilih model untuk sebut harga'
  },
  vi: {
    skip: 'Chuyển đến nội dung', quote: 'Yêu cầu báo giá cho', choose: 'Chọn mẫu',
    specs: 'Thông số kỹ thuật', sizes: 'Mẫu và kích thước', inquiry: 'Thông tin cần cung cấp để báo giá',
    prepare: 'Soạn yêu cầu báo giá', chooseQuote: 'Chọn mẫu để yêu cầu báo giá'
  },
  th: {
    skip: 'ข้ามไปยังเนื้อหา', quote: 'ขอใบเสนอราคาสำหรับ', choose: 'เลือกรุ่น',
    specs: 'ข้อมูลจำเพาะทางเทคนิค', sizes: 'รุ่นและขนาด', inquiry: 'ข้อมูลสำหรับขอใบเสนอราคา',
    prepare: 'เตรียมคำขอใบเสนอราคา', chooseQuote: 'เลือกรุ่นเพื่อขอใบเสนอราคา'
  },
  ru: {
    skip: 'Перейти к содержанию', quote: 'Запросить цену на', choose: 'Выбрать модель',
    specs: 'Технические характеристики', sizes: 'Модели и размеры', inquiry: 'Что указать в запросе',
    prepare: 'Подготовить запрос', chooseQuote: 'Выбрать модель для запроса'
  },
  id: {
    skip: 'Langsung ke konten', quote: 'Minta penawaran untuk', choose: 'Pilih model',
    specs: 'Spesifikasi teknis', sizes: 'Model dan ukuran', inquiry: 'Informasi untuk permintaan penawaran',
    prepare: 'Siapkan permintaan penawaran', chooseQuote: 'Pilih model untuk penawaran'
  }
};
export default Object.entries({ ru: product, id: indonesianCoupling, th: thaiCoupling, vi: vietnameseCoupling, ms: malayCoupling, tr: turkishCoupling, es: spanishCoupling, fr: frenchCoupling }).map(([language, product]) => {
  const { routeId, title, description, image } = product;
  const outputPath = SITE_ROUTES[routeId].locales[language].outputPath;
  return {
    language, copy: copy[language], routeId, product, outputPath,
    assetPrefix: assetPrefixFor(outputPath),
    contactHref: resolveSiteRoute('contact', language, outputPath).href,
    seo: createSeoMetadata(routeId, language, {
      title: title + ' | CHUANWEI FIRE', description, image: new URL(image, SITE_ORIGIN).href
    }),
    navigation: createSiteNavigation(routeId, language, outputPath)
  };
});
