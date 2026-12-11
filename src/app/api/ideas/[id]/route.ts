import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID ý tưởng' }, { status: 400 });
    }

    const post = await prisma.ideaPost.findUnique({
      where: { id },
      include: {
        critiques: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Không tìm thấy hạt giống ý tưởng' }, { status: 404 });
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error('Error fetching idea detail:', error);
    return NextResponse.json({ error: 'Lỗi khi tải chi tiết ý tưởng' }, { status: 500 });
  }
}
