import { readFileSync } from 'node:fs';

const readData = file => JSON.parse(readFileSync(new URL('../_data/' + file, import.meta.url), 'utf8'));
export const wetAlarm = readData('products/wet-alarm-check-valve.json');
const values = { en: readData('locales/en.json').values, ar: readData('locales/ar.json').values };

export function wetAlarmLabel(model, locale) {
  return `DN${model.dn} / ${model.inch} in · ${values[locale][model.connection]} · ${model.factoryReference}`;
}

// A photo of the same connection is a reference only, never a change in size.
export function wetAlarmPhoto(model) {
  return wetAlarm.media.find(photo => photo.factoryReference === model.factoryReference)
    ?? wetAlarm.media.find(photo => photo.configuration === model.connection);
}
