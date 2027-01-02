import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';
import { recalculateSeriesRating } from '@/lib/reviews';

function parseUpsertPayload(raw: any): { error?: string; data?: { kind: string; score: number; focus: string | null; chapterId: string | null; chapterTitle: string | null; title: string | null; body: string } } {
  if (!raw || typeof raw !== 'object') {
    return { error: 'Dữ liệu không hợp lệ' };
  }

  const kind = ['RATING', 'REVIEW', 'CRITIQUE'].includes(raw.kind) ? raw.kind : null;
  if (!kind) {
    return { error: 'Loại đánh giá không hợp lệ (RATING, REVIEW, CRITIQUE)' };
  }

  const scoreNum = Number(raw.score);
  if (!Number.isInteger(scoreNum) || scoreNum < 1 || scoreNum > 5) {
    return { error: 'Điểm số phải là số nguyên từ 1 đến 5' };
  }

  let focus: string | null = null;
  if (raw.focus !== undefined && raw.focus !== null) {
    if (['PLOT', 'LOGIC', 'PACING', 'PROSE'].includes(raw.focus)) {
      focus = raw.focus;
    } else {
      return { error: 'Focus không hợp lệ' };
    }
  }

  let chapterId: string | null = null;
  if (typeof raw.chapterId === 'string') {
    const trimmed = raw.chapterId.trim();
    if (trimmed !== '') {
      chapterId = trimmed.length > 120 ? trimmed.slice(0, 120) : trimmed;
    }
  }

  let chapterTitle: string | null = null;
  if (typeof raw.chapterTitle === 'string') {
    const trimmed = raw.chapterTitle.trim();
    if (trimmed !== '') {
      chapterTitle = trimmed.length > 200 ? trimmed.slice(0, 200) : trimmed;
    }
  }

  let title: string | null = null;
  if (typeof raw.title === 'string') {
    const trimmed = raw.title.trim();
    if (trimmed !== '') {
      title = trimmed.length > 140 ? trimmed.slice(0, 140) : trimmed;
    }
  }

  let body = '';
  if (typeof raw.body === 'string') {
    body = raw.body.trim();
  }
  if (body.length > 4000) {
    body = body.slice(0, 4000);
  }

  return {
    data: {
      kind,
      score: scoreNum,
      focus,
      chapterId,
      chapterTitle,
      title,
      body,
    },
  };
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: seriesId } = await params;
    const { searchParams } = new URL(request.url);
    const kindFilter = searchParams.get('kind');
    const sort = searchParams.get('sort') === 'helpful' ? 'helpful' : 'recent';

    const series = await prisma.series.findUnique({
      where: { id: seriesId },
      select: { id: true, isPublic: true, ratingAvg: true, ratingCount: true, critiqueCount: true },
    });
    if (!series || !series.isPublic) {
      return NextResponse.json({ error: 'Không tìm thấy bộ truyện công khai' }, { status: 404 });
    }

    const session = await getServerSession();
    const viewerId = session?.userId?.toLowerCase() || null;

    const where = {
      seriesId,
      ...(kindFilter && ['RATING', 'REVIEW', 'CRITIQUE'].includes(kindFilter) ? { kind: kindFilter } : {}),
    };

    const [reviews, allScores, myVotes] = await Promise.all([
      prisma.seriesReview.findMany({
        where,
        orderBy: sort === 'helpful' ? [{ helpfulCount: 'desc' }, { createdAt: 'desc' }] : [{ createdAt: 'desc' }],
        take: 50,
      }),
      prisma.seriesReview.findMany({ where: { seriesId }, select: { score: true } }),
      viewerId
        ? prisma.reviewVote.findMany({
            where: { userId: viewerId, review: { seriesId } },
            select: { reviewId: true },
          })
        : Promise.resolve([]),
    ]);

    const votedSet = new Set(myVotes.map((v) => v.reviewId));
    const distribution: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const r of allScores) {
      if (r.score >= 1 && r.score <= 5) distribution[r.score as 1 | 2 | 3 | 4 | 5] += 1;
    }

    return NextResponse.json({
      summary: {
        ratingAvg: series.ratingAvg,
        ratingCount: series.ratingCount,
        critiqueCount: series.critiqueCount,
        distribution,
      },
      viewerAuthenticated: Boolean(viewerId),
      reviews: reviews.map((r) => ({
        id: r.id,
        seriesId: r.seriesId,
        reviewerName: r.reviewerName,
        isOwner: Boolean(viewerId && r.reviewerUserId === viewerId),
        kind: r.kind,
        score: r.score,
        focus: r.focus,
        chapterId: r.chapterId,
        chapterTitle: r.chapterTitle,
        title: r.title,
        body: r.body,
        helpfulCount: r.helpfulCount,
        votedByMe: votedSet.has(r.id),
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error('GET reviews error:', err);
    return NextResponse.json({ error: 'Lỗi tải đánh giá & phản biện' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: 'Vui lòng đăng nhập để chấm điểm hoặc phản biện' }, { status: 401 });
    }

    const { id: seriesId } = await params;
    const raw = await request.json();
    const parsed = parseUpsertPayload(raw);
    if (parsed.error || !parsed.data) {
      return NextResponse.json({ error: parsed.error || 'Dữ liệu không hợp lệ' }, { status: 400 });
    }

    const { kind, score, focus, chapterId, chapterTitle, title, body } = parsed.data;
    if ((kind === 'REVIEW' || kind === 'CRITIQUE') && body.length < 15) {
      return NextResponse.json({ error: 'Đánh giá hoặc phản biện cần tối thiểu 15 ký tự' }, { status: 400 });
    }

    const series = await prisma.series.findUnique({
      where: { id: seriesId },
      select: { id: true, isPublic: true, userId: true },
    });
    if (!series || !series.isPublic) {
      return NextResponse.json({ error: 'Không tìm thấy bộ truyện công khai' }, { status: 404 });
    }

    const reviewerUserId = session.userId.toLowerCase();
    if (series.userId?.toLowerCase() === reviewerUserId) {
      return NextResponse.json({ error: 'Tác giả không tự chấm điểm cho truyện của mình' }, { status: 403 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const review = await tx.seriesReview.upsert({
        where: { seriesId_reviewerUserId: { seriesId, reviewerUserId } },
        create: {
          seriesId,
          reviewerUserId,
          reviewerName: session.name || session.email,
          kind,
          score,
          focus: kind === 'CRITIQUE' ? focus || 'LOGIC' : focus || null,
          chapterId: chapterId || null,
          chapterTitle: chapterTitle || null,
          title: title || null,
          body,
        },
        update: {
          reviewerName: session.name || session.email,
          kind,
          score,
          focus: kind === 'CRITIQUE' ? focus || 'LOGIC' : focus || null,
          chapterId: chapterId || null,
          chapterTitle: chapterTitle || null,
          title: title || null,
          body,
        },
      });

      const summary = await recalculateSeriesRating(tx, seriesId);
      return { review, summary };
    });

    return NextResponse.json({ review: result.review, summary: result.summary }, { status: 201 });
  } catch (err) {
    console.error('POST review error:', err);
    return NextResponse.json({ error: 'Lỗi lưu đánh giá & phản biện' }, { status: 500 });
  }
}