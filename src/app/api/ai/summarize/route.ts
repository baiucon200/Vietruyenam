import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { mode, text, codexNames, apiKey } = await request.json();

    if (!apiKey || !apiKey.trim()) {
      return NextResponse.json({ error: 'Chưa cấu hình Gemini API Key. Vui lòng nhập API Key ở phần Cài đặt AI.' }, { status: 400 });
    }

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

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse&key=${apiKey.trim()}`;

    const geminiRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }),
    });

    if (!geminiRes.ok) {
      const errorData = await geminiRes.text();
      console.error('Gemini API Error:', errorData);
      return NextResponse.json({ error: `Lỗi từ Gemini API: ${geminiRes.status} - ${geminiRes.statusText}` }, { status: 502 });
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
          console.error('Streaming error in summarize route:', error);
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
    console.error('Error in AI summarize route:', error);
    return NextResponse.json({ error: 'Lỗi server khi gọi AI tóm tắt.' }, { status: 500 });
  }
}

