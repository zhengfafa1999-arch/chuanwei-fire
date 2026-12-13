(function () {
  const finder = document.querySelector('[data-product-finder]');
  if (!finder) return;
  const labels = {
    fr: { reference: 'Photo de référence : ', page: 'Page {page} sur {pages}', count: '{count} produits' },
    es: { reference: 'Foto de referencia: ', page: 'Página {page} de {pages}', count: '{count} productos' },
    tr: { reference: 'Referans fotoğrafı: ', page: 'Sayfa {page} / {pages}', count: '{count} ürün' },
    ms: { reference: 'Foto rujukan: ', page: 'Halaman {page} daripada {pages}', count: '{count} produk' },
    vi: { reference: 'Ảnh tham khảo: ', page: 'Trang {page} trên {pages}', count: '{count} sản phẩm' },
    id: { reference: 'Foto referensi: ', page: 'Halaman {page} dari {pages}', count: '{count} produk' },
    th: { reference: 'ภาพอ้างอิง: ', page: 'หน้า {page} จาก {pages}', count: 'สินค้า {count} รายการ' },
    en: { reference: 'Reference photo: ', page: 'Page {page} of {pages}', count: '{count} products' },
    ar: { reference: 'صورة مرجعية: ', page: 'الصفحة {page} / {pages}', count: '{count} منتجات' },
    ru: { reference: 'Справочное фото: ', page: 'Страница {page} из {pages}', count: 'Найдено: {count}' }
  };
  const copy = labels[document.documentElement.lang] || labels.en;
  const search = finder.querySelector('#product-search');
  const category = finder.querySelector('#product-family');
  const results = finder.querySelector('#product-results');
  const groups = [...finder.querySelectorAll('[data-family]')];
  const filterGroups = [...finder.querySelectorAll('[data-browse-family]')];
  let activeType = '';
  const pageSize = Number(finder.dataset.pageSize) || 12;
  let page = 1, pageCount = 1;
  const normalize = value => value.normalize('NFKD')
    .replace(/[\u0300-\u036f\u061c\u064b-\u065f\u0670\u200e\u200f\u2066-\u2069]/g, '')
    .replace(/[٠-٩]/g, digit => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit))
    .replace(/[۰-۹]/g, digit => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))
    .replace(/[๐-๙]/g, digit => '๐๑๒๓๔๕๖๗๘๙'.indexOf(digit))
    .toLowerCase().replace(/ı/g, 'i').replace(/đ/g, 'd')
    .replace(/\b(\d{2,3})\s*°?\s*c\b/g, '$1°c')
    .replace(/\b(?:pendant|colgantes?)\b/g, 'pendent')
    .replace(/\b(?:rociador(?:es)?|sprinkleurs?)\b/g, 'sprinkler')
    .replace(/\b(?:hidrant(?:es?)?|hydrants?|poteau[x]?\s+d['’]incendie)\b/g, 'hydrant')
    .replace(/\bcw[-\s]?([a-z]{2})[-\s]?([a-z]{2})[-\s]?(\d+[a-z]*)\b/g, 'cw $1 $2$3')
    .replace(/\bzsfz[-\s]*(?=\d)/g, 'zsfz')
    .replace(/\bzsfz(\d+)\s*(?:\(\s*g\s*\)|g\b)/g, 'zsfz$1(g)')
    .replace(/\b([a-z][a-z0-9]*)[-–—](?=\d)/g, '$1').replace(/[-–—]/g, ' ')
    .replace(/\bdn\s+(?=\d)/g, 'dn');
  // SEARCH MATCHER START
  const matchEntry = (item, tokens, includeRelated = true) => {
    if (!tokens.length) return { item, related: null };
    const contains = text => {
      const normalized = normalize(text);
      return tokens.every(token => {
        // A model prefix must start at a word boundary: HS-020 cannot
        // match UHS-020. Keep prefix searches and ordinary name searches.
        if (/^[a-z]+\d/.test(token)) {
          const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          // DN15 must not match DN150. ZSFZ100 and ZSFZ100(G) are
          // distinct factory references for different connections.
          const sizeEnd = /^dn\d+$/.test(token) ? '(?![0-9])'
            : /^zsfz\d+(?:\(g\))?$/.test(token) ? '(?![a-z0-9(])' : '';
          return new RegExp(`(?:^|[^a-z0-9])${escaped}${sizeEnd}`).test(normalized);
        }
        return normalized.includes(token);
      });
    };
    // Alarm cards group several sizes under one photo. A model or size
    // query must match a single row before considering the group text.
    if (item.relatedConfigurations?.some(model => model.alarmReference)
        && tokens.some(token => /^(?:dn\d+|zsfz\d+(?:\(g\))?)$/.test(token))) {
      const related = item.relatedConfigurations.find(model => model.alarmReference && contains(model.searchText));
      return related ? { item, related } : null;
    }
    if (contains(item.searchText)) return { item, related: null };
    // Supplemental models share a detail page, but may have a different
    // function or outlet from the pictured configuration's verified filter.
    const related = includeRelated && (item.relatedConfigurations || []).find(model => contains(model.searchText));
    return related ? { item, related } : null;
  };
  // SEARCH MATCHER END
  const groupTemplates = new Map(groups.map(group => [group.dataset.family, {
    shell: group.cloneNode(false),
    heading: group.querySelector('.catalog-section__heading').cloneNode(true)
  }]));
  const catalog = groups.flatMap(group => [...group.querySelectorAll('.product-card[data-search]')].map(card => ({
    family: group.dataset.family,
    types: (card.dataset.browseTypes || '').split(' '),
    card,
    searchText: card.dataset.search,
    relatedConfigurations: [...card.querySelectorAll('[data-related-model]')].map(link => ({
      name: link.dataset.modelName, href: link.getAttribute('href'), image: link.dataset.modelImage, imageCaption:link.dataset.modelImageCaption,
      alarmReference: link.dataset.alarmReference,
      searchText: link.dataset.alarmReference
        ? link.dataset.relatedSearch + ' ' + card.querySelector('h3 a').textContent.replace(/\bdn\s*\d+/gi, '')
        : link.dataset.relatedSearch
    }))
  })));
  const loadImage = (img, priority = 'auto') => {
    const source = img.getAttribute('src');
    if (!source) return;
    img.fetchPriority = priority;
    img.loading = 'eager';
    if (!img.dataset.loadRecoveryBound) {
      img.dataset.loadRecoveryBound = 'true';
      img.addEventListener('load', () => { delete img.dataset.loadRetry; });
      img.addEventListener('error', () => {
        const retrySource = img.getAttribute('src');
        if (!retrySource || !img.isConnected || img.dataset.loadRetry === retrySource) return;
        img.dataset.loadRetry = retrySource;
        img.removeAttribute('src');
        requestAnimationFrame(() => {
          if (img.isConnected) img.src = retrySource;
        });
      });
    }
  };
  const render = items => {
    const fragment = document.createDocumentFragment();
    const renderedGroups = new Map();
    items.forEach(({item, related}, index) => {
      let rendered = renderedGroups.get(item.family);
      if (!rendered) {
        const template = groupTemplates.get(item.family);
        const section = template.shell.cloneNode(false);
        const grid = document.createElement('div');
        grid.className = 'product-grid';
        section.append(template.heading.cloneNode(true), grid);
        rendered = { section, grid };
        renderedGroups.set(item.family, rendered);
        fragment.append(section);
      }
      const card = item.card.cloneNode(true);
      card.hidden = false;
      if (activeType || related?.alarmReference) card.querySelector('.product-card__models')?.remove();
      if (related) {
        const title = card.querySelector('h3 a');
        const image = card.querySelector('img.finder-js-image');
        const picturedName = title.textContent;
        const picturedCaption = card.querySelector('.product-card__reference')?.textContent;
        card.querySelectorAll('.product-card__reference').forEach(caption => caption.remove());
        title.textContent = related.name;
        card.querySelectorAll('.product-card__image, h3 a, .product-card__link').forEach(link => link.setAttribute('href', related.href));
        if (related.image && image) {
          image.src = related.image;
          image.alt = related.name;
          if (related.imageCaption) {
            const caption = document.createElement('p');
            caption.className = 'product-card__reference';
            caption.textContent = related.imageCaption;
            card.querySelector('.product-card__body').prepend(caption);
          }
        } else {
          // A related model without its own photo must identify the illustration.
          const caption = document.createElement('p');
          caption.className = 'product-card__reference';
          caption.textContent = copy.reference + (picturedCaption || picturedName);
          card.querySelector('.product-card__body').prepend(caption);
        }
      }
      card.querySelectorAll('img.finder-js-image').forEach(img => loadImage(img, index < 4 ? 'high' : 'auto'));
      rendered.grid.append(card);
    });
    // Render new, visible image nodes for the current page. This prevents
    // Chrome from retaining a cancelled lazy-load state from a hidden page.
    results.replaceChildren(fragment);
  };
  const storageKey = 'product-finder:' + location.pathname;
  const restore = () => {
    const params = new URLSearchParams(location.search);
    let saved = {};
    try { saved = JSON.parse(sessionStorage.getItem(storageKey)) || {}; } catch {}
    const explicit = ['q', 'category', 'page', 'type'].some(key => params.has(key));
    search.value = explicit ? params.get('q') || '' : saved.q || '';
    category.value = explicit ? params.get('category') || '' : saved.category || '';
    activeType = (explicit ? params.get('type') : saved.type) || '';
    page = Math.max(1, Math.floor(Number(explicit ? params.get('page') || 1 : saved.page || 1)) || 1);
    if (!Number.isFinite(page)) page = 1;
  };
  const persist = () => {
    const state = { q: search.value, category: category.value, type: activeType, page };
    try { sessionStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
    const url = new URL(location.href);
    // Keep explicit empty values so a cleared filter overrides saved state.
    url.searchParams.set('q', state.q);
    url.searchParams.set('category', state.category);
    if (activeType) url.searchParams.set('type', activeType);
    else url.searchParams.delete('type');
    url.searchParams.set('page', String(page));
    try { history.replaceState(history.state, '', url); } catch {}
  };
  const update = () => {
    const tokens = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    const selectedFamilies = new Set((category.selectedOptions[0]?.dataset.familyMembers || category.value).split(/\s+/).filter(Boolean));
    const currentGroup = filterGroups.find(group => group.dataset.browseFamily === category.value);
    const links = currentGroup ? [...currentGroup.querySelectorAll('[data-browse-filter]')] : [];
    if (!links.some(link => link.dataset.browseFilter === activeType)) activeType = '';
    filterGroups.forEach(group => { group.hidden = group !== currentGroup; });
    links.forEach(link => {
      if (link.dataset.browseFilter === activeType) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
      const url = new URL(link.href);
      if (search.value) url.searchParams.set('q', search.value);
      else url.searchParams.delete('q');
      link.href = url.href;
    });
    const matches = catalog.filter(item => (!category.value || selectedFamilies.has(item.family))
      && (!activeType || item.types.includes(activeType))).map(item => matchEntry(item, tokens, !activeType)).filter(Boolean);
    const count = matches.length;
    pageCount = Math.max(1, Math.ceil(count / pageSize));
    page = Math.min(page, pageCount);
    render(matches.slice((page - 1) * pageSize, page * pageSize));
    finder.querySelectorAll('[data-finder-pagination]').forEach(nav => { nav.hidden = count <= pageSize; });
    finder.querySelectorAll('[data-page-label]').forEach(label => { label.textContent = copy.page.replace('{page}', page).replace('{pages}', pageCount); });
    finder.querySelectorAll('[data-page-prev]').forEach(button => { button.disabled = page === 1; });
    finder.querySelectorAll('[data-page-next]').forEach(button => { button.disabled = page === pageCount; });
    const countTemplate = finder.dataset.countTemplate || copy.count;
    finder.querySelector('[data-finder-count]').textContent = countTemplate.replace('{count}', count);
    finder.querySelector('[data-finder-empty]').hidden = count !== 0;
  };
  const change = () => { page = 1; update(); persist(); };
  search.addEventListener('input', change);
  category.addEventListener('change', () => { activeType = ''; change(); });
  finder.querySelectorAll('[data-browse-filter]').forEach(link => link.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (activeType !== link.dataset.browseFilter) {
      persist();
      try { history.pushState(null, '', link.href); } catch { return; }
    }
    event.preventDefault();
    activeType = link.dataset.browseFilter;
    change();
  }));
  finder.querySelector('[data-finder-reset]').addEventListener('click', () => {
    search.value = ''; category.value = ''; activeType = ''; change(); search.focus();
  });
  document.querySelectorAll('.finder-shortcuts a, .global-product-category[href*="?category="]').forEach(link => {
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname) return;
    const shortcut = link.closest('.finder-shortcuts');
    if (shortcut) {
      // A copied shortcut should open the chosen group without the current
      // query, subtype or page. Keep the fragment for native navigation.
      url.searchParams.set('category', url.hash.slice(1));
      for (const key of ['q', 'type', 'page', 'lang']) url.searchParams.delete(key);
      link.href = url.href;
    }
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      // Give Back an explicit filter, even when the original URL had no query.
      persist();
      try { history.pushState(null, '', url); } catch { return; }
      event.preventDefault();
      search.value = '';
      activeType = '';
      category.value = url.searchParams.get('category');
      change();
      if (shortcut) {
        document.getElementById(category.value)?.scrollIntoView({ block: 'start' });
        return;
      }
      category.focus({ preventScroll: true });
      finder.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
  });
  const turnPage = step => {
    page = Math.max(1, Math.min(pageCount, page + step)); update(); persist();
    finder.scrollIntoView({ behavior: 'instant', block: 'start' });
  };
  finder.querySelectorAll('[data-page-prev]').forEach(button => button.addEventListener('click', () => turnPage(-1)));
  finder.querySelectorAll('[data-page-next]').forEach(button => button.addEventListener('click', () => turnPage(1)));
  finder.querySelector('.finder-controls').hidden = false;
  restore(); update();
  window.addEventListener('pageshow', event => {
    if (event.persisted) { restore(); update(); }
  });
  window.addEventListener('popstate', () => { restore(); update(); });
})();
