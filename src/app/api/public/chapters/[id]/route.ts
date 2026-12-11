import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID chương' }, { status: 400 });
    }

    const chapter = await prisma.chapter.findUnique({
      where: { id },
      include: {
        book: {
          include: {
            series: true,
          },
        },
      },
    });

    if (!chapter || !chapter.isPublic || !chapter.book || !chapter.book.series || !chapter.book.series.isPublic) {
      return NextResponse.json({ error: 'Không tìm thấy chương hoặc chương không công khai' }, { status: 404 });
    }

    return NextResponse.json({
      id: chapter.id,
      title: chapter.title,
      content: chapter.content,
      summary: chapter.summary,
      orderIndex: chapter.orderIndex,
      updatedAt: chapter.updatedAt,
      bookId: chapter.bookId,
      bookTitle: chapter.book.title,
      seriesId: chapter.book.seriesId,
      seriesTitle: chapter.book.series.title,
    });
  } catch (error) {
    console.error('Error fetching public chapter:', error);
    return NextResponse.json({ error: 'Lỗi khi tải chương công khai' }, { status: 500 });
  }
}
