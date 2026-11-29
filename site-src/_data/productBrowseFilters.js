import { catalogExpansionByRoute } from './catalogExpansion.js';

// A route selects its variants. A catalog configuration key selects only the
// pictured row, even when its model number also appears on another row.
const hoses = 'hoses-nozzles-couplings';
const hydrants = 'indoor-hydrants';
const connections = 'fire-department-connections';
const filters = [
  {
    id: 'hose-nozzles', familyId: hoses,
    name: { en: 'Fire Hose Nozzles', ar: 'فوهات خراطيم الحريق', zh: '消防水枪' },
    members: [
      'product:pistol-grip-combination-fire-nozzles', 'product:combination-jet-fog-nozzles',
      'product:straight-stream-fire-hose-nozzles', 'product:lever-operated-fire-hose-nozzles',
      'product:catalog-long-straight-stream-nozzles-page-16', 'product:catalog-compact-straight-stream-nozzles-page-17',
      'product:catalog-coupled-lever-nozzles-page-18', 'product:catalog-red-grip-nozzles-page-23',
      'p19-01', 'p22-02', 'p22-03', 'p22-04', 'p22-05'
    ]
  },
  {
    id: 'hose-couplings', familyId: hoses,
    name: { en: 'Hose Couplings', ar: 'وصلات الخراطيم', zh: '消防水带接扣' },
    members: [
      'product:kd-hose-couplings', 'product:catalog-fire-hose-couplings-page-20',
      'p21-01', 'p21-02', 'p24-01', 'p24-02', 'p24-03', 'p24-05', 'p24-06',
      'p25-01', 'p25-02', 'p25-03', 'p26-05'
    ]
  },
  {
    id: 'hose-adapters', familyId: hoses,
    name: { en: 'Hose Adapters', ar: 'محولات وصلات الخراطيم', zh: '消防转接头' },
    // The shared UF-033 reference on p19-04 and p19-05 does not establish the function of either item.
    members: ['product:kn-threaded-adapters', 'p21-03', 'p21-04', 'p21-05', 'p22-01', 'p24-04']
  },
  {
    id: 'hose-caps-plugs', familyId: hoses,
    name: { en: 'Blank Caps & Plugs', ar: 'أغطية وسدادات الإغلاق', zh: '闷盖与堵头' },
    members: ['p25-04', 'p25-05', 'p26-01', 'p26-02', 'p26-03', 'p26-04']
  },
  {
    id: 'fire-inlet-connections', familyId: connections,
    name: { en: 'Fire Department Inlet Connections', ar: 'وصلات تغذية أنظمة الحريق بالمياه', zh: '消防水泵接合器' },
    // Page 13 labels the large connection as the inlet; its use as a fire department inlet is unconfirmed.
    members: ['product:russian-pattern-fire-department-connection', 'p15-01', 'p15-02']
  },
  {
    id: 'hose-distributors', familyId: connections,
    name: { en: 'Hose Distributors & Two-Way Manifolds', ar: 'موزعات خراطيم الحريق والمجمعات ثنائية الفروع', zh: '分水器与双路管汇' },
    members: ['p15-03', 'p15-04', 'p15-05']
  },
  // Outlet filters include a card when at least one of its listed model options has that outlet.
  {
    id: 'indoor-bs336', familyId: hydrants,
    name: { en: 'BS 336 Outlet', ar: 'مخرج BS 336', zh: 'BS 336 出水接口' },
    members: [
      'product:export-slanted-hydrant-valve', 'product:straight-through-oblique-landing-valves',
      'product:horizontal-handwheel-landing-valves', 'p10-03', 'p10-04', 'p10-05', 'p11-01', 'p14-01'
    ]
  },
  {
    id: 'indoor-storz', familyId: hydrants,
    name: { en: 'Storz Outlet', ar: 'مخرج Storz', zh: 'Storz 出水接口' },
    members: ['p11-01', 'p11-04']
  },
  {
    id: 'indoor-gost', familyId: hydrants,
    name: { en: 'GOST Outlet', ar: 'مخرج GOST', zh: 'GOST 出水接口' },
    members: ['p11-05']
  },
  {
    id: 'indoor-nh', familyId: hydrants,
    name: { en: 'NH Outlet', ar: 'مخرج NH', zh: 'NH 出水接口' },
    members: ['p07-03', 'p07-05', 'p08-01', 'p08-02', 'p08-03', 'p09-04', 'p09-05', 'p10-02', 'p12-04', 'p12-05', 'p14-02']
  }
];

export const BROWSE_FILTERS = filters.map(({ id, familyId, name }) => ({ id, familyId, name }));

export function browseFiltersForProduct(familyId, product) {
  const row = catalogExpansionByRoute.get(product.routeId)?.models.find(
    model => product.anchor === 'configuration-' + model.configuration
  );
  return filters.filter(filter => filter.familyId === familyId &&
    (filter.members.includes(product.routeId) || filter.members.includes(row?.configuration))
  ).map(filter => filter.id);
}
