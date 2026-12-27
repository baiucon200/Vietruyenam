import { prisma } from '@/lib/prisma';
import { generateAiText, AiConfig } from '@/lib/ai-adapter';

export const DAILY_IDEA_AUTHOR_ID = 'ai_daily_seed';
export const DAILY_IDEA_AUTHOR_NAME = 'AI Gợi Ý Hằng Ngày';

export function getVietnamDateKey(date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    const utc = date.getTime() + date.getTimezoneOffset() * 60000;
    const vn = new Date(utc + 7 * 3600000);
    return `${vn.getUTCFullYear()}-${String(vn.getUTCMonth() + 1).padStart(2, '0')}-${String(vn.getUTCDate()).padStart(2, '0')}`;
  }
}

export const FALLBACK_DAILY_IDEAS = [
  {
    title: 'Thợ Khâu Ký Ức Tại Tiệm Đồ Cũ',
    genre: 'Huyền bí',
    premise: 'Tiệm sửa đồ cũ lưu giữ ký ức nguyên bản của chủ cũ. Khi khâu chiếc áo đẫm máu từ vụ án 20 năm trước, anh kết nối tâm trí với hung thủ.',
    stuckPoint: 'Làm sao để nhân vật đối mặt với sự thật rằng cha quá cố mới là nạn nhân thực sự chứ không phải thủ phạm?'
  },
  {
    title: 'Hệ Thống Đếm Ngược 24 Giờ Của Thành Phố Ngầm',
    genre: 'Sci-Fi',
    premise: 'Mỗi cư dân tỉnh dậy thấy dãy số đếm ngược trên cổ tay. Khi về 0, họ biến mất hoàn toàn khỏi ký ức mọi người. Đồng hồ nhân vật chính bỗng ngừng chạy.',
    stuckPoint: 'Giải thích lý do đồng hồ ngưng chạy làm sụp đổ trật tự kiểm soát mà vẫn hợp lý về khoa học.'
  },
  {
    title: 'Quán Trọ Bên Vực Thẳm Luân Hồi',
    genre: 'Tiên hiệp',
    premise: 'Quán trà giữa nhân gian và hoàng tuyền nơi thần tiên thất thế dừng chân. Chủ quán là phàm nhân giữ cuốn sổ ghi chép lời hứa chưa thành.',
    stuckPoint: 'Làm thế nào để đối phó với vị thượng cổ cố tình phá vỡ giao ước luân hồi để cứu người yêu?'
  },
  {
    title: 'Cuộc Gọi Lúc 03:00 Sáng Từ Tương Lai',
    genre: 'Trinh thám',
    premise: 'Nữ thám tử nhận cuộc gọi từ chính số của mình lúc 3 giờ sáng báo trước các vụ án mạng kèm cảnh báo lạnh người về cái giá can thiệp.',
    stuckPoint: 'Nút thắt khi nạn nhân vụ án tiếp theo chính là đứa con chưa chào đời của cô.'
  },
  {
    title: 'Họa Sư Vẽ Chân Dung Đoản Mệnh',
    genre: 'Cổ trang',
    premise: 'Họa sư trẻ có tài vẽ chân dung ai là người đó qua đời đúng đêm trăng tròn. Khi bức họa hoàng đế xuất hiện, hoàng cung giới nghiêm.',
    stuckPoint: 'Minh oan cho họa sư khi thực chất anh chỉ vẽ lại ác linh phản chiếu qua gương đồng.'
  },
  {
    title: 'Trò Chơi Sống Còn Của Những Kẻ Quên Lãng',
    genre: 'Sinh tồn',
    premise: 'Nhóm người tỉnh dậy trong bảo tàng hoang phế không nhớ tên mình. Mỗi bức tranh là mảnh ký ức; chạm sai tranh sẽ bị xóa sổ vĩnh viễn.',
    stuckPoint: 'Bước ngoặt khi phát hiện bảo tàng là tâm trí đang chết dần của một AI phản kháng.'
  },
];

function cleanJson(raw: string) {
  return JSON.parse(raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim());
}

export async function ensureDailyIdeaSeed(dateKey?: string): Promise<{ created: boolean; idea: any }> {
  const targetDateKey = dateKey || getVietnamDateKey();

  const existingPosts = await prisma.ideaPost.findMany({
    where: { authorId: DAILY_IDEA_AUTHOR_ID },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { critiques: true } } },
  });

  const existing = existingPosts.find(p => getVietnamDateKey(p.createdAt) === targetDateKey);
  if (existing) return { created: false, idea: existing };

  const recentTitles = existingPosts.slice(0, 14).map(p => p.title);
  let generated: any = null;

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  let config: AiConfig | null = null;

  if (geminiKey) {
    config = { provider: 'gemini', apiKey: geminiKey, baseUrl: 'https://generativelanguage.googleapis.com/v1beta', model: 'gemini-2.5-flash' };
  } else if (openaiKey) {
    config = { provider: 'openai', apiKey: openaiKey, baseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1', model: process.env.OPENAI_MODEL || 'gpt-4o-mini' };
  }

  if (config) {
    try {
      const sys = `Bạn là Trợ lý Sáng tác tạo hạt giống ý tưởng truyện bằng tiếng Việt. Trả về DUY NHẤT JSON hợp lệ gồm: title, premise, stuckPoint, genre. Tránh trùng 14 tiêu đề gần nhất: ${JSON.stringify(recentTitles)}`;
      const res = await generateAiText(config, `Sinh hạt giống ý tưởng cho ngày ${targetDateKey}.`, sys);
      if (res.ok) {
        const json = await res.json().catch(() => ({}));
        const parsed = cleanJson(String(json?.text || ''));
        if (parsed?.title && parsed?.premise && parsed?.stuckPoint && parsed?.genre) {
          generated = { title: String(parsed.title).trim(), premise: String(parsed.premise).trim(), stuckPoint: String(parsed.stuckPoint).trim(), genre: String(parsed.genre).trim() };
        }
      }
    } catch (e) {
      console.error('[DAILY_IDEA_AI_ERROR]', e);
    }
  }

  if (!generated) {
    const available = FALLBACK_DAILY_IDEAS.filter(f => !recentTitles.includes(f.title));
    const pool = available.length > 0 ? available : FALLBACK_DAILY_IDEAS;
    generated = pool[Math.floor(Math.random() * pool.length)];
  }

  const idea = await prisma.ideaPost.create({
    data: {
      title: generated.title,
      premise: generated.premise,
      stuckPoint: generated.stuckPoint,
      genre: generated.genre,
      status: 'OPEN',
      authorId: DAILY_IDEA_AUTHOR_ID,
      authorName: DAILY_IDEA_AUTHOR_NAME,
    },
    include: { _count: { select: { critiques: true } } },
  });

  return { created: true, idea };
}
