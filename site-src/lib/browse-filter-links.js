import { BROWSE_FILTERS } from '../_data/productBrowseFilters.js';

export function browseFilterLinks(familyId, locale, directoryHref) {
  const filters = BROWSE_FILTERS.filter(filter => filter.familyId === familyId);
  if (!filters.length) return null;
  const base = `${directoryHref}?category=${familyId}`;
  const ar = locale === 'ar';
  return {
    familyId,
    label: familyId === 'indoor-hydrants'
      ? (ar ? 'نوع الوصلة' : 'Connection type')
      : (ar ? 'نوع المنتج' : 'Product type'),
    links: [
      { id: '', name: ar ? 'الكل' : 'All', href: base },
      ...filters.map(filter => ({
        id: filter.id, name: filter.name[locale], href: `${base}&type=${filter.id}`
      }))
    ]
  };
}
