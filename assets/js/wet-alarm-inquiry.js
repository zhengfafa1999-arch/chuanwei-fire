(() => {
  "use strict";

  const rows = new Map(Array.from(document.querySelectorAll("[data-alarm-model]"), row =>
    [row.dataset.alarmModel, row]
  ));
  const gallery = document.querySelector("[data-gallery]");
  const previews = [...gallery.querySelectorAll("[data-alarm-preview]")];
  const hero = document.querySelector(".pdp-hero__image");
  const labels = {
    en: "Reference photo", ar: "صورة مرجعية", ru: "Справочное фото", id: "Foto referensi",
    vi: "Ảnh tham khảo", th: "ภาพอ้างอิง", ms: "Foto rujukan", tr: "Referans fotoğrafı",
    es: "Foto de referencia", fr: "Photo de référence"
  };
  const referenceLabel = labels[document.documentElement.lang] || labels.en;
  const whatsappLinks = document.querySelectorAll('.pdp-hero a[href^="https://wa.me/"], #inquiry a[href^="https://wa.me/"], .social-float__item--whatsapp');
  const emailLink = document.querySelector('#inquiry a[href^="mailto:"]');
  const draft = document.querySelector("main .inquiry-fallback textarea");
  let selectedModel;

  function describePhoto(preview) {
    const title = gallery.querySelector("[data-gallery-title]");
    title.textContent = preview.dataset.alarmPreview === selectedModel ? preview.dataset.title
      : referenceLabel + " · " + preview.dataset.title;
    gallery.querySelector(".wav-gallery__main").setAttribute("aria-label", title.textContent);
  }

  function select(reference) {
    const row = rows.get(reference);
    if (!row) return;
    rows.get(selectedModel)?.removeAttribute("aria-current");
    selectedModel = reference;
    gallery.dataset.selectedAlarmModel = reference;
    row.setAttribute("aria-current", "true");
    const preview = previews.find(button => button.dataset.alarmPreview === row.dataset.alarmPhoto);
    if (preview) {
      if (!preview.classList.contains("active")) preview.click();
      describePhoto(preview);
      hero.dataset.lightbox = preview.dataset.src;
      hero.setAttribute("aria-label", preview.dataset.alt);
      const image = hero.querySelector("img");
      image.src = preview.dataset.src;
      image.alt = preview.dataset.alt;
    }

    const whatsapp = row.querySelector('a[href^="https://wa.me/"]').href;
    const email = row.querySelector('a[href^="mailto:"]').href;
    whatsappLinks.forEach(link => { link.href = whatsapp; });
    if (emailLink) emailLink.href = email;
    if (draft) draft.value = new URL(whatsapp).searchParams.get("text");
    document.querySelectorAll("[data-alarm-selection]").forEach(label => {
      label.querySelector("bdi").textContent = row.dataset.alarmConfiguration;
      label.querySelector("[data-alarm-reference-label]")?.remove();
      if (preview && preview.dataset.alarmPreview !== reference) {
        const caption = document.createElement("span");
        caption.dataset.alarmReferenceLabel = "";
        caption.textContent = referenceLabel + " · " + preview.dataset.title;
        label.append(caption);
      }
      label.hidden = false;
    });
  }

  rows.forEach((row, reference) => row.addEventListener("click", event => {
    if (event.target.closest("a")) select(reference);
  }));
  gallery.addEventListener("alarm-model-preview", event => {
    // Browsing DN150 reference photos must not overwrite a different size.
    if (selectedModel && rows.get(selectedModel).dataset.alarmPhoto !== selectedModel) {
      describePhoto(previews.find(button => button.dataset.alarmPreview === event.detail));
    } else if (selectedModel !== event.detail) select(event.detail);
  });

  const params = new URLSearchParams(location.search);
  const view = params.get("view");
  const requested = params.get("alarm-model");
  const linkedPreview = view && previews.find(button =>
    decodeURIComponent(new URL(button.dataset.src, document.baseURI).pathname).endsWith("/" + view)
  );
  if (rows.has(requested)) {
    select(requested);
    if (location.hash.startsWith("#alarm-")) {
      window.addEventListener("load", () => {
        if (selectedModel === requested && location.hash.startsWith("#alarm-")) {
          rows.get(requested).scrollIntoView({ block: "center", behavior: "instant" });
        }
      }, { once: true });
    }
  } else if (linkedPreview) {
    select(linkedPreview.dataset.alarmPreview);
  }
  document.addEventListener("site-language-target", event => {
    const target = event.detail.searchParams;
    if (selectedModel) {
      target.set("alarm-model", selectedModel);
      if (event.detail.hash.startsWith("#alarm-")) event.detail.hash = rows.get(selectedModel).id;
    }
    else target.delete("alarm-model");
    // An old gallery link would reselect its original model when the new page loads.
    if (linkedPreview && linkedPreview.dataset.alarmPreview !== selectedModel) target.delete("view");
  });
})();
