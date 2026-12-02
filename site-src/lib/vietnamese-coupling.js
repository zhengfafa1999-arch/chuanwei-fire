import { coupling, couplingModels } from './gost-coupling.js';
import { russianInquiryQuery } from './inquiry.js';

const routeId = 'product:gost-fire-hose-coupling';
export const vietnameseCoupling = {
  routeId,
  title: 'Khớp nối vòi chữa cháy kiểu GOST',
  description: 'So sánh cỡ đầu vào và đường kính đầu ra của hai mẫu khớp nối vòi chữa cháy kiểu GOST để chọn mẫu phù hợp.',
  category: 'Khớp nối vòi chữa cháy',
  image: coupling.image,
  imageSize: coupling.imageDimensions,
  imageAlt: 'Ảnh khớp nối vòi chữa cháy kiểu GOST với các ngàm khóa trong danh mục sản phẩm',
  imageCaption: 'Kiểu khớp nối trong danh mục sản phẩm.',
  requestDetails: 'Vui lòng cho biết mã mẫu, số lượng, nơi giao hàng và áp suất làm việc yêu cầu. Gửi bản vẽ hoặc ảnh đầu nối đối tiếp để chúng tôi kiểm tra vật liệu và khả năng lắp ghép.',
  modelHeaders: ['Cỡ đầu nối vào', 'Đường kính đầu ra'],
  modelCodes: couplingModels.map(model => model.code),
  models: couplingModels.map(({ code, inches, millimetres }) => ({
    code, cells: [`${inches} inch GOST`, `${millimetres} mm`], inquiryQuery: russianInquiryQuery(routeId, code)
  }))
};
