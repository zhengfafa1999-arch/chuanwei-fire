(() => {
  "use strict";

  const modal = document.getElementById("productModal");
  if (modal) {
    const modalImage = modal.querySelector("img");
    const closeButton = modal.querySelector("button");
    const closeModal = () => {
      modal.classList.remove("open");
      document.body.style.overflow = "";
    };
    const openModal = (src, alt) => {
      modalImage.src = src;
      const imageLabels = { id: 'Gambar produk', ru: 'Изображение изделия', th: 'รูปสินค้า', vi: 'Ảnh sản phẩm', ms: 'Imej produk', tr: 'Ürün görseli', es: 'Imagen del producto', fr: 'Image du produit' };
      modalImage.alt = alt || imageLabels[document.documentElement.lang] || 'Product image';
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
      closeButton.focus();
    };

    document.addEventListener("click", (event) => {
      const target = event.target.closest("[data-lightbox]");
      if (target) {
        event.preventDefault();
        openModal(target.dataset.lightbox, target.dataset.lightboxAlt || target.querySelector("img")?.alt);
      }
    });
    closeButton.addEventListener("click", closeModal);
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeModal();
    });
  }

  const gallery = document.querySelector("[data-gallery]");
  if (!gallery) return;

  const thumbs = [...gallery.querySelectorAll("[data-gallery-index]")];
  const main = gallery.querySelector(".wav-gallery__main");
  const image = main.querySelector("img");
  const title = gallery.querySelector("[data-gallery-title]");
  const count = gallery.querySelector("[data-gallery-count]");
  let index = 0;
  let touchStart = 0;

  const show = (next) => {
    index = (next + thumbs.length) % thumbs.length;
    const selected = thumbs[index];
    image.src = selected.dataset.src;
    image.alt = selected.dataset.alt;
    main.dataset.lightbox = selected.dataset.src;
    title.textContent = selected.dataset.title;
    count.textContent = `${index + 1} / ${thumbs.length}`;
    thumbs.forEach((thumb, thumbIndex) => thumb.classList.toggle("active", thumbIndex === index));
    if (selected.dataset.alarmPreview) {
      gallery.dispatchEvent(new CustomEvent("alarm-model-preview", { detail: selected.dataset.alarmPreview }));
    }
  };

  thumbs.forEach((thumb) => thumb.addEventListener("click", () => show(Number(thumb.dataset.galleryIndex))));
  gallery.querySelector(".wav-gallery__arrow--prev")?.addEventListener("click", () => show(index - 1));
  gallery.querySelector(".wav-gallery__arrow--next")?.addEventListener("click", () => show(index + 1));
  gallery.querySelector(".wav-gallery__stage")?.addEventListener("touchstart", (event) => {
    touchStart = event.changedTouches[0].clientX;
  }, { passive: true });
  gallery.querySelector(".wav-gallery__stage")?.addEventListener("touchend", (event) => {
    const delta = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(delta) > 45) show(index + (delta < 0 ? 1 : -1));
  }, { passive: true });
})();
