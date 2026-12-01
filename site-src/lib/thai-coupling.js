import { coupling, couplingModels } from './gost-coupling.js';
import { russianInquiryQuery } from './inquiry.js';

const routeId = 'product:gost-fire-hose-coupling';
export const thaiCoupling = {
  routeId,
  title: 'ข้อต่อสายส่งน้ำดับเพลิงแบบ GOST',
  description: 'เปรียบเทียบขนาดข้อต่อด้านเข้าและเส้นผ่านศูนย์กลางด้านออกของข้อต่อสายส่งน้ำดับเพลิงแบบ GOST ทั้งสองรุ่น เพื่อเลือกรุ่นที่เหมาะกับงาน',
  category: 'ข้อต่อสายส่งน้ำดับเพลิง',
  image: coupling.image,
  imageSize: coupling.imageDimensions,
  imageAlt: 'ภาพข้อต่อสายส่งน้ำดับเพลิงแบบ GOST พร้อมเขี้ยวล็อกจากแค็ตตาล็อก',
  imageCaption: 'รูปทรงข้อต่อตามแค็ตตาล็อก',
  requestDetails: 'โปรดระบุรุ่น จำนวน และปลายทางจัดส่ง พร้อมแนบแบบหรือรูปถ่ายข้อต่อที่จะนำมาประกบ และแจ้งแรงดันใช้งานที่ต้องการ เพื่อให้เราตรวจสอบวัสดุและความเข้ากันได้ของข้อต่อ',
  modelHeaders: ['ขนาดข้อต่อด้านเข้า', 'เส้นผ่านศูนย์กลางด้านออก'],
  modelCodes: couplingModels.map(model => model.code),
  models: couplingModels.map(({ code, inches, millimetres }) => ({
    code, cells: [`${inches} นิ้ว GOST`, `${millimetres} มม.`], inquiryQuery: russianInquiryQuery(routeId, code)
  }))
};
