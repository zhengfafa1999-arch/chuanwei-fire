(() => {
  const picker = document.querySelector("#k80-quote");
  if (!picker) return;
  const orientation = picker.querySelector('[name="orientation"]');
  const temperature = picker.querySelector('[name="temperature"]');
  const thread = picker.querySelector('[name="thread"]');
  const fields = [orientation, temperature, thread];
  const rows = [...orientation.options].filter(option => option.value).map(option => ({
    option,
    samples: JSON.parse(option.dataset.samples)
  }));
  const page = document.querySelector('link[rel="canonical"]').href;
  const whatsappLinks = document.querySelectorAll('main a[href^="https://wa.me/"], .social-float__item--whatsapp');
  const emailLinks = document.querySelectorAll('main a[href^="mailto:"]');
  const preview = document.querySelector("main .inquiry-fallback textarea");

  function refreshTemperatures() {
    const row = rows.find(item => item.option.selected);
    temperature.disabled = !row;
    for (const option of temperature.options) {
      if (!option.value) continue;
      option.hidden = option.disabled = !row || !Object.hasOwn(row.samples, option.value);
    }
    if (temperature.selectedOptions[0]?.disabled) temperature.value = "";
  }

  // A photo link identifies the photographed orientation and temperature only.
  // Looking through the gallery afterwards must not change a buyer's selection.
  const params = new URLSearchParams(location.search);
  const view = params.get("view");
  const aliases = JSON.parse(document.querySelector("[data-product-photo-bindings]")?.textContent || "{}");
  const photo = document.getElementById(location.hash.slice(1))?.querySelector("[data-lightbox]");
  const source = photo?.dataset.lightbox || (Object.hasOwn(aliases, view) ? aliases[view] : view) || "";
  const photoKey = source.match(/-(dsc_\d+)-(640|1600)\.webp(?:[?#]|$)/i)?.[1].toLowerCase();
  for (const row of rows) {
    const sample = Object.entries(row.samples).find(([, image]) => image === photoKey);
    if (sample) {
      orientation.value = row.option.value;
      temperature.value = sample[0];
      break;
    }
  }

  // Explicit choices, including cleared fields, take precedence over a linked photo.
  for (const field of fields) {
    const value = params.get("k80-" + field.name);
    if (value !== null) {
      field.value = value;
      if (field.selectedIndex === -1) field.value = "";
    }
  }
  document.addEventListener("site-language-target", event => {
    const target = event.detail.searchParams;
    for (const field of fields) {
      const key = "k80-" + field.name;
      if (field.value || photoKey) target.set(key, field.value);
      else target.delete(key);
    }
  });

  function updateDraft() {
    const lines = [picker.dataset.title + " · K80 / DN15"];
    for (const select of fields) {
      const label = select.labels[0].querySelector("span").textContent;
      const value = select.value ? select.selectedOptions[0].textContent.trim() : "";
      lines.push(label + ": " + value);
    }
    if (orientation.value && temperature.value === "68" && thread.value === "BSPT") {
      lines.push(picker.dataset.reference + ": " + orientation.selectedOptions[0].dataset.reference);
    }
    lines.push(picker.dataset.detail + ":", picker.dataset.quantity + ":", picker.dataset.destination + ":",
      picker.dataset.location + ": " + page);
    const body = lines.join("\n");
    for (const link of whatsappLinks) {
      const url = new URL(link.href);
      url.searchParams.set("text", body);
      link.href = url.href;
    }
    for (const link of emailLinks) {
      const url = new URL(link.href);
      link.href = "mailto:" + url.pathname + "?subject=" + encodeURIComponent(url.searchParams.get("subject") || picker.dataset.title)
        + "&body=" + encodeURIComponent(body);
    }
    if (preview) preview.value = body;
  }
  function refresh() {
    refreshTemperatures();
    updateDraft();
  }
  picker.addEventListener("change", refresh);
  window.addEventListener("pageshow", refresh);
  refresh();
  picker.hidden = false;
})();
