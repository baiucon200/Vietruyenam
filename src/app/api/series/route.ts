import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const seriesList = await prisma.series.findMany({
      where: { userId: session.userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: {
          select: { books: true, codexEntries: true },
        },
        books: {
          include: {
            chapters: {
              orderBy: { updatedAt: 'desc' },
              take: 1,
            },
          },
        },
      },
    });
    return NextResponse.json(seriesList);
  } catch (error) {
    console.error('Error fetching series:', error);
    return NextResponse.json({ error: 'Lỗi khi tải danh sách series' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const body = await request.json();
    const { title, description } = body;

    if (!title) {
      return NextResponse.json({ error: 'Tiêu đề không được để trống' }, { status: 400 });
    }

    const newSeries = await prisma.series.create({
      data: {
        userId: session.userId,
        title,
        description,
      },
    });

    return NextResponse.json(newSeries, { status: 201 });
  } catch (error) {
    console.error('Error creating series:', error);
    return NextResponse.json({ error: 'Lỗi khi tạo series' }, { status: 500 });
  }
}

