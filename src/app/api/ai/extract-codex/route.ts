import { getServerSession } from '@/lib/auth';
import { checkAiRateLimit, logAiUsage } from '@/lib/ai-usage';
import { checkSeriesAccess } from '@/lib/accessControl';

import { NextResponse } from 'next/server';
import { parseAiConfig, generateAiText } from '@/lib/ai-adapter';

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

    const { chapterContent, chapterSummary, existingCodex } = body;

    const { config, errorResponse } = parseAiConfig(request);
    if (errorResponse) return errorResponse;

    if (!chapterContent || !chapterContent.trim()) {
      return NextResponse.json(
        { error: 'Nội dung chương trống. Vui lòng cung cấp nội dung chương để kiểm tra tính nhất quán.' },
        { status: 400 }
      );
    }

    const codexSummary =
      Array.isArray(existingCodex) && existingCodex.length > 0
        ? existingCodex
            .map(
              (c: any) =>
                `- [${c.category}] ${c.name} (Bí danh: ${c.aliases || 'Không'}, Xưng hô: ${c.pronounsRule || 'N/A'}, Trạng thái hiện tại: ${c.statusNote || 'N/A'}): ${c.description || ''}`
            )
            .join('\n')
        : '(Chưa có mục Codex nào)';

    const prompt = `Bạn là một biên tập viên tiểu thuyết và chuyên gia kiểm tra tính nhất quán (continuity editor) sắc bén. Nhiệm vụ của bạn là rà soát chương truyện hiện tại so với dữ liệu bách khoa (Codex) hiện có của bộ truyện để phát hiện các điểm mâu thuẫn/lệch lạc và đề xuất cập nhật Codex.

DỮ LIỆU CODEX HIỆN CÓ CỦA BỘ TRUYỆN:
${codexSummary}

TÓM TẮT CHƯƠNG HIỆN TẠI:
${chapterSummary ? chapterSummary.trim() : '(Chưa có tóm tắt)'}

NỘI DUNG CHƯƠNG HIỆN TẠI:
${chapterContent.trim()}

YÊU CẦU NGHIÊM NGẶT VỀ ĐỊNH DẠNG VÀ NỘI DUNG:
1. Phân tích nội dung và trả về ĐÚNG định dạng JSON dạng Object với 2 trường chính:
   - "contradictions": Mảng các object chứa các điểm mâu thuẫn / lệch lạc (ví dụ: nhân vật đã chết nhưng xuất hiện, sai quy tắc xưng hô, thay đổi tình trạng vật phẩm/vết thương mâu thuẫn với Codex). Mỗi object gồm:
     + "title": Tiêu đề ngắn gọn về điểm mâu thuẫn (ví dụ: "Mâu thuẫn trạng thái nhân vật A").
     + "description": Giải thích chi tiết sự mâu thuẫn giữa chương và Codex.
   - "suggestions": Mảng các object chứa các mục Codex mới hoặc đề xuất cập nhật trạng thái mục Codex hiện có dựa trên chương này. Mỗi object gồm:
     + "name": Tên mục Codex cần thêm hoặc cập nhật.
     + "category": Phân loại ("CHARACTER", "LOCATION", "ITEM", "RULE", "EVENT").
     + "description": Mô tả ngắn gọn.
     + "pronounsRule": Quy tắc xưng hô (nếu có).
     + "statusNote": Trạng thái mới ghi nhận trong chương này.

2. Trả về thuần túy JSON (có thể bọc trong \`\`\`json ... \`\`\`), không kèm văn bản thừa ngoài JSON. Nếu không có mâu thuẫn nào, trả về mảng "contradictions" rỗng.

Hãy trả về kết quả JSON kiểm tra tính nhất quán ngay lập tức:`;

    const aiRes = await generateAiText(config!, prompt);
    const aiResJson = await aiRes.json();

    if (!aiRes.ok) {
      return NextResponse.json(aiResJson, { status: aiRes.status });
    }

    const generatedText = aiResJson.text;

    if (!generatedText) {
      return NextResponse.json(
        { error: 'Không nhận được kết quả phản hồi từ AI API.' },
        { status: 502 }
      );
    }

    let cleanedJsonText = generatedText.trim();
    if (cleanedJsonText.startsWith('```')) {
      cleanedJsonText = cleanedJsonText.replace(/^```(json)?/, '').replace(/```$/, '').trim();
    }

    let parsedResult = { contradictions: [], suggestions: [] };
    try {
      parsedResult = JSON.parse(cleanedJsonText);
    } catch (parseError) {
      console.error('Failed to parse AI JSON response for consistency check:', generatedText);
      return NextResponse.json(
        { error: 'AI trả về định dạng không phải JSON hợp lệ. Vui lòng thử lại.' },
        { status: 502 }
      );
    }

    await logAiUsage({
      userId: session.userId,
      seriesId,
      action: 'extract-codex',
      inputText: prompt,
      outputText: generatedText,
    });

    return NextResponse.json({
      contradictions: Array.isArray(parsedResult.contradictions) ? parsedResult.contradictions : [],
      suggestions: Array.isArray(parsedResult.suggestions) ? parsedResult.suggestions : [],
      rateLimitWarning: rateCheck.warning,
    });
  } catch (error) {
    console.error('Error in AI consistency check route:', error);
    return NextResponse.json({ error: 'Lỗi server khi gọi AI kiểm tra nhất quán.' }, { status: 500 });
  }
}


