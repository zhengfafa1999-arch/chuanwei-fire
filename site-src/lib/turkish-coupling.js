import { coupling, couplingModels } from './gost-coupling.js';
import { russianInquiryQuery } from './inquiry.js';

const routeId = 'product:gost-fire-hose-coupling';
export const turkishCoupling = {
  routeId,
  title: 'GOST tipi yangın hortumu rakorları',
  description: 'GOST tipi iki yangın hortumu rakorunun giriş bağlantı ölçülerini ve çıkış çaplarını karşılaştırarak uygun modeli seçin.',
  category: 'Yangın hortumu rakorları',
  image: coupling.image,
  imageSize: coupling.imageDimensions,
  imageAlt: 'Kilitleme tırnakları görünen GOST tipi yangın hortumu rakorunun katalog görseli',
  imageCaption: 'Rakorda kullanılan kilitleme tırnaklarının katalogda gösterilen biçimi.',
  requestDetails: 'Modeli, adedi, teslimat yerini ve gerekli çalışma basıncını belirtin. Malzemeyi ve bağlantı uyumunu kontrol edebilmemiz için karşı bağlantının çizimini veya fotoğrafını ekleyin.',
  modelHeaders: ['Giriş bağlantı ölçüsü', 'Çıkış çapı'],
  modelCodes: couplingModels.map(model => model.code),
  models: couplingModels.map(({ code, inches, millimetres }) => ({
    code, cells: [`${inches} inç GOST`, `${millimetres} mm`], inquiryQuery: russianInquiryQuery(routeId, code)
  }))
};
