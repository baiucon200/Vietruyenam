import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const series = await prisma.series.findUnique({
      where: { id },
      include: {
        books: {
          orderBy: { orderIndex: 'asc' },
          include: {
            chapters: {
              orderBy: { orderIndex: 'asc' },
            },
          },
        },
        codexEntries: {
          orderBy: { name: 'asc' },
        },
      },
    });

    if (!series) {
      return NextResponse.json({ error: 'Không tìm thấy series' }, { status: 404 });
    }

    return NextResponse.json(series);
  } catch (error) {
    console.error('Error fetching series detail:', error);
    return NextResponse.json({ error: 'Lỗi khi tải chi tiết series' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title, description } = body;

    const updated = await prisma.series.update({
      where: { id },
      data: { title, description },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating series:', error);
    return NextResponse.json({ error: 'Lỗi khi cập nhật series' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.series.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting series:', error);
    return NextResponse.json({ error: 'Lỗi khi xóa series' }, { status: 500 });
  }
}

