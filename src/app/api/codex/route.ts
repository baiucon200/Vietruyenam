import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';
import { checkSeriesAccess, checkCodexAccess } from '@/lib/accessControl';

function parseSpoilerLevel(val: any): string {
  const allowed = ['AUTHOR_ONLY', 'FORESHADOW', 'REVEALED'];
  if (typeof val === 'string' && allowed.includes(val)) {
    return val;
  }
  return 'AUTHOR_ONLY';
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const seriesId = searchParams.get('seriesId');

    if (id) {
      const entry = await prisma.codexEntry.findUnique({
        where: { id },
        include: { series: { select: { userId: true } } },
      });
      if (!entry) {
        return NextResponse.json({ error: 'Codex entry not found' }, { status: 404 });
      }
      if (entry.series?.userId !== session.userId) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      const { series: _, ...entryData } = entry;
      return NextResponse.json(entryData);
    }

    if (seriesId) {
      const access = await checkSeriesAccess(seriesId, session.userId);
      if (!access.ok) {
        return NextResponse.json({ error: access.error }, { status: access.status });
      }
      const entries = await prisma.codexEntry.findMany({
        where: { seriesId },
        orderBy: { name: 'asc' },
      });
      return NextResponse.json(entries);
    }

    return NextResponse.json({ error: 'Thiếu tham số id hoặc seriesId' }, { status: 400 });
  } catch (error) {
    console.error('Error fetching codex entry/entries:', error);
    return NextResponse.json({ error: 'Lỗi khi tải mục từ bách khoa (codex)' }, { status: 500 });
  }
}




export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const body = await request.json();
    const {
      seriesId,
      category,
      name,
      aliases,
      description,
      pronounsRule,
      statusNote,
      avatarUrl,
      anomalyCode,
      trueNature,
      publicClues,
      consequenceRule,
      anchorChapters,
      spoilerLevel,
    } = body;

    if (!seriesId || !category || !name) {
      return NextResponse.json({ error: 'Thiếu thông tin bắt buộc' }, { status: 400 });
    }

    const hasAccess = await checkSeriesAccess(seriesId, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy series hoặc không có quyền truy cập' }, { status: 404 });
    }

    const validatedSpoilerLevel = spoilerLevel !== undefined ? parseSpoilerLevel(spoilerLevel) : 'AUTHOR_ONLY';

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
        anomalyCode,
        trueNature,
        publicClues,
        consequenceRule,
        anchorChapters,
        spoilerLevel: validatedSpoilerLevel,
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

    const body = await request.json();
    const {
      id,
      category,
      name,
      aliases,
      description,
      pronounsRule,
      statusNote,
      avatarUrl,
      anomalyCode,
      trueNature,
      publicClues,
      consequenceRule,
      anchorChapters,
      spoilerLevel,
    } = body;

    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID mục từ' }, { status: 400 });
    }

    const hasAccess = await checkCodexAccess(id, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy mục từ hoặc không có quyền truy cập' }, { status: 404 });
    }

    const dataToUpdate: any = {
      ...(category && { category }),
      ...(name && { name }),
      aliases,
      description,
      pronounsRule,
      statusNote,
      avatarUrl,
      anomalyCode,
      trueNature,
      publicClues,
      consequenceRule,
      anchorChapters,
    };

    if (spoilerLevel !== undefined) {
      dataToUpdate.spoilerLevel = parseSpoilerLevel(spoilerLevel);
    }

    const entry = await prisma.codexEntry.update({
      where: { id },
      data: dataToUpdate,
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
