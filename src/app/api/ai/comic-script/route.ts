import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { sceneText, codexSummary, apiKey } = await request.json();

    if (!apiKey || !apiKey.trim()) {
      return NextResponse.json(
        { error: 'Chưa cấu hình Gemini API Key. Vui lòng nhập API Key ở phần Cài đặt AI.' },
        { status: 400 }
      );
    }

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

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse&key=${apiKey.trim()}`;

    const geminiRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: systemPrompt }],
          },
        ],
      }),
    });

    if (!geminiRes.ok) {
      const errorData = await geminiRes.text();
      console.error('Gemini API Error (Comic Script):', errorData);
      return NextResponse.json(
        { error: `Lỗi từ Gemini API: ${geminiRes.status} - ${geminiRes.statusText}` },
        { status: 502 }
      );
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(controller) {
        const reader = geminiRes.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        try {
          let buffer = '';
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              const trimmedLine = line.trim();
              if (trimmedLine.startsWith('data:')) {
                const jsonStr = trimmedLine.slice(5).trim();
                if (jsonStr) {
                  try {
                    const parsed = JSON.parse(jsonStr);
                    const chunkText = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (chunkText) {
                      controller.enqueue(encoder.encode(chunkText));
                    }
                  } catch (e) {
                    // Ignore JSON parse errors on partial chunks
                  }
                }
              }
            }
          }
        } catch (error) {
          console.error('Streaming error in comic-script route:', error);
          controller.error(error);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    });
  } catch (error) {
    console.error('Error in AI comic-script route:', error);
    return NextResponse.json({ error: 'Lỗi server khi tạo phân cảnh truyện tranh.' }, { status: 500 });
  }
}

