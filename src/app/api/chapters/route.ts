import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';
import { checkBookAccess, checkChapterAccess } from '@/lib/accessControl';

const VALID_ENTRY_TYPES = ['CANON_CORE', 'SPINOFF', 'FAN_ACT', 'DOSSIER'];
const VALID_PERSPECTIVES = ['OMNISCIENT', 'WITNESS', 'RUMOR', 'REDACTED'];
const VALID_RELIABILITIES = ['CONFIRMED', 'DISPUTED', 'UNVERIFIED'];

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

    const access = await checkBookAccess(bookId, session.userId);
    if (!access.ok) {
      return NextResponse.json({ error: access.error }, { status: access.status });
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
        authorId: session.userId,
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

    const {
      id,
      title,
      content,
      summary,
      orderIndex,
      isPublic,
      anchorEventId,
      entryType,
      perspective,
      reliability,
    } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID chương' }, { status: 400 });
    }

    const access = await checkChapterAccess(id, session.userId);
    if (!access.ok) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const chapterRecord = await prisma.chapter.findUnique({
      where: { id },
      include: {
        book: {
          include: { series: true },
        },
      },
    });

    if (!chapterRecord || !chapterRecord.book || !chapterRecord.book.series) {
      return NextResponse.json({ error: 'Không tìm thấy chương hoặc không có quyền truy cập' }, { status: 404 });
    }

    if (title !== undefined && typeof title !== 'string') {
      return NextResponse.json({ error: 'Tiêu đề không hợp lệ' }, { status: 400 });
    }
    if (content !== undefined && typeof content !== 'string') {
      return NextResponse.json({ error: 'Nội dung không hợp lệ' }, { status: 400 });
    }
    if (summary !== undefined && summary !== null && typeof summary !== 'string') {
      return NextResponse.json({ error: 'Tóm tắt không hợp lệ' }, { status: 400 });
    }
    if (orderIndex !== undefined && typeof orderIndex !== 'number') {
      return NextResponse.json({ error: 'Thứ tự không hợp lệ' }, { status: 400 });
    }
    if (isPublic !== undefined && typeof isPublic !== 'boolean') {
      return NextResponse.json({ error: 'Trạng thái công khai không hợp lệ' }, { status: 400 });
    }

    let normalizedAnchorId: string | null | undefined = undefined;
    if (anchorEventId !== undefined) {
      if (anchorEventId !== null && anchorEventId !== '' && typeof anchorEventId !== 'string') {
        return NextResponse.json({ error: 'Mốc neo không hợp lệ' }, { status: 400 });
      }
      if (anchorEventId === null || anchorEventId === '') {
        normalizedAnchorId = null;
      } else {
        const seriesId = chapterRecord.book.seriesId;
        const foundAnchor = await prisma.anchorEvent.findFirst({
          where: {
            id: anchorEventId,
            seriesId,
          },
          select: { id: true },
        });
        if (!foundAnchor) {
          return NextResponse.json({ error: 'Mốc neo không hợp lệ' }, { status: 400 });
        }
        normalizedAnchorId = anchorEventId;
      }
    }

    const validEntryType = VALID_ENTRY_TYPES.includes(entryType) ? entryType : undefined;
    const validPerspective = VALID_PERSPECTIVES.includes(perspective) ? perspective : undefined;
    const validReliability = VALID_RELIABILITIES.includes(reliability) ? reliability : undefined;

    const chapter = await prisma.chapter.update({
      where: { id },
      data: {
        authorId: session.userId,
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        ...(summary !== undefined && { summary }),
        ...(orderIndex !== undefined && { orderIndex }),
        ...(isPublic !== undefined && { isPublic }),
        ...(normalizedAnchorId !== undefined && { anchorEventId: normalizedAnchorId }),
        ...(validEntryType !== undefined && { entryType: validEntryType }),
        ...(validPerspective !== undefined && { perspective: validPerspective }),
        ...(validReliability !== undefined && { reliability: validReliability }),
      },
    });

    try {
      if (title !== undefined || content !== undefined) {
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
      }
    } catch (logErr) {
      console.error('Error logging activity:', logErr);
    }

    return NextResponse.json(chapter);
  } catch (error: any) {
    console.error('Error updating chapter:', {
      code: error?.code,
      message: error?.message,
      stack: error?.stack,
      error,
    });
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

    const access = await checkChapterAccess(id, session.userId);
    if (!access.ok) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    await prisma.chapter.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting chapter:', error);
    return NextResponse.json({ error: 'Lỗi khi xóa chương' }, { status: 500 });
  }
}

