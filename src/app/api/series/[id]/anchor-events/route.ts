import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

async function checkSeriesAccess(seriesId: string, userId: string) {
  const series = await prisma.series.findFirst({
    where: { id: seriesId, userId },
  });
  return !!series;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { id: seriesId } = await params;
    const hasAccess = await checkSeriesAccess(seriesId, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy series hoặc không có quyền' }, { status: 404 });
    }

    const anchorEvents = await prisma.anchorEvent.findMany({
      where: { seriesId },
      orderBy: [{ orderIndex: 'asc' }, { createdAt: 'asc' }],
      include: {
        chapter: { select: { id: true, title: true } },
        _count: { select: { branches: true } },
      },
    });

    return NextResponse.json(anchorEvents);
  } catch (error) {
    console.error('Error fetching anchor events:', error);
    return NextResponse.json({ error: 'Lỗi khi tải danh sách mốc neo' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { id: seriesId } = await params;
    const hasAccess = await checkSeriesAccess(seriesId, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy series hoặc không có quyền' }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const { title, summary, code, chapterId, orderIndex } = body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return NextResponse.json({ error: 'Tên mốc neo không được để trống' }, { status: 400 });
    }

    const created = await prisma.anchorEvent.create({
      data: {
        seriesId,
        title: title.trim(),
        summary: typeof summary === 'string' && summary.trim() ? summary.trim() : null,
        code: typeof code === 'string' && code.trim() ? code.trim() : null,
        chapterId: typeof chapterId === 'string' && chapterId.trim() ? chapterId.trim() : null,
        orderIndex: Number.isFinite(Number(orderIndex)) ? Number(orderIndex) : 0,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('Error creating anchor event:', error);
    return NextResponse.json({ error: 'Lỗi khi tạo mốc neo' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { id: seriesId } = await params;
    const hasAccess = await checkSeriesAccess(seriesId, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy series hoặc không có quyền' }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const { anchorEventId, title, summary, code, chapterId, orderIndex } = body;

    if (!anchorEventId || typeof anchorEventId !== 'string') {
      return NextResponse.json({ error: 'Thiếu anchorEventId' }, { status: 400 });
    }

    const existing = await prisma.anchorEvent.findFirst({
      where: { id: anchorEventId, seriesId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Không tìm thấy mốc neo trong series' }, { status: 404 });
    }

    const updated = await prisma.anchorEvent.update({
      where: { id: anchorEventId },
      data: {
        ...(typeof title === 'string' && title.trim() ? { title: title.trim() } : {}),
        ...(summary !== undefined ? { summary: summary ? String(summary).trim() : null } : {}),
        ...(code !== undefined ? { code: code ? String(code).trim() : null } : {}),
        ...(chapterId !== undefined ? { chapterId: chapterId ? String(chapterId).trim() : null } : {}),
        ...(orderIndex !== undefined && Number.isFinite(Number(orderIndex))
          ? { orderIndex: Number(orderIndex) }
          : {}),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating anchor event:', error);
    return NextResponse.json({ error: 'Lỗi khi cập nhật mốc neo' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { id: seriesId } = await params;
    const hasAccess = await checkSeriesAccess(seriesId, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy series hoặc không có quyền' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const anchorEventId = searchParams.get('anchorEventId');
    if (!anchorEventId) {
      return NextResponse.json({ error: 'Thiếu anchorEventId' }, { status: 400 });
    }

    const deleted = await prisma.anchorEvent.deleteMany({
      where: { id: anchorEventId, seriesId },
    });
    if (deleted.count === 0) {
      return NextResponse.json({ error: 'Không tìm thấy mốc neo để xóa' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, deletedId: anchorEventId });
  } catch (error) {
    console.error('Error deleting anchor event:', error);
    return NextResponse.json({ error: 'Lỗi khi xóa mốc neo' }, { status: 500 });
  }
}