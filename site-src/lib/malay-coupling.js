import { coupling, couplingModels } from './gost-coupling.js';
import { russianInquiryQuery } from './inquiry.js';

const routeId = 'product:gost-fire-hose-coupling';
export const malayCoupling = {
  routeId,
  title: 'Gandingan hos kebakaran jenis GOST',
  description: 'Bandingkan saiz sambungan masuk dan diameter keluar bagi dua model gandingan hos kebakaran jenis GOST untuk memilih model yang sesuai.',
  category: 'Gandingan hos kebakaran',
  image: coupling.image,
  imageSize: coupling.imageDimensions,
  imageAlt: 'Gambar katalog gandingan hos kebakaran jenis GOST dengan cuping pengunci',
  imageCaption: 'Bentuk gandingan seperti yang ditunjukkan dalam katalog.',
  requestDetails: 'Nyatakan model, kuantiti, destinasi penghantaran dan tekanan kerja yang diperlukan. Sertakan lukisan atau foto sambungan pasangan supaya kami dapat menyemak bahan dan keserasian sambungan.',
  modelHeaders: ['Saiz sambungan masuk', 'Diameter keluar'],
  modelCodes: couplingModels.map(model => model.code),
  models: couplingModels.map(({ code, inches, millimetres }) => ({
    code, cells: [`${inches} inci GOST`, `${millimetres} mm`], inquiryQuery: russianInquiryQuery(routeId, code)
  }))
};
