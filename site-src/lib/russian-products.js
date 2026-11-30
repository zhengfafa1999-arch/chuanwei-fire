import { readFileSync } from 'node:fs';
import { russianInquiryQuery } from './inquiry.js';
import { withReviewedProductMedia } from './reviewed-product-media.js';

function readProductData(file) {
  return JSON.parse(readFileSync(new URL(`../_data/${file}`, import.meta.url), 'utf8'));
}

const hydrant = withReviewedProductMedia(readProductData('preserved-products/russian-pattern-hydrant.json'));
const connection = withReviewedProductMedia(readProductData('documented-products/russian-pattern-fire-department-connection.json'));
const catalogs = readProductData('catalog-expansion.json');
const couplingSeries = catalogs.series.find(series => series.routeId === 'product:catalog-fire-hose-couplings-page-20');
const coupling = couplingSeries.items.find(item => item.key === 'p20-02');

// Keep each reference paired with its own sizes from the source catalog row.
const couplingModels = coupling.sourceOptions.map(option => {
  const fields = /^(?<code>[^:]+): inlet (?<inches>[\d.]+) in GOST; outlet (?<millimetres>\d+) mm$/.exec(option)?.groups;
  if (!fields) throw new Error(`Review Russian GOST coupling dimensions for updated catalog entry: ${option}`);
  return {
    code: fields.code,
    cells: [`${fields.inches.replace('.', ',')}″ ГОСТ`, `${fields.millimetres} мм`]
  };
});

function localizePressure(value) {
  return value.replace(/(\d)\.(\d)/g, '$1,$2').replace('MPa', 'МПа').replace('bar', 'бар');
}

const connectionSpec = connection.shared;
const products = [
  {
    routeId: hydrant.routeId,
    title: 'Надземный пожарный гидрант с двумя вентилями',
    description: 'Гидрант с двумя независимыми выходами для подключения пожарных рукавов. Присоединительные размеры и условия эксплуатации согласуются по чертежу заказчика.',
    category: 'Наружные пожарные гидранты',
    searchTerms: ['гидранты', 'колонка', 'гидрант российского типа'],
    image: hydrant.media.hero,
    imageSize: hydrant.hero,
    imageAlt: 'Надземный пожарный гидрант с двумя выходами и отдельными маховиками',
    imageCaption: 'Общий вид гидранта',
    detailImage: hydrant.media.detail,
    detailAlt: 'Маховики и съёмная рукоятка пожарного гидранта',
    detailCaption: 'Узлы управления гидрантом',
    specs: [
      ['Код исполнения для запроса', hydrant.shared.cwRuAg2v],
      ['Управление', 'Два независимых вентиля с маховиками, съёмная рукоятка'],
      ['Вход и выходы', 'Тип и размеры присоединений согласуются по чертежу']
    ],
    requestDetails: 'Укажите размеры входа и выходов, требуемое рабочее давление и количество. Для эксплуатации на морозе приложите требования к дренажу. По чертежу мы сверим размеры фланца, расположение отверстий и исполнение соединительных головок.',
    models: [{ code: hydrant.shared.cwRuAg2v }]
  },
  {
    routeId: connection.routeId,
    title: 'Патрубок для подключения пожарных автомобилей',
    description: 'Двухвходовой узел для подачи воды от пожарного автомобиля в систему пожаротушения. Система подключается через нижний фланец.',
    category: 'Подключение пожарной техники',
    searchTerms: ['пожарное соединение', 'ППА', 'пожарный автомобиль', connectionSpec.fireServiceInletsValue],
    image: connection.media.hero,
    imageSize: connection.imageDimensions.hero,
    imageAlt: 'Узел с двумя входами под крышками на цепочках и нижним фланцем',
    imageCaption: 'Общий вид двухвходового исполнения',
    specs: [
      ['Заводская модель', connectionSpec.factoryModelValue],
      ['Подключение к системе', connectionSpec.systemConnectionValue.replace('bottom flange', '· нижний фланец')],
      ['Входы для пожарных рукавов', connectionSpec.fireServiceInletsValue],
      ['Рабочее давление', localizePressure(connectionSpec.workingPressureValue)],
      ['Давление испытания на прочность', localizePressure(connectionSpec.strengthTestPressureValue)],
      ['Комплект поставки', 'Две крышки с удерживающими цепочками']
    ],
    requestDetails: 'Приложите чертёж фланца с расположением отверстий и укажите тип ответной головки. Для расчёта стоимости сообщите количество и место поставки. Материал корпуса и требования к внутренним клапанам согласуем при подготовке предложения.',
    models: [{ code: connectionSpec.factoryModelValue }]
  },
  {
    routeId: 'product:gost-fire-hose-coupling',
    title: 'Рукавные соединительные головки типа ГОСТ',
    description: 'Два исполнения для пожарных рукавов. Сравните размер соединения и выходной диаметр каждой модели, затем выберите подходящую головку для запроса цены.',
    category: 'Соединительные головки для пожарных рукавов',
    searchTerms: ['головка рукавная', 'муфта', 'GOST', 'пожарный рукав'],
    image: coupling.image,
    imageSize: coupling.imageDimensions,
    imageAlt: 'Каталожная иллюстрация рукавной соединительной головки с зацепами',
    imageCaption: 'Иллюстрация исполнения из каталога',
    modelHeaders: ['Размер соединения на входе', 'Выходной диаметр'],
    requestDetails: 'Укажите модель, количество и место поставки. Для подбора приложите чертёж или фото ответной головки и сообщите рабочее давление. Материал и совместимость проверим для выбранного исполнения.',
    models: couplingModels
  }
];

export const russianProducts = products.map(product => ({
  ...product,
  slug: product.routeId.slice('product:'.length),
  modelCodes: product.models.map(model => model.code),
  models: product.models.map(model => ({
    ...model,
    inquiryQuery: russianInquiryQuery(product.routeId, model.code)
  }))
}));
