import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

async function checkSeriesAccess(seriesId: string, userId: string) {
  const series = await prisma.series.findFirst({
    where: { id: seriesId, userId },
  });
  return !!series;
}

async function checkBookAccess(bookId: string, userId: string) {
  const book = await prisma.book.findUnique({
    where: { id: bookId },
    include: { series: true },
  });
  if (!book || !book.series || book.series.userId !== userId) return false;
  return true;
}

async function checkChapterAccess(chapterId: string, userId: string) {
  const chapter = await prisma.chapter.findUnique({
    where: { id: chapterId },
    include: {
      book: {
        include: { series: true },
      },
    },
  });
  if (!chapter || !chapter.book || !chapter.book.series || chapter.book.series.userId !== userId) return false;
  return true;
}

async function checkCodexAccess(codexId: string, userId: string) {
  const entry = await prisma.codexEntry.findUnique({
    where: { id: codexId },
    include: { series: true },
  });
  if (!entry || !entry.series || entry.series.userId !== userId) return false;
  return true;
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { seriesId, title, summary, orderIndex } = await request.json();
    if (!seriesId || !title) {
      return NextResponse.json({ error: 'Thiếu thông tin bắt buộc' }, { status: 400 });
    }

    const hasAccess = await checkSeriesAccess(seriesId, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy series hoặc không có quyền truy cập' }, { status: 404 });
    }

    const book = await prisma.book.create({
      data: {
        seriesId,
        title,
        summary,
        orderIndex: orderIndex ?? 0,
      },
    });

    try {
      await prisma.writingActivity.create({
        data: {
          userId: session.userId,
          seriesId: book.seriesId,
          bookId: book.id,
          kind: 'VOLUME',
          action: 'CREATED',
          label: book.title,
        },
      });
    } catch (logErr) {
      console.error('Error logging activity:', logErr);
    }

    return NextResponse.json(book, { status: 201 });
  } catch (error) {
    console.error('Error creating book:', error);
    return NextResponse.json({ error: 'Lỗi khi tạo sách (book)' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { id, title, summary, orderIndex } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID sách' }, { status: 400 });
    }

    const hasAccess = await checkBookAccess(id, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy sách hoặc không có quyền truy cập' }, { status: 404 });
    }

    const book = await prisma.book.update({
      where: { id },
      data: { title, summary, orderIndex },
    });

    return NextResponse.json(book);
  } catch (error) {
    console.error('Error updating book:', error);
    return NextResponse.json({ error: 'Lỗi khi cập nhật sách' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID sách' }, { status: 400 });
    }

    const hasAccess = await checkBookAccess(id, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy sách hoặc không có quyền truy cập' }, { status: 404 });
    }

    await prisma.book.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting book:', error);
    return NextResponse.json({ error: 'Lỗi khi xóa sách' }, { status: 500 });
  }
}
