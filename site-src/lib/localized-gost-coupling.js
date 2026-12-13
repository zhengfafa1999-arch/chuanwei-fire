import { coupling, couplingModels } from './gost-coupling.js';
import { russianInquiryQuery } from './inquiry.js';

const routeId = 'product:gost-fire-hose-coupling';
function localizedCoupling(copy, inchUnit) {
  return {
    routeId,
    ...copy,
    image: coupling.image,
    imageSize: coupling.imageDimensions,
    modelCodes: couplingModels.map(model => model.code),
    models: couplingModels.map(({ code, inches, millimetres }) => ({
      code, cells: [`${inches} ${inchUnit} GOST`, `${millimetres} mm`], inquiryQuery: russianInquiryQuery(routeId, code)
    }))
  };
}

export const spanishCoupling = localizedCoupling({
  title: 'Acoples de manguera contra incendios tipo GOST',
  description: 'Compare las medidas de la conexión de entrada y el diámetro de salida de dos acoples tipo GOST para elegir el modelo adecuado.',
  category: 'Acoples de manguera contra incendios',
  imageAlt: 'Imagen de catálogo de un acople para manguera contra incendios tipo GOST con las garras de bloqueo visibles',
  imageCaption: 'Detalle de las garras de bloqueo del acople en el catálogo.',
  requestDetails: 'Indique el modelo, la cantidad, el lugar de entrega y la presión de trabajo requerida. Adjunte un plano o una foto del acople al que se conectará para que podamos comprobar el material y la compatibilidad.',
  modelHeaders: ['Medida de la conexión de entrada', 'Diámetro de salida']
}, 'pulg');

export const frenchCoupling = localizedCoupling({
  title: 'Raccords de tuyaux d’incendie de type GOST',
  description: 'Comparez les dimensions du raccord d’entrée et le diamètre de sortie de deux raccords de type GOST pour choisir le modèle adapté.',
  category: 'Raccords de tuyaux d’incendie',
  imageAlt: 'Vue du catalogue montrant les griffes de verrouillage d’un raccord de tuyau d’incendie de type GOST',
  imageCaption: 'Détail des griffes de verrouillage du raccord dans le catalogue.',
  requestDetails: 'Précisez le modèle, la quantité, le lieu de livraison et la pression de service requise. Joignez un plan ou une photo du raccord à accoupler pour nous permettre de vérifier le matériau et la compatibilité.',
  modelHeaders: ['Dimensions du raccord d’entrée', 'Diamètre de sortie']
}, 'po');
