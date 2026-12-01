// Gallery illustrations with editorial labels have Indonesian editions.
// Product photographs and original documents are shared between editions.
const illustratedProducts = [
  'grooved-concentric-reducers',
  'grooved-equal-tees',
  'grooved-flange-adapters',
  'horizontal-single-stage-fire-pumps',
  'threaded-mechanical-tees'
];

export const indonesianIllustrations = new Map(illustratedProducts.map(slug => {
  const directory = 'assets/products/alibaba-20261023/' + slug + '/';
  return [directory + 'features.webp', directory + 'features-id.webp'];
}));
