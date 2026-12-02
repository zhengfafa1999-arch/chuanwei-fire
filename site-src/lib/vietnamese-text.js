import { readFileSync, readdirSync } from 'node:fs';

const folder = new URL('../content/vi/', import.meta.url);
let dictionary;

export function translateVietnamese(source) {
  const key = source.trim().replace(/\s+/gu, ' ');
  if (!/[A-Za-z]/u.test(key)) return key;
  if (!dictionary) {
    const names = readdirSync(folder).filter(name => name.endsWith('.json'));
    const priority = ['navigation-text.json', 'page-titles.json'];
    const reviewed = names.filter(name => name !== 'site-text.json' && !priority.includes(name)).sort();
    const ordered = ['site-text.json', ...reviewed, ...priority.filter(name => names.includes(name))];
    dictionary = Object.assign(Object.create(null), ...ordered.map(name =>
      JSON.parse(readFileSync(new URL(name, folder), 'utf8'))
    ));
  }
  if (Object.hasOwn(dictionary, key)) return dictionary[key];
  throw new Error('Missing Vietnamese translation: ' + key);
}
