export const STEPS = [
  { id: "gap-zola", title: "Gặp Zola và nhận Gió Nhẹ Vẫn Thổi" },
  { id: "mu", title: "Nộp Mũ Của Anh Hùng Đã Mất" },
  { id: "giap", title: "Nộp Giáp Chống Đạn Của Anh Hùng Đã Mất" },
  { id: "phu-kien", title: "Nộp đủ 7 phụ kiện" },
  { id: "vat-tu", title: "Đặt đủ 4 vật tư ở Thị Trấn Amiya" },
  { id: "tui", title: "Nộp Túi Chiến Thuật Của Anh Hùng Đã Mất" },
  { id: "balo", title: "Nộp Ba Lô Của Anh Hùng Đã Mất" },
  { id: "tran-cuoi", title: "Dọn Haavk, bắn trực thăng, báo Zola" },
  { id: "thu", title: "Mở thư và nhận Kèn Harmonica" },
];

export const ROCKET_STEPS = [
  { id: "gap-taj", title: "Gặp Taj, làm xong việc, rồi rút quân" },
  { id: "radio", title: "Tới nhà Taj ở Làng Bỏ Hoang và dùng radio" },
  { id: "lo-1", title: "Nộp lô 1: Thép Đặc Biệt và Sợi Nhựa PE" },
  { id: "lo-2", title: "Nộp lô 2: Bo Mạch Chủ ASOS, Bộ Vi Xử Lý Tự Lập Trình, Rơ Le" },
  { id: "lo-3", title: "Nộp lô 3: Máy Xúc Công Suất Cao và Cưa Cầm Tay" },
  { id: "lo-4", title: "Nộp lô 4: Nhiên Liệu Hiệu Suất Cao" },
  { id: "phong-thu", title: "Phóng thử và kết thúc giai đoạn 1" },
  { id: "dieu-kien", title: "Có kèn và qua mốc câu cá cho đoạn cuối" },
  { id: "laptop", title: "Dùng laptop tầng hầm trên Thung Lũng Layali - Thường" },
  { id: "leu", title: "Nhận việc ở lều trong 5 phút đầu" },
  { id: "ga", title: "Kéo cần tàu ở Ga Siêu Sao" },
  { id: "radar", title: "Tải chương trình 120 giây ở Trạm Radar Haavk" },
  { id: "nhien-lieu", title: "Lấy Nhiên Liệu Vật Chất Tối trên tàu" },
  { id: "cau", title: "Giữ cầu và rút quân cùng Joe Reed" },
  { id: "thu-ten-lua", title: "Mở thư và nhận tên lửa Ahsarah I" },
];

export const ALL_STEPS = [...STEPS, ...ROCKET_STEPS];

export const STEP_IDS = new Set(ALL_STEPS.map((step) => step.id));
