import { SITE_ORIGIN, SITE_ROUTES, resolveSiteRoute } from '../../site-src/_data/siteRoutes.js';
import { indonesianDraftCopy } from './indonesian-draft-copy.mjs';
import { thaiDraftCopy } from './thai-draft-copy.mjs';
import { vietnameseDraftCopy } from './vietnamese-draft-copy.mjs';
import { malayDraftCopy } from './malay-draft-copy.mjs';
import { spanishDraftCopy } from './spanish-draft-copy.mjs';
import { frenchDraftCopy } from './french-draft-copy.mjs';
import { turkishDraftCopy } from './turkish-draft-copy.mjs';

const fields = {
  'air supply requirement': 'Требования к подаче воздуха', 'cabinet type': 'Тип шкафа', configuration: 'Исполнение',
  connection: 'Присоединение', 'connection requirement': 'Требования к присоединению',
  'connection standard or drawing': 'Стандарт присоединения или чертёж', coupling: 'Соединительная головка',
  'coupling specification': 'Характеристики соединения', destination: 'Место поставки', dimensions: 'Размеры',
  'electrical requirement': 'Электрические требования', escutcheon: 'Декоративная розетка',
  'explosion-protection requirement': 'Требования к взрывозащите', 'factory model': 'Заводская модель',
  finish: 'Покрытие', flange: 'Фланец', 'frame or finish requirements': 'Требования к корпусу или покрытию',
  'hose length': 'Длина рукава', 'hydraulic requirement': 'Гидравлические характеристики',
  inlet: 'Вход', 'inlet size': 'Размер входа', 'inlet/outlet': 'Вход и выход', 'internal equipment': 'Внутреннее оснащение',
  'k-factor': 'Коэффициент расхода K', length: 'Длина', 'matched cover': 'Совместимая крышка', material: 'Материал',
  'mating coupling': 'Ответная головка', model: 'Модель',
  'model / size / connection / quantity / destination (when available)': 'Модель, размер, присоединение, количество и место поставки (если известно)',
  mounting: 'Способ монтажа', 'name / company': 'Имя или компания', 'nominal size': 'Номинальный размер',
  'operating requirements': 'Требования к условиям эксплуатации', orientation: 'Ориентация установки',
  outlet: 'Выход', 'outlet coupling': 'Выходная головка', 'overall length': 'Общая длина',
  page: 'Страница', 'pipe outside diameter': 'Наружный диаметр трубы', 'pipe size': 'Размер трубы',
  pressure: 'Давление', product: 'Изделие', 'product / model': 'Изделие или модель', 'product category': 'Категория продукции',
  'product group': 'Группа продукции', 'product page': 'Страница изделия', quantity: 'Количество',
  'quantity (sets)': 'Количество комплектов', 'quantity / destination / requirements': 'Количество, место поставки и требования',
  'quotation ref': 'Код для запроса цены', reference: 'Артикул', 'release method': 'Способ пуска',
  response: 'Класс чувствительности', 'selection reference': 'Обозначение для подбора', 'sheet thickness': 'Толщина листа',
  size: 'Размер', 'size / quantity / destination / requirements': 'Размер, количество, место поставки и требования',
  'size h x w x d': 'Размеры (В × Ш × Г)', 'size/connection': 'Размер и присоединение', slot: 'Исполнение щели',
  'sprinkler model': 'Модель оросителя', strainer: 'Фильтр', style: 'Исполнение', 'switch requirement': 'Требования к выключателю',
  'target spray data': 'Требуемые параметры распыла', temperature: 'Температура', thread: 'Резьба',
  'thread form': 'Профиль резьбы', 'trim requirements': 'Требования к обвязке', 'trim scope': 'Состав обвязки',
  type: 'Тип', 'working pressure': 'Рабочее давление'
};
const placeholders = {
  model: 'модель', requirement: 'требование', pcs: 'шт.', DN: 'DN', pressure: 'давление', details: 'подробности', country: 'страна',
  'DN/inch': 'DN/дюймы', 'DN/in': 'DN/дюймы', 'flanged/grooved': 'фланцевое/желобчатое',
  'grooved/flanged': 'желобчатое/фланцевое', 'standard/drawing': 'стандарт/чертёж', sets: 'комплектов',
  value: 'значение', mm: 'мм', 'drawing or sample': 'чертёж или образец', thread: 'резьба',
  'escutcheon / concealed cover / fixing ring / silver guard / red guard': 'розетка / крышка скрытого оросителя / крепёжное кольцо / серебристая или красная защита',
  'pendent/horizontal': 'розеткой вниз/горизонтальное', 'single/double': 'одна/две щели',
  'standard/impingement': 'стандартное/ударного типа', 'yes/no': 'да/нет', rating: 'номинал',
  'upright/pendent': 'розеткой вверх/вниз', 'pendent/upright': 'розеткой вниз/вверх', 'standard/quick': 'стандартное/быстрое срабатывание',
  option: 'вариант', 'pendent/upright/sidewall': 'розеткой вниз/вверх/настенное',
  'upright/pendent/sidewall': 'розеткой вверх/вниз/настенное', 'Large K/ESFR': 'большой K-фактор/ESFR',
  'size/thread': 'размер/резьба', '20/25/30m': '20/25/30 м', required: 'требуемый вариант',
  '0.8/1.0/1.6 MPa': '0,8/1,0/1,6 МПа', '0.8/1.6 MPa': '0,8/1,6 МПа',
  'KN65/BS336/NH/Storz': 'KN65/BS336/NH/Storz', 'BS336/other': 'BS336/другое', 'SNZ/SNW/SNJ': 'SNZ/SNW/SNJ',
  type: 'тип', 'size/standard': 'размер/стандарт', 'HSW code': 'код HSW', reference: 'артикул', size: 'размер',
  'QZ/Russian pattern': 'QZ/российского типа', dimensions: 'размеры', material: 'материал', method: 'способ',
  list: 'перечень', quantity: 'количество'
};
const phrases = {
  "Hello, I'm interested in your products": 'Здравствуйте! Меня интересует ваша продукция.',
  'Hello, I would like to enquire about your fire protection products.': 'Здравствуйте! Меня интересует ваше пожарное оборудование.',
  'Hello, I would like to inquire about this product.': 'Здравствуйте! Прошу сообщить цену на это изделие.',
  'Hello, I would like to inquire about these products.': 'Здравствуйте! Прошу сообщить цены на эту продукцию.',
  'Wet Alarm Check Valve Assembly Inquiry': 'Запрос на водозаполненный узел управления',
  'Fire protection product enquiry': 'Запрос на пожарное оборудование',
  'Standard Response Fire Sprinklers · K80 / DN15': 'Спринклеры стандартной чувствительности · K80 / DN15',
  'Please send the available sizes, connection options and configuration requirements.': 'Укажите доступные размеры, варианты присоединения и требования к исполнению.',
  'Please send matching technical documents and the installation drawing.': 'Пришлите техническую документацию и монтажный чертёж для этого исполнения.',
  'Please send matching pressure settings, connection details and a wiring diagram.': 'Пришлите значения уставок давления, присоединительные данные и электрическую схему.',
  'Please send matching technical data, wiring information and explosion-protection documents.': 'Пришлите технические данные, схему подключения и документы по взрывозащите.',
  'Please send the available models and quotation.': 'Пришлите перечень доступных моделей и коммерческое предложение.',
  'Please send the available lengths and quotation.': 'Укажите доступные длины и пришлите коммерческое предложение.',
  'Please send the available models and technical data.': 'Укажите доступные модели и пришлите технические данные.',
  'Please also send the matching coverage and hydraulic data.': 'Пришлите также данные о площади орошения и гидравлических характеристиках.',
  'Please send the matching technical data.': 'Пришлите технические данные выбранного исполнения.',
  'grooved OS&Y gate valves': 'Задвижки OS&Y с желобчатым присоединением',
  'Diaphragm Deluge Valves': 'Мембранные дренчерные клапаны',
  'ZSJZ-M-1.2 Saddle-Type Waterflow Switches': 'Седельные сигнализаторы потока воды ZSJZ-M-1.2',
  'fire sprinkler accessories': 'Комплектующие для спринклерных оросителей',
  'Large K-Factor and ESFR Sprinklers': 'Оросители с большим K-фактором и оросители ESFR',
  'Large K-Factor or ESFR Sprinklers': 'Оросители с большим K-фактором или оросители ESFR',
  'RIA 25 Fire Hose Reel ( EN 671-1 )': 'Рукавная катушка RIA 25 (EN 671-1)',
  'JPS Straight-Stream Fire Hose Reel': 'Рукавная катушка JPS со стволом сплошной струи',
  'JPS Jet/Spray Fire Hose Reel': 'Рукавная катушка JPS со стволом сплошной и распылённой струи',
  'Slanted Single-Outlet Hydrant Valve (SNW65-III)': 'Наклонный клапан пожарного крана с одним выходом (SNW65-III)',
  'Rotating or Pressure-Regulating Indoor Fire Hydrant': 'Поворотный клапан внутреннего пожарного крана или клапан с регулированием давления',
  '65-16K-65 Russian-pattern fire department connection': 'Устройство подключения пожарной техники российского типа 65-16K-65',
  'DN100, 2 x 2.5in BS336': 'DN100, 2 × 2,5″ BS336'
};
const englishPage = new Map(Object.entries(SITE_ROUTES)
  .filter(([, route]) => route.locales.en.status === 'published')
  .map(([id, route]) => [resolveSiteRoute(id, 'en', route.locales.en.outputPath).canonical, id]));

function pageUrl(value, context) {
  const source = new URL(value);
  if (source.origin !== SITE_ORIGIN) return value;
  const page = source.origin + source.pathname;
  const id = englishPage.get(page) || (page === context.sourceCanonical ? context.routeId : undefined);
  if (!id) return value;
  const locale = context.copy.locale;
  const target = resolveSiteRoute(id, locale, SITE_ROUTES[id].locales[locale].outputPath).canonical;
  return target + source.search + source.hash;
}

function translated(value, context) {
  value = value.replaceAll('&amp;', '&');
  if (context.copy.phrases[value]) return context.copy.phrases[value];
  return context.translate(value);
}

function translateField(part, context) {
  if (/^https?:\/\//.test(part)) return pageUrl(part, context);
  const matched = part.match(/^([^:]+):\s*(.*)$/);
  if (!matched) return translated(part, context);
  const { locale, fields, placeholders } = context.copy;
  const label = fields[matched[1].toLowerCase()];
  if (!label) throw new Error('Missing ' + locale + ' inquiry field: ' + matched[1]);
  let value = matched[2];
  if (/^https?:\/\//.test(value)) value = pageUrl(value, context);
  else if (value.startsWith('[') && value.endsWith(']')) {
    const placeholder = value.slice(1,-1);
    if (!Object.hasOwn(placeholders, placeholder)) throw new Error('Missing ' + locale + ' inquiry placeholder: ' + placeholder);
    value = '[' + placeholders[placeholder] + ']';
  } else if (value && !/^[A-Z0-9()./° -]+$/.test(value)) value = translated(value, context);
  return label + ':' + (value ? ' ' + value : '');
}

function translateLine(line, context) {
  if (!line || (context.copy.locale === 'ru' && /[А-Яа-яЁё]/.test(line))) return line;
  if (context.copy.phrases[line]) return context.copy.phrases[line];
  const request = line.match(/^Hello, (?:I am interested in |I need a quotation for |I need )(.+?)(?:\.(?:\s+|$)|$)(.*)$/);
  if (request) {
    const product = request[1].replace(/^(?:your|the|an?) /i, '');
    const head = context.copy.introduction + translated(product, context);
    return head + (request[2] ? '\n' + translateLine(request[2], context) : '');
  }
  const note = line.match(/^(.*?)(?:\.\s+)(Please .*\.)$/);
  if (note) return translateLine(note[1], context) + '\n' + translated(note[2], context);
  if (!line.includes(':')) return translated(line, context);
  return line.replace(/\.$/, '').split(/,\s+(?=[A-Za-z][\w /()-]*:)/)
    .map(part => translateField(part, context)).join('\n');
}

/** Localize the draft without changing the selected sales channel or recipient. */
export function localizeDraftHref(href, context) {
  if (!/^(?:mailto:|https?:\/\/wa\.me\/)/i.test(href)) return href;
  const url = new URL(href);
  for (const key of ['text', 'body', 'subject']) {
    const source = url.searchParams.get(key);
    if (!source) continue;
    let replacement;
    if (key === 'subject') {
      const product = source.match(/^Product inquiry: (.+)$/);
      const alarm = source.match(/^Wet Alarm Check Valve Assembly Inquiry — (.+)$/);
      replacement = product ? context.copy.subject + ': ' + translated(product[1], context)
        : alarm ? context.copy.phrases['Wet Alarm Check Valve Assembly Inquiry'] + ' — ' + alarm[1]
        : translated(source, context);
    } else {
      replacement = source.split(/\r?\n/).map(line => translateLine(line.trim(), context)).join('\n');
    }
    url.searchParams.set(key, replacement);
  }
  url.search = url.search.replace(/\+/g, '%20');
  return url.href;
}

const russianDraftCopy = {
  locale: 'ru', subject: 'Запрос на изделие',
  introduction: 'Здравствуйте! Прошу прислать предложение.\nИзделие: ',
  fields, placeholders, phrases
};

export function russianDraftHref(href, context) {
  return localizeDraftHref(href, { ...context, copy: russianDraftCopy });
}

export function indonesianDraftHref(href, context) {
  return localizeDraftHref(href, { ...context, copy: indonesianDraftCopy });
}

export function thaiDraftHref(href, context) {
  return localizeDraftHref(href, { ...context, copy: thaiDraftCopy });
}

export function vietnameseDraftHref(href, context) {
  return localizeDraftHref(href, { ...context, copy: vietnameseDraftCopy });
}

export function malayDraftHref(href, context) {
  return localizeDraftHref(href, { ...context, copy: malayDraftCopy });
}

export function spanishDraftHref(href, context) {
  return localizeDraftHref(href, { ...context, copy: spanishDraftCopy });
}

export function frenchDraftHref(href, context) {
  return localizeDraftHref(href, { ...context, copy: frenchDraftCopy });
}

export function turkishDraftHref(href, context) {
  return localizeDraftHref(href, { ...context, copy: turkishDraftCopy });
}
