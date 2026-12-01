// Translate exact source strings. Any change to a product specification
// requires updating its Indonesian copy before the site can be built.
import { readFileSync, readdirSync } from 'node:fs';

const folder = new URL('../content/id/', import.meta.url);
let translations;

function readTranslations() {
  const first = ['site-text.json'];
  const last = ['navigation-text.json', 'page-titles.json'];
  const reviewed = readdirSync(folder).filter(name =>
    name.endsWith('.json') && !first.includes(name) && !last.includes(name)
  ).sort();
  return Object.assign(Object.create(null), ...[...first, ...reviewed, ...last].map(name =>
    JSON.parse(readFileSync(new URL(name, folder), 'utf8'))
  ));
}

export function translateIndonesian(source) {
  const key = source.trim().replace(/\s+/gu, ' ');
  if (!/[a-z]/i.test(key)) return key;
  translations ??= readTranslations();
  if (Object.hasOwn(translations, key)) return translations[key];
  throw new Error('Missing Indonesian translation: ' + key);
}
