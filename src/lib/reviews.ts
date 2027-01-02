import { prisma } from '@/lib/prisma';

export type ReviewKind = 'RATING' | 'REVIEW' | 'CRITIQUE';
export type ReviewFocus = 'PLOT' | 'LOGIC' | 'PACING' | 'PROSE';

export interface PublicReviewItem {
  id: string;
  seriesId: string;
  reviewerName: string;
  isOwner: boolean;
  kind: ReviewKind;
  score: number;
  focus: ReviewFocus | null;
  chapterId: string | null;
  chapterTitle: string | null;
  title: string | null;
  body: string;
  helpfulCount: number;
  votedByMe: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SeriesRatingSummary {
  ratingAvg: number;
  ratingCount: number;
  critiqueCount: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export async function recalculateSeriesRating(
  tx: Omit<typeof prisma, '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'>,
  seriesId: string
) {
  const rows = await tx.seriesReview.findMany({
    where: { seriesId },
    select: { score: true, kind: true },
  });

  const ratingCount = rows.length;
  const critiqueCount = rows.filter((r) => r.kind === 'CRITIQUE').length;
  const sum = rows.reduce((acc, r) => acc + r.score, 0);
  const ratingAvg = ratingCount > 0 ? Number((sum / ratingCount).toFixed(2)) : 0;

  await tx.series.update({
    where: { id: seriesId },
    data: { ratingAvg, ratingCount, critiqueCount },
  });

  return { ratingAvg, ratingCount, critiqueCount };
}