import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

async function checkSeriesAccess(seriesId: string, userId: string) {
  const series = await prisma.series.findFirst({
    where: { id: seriesId, userId },
  });
  return !!series;
}

// 1. POST /api/reader-notes (công khai cho độc giả trên /read/[id])
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const {
      seriesId,
      chapterId,
      chapterTitle,
      type,
      senderName,
      content,
    } = body;

    if (!seriesId || typeof seriesId !== 'string') {
      return NextResponse.json({ error: 'Thiếu hoặc sai định dạng seriesId' }, { status: 400 });
    }

    const series = await prisma.series.findUnique({
      where: { id: seriesId },
    });
    if (!series) {
      return NextResponse.json({ error: 'Không tìm thấy Series' }, { status: 404 });
    }

    const validTypes = ['THEORY', 'TYPO', 'HYPE'];
    if (!type || !validTypes.includes(type)) {
      return NextResponse.json({ error: 'Loại tin nhắn không hợp lệ' }, { status: 400 });
    }

    if (!content || typeof content !== 'string' || content.trim() === '') {
      return NextResponse.json({ error: 'Nội dung không được để trống' }, { status: 400 });
    }
    const trimmedContent = content.trim();
    if (trimmedContent.length > 500) {
      return NextResponse.json({ error: 'Nội dung tối đa 500 ký tự' }, { status: 400 });
    }

    let finalSenderName = 'Độc giả ẩn danh';
    if (senderName !== undefined && senderName !== null) {
      if (typeof senderName !== 'string') {
        return NextResponse.json({ error: 'senderName phải là chuỗi' }, { status: 400 });
      }
      const trimmedSender = senderName.trim();
      if (trimmedSender.length > 50) {
        return NextResponse.json({ error: 'Tên người gửi tối đa 50 ký tự' }, { status: 400 });
      }
      if (trimmedSender !== '') {
        finalSenderName = trimmedSender;
      }
    }

    let finalChapterId: string | null = null;
    let finalChapterTitle: string | null = null;
    if (chapterId) {
      if (typeof chapterId !== 'string') {
        return NextResponse.json({ error: 'chapterId phải là chuỗi' }, { status: 400 });
      }
      const chapter = await prisma.chapter.findUnique({
        where: { id: chapterId },
      });
      if (chapter) {
        finalChapterId = chapter.id;
        finalChapterTitle = chapter.title;
      } else {
        finalChapterId = chapterId;
      }
    }
    if (chapterTitle && typeof chapterTitle === 'string') {
      finalChapterTitle = chapterTitle.trim();
    }

    const note = await prisma.readerNote.create({
      data: {
        seriesId,
        chapterId: finalChapterId,
        chapterTitle: finalChapterTitle,
        type,
        senderName: finalSenderName,
        content: trimmedContent,
        status: 'NEW',
      },
    });

    return NextResponse.json(note, { status: 201 });
  } catch (error) {
    console.error('Error creating reader note:', error);
    return NextResponse.json({ error: 'Lỗi khi gửi góp ý' }, { status: 500 });
  }
}


// 2. GET /api/reader-notes (yêu cầu đăng nhập qua getServerSession())
export async function GET(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const seriesId = searchParams.get('seriesId');
    const type = searchParams.get('type');
    const status = searchParams.get('status');

    if (!seriesId) {
      return NextResponse.json({ error: 'Thiếu tham số seriesId' }, { status: 400 });
    }

    const hasAccess = await checkSeriesAccess(seriesId, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy series hoặc không có quyền truy cập' }, { status: 403 });
    }

    const whereClause: any = { seriesId };
    if (type) {
      whereClause.type = type;
    }
    if (status) {
      whereClause.status = status;
    }

    const notes = await prisma.readerNote.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
    });

    const newCount = await prisma.readerNote.count({
      where: {
        seriesId,
        status: 'NEW',
      },
    });

    return NextResponse.json({
      notes,
      newCount,
    });
  } catch (error) {
    console.error('Error fetching reader notes:', error);
    return NextResponse.json({ error: 'Lỗi khi tải danh sách tin nhắn độc giả' }, { status: 500 });
  }
}

// 3. PATCH /api/reader-notes (yêu cầu đăng nhập qua getServerSession())
export async function PATCH(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { id, status } = body;

    if (!id || typeof id !== 'string') {
      return NextResponse.json({ error: 'Thiếu hoặc sai định dạng ID bản ghi' }, { status: 400 });
    }

    const validStatuses = ['NEW', 'DONE'];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Trạng thái không hợp lệ (phải là NEW hoặc DONE)' }, { status: 400 });
    }

    const note = await prisma.readerNote.findUnique({
      where: { id },
      include: { series: true },
    });

    if (!note || !note.series || note.series.userId !== session.userId) {
      return NextResponse.json({ error: 'Không tìm thấy bản ghi hoặc không có quyền truy cập' }, { status: 404 });
    }

    const updatedNote = await prisma.readerNote.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json(updatedNote);
  } catch (error) {
    console.error('Error updating reader note status:', error);
    return NextResponse.json({ error: 'Lỗi khi cập nhật trạng thái tin nhắn' }, { status: 500 });
  }
}
