import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const {
      recentText,
      instruction,
      previousBookSummaries,
      recentChapterSummaries,
      relevantCodex,
      apiKey,
    } = await request.json();

    if (!apiKey || !apiKey.trim()) {
      return NextResponse.json(
        { error: 'Chưa cấu hình Gemini API Key. Vui lòng nhập API Key ở phần Cài đặt AI.' },
        { status: 400 }
      );
    }

    if (!recentText || !recentText.trim()) {
      return NextResponse.json(
        { error: 'Thiếu ngữ cảnh văn bản gần nhất (recentText).' },
        { status: 400 }
      );
    }

    // Format previous book summaries
    const booksSection =
      Array.isArray(previousBookSummaries) && previousBookSummaries.length > 0
        ? previousBookSummaries
            .map(
              (b: any, idx: number) =>
                `Tập ${idx + 1} (${b.title || ''}):\n${b.summary || '(Không có tóm tắt)'}`
            )
            .join('\n\n')
        : '(Không có tóm tắt các tập trước)';

    // Format recent chapter summaries
    const chaptersSection =
      Array.isArray(recentChapterSummaries) && recentChapterSummaries.length > 0
        ? recentChapterSummaries
            .map(
              (c: any, idx: number) =>
                `Chương liền trước ${idx + 1} (${c.title || ''}):\n${c.summary || '(Không có tóm tắt)'}`
            )
            .join('\n\n')
        : '(Không có tóm tắt các chương liền trước)';

    // Format relevant codex
    const codexSection =
      Array.isArray(relevantCodex) && relevantCodex.length > 0
        ? relevantCodex
            .map(
              (c: any) =>
                `- [${c.category}] ${c.name}: ${c.description || ''} | Xưng hô (PronounsRule): ${c.pronounsRule || 'Không có'} | Trạng thái (StatusNote): ${c.statusNote || 'Không có'}`
            )
            .join('\n')
        : '(Không có mục Codex liên quan)';

    const userInstruction = instruction && instruction.trim() ? instruction.trim() : '(Không có gợi ý cụ thể, hãy tự phát triển tự nhiên từ mạch truyện)';

    const systemPrompt = `Bạn là một đồng tác giả tiểu thuyết chuyên nghiệp. Nhiệm vụ của bạn là viết tiếp trực tiếp mạch văn từ cuối đoạn văn bản hiện tại ("recentText") với độ dài khoảng 300–500 từ bằng tiếng Việt.

YÊU CẦU NGHIÊM NGẶT:
1. KHÔNG tóm tắt lại đoạn trước, KHÔNG thêm lời mở đầu hay kết thúc kiểu trợ lý AI (như "Dưới đây là phần viết tiếp...", "Chúc tác giả viết tốt...", v.v.). Bắt đầu viết ngay lập tức vào tiếp đoạn văn.
2. Tuân thủ tuyệt đối quy tắc xưng hô ("pronounsRule") và trạng thái/vị trí/thương tích hiện tại ("statusNote") của từng nhân vật trong phần Codex liên quan.
3. Đảm bảo tính nhất quán chặt chẽ với cốt truyện tổng thể qua tóm tắt các tập trước ("previousBookSummaries") và các chương liền trước ("recentChapterSummaries").
4. Bám sát gợi ý của tác giả (nếu có): "${userInstruction}".

THÔNG TIN NGỮ CẢNH:

=== TÓM TẮT CÁC TẬP TRƯỚC ===
${booksSection}

=== TÓM TẮT CÁC CHƯƠNG LIỀN TRƯỚC ===
${chaptersSection}

=== CODEX LIỀN QUAN ===
${codexSection}

=== ĐOẠN VĂN HIỆN TẠI (RECENT TEXT) ===
${recentText}

Hãy viết tiếp đoạn văn tiếp theo ngay lập tức:`;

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
      console.error('Gemini API Error:', errorData);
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
          console.error('Streaming error in continue route:', error);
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
    console.error('Error in AI continue route:', error);
    return NextResponse.json({ error: 'Lỗi server khi gọi AI viết tiếp.' }, { status: 500 });
  }
}

