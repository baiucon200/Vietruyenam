import { prisma } from '@/lib/prisma';

export type AccessResult =
  | { ok: true }
  | { ok: false; status: 400 | 401 | 403 | 404; error: string };

export async function checkSeriesAccess(
  seriesId: string,
  userId?: string | null,
  requireOwnership = true
): Promise<AccessResult> {
  if (!seriesId) return { ok: false, status: 400, error: 'Missing seriesId' };
  const series = await prisma.series.findUnique({
    where: { id: seriesId },
    select: { userId: true, isPublic: true },
  });
  if (!series) return { ok: false, status: 404, error: 'Series not found' };
  if (!requireOwnership && series.isPublic) return { ok: true };
  if (!userId) return { ok: false, status: 401, error: 'Unauthorized' };
  if (series.userId === userId) return { ok: true };
  return { ok: false, status: 403, error: 'Forbidden' };
}

export async function checkBookAccess(bookId: string, userId?: string | null): Promise<AccessResult> {
  if (!bookId) return { ok: false, status: 400, error: 'Missing bookId' };
  if (!userId) return { ok: false, status: 401, error: 'Unauthorized' };
  const book = await prisma.book.findUnique({
    where: { id: bookId },
    select: { series: { select: { userId: true } } },
  });
  if (!book) return { ok: false, status: 404, error: 'Book not found' };
  return book.series?.userId === userId ? { ok: true } : { ok: false, status: 403, error: 'Forbidden' };
}

export async function checkChapterAccess(chapterId: string, userId?: string | null): Promise<AccessResult> {
  if (!chapterId) return { ok: false, status: 400, error: 'Missing chapterId' };
  if (!userId) return { ok: false, status: 401, error: 'Unauthorized' };
  const chapter = await prisma.chapter.findUnique({
    where: { id: chapterId },
    select: { book: { select: { series: { select: { userId: true } } } } },
  });
  if (!chapter) return { ok: false, status: 404, error: 'Chapter not found' };
  return chapter.book?.series?.userId === userId
    ? { ok: true }
    : { ok: false, status: 403, error: 'Forbidden' };
}

export async function checkCodexAccess(codexId: string, userId?: string | null): Promise<AccessResult> {
  if (!codexId) return { ok: false, status: 400, error: 'Missing codexId' };
  if (!userId) return { ok: false, status: 401, error: 'Unauthorized' };
  const entry = await prisma.codexEntry.findUnique({
    where: { id: codexId },
    select: { series: { select: { userId: true } } },
  });
  if (!entry) return { ok: false, status: 404, error: 'Codex entry not found' };
  return entry.series?.userId === userId ? { ok: true } : { ok: false, status: 403, error: 'Forbidden' };
}

export async function checkPlotThreadAccess(threadId: string, userId?: string | null): Promise<AccessResult> {
  if (!threadId) return { ok: false, status: 400, error: 'Missing threadId' };
  if (!userId) return { ok: false, status: 401, error: 'Unauthorized' };
  const thread = await prisma.plotThread.findUnique({
    where: { id: threadId },
    select: { series: { select: { userId: true } } },
  });
  if (!thread) return { ok: false, status: 404, error: 'Plot thread not found' };
  return thread.series?.userId === userId ? { ok: true } : { ok: false, status: 403, error: 'Forbidden' };
}