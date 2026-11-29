import { listingProductCard } from '../lib/listing-product-card.js';
import { versionedProductImage } from '../lib/public-asset-versions.js';
import { DIRECTORY_COPY, PRODUCT_FAMILIES, flatProducts, localizedText } from "./productDirectory.js";
import { SITE_ORIGIN, SUPPORTED_LOCALES, createListingPageRoute, resolveSiteRoute } from "./siteRoutes.js";
import { createSeoMetadata } from "./seo.js";
import { createSiteNavigation } from "./navigation.js";
import { listingInquiryDrafts } from "../lib/inquiry.js";
import { PRODUCT_BROWSE_GROUPS } from './productBrowseGroups.js';
import { BROWSE_FILTERS, browseFiltersForProduct } from './productBrowseFilters.js';
import { browseFilterLinks } from '../lib/browse-filter-links.js';

// These selectors let the browser paint the requested first page while the
// full directory and its search script are still downloading.
const pageSize = 12;
function firstPageSelectors(families) {
  let remaining = pageSize;
  const selectors = [];
  for (const family of families) {
    const count = Math.min(remaining, flatProducts(family).length);
    if (count) {
      selectors.push(`#${family.id}`, `#${family.id} .product-card:nth-child(-n+${count})`);
      remaining -= count;
    }
    if (!remaining) break;
  }
  return selectors.join(',');
}
const firstPages = Object.fromEntries([
  ['', firstPageSelectors(PRODUCT_FAMILIES)],
  ...PRODUCT_FAMILIES.map(family => [family.id, firstPageSelectors([family])]),
  ...PRODUCT_BROWSE_GROUPS.map(group => [group.id, firstPageSelectors(PRODUCT_FAMILIES.filter(family => group.families.includes(family)))])
]);
for (const { familyId, id } of BROWSE_FILTERS) {
  const family = PRODUCT_FAMILIES.find(item => item.id === familyId);
  const positions = flatProducts(family).flatMap((product, index) =>
    browseFiltersForProduct(familyId, product).includes(id) ? [`:nth-child(${index + 1})`] : []
  ).slice(0, pageSize);
  if (!positions.length) throw new Error(`Empty product filter: ${familyId}/${id}`);
  firstPages[`${familyId}:${id}`] = `#${familyId},#${familyId} .product-card:is(${positions.join(',')})`;
}

export default SUPPORTED_LOCALES.map((locale) => {
  const copy = DIRECTORY_COPY[locale];
  const route = createListingPageRoute("products", locale);
  const seoTitle = locale === "ar" ? "دليل منتجات مكافحة الحريق | CHUANWEI FIRE" : "Fire Protection Product Directory | CHUANWEI FIRE";
  const seoDescription = copy.directoryLead;
  const ogImage = `${SITE_ORIGIN}/og-image.jpg`;
  return {
    locale,
    copy,
    route,
    pageSize,
    firstPages,
    filterGroups: PRODUCT_FAMILIES.map(family => browseFilterLinks(family.id, locale, route.productsHref)).filter(Boolean),
    ...listingInquiryDrafts(copy.directoryEyebrow, route.canonical, locale),
    navigation: createSiteNavigation("products", locale, route.outputPath),
    seoTitle,
    seoDescription,
    ogImage,
    seo: createSeoMetadata("products", locale, { title: seoTitle, description: seoDescription, image: ogImage }),
    browseGroups: PRODUCT_BROWSE_GROUPS.map(group => ({
      id: group.id,
      name: localizedText(group.name, locale),
      members: group.families.map(family => family.id).join(' '),
      families: group.families.map(family => ({id: family.id, name: localizedText(family.name, locale)}))
    })),
    families: PRODUCT_FAMILIES.map((family) => ({
      id: family.id,
      name: localizedText(family.name, locale),
      description: localizedText(family.description, locale),
      image: versionedProductImage(family.image, `${route.assetPrefix}${family.image}`),
      href: resolveSiteRoute(family.routeId, locale, route.outputPath).href,
      productCount: flatProducts(family).length,
      products: flatProducts(family).map(product => listingProductCard(product, locale, route, family))
    }))
  };
});
