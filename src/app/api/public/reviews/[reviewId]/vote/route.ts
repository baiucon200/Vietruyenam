import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

export async function POST(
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

    const data = await prisma.$transaction(async (tx) => {
      const existing = await tx.reviewVote.findUnique({
        where: { reviewId_userId: { reviewId, userId } },
      });

      if (existing) {
        await tx.reviewVote.delete({ where: { id: existing.id } });
        const updated = await tx.seriesReview.update({
          where: { id: reviewId },
          data: { helpfulCount: { decrement: 1 } },
          select: { helpfulCount: true },
        });
        return { voted: false, helpfulCount: Math.max(0, updated.helpfulCount) };
      }

      await tx.reviewVote.create({ data: { reviewId, userId } });
      const updated = await tx.seriesReview.update({
        where: { id: reviewId },
        data: { helpfulCount: { increment: 1 } },
        select: { helpfulCount: true },
      });
      return { voted: true, helpfulCount: updated.helpfulCount };
    });

    return NextResponse.json(data);
  } catch (err) {
    console.error('Vote error:', err);
    return NextResponse.json({ error: 'Lỗi cập nhật vote' }, { status: 500 });
  }
}