import { SITE_ORIGIN, SITE_ROUTES, assetPrefixFor, resolveSiteRoute } from './siteRoutes.js';
import { createSiteNavigation } from './navigation.js';
import { createSeoMetadata } from './seo.js';
import { russianProducts } from '../lib/russian-products.js';

// The English catalog groups these GOST models on a larger page. Keep their
// existing Russian detail URL in addition to the full Russian catalog counterpart.
const product = russianProducts.find(item => item.routeId === 'product:gost-fire-hose-coupling');
const { routeId, title, description, image } = product;
const outputPath = SITE_ROUTES[routeId].locales.ru.outputPath;
export default [{
  routeId, product, outputPath,
  assetPrefix: assetPrefixFor(outputPath),
  contactHref: resolveSiteRoute('contact', 'ru', outputPath).href,
  seo: createSeoMetadata(routeId, 'ru', {
    title: title + ' | CHUANWEI FIRE', description, image: new URL(image, SITE_ORIGIN).href
  }),
  navigation: createSiteNavigation(routeId, 'ru', outputPath)
}];
