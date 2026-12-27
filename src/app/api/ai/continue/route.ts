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

    const {
      recentText,
      instruction,
      previousBookSummaries,
      recentChapterSummaries,
      relevantCodex,
    } = body;

    const { config, errorResponse } = parseAiConfig(request);
    if (errorResponse) return errorResponse;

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

    await logAiUsage({
      userId: session.userId,
      seriesId,
      action: 'continue',
      inputText: systemPrompt,
      outputText: '',
      estimated: true,
    });

    return await streamAiText(config!, systemPrompt);
  } catch (error) {
    console.error('Error in AI continue route:', error);
    return NextResponse.json({ error: 'Lỗi server khi gọi AI viết tiếp.' }, { status: 500 });
  }
}


