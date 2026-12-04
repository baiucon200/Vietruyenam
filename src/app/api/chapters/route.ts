import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { bookId, title, content, summary, orderIndex } = await request.json();
    if (!bookId || !title) {
      return NextResponse.json({ error: 'Thiếu thông tin bắt buộc' }, { status: 400 });
    }

    const chapter = await prisma.chapter.create({
      data: {
        bookId,
        title,
        content: content ?? '',
        summary,
        orderIndex: orderIndex ?? 0,
      },
    });

    return NextResponse.json(chapter, { status: 201 });
  } catch (error) {
    console.error('Error creating chapter:', error);
    return NextResponse.json({ error: 'Lỗi khi tạo chương (chapter)' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { id, title, content, summary, orderIndex } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID chương' }, { status: 400 });
    }

    const chapter = await prisma.chapter.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        ...(summary !== undefined && { summary }),
        ...(orderIndex !== undefined && { orderIndex }),
      },
    });

    return NextResponse.json(chapter);
  } catch (error) {
    console.error('Error updating chapter:', error);
    return NextResponse.json({ error: 'Lỗi khi cập nhật chương' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID chương' }, { status: 400 });
    }

    await prisma.chapter.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting chapter:', error);
    return NextResponse.json({ error: 'Lỗi khi xóa chương' }, { status: 500 });
  }
}
