import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { parseAiConfig, generateAiText } from '@/lib/ai-adapter';
import { getServerSession } from '@/lib/auth';
import { checkAiRateLimit, logAiUsage } from '@/lib/ai-usage';
import { buildAiCacheKey, getCachedAiResult, setCachedAiResult } from '@/lib/ai-cache';

async function checkSeriesAccess(seriesId: string, userId: string) {
  const series = await prisma.series.findFirst({
    where: { id: seriesId, userId },
    select: { id: true },
  });
  return !!series;
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const {
      seriesId,
      anchorEventId,
      entryType = 'CANON_CORE',
      perspective = 'OMNISCIENT',
      draftText = '',
      forceRefresh = false,
    } = body;

    if (!seriesId || typeof seriesId !== 'string') {
      return NextResponse.json({ error: 'Thiếu seriesId.' }, { status: 400 });
    }

    if (!(await checkSeriesAccess(seriesId, session.userId))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (!anchorEventId || typeof anchorEventId !== 'string') {
      return NextResponse.json({ error: 'Cần chọn mốc neo (anchorEventId) trước khi tạo Scene Brief.' }, { status: 400 });
    }

    if (!draftText || typeof draftText !== 'string' || !draftText.trim()) {
      return NextResponse.json({ error: 'Thiếu nội dung draftText.' }, { status: 400 });
    }

    const trimmedDraft = draftText.slice(0, 6000);
    const cacheKey = buildAiCacheKey({
      action: 'scene-brief',
      seriesId,
      anchorEventId,
      entryType,
      perspective,
      excerpt: trimmedDraft,
    });

    if (!forceRefresh) {
      const cached = await getCachedAiResult<{
        metaSuggestion: string;
        sceneBrief: string;
      }>(cacheKey);

      if (cached) {
        console.log(`[AI_CACHE_HIT] action: scene-brief | seriesId: ${seriesId} | anchorEventId: ${anchorEventId} | cacheKey: ${cacheKey.slice(0, 10)}...`);
        return NextResponse.json({
          ...cached,
          cached: true,
        });
      }
    }

    const rateCheck = await checkAiRateLimit(session.userId);
    if (!rateCheck.allowed && rateCheck.response) {
      return rateCheck.response;
    }

    const { config, errorResponse } = parseAiConfig(request);
    if (errorResponse || !config) {
      return errorResponse!;
    }

    const [series, anchorEvent] = await Promise.all([
      prisma.series.findUnique({
        where: { id: seriesId },
        select: { id: true, title: true, description: true },
      }),
      prisma.anchorEvent.findUnique({
        where: { id: anchorEventId },
        select: { id: true, code: true, title: true, summary: true, orderIndex: true },
      }),
    ]);

    if (!series || !anchorEvent) {
      return NextResponse.json({ error: 'Không tìm thấy series hoặc mốc neo.' }, { status: 404 });
    }

    const systemInstruction = [
      'Bạn là Biên tập viên AI chuyên tổng hợp Scene Brief và gợi ý meta ngắn cho dự án Ycotloi.',
      'Nhiệm vụ: Dựa vào mốc neo và nội dung chương, sinh ra:',
      '1. metaSuggestion: Gợi ý chỉnh sửa meta ngắn gọn (tiêu đề, góc nhìn, độ tin cậy nếu cần).',
      '2. sceneBrief: Một bản Scene Brief tĩnh súc tích gồm các mục: [Bối cảnh], [Nhân vật xuất hiện], [Xung đột trọng tâm], [Ý nghĩa mốc neo].',
      'Trả về DUY NHẤT JSON hợp lệ theo cấu trúc:',
      '{"metaSuggestion":"...","sceneBrief":"..."}',
    ].join('\n');

    const prompt = [
      `Series: ${series.title}`,
      `EntryType: ${entryType} | Perspective: ${perspective}`,
      `AnchorEvent: [${anchorEvent.code || anchorEvent.id}] ${anchorEvent.title} — ${anchorEvent.summary || ''}`,
      'DraftText (Excerpt):',
      trimmedDraft,
      'Hãy tạo JSON metaSuggestion và sceneBrief theo yêu cầu.',
    ].join('\n\n');

    const aiRes = await generateAiText(config, prompt, systemInstruction);
    if (!aiRes.ok) {
      return aiRes;
    }

    const aiJson = await aiRes.json().catch(() => ({}));
    const rawText = String(aiJson?.text || '');
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    let parsed: any = {};
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = {
        metaSuggestion: 'Giữ nguyên tiêu đề và thiết lập hiện tại, tăng cường miêu tả không gian.',
        sceneBrief: `### SCENE BRIEF\n- **Bối cảnh**: ${anchorEvent.title}\n- **Xung đột**: ${cleaned.slice(0, 300)}`,
      };
    }

    await logAiUsage({
      userId: session.userId,
      seriesId,
      action: 'scene-brief',
      inputText: prompt,
      outputText: rawText,
    });

    const responsePayload = {
      metaSuggestion: String(parsed?.metaSuggestion || 'Thiết lập meta hiện tại phù hợp.'),
      sceneBrief: String(parsed?.sceneBrief || '### SCENE BRIEF\n(Chưa có nội dung brief)'),
      rateLimitWarning: rateCheck.warning,
      usedCount: rateCheck.usedCount,
      limit: rateCheck.limit,
    };

    await setCachedAiResult(
      {
        userId: session.userId,
        seriesId,
        anchorId: anchorEventId,
        action: 'scene-brief',
        cacheKey,
      },
      responsePayload
    );

    return NextResponse.json({
      ...responsePayload,
      cached: false,
    });
  } catch (err: any) {
    console.error('scene-brief error:', err);
    return NextResponse.json(
      { error: err?.message || 'Lỗi khi tạo Scene Brief.' },
      { status: 500 }
    );
  }
}

