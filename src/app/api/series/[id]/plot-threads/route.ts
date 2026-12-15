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

    const plotThreads = await prisma.plotThread.findMany({
      where: { seriesId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(plotThreads);
  } catch (error) {
    console.error('Error fetching plot threads:', error);
    return NextResponse.json({ error: 'Lỗi khi tải sổ nợ tình tiết' }, { status: 500 });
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

    const body = await request.json();
    const { title, status, chapterLabel } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Nội dung tình tiết không được để trống' }, { status: 400 });
    }

    const validStatuses = ['OPEN', 'PLANTED', 'RESOLVED'];
    const threadStatus = validStatuses.includes(status) ? status : 'OPEN';

    const newThread = await prisma.plotThread.create({
      data: {
        seriesId,
        title: title.trim(),
        status: threadStatus,
        chapterLabel: chapterLabel ? chapterLabel.trim() : null,
      },
    });

    return NextResponse.json(newThread, { status: 201 });
  } catch (error) {
    console.error('Error creating plot thread:', error);
    return NextResponse.json({ error: 'Lỗi khi tạo tình tiết mới' }, { status: 500 });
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

    const body = await request.json();
    const { threadId, status, title, chapterLabel } = body;

    if (!threadId) {
      return NextResponse.json({ error: 'Thiếu ID tình tiết' }, { status: 400 });
    }

    const existing = await prisma.plotThread.findFirst({
      where: { id: threadId, seriesId },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Không tìm thấy tình tiết' }, { status: 404 });
    }

    const updateData: any = {};
    if (status !== undefined) {
      const validStatuses = ['OPEN', 'PLANTED', 'RESOLVED'];
      if (validStatuses.includes(status)) {
        updateData.status = status;
      }
    }
    if (title !== undefined) {
      updateData.title = title.trim();
    }
    if (chapterLabel !== undefined) {
      updateData.chapterLabel = chapterLabel ? chapterLabel.trim() : null;
    }

    const updated = await prisma.plotThread.update({
      where: { id: threadId },
      data: updateData,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating plot thread:', error);
    return NextResponse.json({ error: 'Lỗi khi cập nhật tình tiết' }, { status: 500 });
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
    const threadId = searchParams.get('threadId');

    if (!threadId) {
      return NextResponse.json({ error: 'Thiếu ID tình tiết' }, { status: 400 });
    }

    const existing = await prisma.plotThread.findFirst({
      where: { id: threadId, seriesId },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Không tìm thấy tình tiết' }, { status: 404 });
    }

    await prisma.plotThread.delete({
      where: { id: threadId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting plot thread:', error);
    return NextResponse.json({ error: 'Lỗi khi xóa tình tiết' }, { status: 500 });
  }
}
