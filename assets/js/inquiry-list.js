// Shared quotation basket. Only a buyer action opens a messaging app.
(() => {
  'use strict';
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  const copy = {
    en: 'Inquiry list|Add to inquiry|Quantity|Model or notes|Destination|Remove|Continue browsing|Copy message|Copied|Email|Request for quotation|Please quote the following items.|Close|Already on the list|Copy the message below if your app does not open.|Available on this page only',
    es: 'Lista de cotización|Agregar a la lista|Cantidad|Modelo o notas|Destino|Quitar|Seguir explorando|Copiar mensaje|Copiado|Correo electrónico|Solicitud de cotización|Solicito una cotización para los siguientes productos.|Cerrar|Ya está en la lista|Si no se abre la aplicación, copia el mensaje de abajo.|Disponible solo en esta página',
    fr: 'Liste de devis|Ajouter au devis|Quantité|Modèle ou précisions|Destination|Retirer|Continuer la visite|Copier le message|Copié|E-mail|Demande de devis|Merci de me faire un devis pour les articles suivants.|Fermer|Déjà dans la liste|Si votre application ne s’ouvre pas, copiez le message ci-dessous.|Disponible sur cette page uniquement',
    zh: '询价清单|加入询价清单|数量|型号或备注|目的地|移除|继续浏览|复制询价内容|已复制|电子邮件|产品询价|请为以下产品报价。|关闭|已在清单中|如应用未打开，请复制下方询价内容。|清单仅在本页有效',
    ar: 'قائمة طلب السعر|أضف إلى القائمة|الكمية|الطراز أو الملاحظات|الوجهة|إزالة|متابعة التصفح|نسخ الرسالة|تم النسخ|البريد الإلكتروني|طلب عرض سعر|يرجى تقديم عرض سعر للمنتجات التالية.|إغلاق|مضاف بالفعل|إذا لم يفتح التطبيق، انسخ الرسالة أدناه.|متاح في هذه الصفحة فقط',
    ru: 'Список для запроса|В список запроса|Количество|Модель или примечания|Пункт назначения|Удалить|Продолжить просмотр|Скопировать текст|Скопировано|Эл. почта|Запрос цен|Прошу сообщить цены на следующие товары.|Закрыть|Уже в списке|Если приложение не открылось, скопируйте текст ниже.|Список доступен только на этой странице',
    id: 'Daftar permintaan|Tambah ke daftar|Jumlah|Model atau catatan|Tujuan|Hapus|Lanjutkan melihat produk|Salin pesan|Disalin|Email|Permintaan penawaran|Mohon penawaran harga untuk produk berikut.|Tutup|Sudah ada di daftar|Jika aplikasi tidak terbuka, salin pesan di bawah.|Hanya tersedia di halaman ini',
    ms: 'Senarai sebut harga|Tambah ke senarai|Kuantiti|Model atau catatan|Destinasi|Buang|Teruskan melayari|Salin mesej|Disalin|E-mel|Permintaan sebut harga|Sila berikan sebut harga untuk produk berikut.|Tutup|Sudah dalam senarai|Jika aplikasi tidak dibuka, salin mesej di bawah.|Tersedia pada halaman ini sahaja',
    th: 'รายการขอใบเสนอราคา|เพิ่มในรายการ|จำนวน|รุ่นหรือหมายเหตุ|ปลายทาง|ลบ|ดูสินค้าต่อ|คัดลอกข้อความ|คัดลอกแล้ว|อีเมล|ขอใบเสนอราคา|กรุณาเสนอราคาสินค้าต่อไปนี้|ปิด|มีในรายการแล้ว|หากแอปไม่เปิด ให้คัดลอกข้อความด้านล่าง|ใช้ได้เฉพาะในหน้านี้',
    vi: 'Danh sách báo giá|Thêm vào danh sách|Số lượng|Mẫu hoặc ghi chú|Nơi giao hàng|Xóa|Xem tiếp|Sao chép tin nhắn|Đã sao chép|Email|Yêu cầu báo giá|Vui lòng báo giá các sản phẩm sau.|Đóng|Đã có trong danh sách|Nếu ứng dụng không mở, hãy sao chép nội dung bên dưới.|Chỉ có trên trang này',
    tr: 'Teklif listesi|Listeye ekle|Adet|Model veya notlar|Teslimat yeri|Kaldır|Ürünlere dön|Mesajı kopyala|Kopyalandı|E-posta|Fiyat teklifi talebi|Lütfen aşağıdaki ürünler için fiyat teklifi verin.|Kapat|Zaten listede|Uygulama açılmazsa aşağıdaki mesajı kopyalayın.|Yalnızca bu sayfada kullanılabilir'
  };
  const [title, add, quantity, notes, destination, remove, more, copyText, copied, email,
    subject, greeting, close, duplicate, hint, temporary] = (copy[document.body.dataset.siteLanguage] || copy.en).split('|');
  const storageKey = 'chuanwei-inquiry-v1';
  const language = document.body.dataset.siteLanguage;
  const translations = JSON.parse(document.currentScript?.dataset.quoteLabels || '[]');
  let items = [], port = '', persistent = true;
  function restore() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) || '{}');
      items = Array.isArray(saved?.items) ? saved.items.filter(item => item && typeof item.key === 'string' && typeof item.name === 'string') : [];
      for (const item of items) {
        const edition = item.labels?.[language];
        if (Array.isArray(edition)) [item.name, item.config] = edition;
      }
      port = typeof saved?.port === 'string' ? saved.port : '';
    } catch { persistent = false; }
  }
  function save() {
    try {
      if (items.length) sessionStorage.setItem(storageKey, JSON.stringify({items, port}));
      else { port = ''; sessionStorage.removeItem(storageKey); }
    } catch { persistent = false; }
    shortcut.hidden = !items.length;
    shortcut.textContent = title + ' (' + items.length + ')';
  }
  function el(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function button(style, text, action) {
    const node = el('button', 'ql-button ' + style, text);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }
  function field(label, value, update, isQuantity = false) {
    const wrapper = el('label', 'ql-field', label);
    const input = el('input', '');
    if (isQuantity) {
      input.type = 'number';
      input.inputMode = 'numeric';
      input.min = '1';
      input.step = '1';
      input.required = true;
    } else input.maxLength = 240;
    input.dir = 'auto';
    input.value = value;
    input.addEventListener('input', () => {
      update(input.value);
      save();
      refresh();
    });
    wrapper.append(input);
    return wrapper;
  }
  const shortcut = button('ql-shortcut', title, () => show());
  const dialog = el('dialog', 'ql-dialog');
  dialog.setAttribute('aria-labelledby', 'ql-title');
  const preview = el('textarea', 'ql-preview');
  preview.readOnly = true;
  preview.setAttribute('aria-label', subject);
  const copyButton = button('ql-copy', copyText, async () => {
    if (!valid()) return;
    try {
      await navigator.clipboard.writeText(preview.value);
      copyButton.textContent = copied;
    } catch { preview.focus(); preview.select(); }
  });
  function valid() {
    return [...dialog.querySelectorAll('input')].every(input => input.reportValidity());
  }
  function refresh() {
    copyButton.textContent = copyText;
    const lines = items.map((item, index) => [
      (index + 1) + '. ' + item.name, item.config, quantity + ': ' + item.qty, item.note, item.url
    ].filter(Boolean).join('\n'));
    preview.value = [greeting, ...lines, port && destination + ': ' + port].filter(Boolean).join('\n\n');
  }
  function show(selected, repeated = false) {
    const header = el('div', 'ql-header');
    const heading = el('h2', '', title + ' (' + items.length + ')');
    heading.id = 'ql-title';
    const closeButton = button('ql-close', '×', () => dialog.close());
    closeButton.setAttribute('aria-label', close);
    header.append(heading, closeButton);
    dialog.replaceChildren(header);
    if (!persistent) dialog.append(el('p', 'ql-note', temporary));
    let focus;
    items.forEach(item => {
      const card = el('article', 'ql-card');
      const name = el('strong', '', item.name);
      name.dir = 'auto';
      const del = button('ql-remove', remove, () => {
        items = items.filter(entry => entry !== item);
        save();
        if (!items.length) dialog.close();
        else show();
      });
      del.setAttribute('aria-label', remove + ' · ' + item.name + ' ' + item.config);
      card.append(name, del);
      if (item.config) card.append(el('bdi', '', item.config));
      if (item === selected && repeated) card.append(el('small', '', duplicate));
      const fields = el('div', 'ql-fields');
      const qty = field(quantity, item.qty, value => { item.qty = value; }, true);
      fields.append(qty, field(notes, item.note, value => { item.note = value; }));
      card.append(fields);
      dialog.append(card);
      if (item === selected) focus = qty.querySelector('input');
    });
    const footer = el('div', 'ql-actions');
    footer.append(button('ql-send', 'WhatsApp', () => {
      if (valid()) window.open('https://wa.me/8617326528368?text=' + encodeURIComponent(preview.value), '_blank', 'noopener');
    }), button('ql-mail', email, () => {
      if (valid()) location.href = 'mailto:zhengcolin1@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(preview.value);
    }), copyButton);
    dialog.append(field(destination, port, value => { port = value; }), footer,
      el('p', 'ql-note', hint), preview, button('ql-more', more, () => dialog.close()));
    refresh();
    if (!dialog.open) dialog.showModal();
    if (focus) { focus.focus(); focus.select(); }
    else { dialog.scrollTop = 0; closeButton.focus(); }
  }
  function addCurrent(row) {
    const route = document.body.dataset.siteRouteId;
    const name = document.querySelector('main h1, h1').textContent.trim().replace(/\s+/g, ' ');
    const url = new URL(document.querySelector('link[rel="canonical"]').href);
    const configuration = [];
    const picker = document.querySelector('#k80-quote');
    const selected = row || document.querySelector('[data-alarm-model][aria-current="true"]');
    if (picker) {
      for (const select of picker.querySelectorAll('select')) {
        if (select.disabled || !select.value) continue;
        configuration.push(select.selectedOptions[0].textContent.trim());
        url.searchParams.set('k80-' + select.name, select.value);
      }
      const {orientation, temperature, thread} = picker.elements;
      if (orientation.value && temperature.value === '68' && thread.value === 'BSPT') {
        configuration.push(orientation.selectedOptions[0].dataset.reference);
      }
    } else if (selected) {
      configuration.push(selected.dataset.alarmConfiguration);
      url.searchParams.set('alarm-model', selected.dataset.alarmModel);
    } else if (/^#(?:series|configuration)-/.test(location.hash) && document.getElementById(location.hash.slice(1))) {
      url.hash = location.hash;
      const target = document.getElementById(url.hash.slice(1));
      configuration.push(target.querySelector('h2,h3,td,th')?.textContent.trim() || target.id);
    } else {
      // Include only an unambiguous reference already present both in the
      // product's own draft and its visible specification table.
      const draft = document.querySelector('#inquiry a[href^="https://wa.me/"]')?.href;
      if (draft) {
        const text = new URL(draft).searchParams.get('text') || '';
        const references = new Set([...document.querySelectorAll('main td, main dd')]
          .map(el => el.textContent.trim()).filter(value =>
            /^[A-Z]{1,8}(?:-[A-Z\d]{1,8})*-\d+[A-Z]?$/.test(value) && text.includes(value)));
        if (references.size === 1) configuration.push(...references);
      }
    }
    const key = route + url.search + url.hash;
    const existing = items.find(item => item.key === key);
    const variant = selected?.dataset.alarmModel || picker?.elements.orientation.value;
    const labels = Object.fromEntries(translations.map(([locale, heading, choices]) => {
      const localized = configuration.slice();
      const match = choices.find(([value]) => value === variant);
      if (match) localized[0] = match[1];
      return [locale, [heading, localized.filter(Boolean).join(' / ')]];
    }));
    const item = existing || {key, name, config: configuration.filter(Boolean).join(' / '), labels, url: url.href, qty: '1', note: ''};
    if (!existing) items.push(item);
    save();
    show(item, !!existing);
  }
  restore();
  save();
  document.body.append(shortcut, dialog);
  window.addEventListener('pageshow', event => {
    if (!event.persisted || !persistent) return;
    restore();
    save();
    if (dialog.open) dialog.close();
  });
  if (!document.body.dataset.siteRouteId?.startsWith('product:')) return;
  const actions = document.querySelector('main .pdp-hero .pdp-actions, main .pdp-actions');
  const addButton = button('ql-add', '+ ' + add, () => addCurrent());
  if (actions) actions.append(addButton);
  else document.querySelector('main h1, h1')?.after(addButton);
  document.querySelectorAll('[data-alarm-model]').forEach(row => {
    const addModel = button('ql-add', '+ ' + add, () => addCurrent(row));
    addModel.setAttribute('aria-label', add + ' · ' + row.dataset.alarmModel);
    row.querySelector('.wav-model-quote').append(addModel);
  });
})();
