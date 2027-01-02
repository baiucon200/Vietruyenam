import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';
import { recalculateSeriesRating } from '@/lib/reviews';

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ reviewId: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: 'Vui lòng đăng nhập' }, { status: 401 });
    }

    const { reviewId } = await params;
    const userId = session.userId.toLowerCase();

    const review = await prisma.seriesReview.findUnique({
      where: { id: reviewId },
      select: { id: true, seriesId: true, reviewerUserId: true },
    });
    if (!review) return NextResponse.json({ error: 'Không tìm thấy bài' }, { status: 404 });
    if (review.reviewerUserId !== userId) {
      return NextResponse.json({ error: 'Không có quyền xóa bài này' }, { status: 403 });
    }

    const summary = await prisma.$transaction(async (tx) => {
      await tx.seriesReview.delete({ where: { id: reviewId } });
      return recalculateSeriesRating(tx, review.seriesId);
    });

    return NextResponse.json({ ok: true, summary });
  } catch (err) {
    console.error('DELETE review error:', err);
    return NextResponse.json({ error: 'Lỗi xóa bài' }, { status: 500 });
  }
}