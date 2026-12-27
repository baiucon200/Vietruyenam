import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';
import { PLANS } from '@/lib/plans';

export async function POST(request: Request) {
  try {
    const adminSecret = request.headers.get('x-admin-secret');
    if (!process.env.ADMIN_PLAN_SECRET || adminSecret !== process.env.ADMIN_PLAN_SECRET) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const days = (typeof body?.days === 'number' && body.days > 0) ? Math.floor(body.days) : 30;

    const existing = await prisma.userPlan.findUnique({
      where: { userId: session.userId },
    });

    const now = new Date();
    // Nếu user hiện đang còn hạn PRO thì cộng dồn từ thời điểm hết hạn đó, ngược lại tính từ hiện tại
    const isCurrentlyPro = existing?.plan === 'PRO' && existing?.proExpiresAt && new Date(existing.proExpiresAt) > now;
    const baseDate = isCurrentlyPro && existing?.proExpiresAt ? new Date(existing.proExpiresAt) : now;

    const newProExpiresAt = new Date(baseDate.getTime() + days * 24 * 60 * 60 * 1000);

    const updatedPlan = await prisma.userPlan.upsert({
      where: { userId: session.userId },
      update: {
        plan: 'PRO',
        proExpiresAt: newProExpiresAt,
      },
      create: {
        userId: session.userId,
        plan: 'PRO',
        proExpiresAt: newProExpiresAt,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Đã kích hoạt gói PRO thành công (+${days} ngày)`,
      plan: updatedPlan.plan,
      proExpiresAt: updatedPlan.proExpiresAt,
      details: PLANS.PRO,
    });
  } catch (error) {
    console.error('Error activating PRO plan:', error);
    return NextResponse.json({ error: 'Lỗi khi kích hoạt gói PRO' }, { status: 500 });
  }
}
