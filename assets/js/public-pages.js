(function () {
  "use strict";
  const pageLanguage = document.body.dataset.siteLanguage;
  document.querySelectorAll("[data-catalog-request]").forEach((link) => {
    const messages = {
      tr: "Merhaba, güncel CHUANWEI FIRE ürün kataloğunu rica ediyorum. Mevcut ürün grupları ve ilgilendiğim modele ait teknik belgeler hakkında bilgi verebilir misiniz?",
      ms: "Salam, sila hantar katalog produk CHUANWEI FIRE yang terkini. Mohon maklumat tentang kumpulan produk yang tersedia dan dokumen teknikal bagi model yang saya perlukan.",
      vi: "Xin chào, vui lòng gửi cho tôi danh mục sản phẩm mới nhất của CHUANWEI FIRE cùng thông tin về các nhóm sản phẩm hiện có và tài liệu kỹ thuật cho mẫu tôi cần.",
      id: "Halo, mohon kirimkan katalog produk CHUANWEI FIRE terbaru. Mohon informasikan kelompok produk yang tersedia dan dokumen teknis untuk model yang saya perlukan.",
      th: "สวัสดี ขอแค็ตตาล็อกสินค้าฉบับล่าสุดของ CHUANWEI FIRE กรุณาแจ้งกลุ่มสินค้าที่มีจำหน่ายและเอกสารทางเทคนิคสำหรับรุ่นที่ต้องการ",
      ar: "مرحباً، أرجو إرسال أحدث كتالوج منتجات CHUANWEI FIRE. يرجى توضيح فئات المنتجات المتاحة والملفات الفنية المرتبطة بالموديلات المطلوبة.",
      ru: "Здравствуйте! Пришлите, пожалуйста, актуальный каталог CHUANWEI FIRE. Подскажите, какие серии доступны и какую техническую документацию можно получить для интересующих нас моделей.",
      en: "Hello, please send the current CHUANWEI FIRE product catalog. Please confirm the available product families and model-specific technical files."
    };
    const message = messages[pageLanguage] || messages.en;
    link.href = `https://wa.me/8617326528368?text=${encodeURIComponent(message)}`;
  });
})();
