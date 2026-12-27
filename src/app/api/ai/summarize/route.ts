import { getServerSession } from '@/lib/auth';
import { checkAiRateLimit, logAiUsage } from '@/lib/ai-usage';
import { checkSeriesAccess } from '@/lib/accessControl';

import { NextResponse } from 'next/server';
import { parseAiConfig, streamAiText } from '@/lib/ai-adapter';

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const seriesId = typeof body?.seriesId === 'string' ? body.seriesId : undefined;

    if (seriesId) {
      const access = await checkSeriesAccess(seriesId, session.userId);
      if (!access.ok) {
        return NextResponse.json({ error: access.error }, { status: access.status });
      }
    }

    const rateCheck = await checkAiRateLimit(session.userId);
    if (!rateCheck.allowed && rateCheck.response) {
      return rateCheck.response;
    }

    const { mode, text, codexNames } = body;

    const { config, errorResponse } = parseAiConfig(request);
    if (errorResponse) return errorResponse;

    if (!text || !text.trim() || text.trim().length < 10) {
      return NextResponse.json({ error: 'Văn bản quá ngắn để thực hiện tóm tắt.' }, { status: 400 });
    }

    let prompt = '';
    const namesList = Array.isArray(codexNames) ? codexNames.join(', ') : '';

    if (mode === 'chapter') {
      prompt = `Bạn là một trợ lý AI chuyên nghiệp phân tích văn bản tiểu thuyết.
Dưới đây là nội dung chương truyện cần tóm tắt.
Danh sách tên nhân vật / địa điểm / vật phẩm / quy tắc chuẩn (Codex) trong truyện (nếu có): [${namesList}].

YÊU CẦU NGHIÊM NGẶT:
- Chỉ dùng thông tin có thật trong văn bản được cung cấp, tuyệt đối không bịa thêm tình tiết ngoài văn bản.
- Giữ đúng chính xác tên các thực thể trong danh sách [codexNames] (nếu xuất hiện).
- Trả về kết quả ĐÚNG 4 gạch đầu dòng ngắn gọn (tổng dung lượng tối đa 300 từ) theo định dạng chính xác sau:
- Sự kiện chính đã xảy ra: ...
- Biến động nhân vật (vị trí, thương tích, quan hệ): ...
- Manh mối / vật phẩm / quy tắc mới lộ diện: ...
- Điểm mở nối sang chương hoặc tập tiếp theo: ...

NỘI DUNG CHƯƠNG:
${text}`;
    } else if (mode === 'book') {
      prompt = `Bạn là một trợ lý AI chuyên nghiệp tổng hợp cốt truyện tiểu thuyết.
Dưới đây là chuỗi tóm tắt của các chương trong tập truyện:
${text}

YÊU CẦU NGHIÊM NGẶT:
- Nén các tóm tắt chương trên thành bản tóm tắt chung của cả Tập (tối đa 250 từ).
- Giữ mạch nối đuôi liền mạch sang tập sau, phản ánh tiến trình cốt truyện và sự phát triển của tập này.
- Trả về văn bản súc tích, rõ ràng bằng tiếng Việt.`;
    } else {
      return NextResponse.json({ error: 'Chế độ (mode) tóm tắt không hợp lệ.' }, { status: 400 });
    }

    await logAiUsage({
      userId: session.userId,
      seriesId,
      action: 'summarize',
      inputText: prompt,
      outputText: '',
      estimated: true,
    });

    return await streamAiText(config!, prompt);
  } catch (error) {
    console.error('Error in AI summarize route:', error);
    return NextResponse.json({ error: 'Lỗi server khi gọi AI tóm tắt.' }, { status: 500 });
  }
}


