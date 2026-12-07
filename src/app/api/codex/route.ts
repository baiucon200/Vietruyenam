import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

async function checkSeriesAccess(seriesId: string, userId: string) {
  const series = await prisma.series.findFirst({
    where: { id: seriesId, userId },
  });
  return !!series;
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

    const { seriesId, category, name, aliases, description, pronounsRule, statusNote, avatarUrl } = await request.json();
    if (!seriesId || !category || !name) {
      return NextResponse.json({ error: 'Thiếu thông tin bắt buộc' }, { status: 400 });
    }

    const hasAccess = await checkSeriesAccess(seriesId, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy series hoặc không có quyền truy cập' }, { status: 404 });
    }

    const entry = await prisma.codexEntry.create({
      data: {
        seriesId,
        category,
        name,
        aliases,
        description,
        pronounsRule,
        statusNote,
        avatarUrl,
      },
    });

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error('Error creating codex entry:', error);
    return NextResponse.json({ error: 'Lỗi khi tạo mục từ bách khoa (codex)' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { id, category, name, aliases, description, pronounsRule, statusNote, avatarUrl } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID mục từ' }, { status: 400 });
    }

    const hasAccess = await checkCodexAccess(id, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy mục từ hoặc không có quyền truy cập' }, { status: 404 });
    }

    const entry = await prisma.codexEntry.update({
      where: { id },
      data: {
        ...(category && { category }),
        ...(name && { name }),
        aliases,
        description,
        pronounsRule,
        statusNote,
        avatarUrl,
      },
    });

    return NextResponse.json(entry);
  } catch (error) {
    console.error('Error updating codex entry:', error);
    return NextResponse.json({ error: 'Lỗi khi cập nhật mục từ' }, { status: 500 });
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
      return NextResponse.json({ error: 'Thiếu ID mục từ' }, { status: 400 });
    }

    const hasAccess = await checkCodexAccess(id, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy mục từ hoặc không có quyền truy cập' }, { status: 404 });
    }

    await prisma.codexEntry.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting codex entry:', error);
    return NextResponse.json({ error: 'Lỗi khi xóa mục từ' }, { status: 500 });
  }
}
