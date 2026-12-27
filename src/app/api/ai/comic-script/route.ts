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

    const { sceneText, codexSummary } = body;

    const { config, errorResponse } = parseAiConfig(request);
    if (errorResponse) return errorResponse;

    if (!sceneText || !sceneText.trim()) {
      return NextResponse.json(
        { error: 'Thiếu đoạn văn bản cảnh truyện (sceneText).' },
        { status: 400 }
      );
    }

    const codexContext = codexSummary && codexSummary.trim() ? codexSummary.trim() : '(Không có tóm tắt Codex cụ thể)';

    const systemPrompt = `Bạn là một đạo diễn hoạt hình và họa sĩ storyboard chuyên nghiệp. Nhiệm vụ của bạn là chuyển đổi đoạn văn bản cảnh truyện tiểu thuyết tiếng Việt được cung cấp thành danh sách phân cảnh truyện tranh (comic storyboard).

YÊU CẦU NGHIÊM NGẶT:
1. Chia thành các phân cảnh hợp lý, tối đa 6–8 khung (panels) cho mỗi lần chuyển đổi.
2. Mỗi khung bao gồm các mục rõ ràng theo định dạng sau:
   - Khung số [1, 2, 3...]
   - Góc máy & Bối cảnh (Camera angle & Setting): Miêu tả chi tiết góc nhìn (toàn cảnh, trung cảnh, cận cảnh, góc thấp...) và bối cảnh không gian.
   - Nhân vật & Biểu cảm/Hành động (Characters & Action/Expression): Miêu tả tư thế, biểu cảm khuôn mặt và hành động của nhân vật.
   - Lời thoại / SFX (Dialogue / Sound Effects): Các câu thoại trích dẫn từ truyện hoặc âm thanh hiệu ứng (SFX) phù hợp.
3. Tuyệt đối KHÔNG bịa thêm chi tiết mâu thuẫn hoặc sai lệch với tóm tắt Codex của truyện (codexSummary): "${codexContext}".
4. Trình bày bằng tiếng Việt rõ ràng, sinh động, dễ làm kịch bản vẽ truyện tranh.

ĐOẠN VĂN BẢN CẢNH TRUYỆN:
${sceneText}

Hãy tạo danh sách phân cảnh truyện tranh ngay lập tức:`;

    await logAiUsage({
      userId: session.userId,
      seriesId,
      action: 'comic-script',
      inputText: systemPrompt,
      outputText: '',
      estimated: true,
    });

    return await streamAiText(config!, systemPrompt);
  } catch (error) {
    console.error('Error in AI comic-script route:', error);
    return NextResponse.json({ error: 'Lỗi server khi tạo phân cảnh truyện tranh.' }, { status: 500 });
  }
}


