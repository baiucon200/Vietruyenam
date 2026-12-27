import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { id: postId } = await params;
    if (!postId) {
      return NextResponse.json({ error: 'Thiếu ID ý tưởng' }, { status: 400 });
    }

    const post = await prisma.ideaPost.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json({ error: 'Không tìm thấy hạt giống ý tưởng' }, { status: 404 });
    }
    const body = await request.json();
    const { label, content } = body;

    const validLabels = ['PLOT_HOLE', 'BRANCH', 'REMIX'];
    if (!label || !validLabels.includes(label)) {
      return NextResponse.json({ error: 'Nhãn phản biện không hợp lệ (hợp lệ: PLOT_HOLE, BRANCH, REMIX)' }, { status: 400 });
    }

    if (!content || !content.trim()) {
      return NextResponse.json({ error: 'Nội dung phản biện không được để trống' }, { status: 400 });
    }

    const authorId = session.userId;
    const authorName = session.name || 'Tác giả';

    const critique = await prisma.ideaCritique.create({
      data: {
        postId,
        label,
        content: content.trim(),
        authorId,
        authorName,
      },
    });

    return NextResponse.json(critique, { status: 201 });
  } catch (error) {
    console.error('Error creating critique:', error);
    return NextResponse.json({ error: 'Lỗi khi thêm phản biện' }, { status: 500 });
  }
}
