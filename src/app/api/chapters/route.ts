import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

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

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { bookId, title, content, summary, orderIndex } = await request.json();
    if (!bookId || !title) {
      return NextResponse.json({ error: 'Thiếu thông tin bắt buộc' }, { status: 400 });
    }

    const hasAccess = await checkBookAccess(bookId, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy sách hoặc không có quyền truy cập' }, { status: 404 });
    }

    const book = await prisma.book.findUnique({
      where: { id: bookId },
    });

    const chapter = await prisma.chapter.create({
      data: {
        bookId,
        title,
        content: content ?? '',
        summary,
        orderIndex: orderIndex ?? 0,
      },
    });

    try {
      await prisma.writingActivity.create({
        data: {
          userId: session.userId,
          seriesId: book?.seriesId,
          bookId: bookId,
          chapterId: chapter.id,
          kind: 'CHAPTER',
          action: 'CREATED',
          label: chapter.title,
        },
      });
    } catch (logErr) {
      console.error('Error logging activity:', logErr);
    }

    return NextResponse.json(chapter, { status: 201 });
  } catch (error) {
    console.error('Error creating chapter:', error);
    return NextResponse.json({ error: 'Lỗi khi tạo chương (chapter)' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { id, title, content, summary, orderIndex, isPublic } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID chương' }, { status: 400 });
    }

    const hasAccess = await checkChapterAccess(id, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy chương hoặc không có quyền truy cập' }, { status: 404 });
    }

    const chapterRecord = await prisma.chapter.findUnique({
      where: { id },
      include: { book: true },
    });

    const chapter = await prisma.chapter.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        ...(summary !== undefined && { summary }),
        ...(orderIndex !== undefined && { orderIndex }),
        ...(isPublic !== undefined && { isPublic }),
      },
    });

    try {
      await prisma.writingActivity.create({
        data: {
          userId: session.userId,
          seriesId: chapterRecord?.book?.seriesId,
          bookId: chapterRecord?.bookId,
          chapterId: chapter.id,
          kind: 'CHAPTER',
          action: 'SAVED',
          label: chapter.title,
        },
      });
    } catch (logErr) {
      console.error('Error logging activity:', logErr);
    }

    return NextResponse.json(chapter);
  } catch (error) {
    console.error('Error updating chapter:', error);
    return NextResponse.json({ error: 'Lỗi khi cập nhật chương' }, { status: 500 });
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
      return NextResponse.json({ error: 'Thiếu ID chương' }, { status: 400 });
    }

    const hasAccess = await checkChapterAccess(id, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy chương hoặc không có quyền truy cập' }, { status: 404 });
    }

    await prisma.chapter.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting chapter:', error);
    return NextResponse.json({ error: 'Lỗi khi xóa chương' }, { status: 500 });
  }
}
