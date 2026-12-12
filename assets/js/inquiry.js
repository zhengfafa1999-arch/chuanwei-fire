(function () {
  "use strict";
  if (document.documentElement.dataset.inquiryReady) return;
  document.documentElement.dataset.inquiryReady = "true";
  const language = document.body.dataset.siteLanguage || document.documentElement.lang;
  const strings = {
    tr: {
      greeting: "Merhaba, aşağıdaki yangın koruma ekipmanları için fiyat teklifi almak istiyorum.",
      name: "Ad / Firma", destination: "Teslimat yeri", product: "Ürün",
      model: "Model / Ürün kodu", quantity: "Tahmini miktar", details: "Gereksinimler",
      requiredFields: { name: "Lütfen adınızı veya firma adını girin.", product: "Lütfen bir ürün veya ürün grubu seçin." },
      optional: "Daha sonra belirtilecek", subject: "Fiyat teklifi talebi", page: "Ürün sayfası",
      email: "E-posta taslağını aç", copy: "Kopyalanacak talep metni", draft: "Teklif talebi taslağı",
      note: "Mesajınızı WhatsApp veya e-posta uygulamanızda kontrol edip gönderin. Uygulama açılmazsa aşağıdaki metni kopyalayıp zhengcolin1@gmail.com adresine gönderin."
    },
    ms: {
      greeting: "Salam, saya ingin meminta sebut harga bagi peralatan perlindungan kebakaran berikut.",
      name: "Nama / syarikat", destination: "Destinasi", product: "Produk",
      model: "Model / kod produk", quantity: "Anggaran kuantiti", details: "Keperluan",
      requiredFields: { name: "Sila masukkan nama anda atau nama syarikat.", product: "Sila pilih produk atau kumpulan produk." },
      optional: "Akan disahkan", subject: "Permintaan sebut harga", page: "Halaman produk",
      email: "Buka draf e-mel", copy: "Teks pertanyaan untuk disalin", draft: "Draf pertanyaan",
      note: "Semak dan hantar mesej melalui WhatsApp atau aplikasi e-mel anda. Jika aplikasi tidak dibuka, salin teks di bawah dan e-melkan kepada zhengcolin1@gmail.com."
    },
    vi: {
      greeting: "Xin chào, vui lòng báo giá thiết bị phòng cháy chữa cháy theo thông tin dưới đây.",
      name: "Tên / Công ty", destination: "Nơi giao hàng", product: "Sản phẩm",
      model: "Mẫu / Mã sản phẩm", quantity: "Số lượng dự kiến", details: "Yêu cầu",
      requiredFields: { name: "Vui lòng nhập tên của bạn hoặc tên công ty.", product: "Vui lòng chọn sản phẩm hoặc nhóm sản phẩm." },
      optional: "Chờ xác nhận", subject: "Yêu cầu báo giá", page: "Trang sản phẩm",
      email: "Mở thư nháp", copy: "Nội dung yêu cầu để sao chép", draft: "Bản nháp yêu cầu báo giá",
      note: "Kiểm tra và gửi yêu cầu qua WhatsApp hoặc ứng dụng email. Nếu ứng dụng không mở, hãy sao chép nội dung bên dưới và gửi đến zhengcolin1@gmail.com."
    },
    th: {
      greeting: "สวัสดี ขอใบเสนอราคาสำหรับอุปกรณ์ป้องกันอัคคีภัยตามรายละเอียดด้านล่าง",
      name: "ชื่อ / บริษัท", destination: "ปลายทางจัดส่ง", product: "สินค้า",
      model: "รุ่น / รหัสสินค้า", quantity: "จำนวนโดยประมาณ", details: "ความต้องการ",
      requiredFields: { name: "กรุณากรอกชื่อของคุณหรือชื่อบริษัท", product: "กรุณาเลือกสินค้าหรือกลุ่มสินค้า" },
      optional: "รอยืนยัน", subject: "ขอใบเสนอราคา", page: "หน้าสินค้า",
      email: "เปิดร่างอีเมล", copy: "ข้อความสำหรับคัดลอก", draft: "ร่างข้อความสอบถามสินค้า",
      note: "ตรวจสอบและส่งข้อความผ่าน WhatsApp หรือแอปอีเมล หากแอปไม่เปิด ให้คัดลอกข้อความด้านล่างแล้วส่งไปที่ zhengcolin1@gmail.com"
    },
    id: {
      greeting: "Halo, saya ingin meminta penawaran untuk produk proteksi kebakaran berikut.",
      name: "Nama / perusahaan", destination: "Tujuan pengiriman", product: "Produk",
      model: "Model / kode produk", quantity: "Perkiraan jumlah", details: "Kebutuhan",
      requiredFields: { name: "Masukkan nama Anda atau nama perusahaan.", product: "Pilih produk atau kelompok produk." },
      optional: "Akan dikonfirmasi", subject: "Permintaan penawaran", page: "Halaman produk",
      email: "Buka draf email", copy: "Salin teks permintaan", draft: "Draf permintaan penawaran",
      note: "Periksa pesan Anda lalu kirim melalui WhatsApp atau aplikasi email. Jika aplikasi tidak terbuka, salin teks di bawah ini dan kirim ke zhengcolin1@gmail.com."
    },
    ru: {
      requiredFields: { name: "Укажите ваше имя или название компании.", product: "Выберите изделие или группу продукции." },
      greeting: "Здравствуйте! Просим сообщить цену и условия поставки.", name: "Имя / компания", destination: "Место доставки", product: "Изделие", model: "Модель / артикул", quantity: "Количество", details: "Требования", optional: "Уточняется", subject: "Запрос цены", page: "Страница", email: "Подготовить письмо", note: "Проверьте текст и отправьте запрос в WhatsApp или в своей почтовой программе. Если приложение не открылось, скопируйте текст ниже и отправьте его на zhengcolin1@gmail.com.", copy: "Текст запроса для копирования", draft: "Черновик запроса"
    },
    en: {
      requiredFields: { name: "Please enter your name or company name.", product: "Please select a product or product family." },
      greeting: "Hello, I would like to discuss a fire-protection product requirement.", name: "Name / company", destination: "Destination", product: "Product", quantity: "Estimated quantity", details: "Requirements", optional: "To be confirmed", subject: "Product inquiry", page: "Product page", email: "Open email draft", note: "Review and send your message in WhatsApp or your email app. If an app does not open, copy the inquiry text below and email zhengcolin1@gmail.com.", copy: "Inquiry text to copy", draft: "Inquiry draft"
    },
    ar: {
      requiredFields: { name: "يرجى إدخال اسمك أو اسم الشركة.", product: "يرجى اختيار منتج أو فئة منتجات." },
      greeting: "مرحباً، أود مناقشة طلب لمعدات مكافحة الحريق.", name: "الاسم / الشركة", destination: "الوجهة", product: "المنتج", quantity: "الكمية التقديرية", details: "المتطلبات", optional: "تُحدد لاحقاً", subject: "استفسار عن المنتج", page: "صفحة المنتج", email: "فتح مسودة بريد إلكتروني", note: "راجع الرسالة وأرسلها في WhatsApp أو تطبيق البريد. إذا لم يفتح التطبيق، انسخ نص الاستفسار أدناه وأرسله إلى zhengcolin1@gmail.com.", copy: "نص الاستفسار للنسخ", draft: "مسودة الاستفسار"
    },
    zh: {
      requiredFields: { name: "请输入您的姓名或公司名称。", product: "请选择产品或产品类别。" },
      greeting: "您好，我想咨询以下消防产品需求。", name: "姓名 / 公司", destination: "目的地", product: "产品", quantity: "预计数量", details: "需求", optional: "待确认", subject: "产品询价", page: "产品页面", email: "打开邮件草稿", note: "请在 WhatsApp 或邮件应用中检查并发送消息。如应用未打开，可复制下方询盘文本并发邮件至 zhengcolin1@gmail.com。", copy: "可复制的询盘文本", draft: "询盘草稿"
    }
  };
  const copy = strings[language] || strings.en;
  const pageUrl = document.querySelector('link[rel="canonical"]')?.href || location.href;
  function mailHref(subject, body, address = "zhengcolin1@gmail.com") {
    return `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  function preview(parent, message) {
    const box = document.createElement("details");
    box.className = "inquiry-preview";
    const summary = document.createElement("summary");
    summary.textContent = copy.copy;
    const text = document.createElement("textarea");
    text.readOnly = true;
    text.rows = 8;
    text.dir = "auto";
    text.setAttribute("aria-label", copy.draft);
    text.style.cssText = "display:block;width:100%;max-width:100%;margin-top:10px;padding:12px;border:1px solid #dce4ea;border-radius:5px;font:inherit;line-height:1.5;resize:vertical;background:#fff;color:#142433";
    text.value = message;
    box.append(summary, text);
    parent.append(box);
    return text;
  }
  document.querySelectorAll("[data-inquiry-form]").forEach(form => {
    // Browser validation follows the browser's UI language, not the page language.
    for (const field of form.querySelectorAll("[required]")) {
      const message = copy.requiredFields[field.name];
      if (!message) continue;
      if (field.name === "name") field.pattern = ".*\\S.*";
      field.addEventListener("invalid", () => {
        if (field.validity.valueMissing || field.validity.patternMismatch) field.setCustomValidity(message);
      });
      const clearMessage = () => field.setCustomValidity("");
      field.addEventListener("input", clearMessage);
      field.addEventListener("change", clearMessage);
      form.addEventListener("reset", clearMessage);
    }
    const note = form.querySelector("[data-inquiry-note]");
    if (note) note.textContent = copy.note;
    const product = form.querySelector('[name="product"]');
    const supportsPrefill = form.hasAttribute("data-product-prefill");
    if (supportsPrefill) {
      const query = new URLSearchParams(location.search);
      const selected = Array.from(product.options).find(option => option.dataset.productUrl && option.value === query.get("product"));
      const model = form.elements.namedItem("model");
      if (selected) {
        product.value = selected.value;
        model.value = query.get("model") || "";
      }
      product.addEventListener("change", () => { model.value = ""; });
      form.querySelectorAll("button[data-inquiry-channel]").forEach(button => { button.disabled = false; });
    }
    const draft = preview(form, "");
    function message() {
      const data = new FormData(form);
      const selected = product?.selectedOptions?.[0];
      const selectedProduct = data.get("product") && (selected?.textContent || data.get("product"));
      const sourceUrl = selected?.dataset?.productUrl ? new URL(selected.dataset.productUrl, pageUrl).href : pageUrl;
      const lines = [copy.greeting, "", `${copy.name}: ${data.get("name") || copy.optional}`, `${copy.product}: ${selectedProduct || copy.optional}`];
      if (supportsPrefill && data.get("model")) lines.push(`${copy.model}: ${data.get("model")}`);
      lines.push(`${copy.destination}: ${data.get("destination") || copy.optional}`, `${copy.quantity}: ${data.get("quantity") || copy.optional}`, `${copy.details}: ${data.get("details") || copy.optional}`, `${copy.page}: ${sourceUrl}`);
      return lines.join("\n");
    }
    function update() { draft.value = message(); }
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    update();
    form.addEventListener("submit", event => {
      event.preventDefault();
      update();
      const channel = event.submitter?.dataset.inquiryChannel || "whatsapp";
      if (channel === "email") {
        const title = product?.selectedOptions?.[0]?.textContent || "CHUANWEI FIRE";
        const model = supportsPrefill && form.elements.namedItem("model").value;
        location.href = mailHref(`${copy.subject}: ${title}${model ? " — " + model : ""}`, draft.value);
      } else {
        window.open(`https://wa.me/8617326528368?text=${encodeURIComponent(draft.value)}`, "_blank", "noopener");
      }
    });
  });
  if (!document.body.dataset.siteRouteId?.startsWith("product:") && !/\/products\/.+\.html$/.test(location.pathname)) return;
  if (document.querySelector("#inquiry[data-model-inquiry]")) return;
  const name = document.querySelector("main h1, h1")?.textContent.trim() || "CHUANWEI FIRE";
  // The generated product draft may include configuration-specific questions.
  const inquiryMail = document.querySelector('#inquiry a[href^="mailto:"]:not([data-model-draft="true"])');
  const prepared = inquiryMail?.href && new URL(inquiryMail.href).searchParams.get("body");
  const body = prepared?.includes(pageUrl)
    ? prepared.replaceAll("&amp;", "&")
    : [copy.greeting, "", `${copy.product}: ${name}`, `${copy.page}: ${pageUrl}`, "", `${copy.details}:`].join("\n");
  document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
    if (link.getAttribute("data-model-draft") === "true") return;
    const address = link.getAttribute("href").slice(7).split("?")[0];
    link.href = mailHref(`${copy.subject}: ${name}`, body, address);
    if (link.closest("main")) link.textContent = copy.email;
  });
  const cta = document.querySelector("#inquiry .pdp-container, #inquiry .container, #inquiry");
  if (cta) {
    const area = document.createElement("div");
    area.className = "inquiry-fallback";
    area.style.cssText = "width:min(1180px,calc(100% - 40px));margin:24px auto 0;font-size:13px";
    const note = document.createElement("p");
    note.textContent = copy.note;
    area.append(note);
    preview(area, body);
    cta.parentElement.append(area);
    area.classList.add("pdp-container");
  }
})();
