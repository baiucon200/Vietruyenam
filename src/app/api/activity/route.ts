import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const seriesId = searchParams.get('seriesId');
    const limitParam = searchParams.get('limit');
    const limit = Math.min(Math.max(parseInt(limitParam || '20', 10) || 20, 1), 50);

    const activityWhere: any = { userId: session.userId };
    if (seriesId) {
      activityWhere.seriesId = seriesId;
    }

    const activities = await prisma.writingActivity.findMany({
      where: activityWhere,
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        series: { select: { id: true, title: true } },
        book: { select: { id: true, title: true } },
        chapter: { select: { id: true, title: true, orderIndex: true } },
      },
    });

    const seriesWhere: any = { userId: session.userId };
    if (seriesId) {
      seriesWhere.id = seriesId;
    }

    const seriesList = await prisma.series.findMany({
      where: seriesWhere,
      select: {
        id: true,
        title: true,
        description: true,
        createdAt: true,
        updatedAt: true,
        books: {
          select: {
            id: true,
            seriesId: true,
            title: true,
            createdAt: true,
            updatedAt: true,
            orderIndex: true,
          },
          orderBy: { orderIndex: 'asc' },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const booksList: any[] = [];
    seriesList.forEach(s => {
      if (s.books) {
        booksList.push(...s.books);
      }
    });

    return NextResponse.json({
      activities,
      timeline: {
        series: seriesList.map(({ books, ...s }) => s),
        books: booksList,
      },
    });
  } catch (error) {
    console.error('Error fetching activity and timeline:', error);
    return NextResponse.json({ error: 'Lỗi khi tải nhật ký hoạt động' }, { status: 500 });
  }
}
