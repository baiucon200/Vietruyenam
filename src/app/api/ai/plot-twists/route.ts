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
      return NextResponse.json({ error: 'Cần chọn mốc neo (anchorEventId) trước khi gọi nút thắt.' }, { status: 400 });
    }

    if (!draftText || typeof draftText !== 'string' || !draftText.trim()) {
      return NextResponse.json({ error: 'Thiếu nội dung draftText.' }, { status: 400 });
    }

    const trimmedDraft = draftText.slice(0, 6000);
    const cacheKey = buildAiCacheKey({
      action: 'plot-twists',
      seriesId,
      anchorEventId,
      entryType,
      perspective,
      excerpt: trimmedDraft,
    });

    if (!forceRefresh) {
      const cached = await getCachedAiResult<{
        summary: string;
        twists: Array<{ title: string; description: string; impact: string }>;
      }>(cacheKey);

      if (cached) {
        console.log(`[AI_CACHE_HIT] action: plot-twists | seriesId: ${seriesId} | anchorEventId: ${anchorEventId} | cacheKey: ${cacheKey.slice(0, 10)}...`);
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
      'Bạn là Biên tập viên AI chuyên gợi ý nút thắt cốt truyện (plot twists) cho dự án Ycotloi.',
      'Nhiệm vụ: Dựa vào mốc neo (AnchorEvent) và bản thảo hiện tại, trả về ĐÚNG 2 hoặc 3 gợi ý nút thắt cốt truyện kịch tính, bất ngờ nhưng logic, gắn chặt với mốc neo đã chọn.',
      'Trả về DUY NHẤT JSON hợp lệ theo cấu trúc:',
      '{"summary":"...","twists":[{"title":"...","description":"...","impact":"..."}]}',
    ].join('\n');

    const prompt = [
      `Series: ${series.title}`,
      `EntryType: ${entryType} | Perspective: ${perspective}`,
      `AnchorEvent: [${anchorEvent.code || anchorEvent.id}] ${anchorEvent.title} — ${anchorEvent.summary || ''}`,
      'DraftText (Excerpt):',
      trimmedDraft,
      'Hãy gợi ý chính xác 2-3 nút thắt dưới dạng JSON yêu cầu.',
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
        summary: cleaned.slice(0, 300),
        twists: [
          {
            title: 'Nút thắt phát sinh 1',
            description: cleaned.slice(0, 400),
            impact: 'Tăng độ căng thẳng cho mạch truyện.',
          },
        ],
      };
    }

    const twists = Array.isArray(parsed?.twists)
      ? parsed.twists.slice(0, 3).map((t: any) => ({
          title: String(t?.title || 'Nút thắt'),
          description: String(t?.description || ''),
          impact: String(t?.impact || ''),
        }))
      : [];

    await logAiUsage({
      userId: session.userId,
      seriesId,
      action: 'plot-twists',
      inputText: prompt,
      outputText: rawText,
    });

    const responsePayload = {
      summary: String(parsed?.summary || 'Gợi ý các nút thắt gắn với mốc neo.'),
      twists,
      rateLimitWarning: rateCheck.warning,
      usedCount: rateCheck.usedCount,
      limit: rateCheck.limit,
    };

    await setCachedAiResult(
      {
        userId: session.userId,
        seriesId,
        anchorId: anchorEventId,
        action: 'plot-twists',
        cacheKey,
      },
      responsePayload
    );

    return NextResponse.json({
      ...responsePayload,
      cached: false,
    });
  } catch (err: any) {
    console.error('plot-twists error:', err);
    return NextResponse.json(
      { error: err?.message || 'Lỗi khi gợi ý nút thắt.' },
      { status: 500 }
    );
  }
}

