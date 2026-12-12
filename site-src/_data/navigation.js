import { SITE_ROUTES, assetPrefixFor, resolveSiteRoute } from "./siteRoutes.js";
import { flatProducts, productSuffix } from './productDirectory.js';
import { PRODUCT_BROWSE_GROUPS } from './productBrowseGroups.js';
import russianNames from '../content/ru/navigation-text.json' with { type: 'json' };
import indonesianNames from '../content/id/navigation-text.json' with { type: 'json' };
import thaiNames from '../content/th/navigation-text.json' with { type: 'json' };
import vietnameseNames from '../content/vi/navigation-text.json' with { type: 'json' };
import malayNames from '../content/ms/navigation-text.json' with { type: 'json' };
import turkishNames from '../content/tr/navigation-text.json' with { type: 'json' };

const PRIMARY_ROUTE_IDS = ["home", "products", "about", "downloads", "contact"];
const LANGUAGE_LABELS = { en: "EN", zh: "中", ar: "العربية", ru: "Русский", id: "ID", th: "ไทย", vi: "VI", ms: "MS", tr: "TR" };
const LANGUAGE_NAMES = { en: "English", zh: "中文", ar: "العربية", ru: "Русский", id: "Bahasa Indonesia", th: "ภาษาไทย", vi: "Tiếng Việt", ms: "Bahasa Melayu", tr: "Türkçe" };

const COPY = {
  tr: {
    brandTagline: "Yangından korunma ekipmanları üreticisi",
    menu: "Ana menüyü aç",
    primaryLabel: "Ana menü",
    languageLabel: "Dil seçimi",
    quote: "Teklif isteyin",
    nav: { home: "Ana sayfa", products: "Ürünler", about: "Hakkımızda", downloads: "Katalog ve belgeler", contact: "İletişim" },
    fallback: "bu modeli katalogda görüntüle",
    backToCategory: "Ürün kategorisine dön",
    productDirectory: "Ürün kataloğu",
    viewCategory: "Kategoriyi görüntüle",
    companyWebsite: "Şirketin web sitesi"
  },
  ms: {
    brandTagline: "Pengeluar peralatan perlindungan kebakaran",
    menu: "Buka menu utama",
    primaryLabel: "Navigasi utama",
    languageLabel: "Pilih bahasa",
    quote: "Minta sebut harga",
    nav: { home: "Laman utama", products: "Produk", about: "Tentang kami", downloads: "Katalog dan dokumen", contact: "Hubungi kami" },
    fallback: "lihat model ini dalam katalog",
    backToCategory: "Kembali ke kategori produk",
    productDirectory: "Direktori produk",
    viewCategory: "Lihat kategori",
    companyWebsite: "Laman web syarikat"
  },
  vi: {
    brandTagline: "Nhà sản xuất thiết bị phòng cháy chữa cháy",
    menu: "Mở menu chính",
    primaryLabel: "Điều hướng chính",
    languageLabel: "Chọn ngôn ngữ",
    quote: "Yêu cầu báo giá",
    nav: { home: "Trang chủ", products: "Sản phẩm", about: "Giới thiệu", downloads: "Danh mục và tài liệu", contact: "Liên hệ" },
    fallback: "xem mẫu này trong danh mục",
    backToCategory: "Quay lại nhóm sản phẩm",
    productDirectory: "Danh mục sản phẩm",
    viewCategory: "Xem nhóm sản phẩm",
    companyWebsite: "Trang web công ty"
  },
  th: {
    brandTagline: "ผู้ผลิตอุปกรณ์ป้องกันอัคคีภัย",
    menu: "เปิดเมนูหลัก",
    primaryLabel: "เมนูหลัก",
    languageLabel: "เลือกภาษา",
    quote: "ขอใบเสนอราคา",
    nav: { home: "หน้าแรก", products: "สินค้า", about: "เกี่ยวกับเรา", downloads: "แค็ตตาล็อกและเอกสาร", contact: "ติดต่อเรา" },
    fallback: "ดูรุ่นนี้ในแค็ตตาล็อก",
    backToCategory: "กลับไปยังหมวดสินค้า",
    productDirectory: "แค็ตตาล็อกสินค้า",
    viewCategory: "ดูหมวดสินค้า",
    companyWebsite: "เว็บไซต์บริษัท"
  },
  id: {
    brandTagline: "Produsen peralatan proteksi kebakaran",
    menu: "Buka menu utama",
    primaryLabel: "Navigasi utama",
    languageLabel: "Pilih bahasa",
    quote: "Minta penawaran",
    nav: { home: "Beranda", products: "Produk", about: "Tentang Kami", downloads: "Katalog dan Dokumen", contact: "Kontak" },
    fallback: "buka model ini di katalog",
    backToCategory: "Kembali ke kategori produk",
    productDirectory: "Katalog produk",
    viewCategory: "Lihat kategori",
    companyWebsite: "Situs perusahaan"
  },
  en: {
    brandTagline: "Fire protection equipment manufacturer",
    menu: "Open main navigation",
    primaryLabel: "Main navigation",
    languageLabel: "Language selector",
    quote: "Request a quote",
    nav: { home: "Home", products: "Products", about: "About", downloads: "Catalog & Files", contact: "Contact" },
    fallback: "Product page not translated; opens the matching category",
    backToCategory: "Back to product category",
    productDirectory: "Product directory",
    viewCategory: "View category",
    companyWebsite: "Company website"
  },
  zh: {
    brandTagline: "消防设备制造商",
    menu: "打开主导航",
    primaryLabel: "主导航",
    languageLabel: "语言选择",
    quote: "获取报价",
    nav: { home: "首页", products: "产品", about: "关于我们", downloads: "目录与文件", contact: "联系我们" },
    fallback: "该页面尚未翻译，将打开对应产品分类",
    backToCategory: "返回产品分类",
    productDirectory: "产品总目录",
    viewCategory: "查看分类",
    companyWebsite: "公司网站"
  },
  ar: {
    brandTagline: "تصنيع معدات مكافحة الحريق",
    menu: "فتح القائمة الرئيسية",
    primaryLabel: "التنقل الرئيسي",
    languageLabel: "اختيار اللغة",
    quote: "اطلب عرض سعر",
    nav: { home: "الرئيسية", products: "المنتجات", about: "عن الشركة", downloads: "الكتالوج والملفات", contact: "تواصل معنا" },
    fallback: "صفحة المنتج غير مترجمة؛ يفتح قسم المنتجات المطابق",
    backToCategory: "العودة إلى فئة المنتج",
    productDirectory: "دليل المنتجات",
    viewCategory: "عرض الفئة",
    companyWebsite: "موقع الشركة"
  },
  ru: {
    brandTagline: "Производитель пожарного оборудования",
    menu: "Открыть меню",
    primaryLabel: "Основная навигация",
    languageLabel: "Выбор языка",
    quote: "Запросить цену",
    nav: { home: "Главная", products: "Каталог", about: "О компании", downloads: "Документы", contact: "Контакты" },
    fallback: "открыть эту модель в каталоге",
    backToCategory: "В раздел каталога",
    productDirectory: "Каталог продукции",
    viewCategory: "Перейти в раздел",
    companyWebsite: "Главная"
  }
};

function routeLocale(routeId, locale) {
  return SITE_ROUTES[routeId].locales[locale] ? locale : "en";
}

function menuName(name, locale) {
  const dictionary = { ru: russianNames, id: indonesianNames, th: thaiNames, vi: vietnameseNames, ms: malayNames, tr: turkishNames }[locale];
  if (!dictionary) return name[locale] || name.en;
  const translated = name[locale] || dictionary[name.en];
  if (!translated) throw new Error(`Missing ${locale} navigation name: ${name.en}`);
  return translated;
}

// A configuration in the English catalog can have a dedicated localized page.
const configurationRoutes = new Map(Object.entries(SITE_ROUTES)
  .filter(([, route]) => route.locales.en?.status === 'fallback' && route.locales.en.fragment)
  .map(([id, route]) => [route.locales.en.outputPath + '#' + route.locales.en.fragment, id]));

function productMenuHref(product, family, locale, from) {
  if (product.inquiry) return resolveSiteRoute(family.routeId, routeLocale(family.routeId, locale), from).href + '#series-' + product.seriesId;
  if (product.anchor) {
    const key = SITE_ROUTES[product.routeId].locales.en.outputPath + '#' + product.anchor;
    const modelRoute = configurationRoutes.get(key);
    if (SITE_ROUTES[modelRoute]?.locales[locale]?.status === 'published') return resolveSiteRoute(modelRoute, locale, from).href;
  }
  return resolveSiteRoute(product.routeId, routeLocale(product.routeId, locale), from).href + productSuffix(product);
}

function isPrimaryCurrent(routeId, primaryRouteId) {
  if (routeId === primaryRouteId) return true;
  return primaryRouteId === "products" && ["category", "product"].includes(SITE_ROUTES[routeId].kind);
}

export function createSiteNavigation(routeId, locale, outputPath) {
  const definition = SITE_ROUTES[routeId];
  if (!definition) throw new Error(`Cannot create navigation for unknown route '${routeId}'.`);
  const copy = COPY[locale] ?? COPY.en;
  const primaryItems = PRIMARY_ROUTE_IDS.map((primaryRouteId) => {
    const targetLocale = routeLocale(primaryRouteId, locale);
    return {
      id: primaryRouteId,
      label: copy.nav[primaryRouteId],
      href: resolveSiteRoute(primaryRouteId, targetLocale, outputPath).href,
      current: isPrimaryCurrent(routeId, primaryRouteId),
      languageStatus: targetLocale === locale ? "localized" : "fallback"
    };
  });
  const languageItems = Object.keys(LANGUAGE_LABELS)
    .filter((language) => definition.locales[language])
    .map((language) => {
      const target = definition.locales[language];
      return {
        language,
        lang: language === "zh" ? "zh-CN" : language,
        dir: language === "ar" ? "rtl" : "ltr",
        label: LANGUAGE_LABELS[language],
        name: LANGUAGE_NAMES[language],
        href: resolveSiteRoute(routeId, language, outputPath).href,
        status: target.status,
        current: language === locale,
        title: target.status === "fallback" ? `${LANGUAGE_NAMES[language]} — ${copy.fallback}` : LANGUAGE_NAMES[language]
      };
    });
  return {
    routeId,
    locale,
    kind: definition.kind,
    assetPrefix: assetPrefixFor(outputPath),
    brandTagline: copy.brandTagline,
    menu: copy.menu,
    primaryLabel: copy.primaryLabel,
    languageLabel: copy.languageLabel,
    quote: copy.quote,
    primaryItems,
    productGroups: PRODUCT_BROWSE_GROUPS.map(group => {
      const sections = group.families.map(family => ({
        id: family.id,
        name: menuName(family.name, locale),
        href: resolveSiteRoute(family.routeId, routeLocale(family.routeId, locale), outputPath).href,
        products: flatProducts(family).map(product => ({
          name: menuName(product.name, locale),
          href: productMenuHref(product, family, locale, outputPath)
        }))
      }));
      return {
        id: group.id,
        name: menuName(group.name, locale),
        href: sections.length > 1
          ? `${resolveSiteRoute('products', routeLocale('products', locale), outputPath).href}?category=${group.id}`
          : sections[0].href,
        products: sections.flatMap(section => section.products),
        sections: sections.length > 1 ? sections : []
      };
    }),
    languageItems,
    homeHref: primaryItems.find((item) => item.id === "home").href,
    productsHref: primaryItems.find((item) => item.id === "products").href,
    categoryHref: definition.category ? resolveSiteRoute(definition.category, routeLocale(definition.category, locale), outputPath).href : null,
    labels: {
      backToCategory: copy.backToCategory,
      productDirectory: copy.productDirectory,
      viewCategory: copy.viewCategory,
      companyWebsite: copy.companyWebsite
    }
  };
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderSiteHeader(navigation) {
  const primaryItems = navigation.primaryItems.map((item) => {
    const link = `<a href="${escapeHtml(item.href)}" data-site-nav-item="${item.id}"${item.current ? ' aria-current="page"' : ""}>${escapeHtml(item.label)}</a>`;
    if (item.id !== 'products' || !navigation.productGroups.length) return link;
    const productLinks = products => products.map(product => `<a href="${escapeHtml(product.href)}">${escapeHtml(product.name)}</a>`).join('');
    const groups = navigation.productGroups.map(group => {
      const content = group.sections.length
        ? group.sections.map(section => `<section class="global-product-subcategory" data-product-subcategory="${escapeHtml(section.id)}"><h3><a class="global-product-subcategory-link" href="${escapeHtml(section.href)}">${escapeHtml(section.name)} →</a></h3>${productLinks(section.products)}</section>`).join('')
        : productLinks(group.products);
      return `<details class="global-product-group" name="product-categories" data-product-browse-group="${escapeHtml(group.id)}"><summary>${escapeHtml(group.name)}</summary><a class="global-product-category" href="${escapeHtml(group.href)}">${escapeHtml(navigation.labels.viewCategory)} →</a>${content}</details>`;
    }).join('');
    return `<div class="global-products">${link}<details class="global-product-menu"><summary aria-label="${escapeHtml(item.label)}">▾</summary><div class="global-product-panel"><a class="global-product-all" href="${escapeHtml(item.href)}">${escapeHtml(navigation.labels.productDirectory)} →</a><div class="global-product-groups">${groups}</div></div></details></div>`;
  }).join("\n");
  const languageItems = navigation.languageItems.map((item) => `      <a href="${escapeHtml(item.href)}" lang="${item.lang}" dir="${item.dir}" data-site-language-choice="${item.language}" data-language-status="${item.status}" title="${escapeHtml(item.title)}"${item.current ? ' aria-current="true"' : ""}>${escapeHtml(item.label)}</a>`).join("\n");
  const quote = navigation.kind === "product" ? `\n    <a class="global-header__quote" href="#inquiry">${escapeHtml(navigation.quote)}</a>` : "";
  return `<header class="global-header" data-global-header>
  <div class="global-header__inner">
    <a class="global-brand" href="${escapeHtml(navigation.homeHref)}" aria-label="CHUANWEI FIRE — ${escapeHtml(navigation.primaryItems[0].label)}"><img src="${escapeHtml(navigation.assetPrefix)}apple-touch-icon.png" alt="CHUANWEI FIRE" width="40" height="40"><span><strong>CHUANWEI FIRE</strong><small>${escapeHtml(navigation.brandTagline)}</small></span></a>
    <button class="global-menu" type="button" data-nav-toggle aria-expanded="false" aria-controls="site-primary-navigation" aria-label="${escapeHtml(navigation.menu)}">☰</button>
    <nav class="global-nav" id="site-primary-navigation" data-site-nav aria-label="${escapeHtml(navigation.primaryLabel)}">
${primaryItems}
    </nav>
    <div class="global-languages" aria-label="${escapeHtml(navigation.languageLabel)}">
${languageItems}
    </div>${quote}
  </div>
</header>`;
}

export function renderProductFooter(navigation) {
  if (!navigation.categoryHref) throw new Error(`Product route '${navigation.routeId}' has no category return link.`);
  return `<footer class="pdp-footer" data-global-product-footer><div class="pdp-container pdp-footer__in"><span>© 2026 CHUANWEI FIRE</span><span><a href="${escapeHtml(navigation.categoryHref)}">${escapeHtml(navigation.labels.backToCategory)}</a> · <a href="${escapeHtml(navigation.productsHref)}">${escapeHtml(navigation.labels.productDirectory)}</a> · <a href="${escapeHtml(navigation.homeHref)}">${escapeHtml(navigation.labels.companyWebsite)}</a></span></div></footer>`;
}
