import fs from 'node:fs';
import path from 'node:path';
import { parseDocument } from 'htmlparser2';
import { SITE_ROUTES } from '../site-src/_data/siteRoutes.js';

const copyAttributes = new Set([
  'alt', 'title', 'aria-label', 'aria-description', 'placeholder', 'data-gallery-alt',
  'data-gallery-title', 'data-lightbox-alt', 'data-label', 'data-model-name', 'data-model-image-caption',
  'data-alt', 'data-title', 'data-detail', 'data-location', 'data-destination',
  'data-quantity', 'data-alarm-configuration'
]);
const visibleMeta = new Set(['description', 'og:title', 'og:description', 'og:image:alt', 'twitter:title', 'twitter:description', 'twitter:image:alt']);
const englishPages = Object.entries(SITE_ROUTES).filter(([, route]) => route.locales.en?.status === 'published');
const normalize = text => text.trim().replace(/\s+/gu, ' ');

function isCopy(node, key) {
  // The selection widget stores a label on the picker and literal model codes on its options.
  if (key === 'data-reference') return node.name !== 'option';
  if (copyAttributes.has(key)) return true;
  return node.name === 'meta' && key === 'content' && visibleMeta.has(node.attribs.name || node.attribs.property);
}

function visitCopy(node, change) {
  if (node.name === 'script' || node.name === 'style' || node.type === 'comment') return;
  if (node.type === 'text' && normalize(node.data)) {
    node.data = node.data.replace(/^(\s*)([\s\S]*?)(\s*)$/u, (_, before, value, after) => before + change(normalize(value)) + after);
  }
  for (const [key, value] of Object.entries(node.attribs || {})) {
    if (isCopy(node, key) && normalize(value)) node.attribs[key] = change(normalize(value));
  }
  for (const child of node.children || []) visitCopy(child, change);
}

function extract(file) {
  const keys = new Set();
  const add = value => { if (/[a-z]/i.test(value)) keys.add(value); return value; };
  for (const [, route] of englishPages) {
    const doc = parseDocument(fs.readFileSync(route.locales.en.outputPath, 'utf8'));
    visitCopy(doc, add);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify([...keys].sort(), null, 2) + '\n');
  console.log(`Extracted ${keys.size} source strings from ${englishPages.length} published English pages.`);
}

if (process.argv[2] === '--extract') extract(process.argv[3] || '.tmp/russian-source-strings.json');
