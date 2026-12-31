import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';
import { PLANS, isProActive, PlanType } from '@/lib/plans';
import { checkSeriesAccess } from '@/lib/accessControl';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const scope = url.searchParams.get('scope') === 'all' ? 'all' : 'mine';

    let session = null;
    if (scope === 'mine') {
      session = await getServerSession();
      if (!session) {
        return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
      }
    }

    if (scope === 'all') {
      const seriesList = await prisma.series.findMany({
        where: { isPublic: true },
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          title: true,
          description: true,
          isPublic: true,
          updatedAt: true,
          _count: {
            select: { books: true },
          },
        },
      });
      return NextResponse.json(seriesList);
    }

    const seriesList = await prisma.series.findMany({
      where: { userId: session!.userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: {
          select: { books: true, codexEntries: true },
        },
        books: {
          orderBy: { orderIndex: 'asc' },
          select: {
            id: true,
            title: true,
            orderIndex: true,
            isPublic: true,
            updatedAt: true,
            chapters: {
              orderBy: { orderIndex: 'asc' },
              select: {
                id: true,
                title: true,
                orderIndex: true,
                isPublic: true,
                updatedAt: true,
              },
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

    const userPlan = await prisma.userPlan.findUnique({
      where: { userId: session.userId },
    });

    const isPro = isProActive(userPlan?.plan, userPlan?.proExpiresAt);
    const planType: PlanType = isPro ? 'PRO' : 'FREE';
    const planDetails = PLANS[planType];

    const currentSeriesCount = await prisma.series.count({
      where: { userId: session.userId },
    });

    if (currentSeriesCount >= planDetails.maxSeries) {
      return NextResponse.json(
        {
          error: `Bạn đã đạt giới hạn số bộ truyện (${currentSeriesCount}/${planDetails.maxSeries}) của gói ${planType}. Vui lòng nâng cấp tại /upgrade để tiếp tục tạo bộ truyện mới.`,
          upgradeUrl: '/upgrade',
        },
        { status: 403 }
      );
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
        books: {
          create: {
            title: 'Tập 1',
            orderIndex: 0,
            chapters: {
              create: {
                title: 'Chương 1',
                orderIndex: 0,
                content: '',
                authorId: session.userId,
              },
            },
          },
        },
      },
      include: {
        books: {
          include: {
            chapters: true,
          },
        },
      },
    });

    try {
      await prisma.writingActivity.create({
        data: {
          userId: session.userId,
          seriesId: newSeries.id,
          kind: 'SERIES',
          action: 'CREATED',
          label: newSeries.title,
        },
      });
    } catch (logErr) {
      console.error('Error logging activity:', logErr);
    }

    return NextResponse.json(newSeries, { status: 201 });
  } catch (error) {
    console.error('Error creating series:', error);
    return NextResponse.json({ error: 'Lỗi khi tạo series' }, { status: 500 });
  }
}





