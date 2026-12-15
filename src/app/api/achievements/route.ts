import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { getUserAchievements } from '@/lib/achievements';

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const achievements = await getUserAchievements(session.userId);

    return NextResponse.json({
      success: true,
      achievements,
    });
  } catch (error) {
    console.error('Error in GET /api/achievements:', error);
    return NextResponse.json({ error: 'Lỗi khi tải danh sách thành tích' }, { status: 500 });
  }
}
