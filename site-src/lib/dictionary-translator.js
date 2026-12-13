import { readFileSync } from 'node:fs';

// Collect missing keys across the whole edition so the build can report them
// together and fail before writing any incomplete pages.
export function dictionaryTranslator(locale, missing) {
  const folder = new URL('../content/' + locale + '/', import.meta.url);
  let dictionary;
  return source => {
    const key = source.trim().replace(/\s+/gu, ' ');
    if (!/[A-Za-z]/u.test(key)) return key;
    if (!dictionary) {
      dictionary = Object.assign(Object.create(null), ...['site-text.json', 'navigation-text.json'].map(name =>
        JSON.parse(readFileSync(new URL(name, folder), 'utf8'))
      ));
      // Word order can change, but a translation must not invent or omit
      // dimensions, temperatures, certificate digits or model numbers.
      const digits = text => (text.match(/\d+/g) || []).sort().join('|');
      for (const [original, localized] of Object.entries(dictionary)) {
        if (typeof localized !== 'string' || !localized.trim() || digits(original) !== digits(localized)) {
          throw new Error('Check translation and numeric values (' + locale + '): ' + original);
        }
      }
    }
    const translated = dictionary[key];
    if (typeof translated === 'string' && translated.trim()) return translated;
    missing.add(key);
    return key;
  };
}
