import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { seriesId, category, name, aliases, description, pronounsRule, statusNote, avatarUrl } = await request.json();
    if (!seriesId || !category || !name) {
      return NextResponse.json({ error: 'Thiếu thông tin bắt buộc' }, { status: 400 });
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
    const { id, category, name, aliases, description, pronounsRule, statusNote, avatarUrl } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID mục từ' }, { status: 400 });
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
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID mục từ' }, { status: 400 });
    }

    await prisma.codexEntry.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting codex entry:', error);
    return NextResponse.json({ error: 'Lỗi khi xóa mục từ' }, { status: 500 });
  }
}
