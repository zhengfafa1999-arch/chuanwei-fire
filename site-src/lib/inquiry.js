// Build-time inquiry drafts. Opening a link never sends a message.
const draftStrings = {
  fr: {
    subject: "Demande de devis pour", listingGreeting: "Bonjour, je souhaite obtenir un devis pour les produits suivants.",
    name: "Nom / entreprise", category: "Catégorie de produits", page: "Page",
    listingDetails: "Modèle / dimensions / raccordement / quantité / lieu de livraison (si connus) :",
    greeting: "Bonjour, je souhaite obtenir un devis pour ce produit.", product: "Produit",
    productPage: "Page du produit", details: "Dimensions / quantité / lieu de livraison / exigences :"
  },
  es: {
    subject: "Solicitud de cotización:", listingGreeting: "Hola, me gustaría solicitar una cotización para los siguientes productos.",
    name: "Nombre / empresa", category: "Categoría de productos", page: "Página",
    listingDetails: "Modelo / tamaño / conexión / cantidad / destino (si se conocen):",
    greeting: "Hola, me gustaría solicitar una cotización para este producto.", product: "Producto",
    productPage: "Página del producto", details: "Tamaño / cantidad / destino / requisitos:"
  },
  tr: {
    subject: "Fiyat teklifi talebi:", listingGreeting: "Merhaba, aşağıdaki ürünler hakkında bilgi almak istiyorum.",
    name: "Ad / Firma", category: "Ürün kategorisi", page: "Sayfa",
    listingDetails: "Model / ölçü / bağlantı / miktar / teslimat yeri (biliniyorsa):",
    greeting: "Merhaba, bu ürün hakkında bilgi almak istiyorum.", product: "Ürün",
    productPage: "Ürün sayfası", details: "Ölçü / miktar / teslimat yeri / gereksinimler:"
  },
  ms: {
    subject: "Permintaan sebut harga:", listingGreeting: "Salam, saya ingin bertanya tentang produk berikut.",
    name: "Nama / syarikat", category: "Kategori produk", page: "Halaman",
    listingDetails: "Model / saiz / sambungan / kuantiti / destinasi (jika tersedia):",
    greeting: "Salam, saya ingin bertanya tentang produk ini.", product: "Produk",
    productPage: "Halaman produk", details: "Saiz / kuantiti / destinasi / keperluan:"
  },
  vi: {
    subject: "Yêu cầu báo giá:", listingGreeting: "Xin chào, tôi muốn hỏi về các sản phẩm sau.",
    name: "Tên / Công ty", category: "Danh mục sản phẩm", page: "Trang",
    listingDetails: "Mẫu / kích thước / kiểu kết nối / số lượng / nơi giao hàng (nếu có):",
    greeting: "Xin chào, tôi muốn hỏi về sản phẩm này.", product: "Sản phẩm",
    productPage: "Trang sản phẩm", details: "Kích thước / số lượng / nơi giao hàng / yêu cầu:"
  },
  th: {
    subject: "ขอใบเสนอราคา:", listingGreeting: "สวัสดี ขอสอบถามเกี่ยวกับสินค้าต่อไปนี้",
    name: "ชื่อ / บริษัท", category: "หมวดสินค้า", page: "หน้าเว็บ",
    listingDetails: "รุ่น / ขนาด / ข้อต่อ / จำนวน / ปลายทางจัดส่ง (หากทราบ):",
    greeting: "สวัสดี ขอสอบถามเกี่ยวกับสินค้านี้", product: "สินค้า",
    productPage: "หน้าสินค้า", details: "ขนาด / จำนวน / ปลายทางจัดส่ง / ความต้องการ:"
  },
  id: {
    subject: "Permintaan penawaran:", listingGreeting: "Halo, saya ingin meminta penawaran untuk produk berikut.",
    name: "Nama / perusahaan", category: "Kategori produk", page: "Halaman",
    listingDetails: "Model / ukuran / sambungan / jumlah / tujuan pengiriman (jika diketahui):",
    greeting: "Halo, saya ingin meminta penawaran untuk produk ini.", product: "Produk",
    productPage: "Halaman produk", details: "Ukuran / jumlah / tujuan pengiriman / kebutuhan:"
  },
  en: {
    subject: "Product inquiry:", listingGreeting: "Hello, I would like to inquire about these products.",
    name: "Name / company", category: "Product category", page: "Page",
    listingDetails: "Model / size / connection / quantity / destination (when available):",
    greeting: "Hello, I would like to inquire about this product.", product: "Product",
    productPage: "Product page", details: "Size / quantity / destination / requirements:"
  },
  ar: {
    subject: "استفسار عن", listingGreeting: "مرحباً، أود الاستفسار عن المنتجات التالية.",
    name: "الاسم / الشركة", category: "فئة المنتج", page: "الصفحة",
    listingDetails: "الموديل / المقاس / التوصيل / الكمية / الوجهة (عند توفرها):",
    greeting: "مرحباً، أود الاستفسار عن المنتج التالي.", product: "المنتج",
    productPage: "صفحة المنتج", details: "المقاس / الكمية / الوجهة / المتطلبات:"
  },
  ru: {
    subject: "Запрос цены:", listingGreeting: "Здравствуйте! Просим сообщить цены на следующие изделия.",
    name: "Имя / компания", category: "Категория продукции", page: "Страница",
    listingDetails: "Модель, размер, соединение, количество и место доставки (если известны):",
    greeting: "Здравствуйте! Просим сообщить цену на следующее изделие.", product: "Изделие",
    productPage: "Страница изделия", details: "Размер, количество, место доставки и требования:"
  }
};

export function russianInquiryQuery(routeId, model = "") {
  const query = new URLSearchParams({ product: routeId });
  if (model) query.set("model", model);
  return `?${query}#inquiry`;
}

export function listingInquiryDrafts(name, url, locale = "en") {
  const copy = draftStrings[locale] || draftStrings.en;
  const subject = `${copy.subject} ${name}`;
  const body = [
    copy.listingGreeting, "", `${copy.name}:`, `${copy.category}: ${name}`,
    `${copy.page}: ${url}`, "", copy.listingDetails
  ].join("\n");
  return {
    emailHref: `mailto:zhengcolin1@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    whatsappHref: `https://wa.me/8617326528368?text=${encodeURIComponent(body)}`
  };
}

export function productEmailDraft(name, url, locale = "en", address = "zhengcolin1@gmail.com") {
  const copy = draftStrings[locale] || draftStrings.en;
  const subject = `${copy.subject} ${name}`;
  const body = [
    copy.greeting, "", `${copy.product}: ${name}`, `${copy.productPage}: ${url}`, "", copy.details
  ].join("\n");
  return `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function withInquiryDrafts(value, name, url, locale) {
  if (typeof value === "string") {
    if (!value.startsWith("mailto:")) return value;
    return productEmailDraft(name, url, locale, value.slice(7).split("?")[0]);
  }
  if (Array.isArray(value)) return value.map(item => withInquiryDrafts(item, name, url, locale));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withInquiryDrafts(item, name, url, locale)]));
  return value;
}
