import { coupling, couplingModels } from './gost-coupling.js';
import { russianInquiryQuery } from './inquiry.js';

const routeId = 'product:gost-fire-hose-coupling';
export const indonesianCoupling = {
  routeId,
  title: 'Kopling selang pemadam tipe GOST',
  description: 'Tersedia dua model kopling selang pemadam tipe GOST. Bandingkan ukuran sambungan masuk dan diameter keluar untuk memilih model yang sesuai.',
  category: 'Kopling selang pemadam kebakaran',
  image: coupling.image,
  imageSize: coupling.imageDimensions,
  imageAlt: 'Gambar katalog kopling selang pemadam dengan pengait',
  imageCaption: 'Bentuk kopling pada katalog produk',
  requestDetails: 'Cantumkan model, jumlah, dan tujuan pengiriman. Sertakan gambar teknik atau foto kopling pasangannya serta tekanan kerja yang diperlukan agar kami dapat memeriksa material dan kecocokannya.',
  modelHeaders: ['Ukuran sambungan masuk', 'Diameter keluar'],
  modelCodes: couplingModels.map(model => model.code),
  models: couplingModels.map(({ code, inches, millimetres }) => ({
    code, cells: [`${inches.replace('.', ',')} inci GOST`, `${millimetres} mm`], inquiryQuery: russianInquiryQuery(routeId, code)
  }))
};
