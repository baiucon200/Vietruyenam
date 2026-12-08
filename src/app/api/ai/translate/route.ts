import { NextResponse } from 'next/server';
import { parseAiConfig, generateAiText } from '@/lib/ai-adapter';

export async function POST(request: Request) {
  try {
    const { text, direction, glossaryNames } = await request.json();

    const { config, errorResponse } = parseAiConfig(request);
    if (errorResponse) return errorResponse;

    if (!text || !text.trim()) {
      return NextResponse.json(
        { error: 'Thiếu văn bản cần dịch (text).' },
        { status: 400 }
      );
    }

    const dir = direction === 'en-to-vi' ? 'en-to-vi' : 'vi-to-en';
    const sourceLang = dir === 'vi-to-en' ? 'tiếng Việt' : 'tiếng Anh';
    const targetLang = dir === 'vi-to-en' ? 'tiếng Anh (English)' : 'tiếng Việt';

    const glossaryList =
      Array.isArray(glossaryNames) && glossaryNames.length > 0
        ? glossaryNames.join(', ')
        : '(Không có thuật ngữ cụ thể)';

    const systemPrompt = `Bạn là một dịch giả chuyên nghiệp chuyên dịch tiểu thuyết và văn học nghệ thuật. Nhiệm vụ của bạn là dịch văn bản được cung cấp từ ${sourceLang} sang ${targetLang}.

YÊU CẦU NGHIÊM NGẶT:
1. Dịch tự nhiên, uyển chuyển, giữ nguyên sắc thái biểu cảm, văn phong tiểu thuyết hoặc kịch bản gốc.
2. Giữ nguyên hoặc dịch thuật ngữ/tên riêng chuẩn xác theo danh sách thuật ngữ/tên nhân vật trong truyện (nếu có): [${glossaryList}].
3. KHÔNG thêm lời mở đầu hay kết thúc dư thừa (như "Dưới đây là bản dịch...", "Chúc bạn một ngày tốt lành...", v.v.). Chỉ trả về nội dung đã dịch.

VĂN BẢN CẦN DỊCH:
${text.trim()}

Hãy dịch văn bản ngay lập tức:`;

    const aiRes = await generateAiText(config!, systemPrompt);
    const aiResJson = await aiRes.json();

    if (!aiRes.ok) {
      return NextResponse.json(aiResJson, { status: aiRes.status });
    }

    const generatedText = aiResJson.text;

    if (!generatedText) {
      return NextResponse.json(
        { error: 'Không nhận được kết quả dịch từ AI API.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ text: generatedText.trim() });
  } catch (error) {
    console.error('Error in AI translate route:', error);
    return NextResponse.json({ error: 'Lỗi server khi gọi dịch thuật AI.' }, { status: 500 });
  }
}

