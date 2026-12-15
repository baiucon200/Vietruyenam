export interface WritingChallenge {
  id: string;
  title: string;
  constraint: string;
  tag: string;
}

export const WRITING_CHALLENGES: WritingChallenge[] = [
  {
    id: 'c1',
    title: 'Cảnh không dùng thoại',
    constraint: 'Viết 1 cảnh kịch tính hoàn toàn bằng hành động, nội tâm và chi tiết giác quan mà không có bất kỳ câu thoại trực tiếp nào.',
    tag: 'Nhịp độ'
  },
  {
    id: 'c2',
    title: 'Góc nhìn phản diện',
    constraint: 'Kể lại biến cố hoặc cuộc đối đầu của chương trước qua góc nhìn của nhân vật phản diện hoặc đối thủ.',
    tag: 'Góc nhìn'
  },
  {
    id: 'c3',
    title: 'Nhân vật phụ tái xuất',
    constraint: 'Nhặt lại 1 nhân vật phụ từng xuất hiện nhưng đã vắng mặt hơn 5 chương để đưa vào tình huống hiện tại.',
    tag: 'Nhân vật'
  },
  {
    id: 'c4',
    title: 'Mở đầu bằng âm thanh',
    constraint: 'Mở đầu cảnh mới bằng một âm thanh lạ hoặc bất ngờ thay vì miêu tả bối cảnh hay ngoại hình nhân vật.',
    tag: 'Không gian'
  },
  {
    id: 'c5',
    title: 'Góc nhìn vật vô tri',
    constraint: 'Mô tả một sự kiện quan trọng dưới góc nhìn của một món đồ vật hoặc không gian chứng kiến câu chuyện.',
    tag: 'Góc nhìn'
  },
  {
    id: 'c6',
    title: 'Cắt ngang cao trào',
    constraint: 'Dừng đoạn độc thoại nội tâm hoặc cuộc tranh luận ngay trước khi nhân vật đưa ra quyết định cốt tử.',
    tag: 'Căng thẳng'
  },
  {
    id: 'c7',
    title: 'Bí mật đằng sau nụ cười',
    constraint: 'Miêu tả một nhân vật đang mỉm cười hoặc tỏ ra bình thản, nhưng ngôn ngữ cơ thể và hành động nhỏ tố cáo sự hoảng loạn bên trong.',
    tag: 'Tâm lý'
  },
  {
    id: 'c8',
    title: 'Không gian ngột ngạt',
    constraint: 'Đặt hai nhân vật có mâu thuẫn sâu sắc vào một không gian hẹp (phòng nhỏ, xe ngựa, góc tường) trong suốt cả cảnh.',
    tag: 'Bối cảnh'
  },
  {
    id: 'c9',
    title: 'Đổi chiều thời gian',
    constraint: 'Chèn một đoạn hồi tưởng ngắn gọn vỏn vẹn 3 câu ngay giữa lúc hành động đang diễn ra gấp gáp.',
    tag: 'Nhịp độ'
  },
  {
    id: 'c10',
    title: 'Chi tiết lặp ám ảnh',
    constraint: 'Sử dụng một hành động nhỏ hoặc đồ vật nhỏ lặp lại 3 lần trong cảnh như một điềm báo ngầm.',
    tag: 'Biểu tượng'
  }
];

// Hàm helper deterministic chọn thử thách theo số tuần trong năm
export function getWeeklyChallenge(date = new Date()): WritingChallenge {
  const target = new Date(date.valueOf());
  // Đặt về thứ Năm gần nhất để chuẩn tính số tuần theo ISO 8601
  target.setDate(target.getDate() + 3 - ((target.getDay() + 6) % 7));
  const firstDayOfYear = new Date(target.getFullYear(), 0, 4);
  const weekNumber = Math.floor(
    ((target.getTime() - firstDayOfYear.getTime()) / 86400000 - 3 + ((firstDayOfYear.getDay() + 6) % 7)) / 7
  ) + 1;

  const index = Math.abs(weekNumber) % WRITING_CHALLENGES.length;
  return WRITING_CHALLENGES[index];
}
