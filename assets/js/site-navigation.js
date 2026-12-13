(function () {
  "use strict";

  const languageKey = 'chuanwei-site-language';
  const currentLanguage = document.body.dataset.siteLanguage;
  const choices = new Map(Array.from(document.querySelectorAll('[data-site-language-choice]'),
    link => [link.dataset.siteLanguageChoice, link]));
  const pageUrl = new URL(location.href);
  const requested = pageUrl.searchParams.get('lang');

  function rememberLanguage(language) {
    try {
      localStorage.setItem(languageKey, language);
      localStorage.setItem('lang', language);
    } catch {
      // Explicit links still work when the browser disables local storage.
    }
  }

  function selectedLanguage() {
    try { return localStorage.getItem(languageKey); } catch { return null; }
  }

  function counterpart(href) {
    const target = new URL(href, location.href);
    const routeParams = new URLSearchParams(target.search);
    const current = new URL(location.href);
    for (const [key, value] of current.searchParams) {
      if (key !== 'lang' && !routeParams.has(key)) target.searchParams.append(key, value);
    }
    // A model-specific fallback can supply its own configuration fragment.
    if (!target.hash) target.hash = current.hash;
    return target;
  }

  if (choices.has(requested)) {
    rememberLanguage(requested);
    if (requested !== currentLanguage) {
      const target = counterpart(choices.get(requested).href);
      target.searchParams.set('lang', requested);
      location.replace(target);
      return;
    }
    pageUrl.searchParams.delete('lang');
    try { history.replaceState(history.state, '', pageUrl); } catch {}
  } else if (currentLanguage === 'en') {
    // The bare domain is the return entry for all languages. Keep existing
    // deep-link preferences without overriding explicit English-only routes.
    const preference = selectedLanguage();
    const preferredLink = choices.get(preference);
    const restorePreference = pageUrl.pathname === '/' || ['id', 'th', 'vi', 'ms', 'tr', 'es', 'fr'].includes(preference);
    if (restorePreference && preference !== currentLanguage && preferredLink && preferredLink.dataset.languageStatus !== 'fallback') {
      location.replace(counterpart(preferredLink.href));
      return;
    }
  }

  for (const [language, link] of choices) {
    const routeHref = link.href;
    function updateDestination() {
      const target = counterpart(routeHref);
      document.dispatchEvent(new CustomEvent('site-language-target', { detail: target }));
      // Carry an explicit choice even when opening the link in a new tab or from a file.
      target.searchParams.set('lang', language);
      link.href = target.href;
    }
    link.addEventListener('pointerdown', updateDestination);
    link.addEventListener('contextmenu', updateDestination);
    link.addEventListener('click', () => {
      updateDestination();
      rememberLanguage(language);
    });
  }

  const languages = document.querySelector('.global-languages');
  if (languages) {
    const summary = languages.querySelector('summary');
    const closeButton = languages.querySelector('.global-language-heading button');
    function closeLanguages() {
      languages.open = false;
      summary.focus({ preventScroll: true });
    }
    closeButton.hidden = false;
    closeButton.addEventListener('click', closeLanguages);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && languages.open) {
        event.preventDefault();
        closeLanguages();
      }
    });
    function dismissOutside(event) {
      if (languages.open && !languages.contains(event.target)) languages.open = false;
    }
    document.addEventListener('click', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    window.addEventListener('pageshow', () => { languages.open = false; });
  }

  // Keep the hint outside the scrolling area so it stays visible at either edge.
  const tableWraps = [...document.querySelectorAll('.pdp-table-wrap, .av-table-wrap')];
  if (tableWraps.length) {
    const mobileTables = window.matchMedia('(max-width: 780px)');
    const hintsByLanguage = {
      es: '↔ Desliza la tabla para ver todas las especificaciones',
      fr: '↔ Faites défiler le tableau horizontalement pour voir toutes les caractéristiques',
      tr: '↔ Tüm teknik özellikleri görmek için tabloyu yana kaydırın',
      ms: '↔ Leret jadual ke sisi untuk melihat semua spesifikasi',
      vi: '↔ Vuốt bảng sang ngang để xem đầy đủ thông số',
      th: '↔ เลื่อนตารางไปด้านข้างเพื่อดูข้อมูลจำเพาะทั้งหมด',
      id: '↔ Geser tabel ke samping untuk melihat semua spesifikasi',
      ar: '↔ اسحب الجدول أفقياً لعرض جميع المواصفات',
      ru: '↔ Прокрутите таблицу по горизонтали, чтобы увидеть все характеристики'
    };
    const hints = tableWraps.map(wrap => {
      const hint = document.createElement('p');
      hint.className = 'table-scroll-hint';
      hint.textContent = hintsByLanguage[document.documentElement.lang.split('-')[0]] || '↔ Swipe the table sideways to see all specifications';
      hint.hidden = true;
      wrap.before(hint);
      return { wrap, hint };
    });
    const updateTableHints = () => {
      hints.forEach(({ wrap, hint }) => {
        hint.hidden = !(mobileTables.matches && wrap.clientWidth > 0 &&
          wrap.scrollWidth > wrap.clientWidth + 1);
      });
    };
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(updateTableHints);
      hints.forEach(({ wrap }) => {
        observer.observe(wrap);
        const table = wrap.querySelector('table');
        if (table) observer.observe(table);
      });
    }
    window.addEventListener('resize', updateTableHints);
    window.addEventListener('load', updateTableHints);
    updateTableHints();
  }

  // A catalog card can open the selected configuration directly within its detail page.
  window.addEventListener('load', () => {
    // Reapply new configuration anchors after image loading finishes so gallery
    // layout changes above the target cannot displace the requested section.
    const configurationTarget = document.getElementById(location.hash.slice(1));
    if (configurationTarget?.matches('[data-product-supplement], [data-supply-configuration], [data-product-photo]')) {
      configurationTarget.scrollIntoView({ block: 'start', behavior: 'instant' });
      return;
    }
    if (document.querySelector('[data-gallery][data-selected-alarm-model]') && new URLSearchParams(location.search).has('alarm-model')) return;
    const originalView = new URLSearchParams(location.search).get('view');
    const aliases = JSON.parse(document.querySelector('[data-product-photo-bindings]')?.textContent || '{}');
    const selected = aliases[originalView] || originalView;
    if (!selected) return;
    const buttons = [...document.querySelectorAll('button')];
    const button = buttons.find(button => {
      if (!button.matches('[data-gallery-index], [data-index], .pdp-gallery__thumb') && !button.closest('[class*="thumbs"]')) return false;
      const img = button.querySelector('img');
      return img && decodeURIComponent(new URL(img.src).pathname).endsWith('/' + selected);
    });
    if (button) { button.click(); document.querySelector('#gallery')?.scrollIntoView(); }
  });

  const productMenu = document.querySelector('.global-product-menu');
  if (productMenu) {
    const groups = [...productMenu.querySelectorAll('.global-product-group')];
    // Native details preserve keyboard support; this also handles browsers
    // without exclusive details-group support.
    groups.forEach(group => group.addEventListener('toggle', () => {
      if (group.open) groups.forEach(other => { if (other !== group) other.open = false; });
    }));
    productMenu.addEventListener('toggle', () => {
      if (!productMenu.open) groups.forEach(group => { group.open = false; });
    });
    document.addEventListener('click', event => {
      if (!productMenu.contains(event.target)) productMenu.open = false;
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && productMenu.open) {
        event.preventDefault();
        productMenu.open = false;
        productMenu.querySelector('summary').focus();
      }
    });
  }

  document.querySelectorAll('.pdp-section-navigation a[href^="#"], .configuration-links a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      history.pushState(null, '', link.hash);
      const margin = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top - margin, behavior: 'instant' });
    });
  });

  const toggle = document.querySelector("[data-nav-toggle]");
  const navigation = document.querySelector("[data-site-nav]");
  if (toggle && navigation) {
    const close = () => {
      navigation.classList.remove("open");
      if (productMenu) productMenu.open = false;
      toggle.setAttribute("aria-expanded", "false");
    };
    toggle.addEventListener("click", () => {
      const open = navigation.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", (event) => {
      if (!navigation.classList.contains("open") || toggle.contains(event.target)) return;
      if (!navigation.contains(event.target) || event.target.closest("a")) close();
    });
    window.matchMedia("(max-width: 980px)").addEventListener("change", close);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !event.defaultPrevented && navigation.classList.contains("open")) {
        close();
        toggle.focus();
      }
    });
  }

  document.querySelectorAll("[data-current-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });
})();
