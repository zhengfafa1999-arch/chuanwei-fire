import { readFileSync } from 'node:fs';

// Dictionaries use the exact public source text. Changing a sentence therefore
// invalidates its translation instead of silently reusing out-of-date copy.
const read = name => JSON.parse(readFileSync(new URL('../content/ru/' + name, import.meta.url), 'utf8'));
const reviewed = {
  ...read('reviewed-text.json'),
  ...read('navigation-text.json'),
  ...read('technical-scope.json'),
  ...read('page-titles.json')
};
let translations;
const units = {
  'MPa': 'МПа', 'kPa': 'кПа', 'bar': 'бар', 'mm': 'мм', 'cm': 'см', 'm': 'м',
  'kg': 'кг', 'g': 'г', 'L': 'л', 'l': 'л', 's': 'с', 'min': 'мин', 'in': '″',
  'm³': 'м³', 'm²': 'м²', 'h': 'ч', 'kW': 'кВт', 'Hz': 'Гц', 'V': 'В',
  'approx.': 'ок.', 'to': '–', 'metric': 'метрический', 'ft': 'фут.', 'lb': 'фунт.'
};
const symbols = new Set(['DN','PN','K','NPT','BSP','BSPT','BSPP','GOST','NH','JIS','BS','BS336','US','psi','AC','DC','VAC','VDC','C','F','A','NO','NC','PSI','NPS','IP']);

function technicalValue(key) {
  if (!/\d/.test(key)) return;
  const words = key.match(/[a-zA-Z]+(?:[²³]|(?<=approx)\.)?/g) || [];
  if (!words.every(word => Object.hasOwn(units, word) || symbols.has(word))) return;
  return key.replace(/[a-zA-Z]+(?:[²³]|(?<=approx)\.)?/g, word => units[word] ?? word);
}

export function translateRussian(source) {
  const key = source.trim().replace(/\s+/gu, ' ');
  if (!/[A-Za-z]/.test(key)) return key;
  if (Object.hasOwn(reviewed, key)) return reviewed[key];
  const technical = technicalValue(key);
  if (technical !== undefined) return technical;
  translations ??= read('site-text.json');
  if (Object.hasOwn(translations, key)) return translations[key];
  throw new Error('Missing Russian translation: ' + key);
}
