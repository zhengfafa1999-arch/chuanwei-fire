(() => {
  "use strict";

  const rows = new Map(Array.from(document.querySelectorAll("[data-alarm-model]"), row =>
    [row.dataset.alarmModel, row]
  ));
  const gallery = document.querySelector("[data-gallery]");
  const whatsappLinks = document.querySelectorAll('.pdp-hero a[href^="https://wa.me/"], #inquiry a[href^="https://wa.me/"], .social-float__item--whatsapp');
  const emailLink = document.querySelector('#inquiry a[href^="mailto:"]');
  const draft = document.querySelector("main .inquiry-fallback textarea");

  function select(reference) {
    const row = rows.get(reference);
    if (!row) return;

    const whatsapp = row.querySelector('a[href^="https://wa.me/"]').href;
    const email = row.querySelector('a[href^="mailto:"]').href;
    whatsappLinks.forEach(link => { link.href = whatsapp; });
    if (emailLink) emailLink.href = email;
    if (draft) draft.value = new URL(whatsapp).searchParams.get("text");
    document.querySelectorAll("[data-alarm-selection]").forEach(label => {
      label.querySelector("bdi").textContent = row.dataset.alarmConfiguration;
      label.hidden = false;
    });
  }

  rows.forEach((row, reference) => row.addEventListener("click", event => {
    if (event.target.closest("a")) select(reference);
  }));
  gallery.addEventListener("alarm-model-preview", event => select(event.detail));

  const view = new URLSearchParams(location.search).get("view");
  if (view) {
    const thumb = Array.from(gallery.querySelectorAll("[data-alarm-preview]")).find(button =>
      decodeURIComponent(new URL(button.dataset.src, document.baseURI).pathname).endsWith("/" + view)
    );
    if (thumb) select(thumb.dataset.alarmPreview);
  }
})();
