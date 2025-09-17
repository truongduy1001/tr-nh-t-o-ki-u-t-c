import { HairStyleSet } from './types';

export const HAIR_STYLE_SETS: Record<HairStyleSet, string[]> = {
  [HairStyleSet.Female]: [
    "Tóc dài gợn sóng mềm mại",
    "Tóc bob ngắn",
    "Tóc thẳng với mái thưa",
    "Tóc xoăn tự nhiên kiểu afro",
    "Tóc tết hai bím",
    "Tóc đuôi ngựa buộc cao",
    "Tóc tỉa lớp ngang vai",
    "Tóc pixie",
    "Tóc dài rẽ ngôi giữa"
  ],
  [HairStyleSet.Male]: [
    "Tóc undercut gọn gàng",
    "Tóc rẽ ngôi cổ điển (7/3)",
    "Tóc húi cua",
    "Tóc pompadour hiện đại",
    "Tóc quiff uốn lượn",
    "Tóc French crop",
    "Tóc vuốt ngược",
    "Tóc mullet nhẹ nhàng",
    "Tóc ngắn và xoăn"
  ],
  [HairStyleSet.Colors]: [
    "Tóc đen tự nhiên",
    "Tóc nâu hạt dẻ",
    "Tóc nâu khói",
    "Tóc vàng óng",
    "Tóc vàng bạch kim",
    "Tóc đỏ rượu vang",
    "Tóc xanh navy",
    "Tóc tím đậm",
    "Tóc ombre nâu khói"
  ]
};

export const LOADING_MESSAGES = [
  "Đang khởi động salon tóc...",
  "Đang phân tích đặc điểm khuôn mặt...",
  "Đang tạo kiểu tóc mới (1/9)...",
  "Thử một phong cách mới (3/9)...",
  "Kiểu này trông tuyệt đấy! (5/9)...",
  "Sắp hoàn thành rồi (7/9)...",
  "Thực hiện những chỉnh sửa cuối cùng...",
  "Đang ghép ảnh các kiểu tóc...",
];
