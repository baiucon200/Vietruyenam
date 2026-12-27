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

interface AuditIssue {
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category: 'CODEX' | 'ANCHOR_EVENT' | 'TIMELINE' | 'PERSPECTIVE';
  targetName: string;
  reason: string;
  suggestion: string;
}

function extractJsonPayload(rawText: string): {
  summary: string;
  issues: AuditIssue[];
} {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    const issues: AuditIssue[] = Array.isArray(parsed?.issues)
      ? parsed.issues.map((item: any) => ({
          severity: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(item?.severity)
            ? item.severity
            : 'LOW',
          category: ['CODEX', 'ANCHOR_EVENT', 'TIMELINE', 'PERSPECTIVE'].includes(item?.category)
            ? item.category
            : 'CODEX',
          targetName: String(item?.targetName || 'Lore chung'),
          reason: String(item?.reason || ''),
          suggestion: String(item?.suggestion || ''),
        }))
      : [];

    return {
      summary: String(parsed?.summary || 'Đã đối soát bản thảo với Codex và mốc neo.'),
      issues,
    };
  } catch {
    return {
      summary: 'AI trả về định dạng tự do; hiển thị tóm tắt thô.',
      issues: [
        {
          severity: 'LOW',
          category: 'CODEX',
          targetName: 'RAW_OUTPUT',
          reason: cleaned.slice(0, 500),
          suggestion: 'Kiểm tra thủ công các mốc thời gian và quy tắc dị thường.',
        },
      ],
    };
  }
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

    if (!draftText || typeof draftText !== 'string' || !draftText.trim()) {
      return NextResponse.json({ error: 'Thiếu nội dung draftText để kiểm tra.' }, { status: 400 });
    }

    const trimmedDraft = draftText.slice(0, 12000);
    const cacheKey = buildAiCacheKey({
      action: 'audit-lore',
      seriesId,
      anchorEventId: anchorEventId || '',
      entryType,
      perspective,
      excerpt: trimmedDraft,
    });

    if (!forceRefresh) {
      const cached = await getCachedAiResult<{
        blocking: boolean;
        seriesId: string;
        anchorEventId: string | null;
        entryType: string;
        perspective: string;
        summary: string;
        issues: AuditIssue[];
      }>(cacheKey);

      if (cached) {
        console.log(`[AI_CACHE_HIT] action: audit-lore | seriesId: ${seriesId} | anchorEventId: ${anchorEventId || 'none'} | cacheKey: ${cacheKey.slice(0, 10)}...`);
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

    const [series, anchorEvent, codexEntries] = await Promise.all([
      prisma.series.findUnique({
        where: { id: seriesId },
        select: { id: true, title: true, description: true },
      }),
      anchorEventId
        ? prisma.anchorEvent.findUnique({
            where: { id: anchorEventId },
            select: { id: true, code: true, title: true, summary: true, orderIndex: true },
          })
        : Promise.resolve(null),
      prisma.codexEntry.findMany({
        where: { seriesId },
        take: 40,
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          category: true,
          name: true,
          aliases: true,
          statusNote: true,
          anomalyCode: true,
          trueNature: true,
          consequenceRule: true,
          anchorChapters: true,
          spoilerLevel: true,
        },
      }),
    ]);

    if (!series) {
      return NextResponse.json({ error: 'Không tìm thấy series.' }, { status: 404 });
    }

    const systemInstruction = [
      'Bạn là Biên tập viên đối soát Lore cho dự án Ycotloi.',
      'Nhiệm vụ: soi mâu thuẫn giữa bản thảo với Codex và mốc AnchorEvent. KHÔNG chặn xuất bản; chỉ cảnh báo mềm, khách quan.',
      'Nếu bản thảo là SPINOFF, FAN_ACT hoặc RUMOR/REDACTED, phân biệt rõ mâu thuẫn thật với lệch góc nhìn có chủ đích.',
      'Trả về DUY NHẤT JSON hợp lệ theo cấu trúc:',
      '{"summary":"...","issues":[{"severity":"LOW|MEDIUM|HIGH|CRITICAL","category":"CODEX|ANCHOR_EVENT|TIMELINE|PERSPECTIVE","targetName":"...","reason":"...","suggestion":"..."}]}',
    ].join('\n');

    const prompt = [
      `Series: ${series.title}`,
      `EntryType: ${entryType} | Perspective: ${perspective}`,
      anchorEvent
        ? `AnchorEvent: [${anchorEvent.code || anchorEvent.id}] ${anchorEvent.title} — ${anchorEvent.summary || ''}`
        : 'AnchorEvent: (Chưa gắn mốc neo cụ thể)',
      'CodexEntries:',
      JSON.stringify(codexEntries),
      'DraftText:',
      trimmedDraft,
    ].join('\n\n');

    const aiRes = await generateAiText(config, prompt, systemInstruction);
    if (!aiRes.ok) {
      return aiRes;
    }

    const aiJson = await aiRes.json().catch(() => ({}));
    const rawText = String(aiJson?.text || '');
    const audited = extractJsonPayload(rawText);

    await logAiUsage({
      userId: session.userId,
      seriesId,
      action: 'audit-lore',
      inputText: prompt,
      outputText: rawText,
    });

    const responsePayload = {
      blocking: false,
      seriesId,
      anchorEventId: anchorEvent?.id ?? null,
      entryType,
      perspective,
      summary: audited.summary,
      issues: audited.issues,
      rateLimitWarning: rateCheck.warning,
      usedCount: rateCheck.usedCount,
      limit: rateCheck.limit,
    };

    await setCachedAiResult(
      {
        userId: session.userId,
        seriesId,
        anchorId: anchorEventId || '',
        action: 'audit-lore',
        cacheKey,
      },
      responsePayload
    );

    return NextResponse.json({
      ...responsePayload,
      cached: false,
    });
  } catch (err: any) {
    console.error('audit-lore error:', err);
    return NextResponse.json(
      { error: err?.message || 'Lỗi nội bộ khi đối soát lore.' },
      { status: 500 }
    );
  }
}