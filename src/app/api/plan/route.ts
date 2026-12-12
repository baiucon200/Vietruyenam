import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';
import { PLANS, isProActive, PlanType } from '@/lib/plans';

export async function GET() {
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

    const seriesCount = await prisma.series.count({
      where: { userId: session.userId },
    });

    return NextResponse.json({
      userId: session.userId,
      plan: planType,
      isPro,
      proExpiresAt: userPlan?.proExpiresAt || null,
      limits: planDetails,
      details: planDetails,
      usage: {
        seriesCount,
        maxSeries: planDetails.maxSeries,
        canCreateMoreSeries: seriesCount < planDetails.maxSeries,
      },
    });
  } catch (error) {
    console.error('Error fetching plan status:', error);
    return NextResponse.json({ error: 'Lỗi khi lấy thông tin gói tài khoản' }, { status: 500 });
  }
}
