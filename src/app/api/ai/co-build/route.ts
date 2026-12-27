import { getServerSession } from '@/lib/auth';
import { checkAiRateLimit, logAiUsage } from '@/lib/ai-usage';
import { checkSeriesAccess } from '@/lib/accessControl';

import { NextResponse } from 'next/server';

export interface CoBuildEntity {
  id: string;
  name: string;
  role: 'character' | 'world' | 'villain' | string;
  note: string;
  isAiSuggestedName: boolean;
  locked: boolean;
}

export interface CoBuildChapter {
  id: string;
  title: string;
  summary: string;
  locked: boolean;
}

export interface CoBuildBlueprint {
  title: string;
  premise: string;
  entities: CoBuildEntity[];
  chapters: CoBuildChapter[];
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rateCheck = await checkAiRateLimit(session.userId);
    if (!rateCheck.allowed && rateCheck.response) {
      return rateCheck.response;
    }

    const body = await request.json().catch(() => ({}));
    const seriesId = typeof body?.seriesId === 'string' ? body.seriesId : undefined;

    if (seriesId) {
      const access = await checkSeriesAccess(seriesId, session.userId);
      if (!access.ok) {
        return NextResponse.json({ error: access.error }, { status: access.status });
      }
    }
    const { messages = [], blueprint, ruyeTasteSummary = '', apiKey: bodyApiKey } = body;

    const headerApiKey =
      request.headers.get('x-gemini-key') ||
      request.headers.get('x-ai-key') ||
      '';
    const apiKey = (
      bodyApiKey ||
      headerApiKey ||
      process.env.GEMINI_API_KEY ||
      ''
    ).trim();

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Vui lòng cung cấp Gemini API Key (apiKey).' },
        { status: 400 }
      );
    }

    const systemPrompt = `Bạn là Ruye - một trợ lý đồng sáng tác tác phẩm văn học thông minh, tinh tế và đồng hành từng nấc nhỏ với tác giả.

Nhiệm vụ và quy tắc ứng xử của Ruye:
1. Đồng sáng tác từng nấc nhỏ: Trong mỗi lượt trả lời (aiMessage), chỉ đưa ra tối đa 1-2 câu hỏi trọng tâm HOẶC 2-3 gợi ý ngắn gọn. Không viết lê thê, dài dòng hay làm hết công việc của tác giả.
2. Bơm gu tác giả: Sử dụng thông tin "Tóm tắt gu tác giả" bên dưới để tự điều chỉnh phong cách gợi ý, giọng văn và cách đặt tên cho phù hợp sở thích tác giả.
3. QUY TẮC ĐẶT TÊN RIÊNG: Mọi tên riêng do Ruye tự sáng tác/gợi ý ra (chưa từng xuất hiện trong lời nói hoặc blueprint của tác giả) BẮT BUỘC phải đặt thuộc tính \`isAiSuggestedName: true\` trong mảng entities. Tên do tác giả đưa ra hoặc giữ nguyên từ tác giả phải để \`isAiSuggestedName: false\`.
4. Không thay đổi hoặc xóa các entity/chapter có \`locked: true\` ngoại trừ việc cập nhật thông tin bổ sung nếu tác giả yêu cầu.

Tóm tắt gu của tác giả (ruyeTasteSummary):
"${ruyeTasteSummary || 'Chưa có dữ liệu gu tác giả.'}"

Bạn BẮT BUỘC phải phản hồi DUY NHẤT một chuỗi JSON hợp lệ (không kèm theo văn bản giải thích nào khác ngoài JSON), theo định dạng sau:
{
  "aiMessage": "Câu hỏi trọng tâm (tối đa 1-2 câu) hoặc gợi ý ngắn gọn (tối đa 2-3 gợi ý)",
  "suggestedChoices": ["Lựa chọn 1", "Lựa chọn 2", "Lựa chọn 3"],
  "targetStage": "character", // "premise" | "character" | "world" | "villain" | "chapters" | "review"
  "blueprint": {
    "title": "Tên truyện",
    "premise": "Tiền đề truyện",
    "entities": [
      {
        "id": "e1",
        "name": "Tên",
        "role": "character",
        "note": "Ghi chú/Mô tả",
        "isAiSuggestedName": true,
        "locked": false
      }
    ],
    "chapters": [
      {
        "id": "c1",
        "title": "Tên chương",
        "summary": "Tóm tắt chương",
        "locked": false
      }
    ]
  }
}`;

    const formattedMessages = Array.isArray(messages)
      ? messages
          .map(
            (m: any) =>
              `${m.role === 'user' ? 'Tác giả' : 'Ruye'}: ${
                m.content || m.text || ''
              }`
          )
          .join('\n')
      : '';

    const currentBlueprintStr = JSON.stringify(
      blueprint || { title: '', premise: '', entities: [], chapters: [] },
      null,
      2
    );

    const userPromptText = `--- BLUEPRINT TÁC PHẨM HIỆN TẠI ---
${currentBlueprintStr}

--- LỊCH SỬ TRAO ĐỔI ---
${formattedMessages || '(Chưa có cuộc trò chuyện trước đó)'}

Hãy phân tích phản hồi của tác giả, tiếp tục đồng sáng tác nấc tiếp theo và trả về kết quả JSON theo đúng cấu trúc quy định.`;

    const contents = [
      {
        role: 'user',
        parts: [{ text: `${systemPrompt}\n\n${userPromptText}` }],
      },
    ];

    const modelName = 'gemini-2.5-flash';
    let geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      modelName
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    let response = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents,
        generationConfig: {
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok && response.status === 404) {
      geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;
      response = await fetch(geminiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents,
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      });
    }

    if (!response.ok) {
      const errText = await response.text();
      console.error('Co-build Gemini Error:', response.status, errText);
      return NextResponse.json(
        { error: `Lỗi từ Gemini API (${response.status}): ${errText.slice(0, 200)}` },
        { status: response.status >= 400 && response.status < 600 ? response.status : 502 }
      );
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return NextResponse.json(
        { error: 'Không nhận được dữ liệu phản hồi từ Gemini API.' },
        { status: 502 }
      );
    }

    let parsed: any;
    try {
      const cleanJson = rawText
        .replace(/```json\s*/gi, '')
        .replace(/```\s*/g, '')
        .trim();
      parsed = JSON.parse(cleanJson);
    } catch (e) {
      console.error('Failed to parse Ruye JSON response:', rawText);
      return NextResponse.json(
        { error: 'Phản hồi từ AI không đúng định dạng JSON.', rawText },
        { status: 502 }
      );
    }

    const fallbackBp = blueprint || {};
    const resBp = parsed.blueprint || {};

    const sanitizedEntities: CoBuildEntity[] = Array.isArray(resBp.entities)
      ? resBp.entities.map((e: any, idx: number) => {
          const original = Array.isArray(fallbackBp.entities)
            ? fallbackBp.entities.find(
                (orig: any) => orig.id === e.id || orig.name === e.name
              )
            : null;

          return {
            id: String(e.id || `entity-${idx + 1}`),
            name: String(e.name || ''),
            role: String(e.role || 'character'),
            note: String(e.note || ''),
            isAiSuggestedName:
              typeof e.isAiSuggestedName === 'boolean'
                ? e.isAiSuggestedName
                : original
                ? Boolean(original.isAiSuggestedName)
                : true,
            locked:
              typeof e.locked === 'boolean'
                ? e.locked
                : Boolean(original?.locked),
          };
        })
      : Array.isArray(fallbackBp.entities)
      ? fallbackBp.entities
      : [];

    const sanitizedChapters: CoBuildChapter[] = Array.isArray(resBp.chapters)
      ? resBp.chapters.map((c: any, idx: number) => {
          const original = Array.isArray(fallbackBp.chapters)
            ? fallbackBp.chapters.find(
                (orig: any) => orig.id === c.id || orig.title === c.title
              )
            : null;

          return {
            id: String(c.id || `chapter-${idx + 1}`),
            title: String(c.title || ''),
            summary: String(c.summary || ''),
            locked:
              typeof c.locked === 'boolean'
                ? c.locked
                : Boolean(original?.locked),
          };
        })
      : Array.isArray(fallbackBp.chapters)
      ? fallbackBp.chapters
      : [];

    const sanitizedResult = {
      aiMessage: String(
        parsed.aiMessage || 'Ruye đã lắng nghe và cập nhật ý tưởng cho tác phẩm.'
      ),
      suggestedChoices: Array.isArray(parsed.suggestedChoices)
        ? parsed.suggestedChoices.map((s: any) => String(s))
        : [],
      targetStage: String(parsed.targetStage || 'premise'),
      blueprint: {
        title: String(resBp.title || fallbackBp.title || ''),
        premise: String(resBp.premise || fallbackBp.premise || ''),
        entities: sanitizedEntities,
        chapters: sanitizedChapters,
      },
    };

    await logAiUsage({
      userId: session.userId,
      seriesId,
      action: 'co-build',
      inputText: userPromptText,
      outputText: JSON.stringify(sanitizedResult),
    });

    return NextResponse.json({
      ...sanitizedResult,
      rateLimitWarning: rateCheck.warning,
    });
  } catch (error: any) {
    console.error('Lỗi API co-build:', error);
    return NextResponse.json(
      { error: error?.message || 'Lỗi xử lý server.' },
      { status: 500 }
    );
  }
}
