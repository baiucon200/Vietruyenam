import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';
import { PLANS, isProActive, PlanType } from '@/lib/plans';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { id } = await params;
    const series = await prisma.series.findFirst({
      where: { id, userId: session.userId },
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
        plotThreads: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!series) {
      return NextResponse.json({ error: 'Không tìm thấy series hoặc không có quyền truy cập' }, { status: 404 });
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
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.series.findFirst({
      where: { id, userId: session.userId },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Không tìm thấy series hoặc không có quyền' }, { status: 404 });
    }

    const body = await request.json();
    const { title, description, isPublic } = body;

    // Nếu thay đổi isPublic thành true, kiểm tra quyền PRO (tính năng công khai bộ truyện yêu cầu PRO)
    if (isPublic === true && !existing.isPublic) {
      const userPlan = await prisma.userPlan.findUnique({
        where: { userId: session.userId },
      });
      const isPro = isProActive(userPlan?.plan, userPlan?.proExpiresAt);
      if (!isPro) {
        return NextResponse.json(
          {
            error: 'Tính năng công khai bộ truyện yêu cầu tài khoản PRO. Vui lòng nâng cấp tại /upgrade để tiếp tục.',
            code: 'PRO_REQUIRED',
            upgradeUrl: '/upgrade',
          },
          { status: 403 }
        );
      }
    }

    const updated = await prisma.series.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(isPublic !== undefined && { isPublic }),
      },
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
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.series.findFirst({
      where: { id, userId: session.userId },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Không tìm thấy series hoặc không có quyền' }, { status: 404 });
    }

    await prisma.series.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting series:', error);
    return NextResponse.json({ error: 'Lỗi khi xóa series' }, { status: 500 });
  }
}

