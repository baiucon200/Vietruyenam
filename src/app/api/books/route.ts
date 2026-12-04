import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { seriesId, title, summary, orderIndex } = await request.json();
    if (!seriesId || !title) {
      return NextResponse.json({ error: 'Thiếu thông tin bắt buộc' }, { status: 400 });
    }

    const book = await prisma.book.create({
      data: {
        seriesId,
        title,
        summary,
        orderIndex: orderIndex ?? 0,
      },
    });

    return NextResponse.json(book, { status: 201 });
  } catch (error) {
    console.error('Error creating book:', error);
    return NextResponse.json({ error: 'Lỗi khi tạo sách (book)' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { id, title, summary, orderIndex } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID sách' }, { status: 400 });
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
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID sách' }, { status: 400 });
    }

    await prisma.book.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting book:', error);
    return NextResponse.json({ error: 'Lỗi khi xóa sách' }, { status: 500 });
  }
}
