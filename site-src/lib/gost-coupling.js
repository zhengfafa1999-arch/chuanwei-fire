import { readFileSync } from 'node:fs';

const catalog = JSON.parse(readFileSync(new URL('../_data/catalog-expansion.json', import.meta.url), 'utf8'));
const series = catalog.series.find(item => item.routeId === 'product:catalog-fire-hose-couplings-page-20');
export const coupling = series.items.find(item => item.key === 'p20-02');
export const couplingModels = coupling.sourceOptions.map(option => {
  const fields = /^(?<code>[^:]+): inlet (?<inches>[\d.]+) in GOST; outlet (?<millimetres>\d+) mm$/.exec(option)?.groups;
  if (!fields) throw new Error('Review dimensions for updated GOST coupling catalog entry: ' + option);
  return fields;
});
