export function normalizeVietnameseText(raw: string): string {
  if (!raw) return '';

  // 1. Chuyển \r\n và \r thành \n
  let text = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // 2. Gọi .normalize('NFC') để gộp dấu tiếng Việt tách rời về dạng chuẩn
  text = text.normalize('NFC');

  // 2.1. Xử lý các dấu tiếng Việt / dấu tổ hợp (combining diacritical marks \u0300-\u036F 
  // và các dấu modifier/spacing phổ biến) bị tách rời khỏi nguyên âm/phụ âm trước đó (do OCR hoặc gõ phím lỗi).
  // Ví dụ: "a ́" hoặc "a \u0301" -> "á", hoặc các dấu sắc (\u0301), huyền (\u0300), hỏi (\u0309), ngã (\u0303), nặng (\u0323), v.v.
  // Loại bỏ khoảng trắng thừa trước dấu tổ hợp bám theo sau ký tự chữ cái/nguyên âm.
  text = text.replace(/([A-Za-zÀ-ỹĐđÊêÔôƠơƯưÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÉÈẺẼẸÊẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÚÙỦŨỤƯỨỪỬỮỰÝỲỶỸỴ])\s+([\u0300-\u036F]+)/g, '$1$2');
  // Sau đó gọi lại .normalize('NFC') để các dấu vừa được kéo sát kịp thời gộp chuẩn vào ký tự gốc.
  text = text.normalize('NFC');

  // 3. Dọn ký tự điều khiển ẩn / zero-width (\u200B-\u200D, \uFEFF)
  text = text.replace(/[\u200B-\u200D\uFEFF]/g, '');

  // 4. Xử lý từng dòng: dọn khoảng trắng thừa đầu/cuối mỗi dòng
  const lines = text.split('\n').map((line) => line.trimEnd());
  text = lines.join('\n');

  // 5. Sửa lỗi dính chữ sau dấu câu (., ! ?) khi không có khoảng trắng và chữ tiếp theo là chữ cái
  // Ví dụ: đêm.Không -> đêm. Không; hỏi?Thế -> hỏi? Thế; đi,về -> đi, về
  // Tránh làm hỏng số thập phân (vd: 3.14) hoặc tên/mã có dấu chấm liền số hoặc viết tắt.
  // Pattern: dấu câu theo sau bởi chữ cái (bao gồm tiếng Việt) mà không có khoảng trắng, 
  // nhưng đảm bảo không nằm giữa các chữ số (để tránh 3.14).
  text = text.replace(/([.,!?])([A-Za-zÀ-ỹĐđÊêÔôƠơƯưÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÉÈẺẼẸÊẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÚÙỦŨỤƯỨỪỬỮỰÝỲỶỸỴ])/g, '$1 $2');

  // 6. Gom >2 dòng trống liên tiếp thành \n\n
  text = text.replace(/\n{3,}/g, '\n\n');

  return text.trim();
}

