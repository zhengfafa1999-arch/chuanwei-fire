(function () {
  "use strict";
  if (document.documentElement.dataset.inquiryReady) return;
  document.documentElement.dataset.inquiryReady = "true";
  const language = document.body.dataset.siteLanguage || document.documentElement.lang;
  const strings = {
    fr: {
      greeting: "Bonjour, je souhaite obtenir un devis pour le matériel de protection incendie suivant.",
      name: "Nom / entreprise", destination: "Lieu de livraison", product: "Produit",
      model: "Modèle / référence", quantity: "Quantité estimée", details: "Exigences",
      requiredFields: { name: "Veuillez saisir votre nom ou celui de votre entreprise.", product: "Veuillez sélectionner un produit ou une famille de produits." },
      optional: "À confirmer", subject: "Demande de devis", page: "Page du produit",
      email: "Préparer un e-mail", copy: "Texte de la demande à copier", draft: "Brouillon de la demande",
      note: "Vérifiez et envoyez votre demande dans WhatsApp ou votre messagerie. Si l’application ne s’ouvre pas, copiez le texte ci-dessous et envoyez-le à zhengcolin1@gmail.com."
    },
    es: {
      greeting: "Hola, me gustaría solicitar una cotización para los siguientes equipos de protección contra incendios.",
      name: "Nombre / empresa", destination: "Destino", product: "Producto",
      model: "Modelo / referencia", quantity: "Cantidad estimada", details: "Requisitos",
      requiredFields: { name: "Indique su nombre o el de su empresa.", product: "Seleccione un producto o una familia de productos." },
      optional: "Por confirmar", subject: "Solicitud de cotización", page: "Página del producto",
      email: "Abrir borrador de correo", copy: "Texto de la consulta para copiar", draft: "Borrador de la consulta",
      note: "Revise y envíe su mensaje en WhatsApp o en su aplicación de correo. Si la aplicación no se abre, copie el texto de abajo y envíelo a zhengcolin1@gmail.com."
    },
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
      model: "Model / reference",
      requiredFields: { name: "Please enter your name or company name.", product: "Please select a product or product family." },
      greeting: "Hello, I would like to discuss a fire-protection product requirement.", name: "Name / company", destination: "Destination", product: "Product", quantity: "Estimated quantity", details: "Requirements", optional: "To be confirmed", subject: "Product inquiry", page: "Product page", email: "Open email draft", note: "Review and send your message in WhatsApp or your email app. If an app does not open, copy the inquiry text below and email zhengcolin1@gmail.com.", copy: "Inquiry text to copy", draft: "Inquiry draft"
    },
    ar: {
      model: "الموديل / الرقم المرجعي",
      requiredFields: { name: "يرجى إدخال اسمك أو اسم الشركة.", product: "يرجى اختيار منتج أو فئة منتجات." },
      greeting: "مرحباً، أود مناقشة طلب لمعدات مكافحة الحريق.", name: "الاسم / الشركة", destination: "الوجهة", product: "المنتج", quantity: "الكمية التقديرية", details: "المتطلبات", optional: "تُحدد لاحقاً", subject: "استفسار عن المنتج", page: "صفحة المنتج", email: "فتح مسودة بريد إلكتروني", note: "راجع الرسالة وأرسلها في WhatsApp أو تطبيق البريد. إذا لم يفتح التطبيق، انسخ نص الاستفسار أدناه وأرسله إلى zhengcolin1@gmail.com.", copy: "نص الاستفسار للنسخ", draft: "مسودة الاستفسار"
    },
    zh: {
      requiredFields: { name: "请输入您的姓名或公司名称。", product: "请选择产品或产品类别。" },
      greeting: "您好，我想咨询以下消防产品需求。", name: "姓名 / 公司", destination: "目的地", product: "产品", quantity: "预计数量", details: "需求", optional: "待确认", subject: "产品询价", page: "产品页面", email: "打开邮件草稿", note: "请在 WhatsApp 或邮件应用中检查并发送消息。如应用未打开，可复制下方询盘文本并发邮件至 zhengcolin1@gmail.com。", copy: "可复制的询盘文本", draft: "询盘草稿"
    }
  };
  const copy = strings[language] || strings.en;
  const requests = {
    en: { datasheet: "Please send the technical data sheet for the selected model.", drawing: "Please confirm whether you can review my drawing or sample for this product." },
    ar: { datasheet: "يرجى إرسال ورقة البيانات الفنية للموديل المحدد.", drawing: "يرجى تأكيد إمكانية مراجعة الرسم أو العينة الخاصة بي لهذا المنتج." },
    ru: { datasheet: "Пришлите, пожалуйста, техническое описание выбранной модели.", drawing: "Подскажите, сможете ли вы проверить наш чертёж или образец для этого изделия." },
    tr: { datasheet: "Seçtiğim modelin teknik bilgi formunu rica ediyorum.", drawing: "Bu ürün için çizimimi veya numunemi inceleyebilir misiniz?" },
    th: { datasheet: "กรุณาส่งเอกสารข้อมูลทางเทคนิคของรุ่นที่เลือก", drawing: "กรุณายืนยันว่าสามารถตรวจสอบแบบหรือตัวอย่างของฉันสำหรับสินค้านี้ได้หรือไม่" },
    vi: { datasheet: "Vui lòng gửi bảng thông số kỹ thuật của mẫu đã chọn.", drawing: "Vui lòng xác nhận quý công ty có thể xem xét bản vẽ hoặc mẫu của tôi cho sản phẩm này không." },
    ms: { datasheet: "Sila hantar helaian data teknikal untuk model yang dipilih.", drawing: "Bolehkah pihak tuan menyemak lukisan atau sampel saya untuk produk ini?" },
    id: { datasheet: "Mohon kirimkan lembar data teknis untuk model yang dipilih.", drawing: "Apakah Anda dapat meninjau gambar atau sampel saya untuk produk ini?" },
    es: { datasheet: "Por favor, envíenme la ficha técnica del modelo seleccionado.", drawing: "¿Podrían revisar mi plano o muestra para este producto?" },
    fr: { datasheet: "Merci de m’envoyer la fiche technique du modèle sélectionné.", drawing: "Pouvez-vous examiner mon plan ou mon échantillon pour ce produit ?" }
  };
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
  function carryFormAcrossLanguages(form, product, requestText) {
    // One handoff in this tab. Never put customer-entered fields into the language URL.
    const key = "chuanwei-inquiry-handoff";
    const fields = ["name", "product", "model", "destination", "quantity", "details"];
    const route = document.body.dataset.siteRouteId;
    function context(url) {
      return JSON.stringify([route, ...["product", "model", "request"].map(name => url.searchParams.get(name))]);
    }
    try {
      const saved = sessionStorage.getItem(key);
      sessionStorage.removeItem(key);
      if (saved) {
        const draft = JSON.parse(saved);
        if (draft.language === language && draft.context === context(new URL(location.href)) &&
            Date.now() < draft.expires && Array.from(product.options).some(item => item.value === draft.product)) {
          for (const name of fields) {
            const field = form.elements.namedItem(name);
            if (field && typeof draft[name] === "string") field.value = draft[name];
          }
        }
      }
    } catch { /* Storage may be disabled. Keep the normal prefill and form controls. */ }
    document.addEventListener("site-language-target", event => {
      const target = event.detail;
      const model = form.elements.namedItem("model");
      if (model) {
        if (product.value !== target.searchParams.get("product")) target.searchParams.delete("product");
        if (!target.searchParams.has("product") || model.value !== target.searchParams.get("model")) target.searchParams.delete("model");
      }
      if (fields.some(name => form.elements.namedItem(name)?.value)) target.hash = route === "home" ? "contact" : "inquiry";
    });
    document.addEventListener("click", event => {
      const link = event.target.closest("[data-site-language-choice]");
      if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target === "_blank") return;
      const draft = { language: link.dataset.siteLanguageChoice, context: context(new URL(link.href)), expires: Date.now() + 60000 };
      for (const name of fields) {
        const field = form.elements.namedItem(name);
        if (field && !(name === "details" && field.value === requestText)) draft[name] = field.value;
      }
      try { sessionStorage.setItem(key, JSON.stringify(draft)); } catch { /* Continue without a draft. */ }
    });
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
    let requestText = "";
    if (supportsPrefill) {
      const query = new URLSearchParams(location.search);
      const request = query.get("request");
      if (request === "datasheet" || request === "drawing") {
        requestText = (requests[language] || requests.en)[request];
        form.elements.namedItem("details").value = requestText;
      }
      const selected = Array.from(product.options).find(option => option.dataset.productUrl && option.value === query.get("product"));
      const model = form.elements.namedItem("model");
      if (selected) {
        product.value = selected.value;
        model.value = query.get("model") || "";
      }
      product.addEventListener("change", () => { model.value = ""; });
      form.querySelectorAll("button[data-inquiry-channel]").forEach(button => { button.disabled = false; });
    }
    carryFormAcrossLanguages(form, product, requestText);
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
