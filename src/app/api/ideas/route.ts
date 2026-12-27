import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const genre = searchParams.get('genre');
    const status = searchParams.get('status');

    const where: any = {};
    if (genre) where.genre = genre;
    if (status) where.status = status;

    const posts = await prisma.ideaPost.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { critiques: true },
        },
        critiques: {
          orderBy: { createdAt: 'desc' },
          take: 3,
        },
      },
    });

    return NextResponse.json(posts);
  } catch (error) {
    console.error('Error fetching idea posts:', error);
    return NextResponse.json({ error: 'Lỗi khi tải danh sách ý tưởng' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }
    const body = await request.json();
    const { title, premise, stuckPoint, genre, status } = body;

    if (!title || !title.trim() || !premise || !premise.trim() || !stuckPoint || !stuckPoint.trim() || !genre || !genre.trim()) {
      return NextResponse.json({ error: 'Thiếu thông tin bắt buộc (title, premise, stuckPoint, genre)' }, { status: 400 });
    }

    const validStatuses = ['OPEN', 'FORKABLE', 'SETTLED'];
    const postStatus = status && validStatuses.includes(status) ? status : 'OPEN';

    const authorId = session.userId;
    const authorName = session.name || 'Tác giả';

    const newPost = await prisma.ideaPost.create({
      data: {
        title: title.trim(),
        premise: premise.trim(),
        stuckPoint: stuckPoint.trim(),
        genre: genre.trim(),
        status: postStatus,
        authorId,
        authorName,
      },
      include: {
        _count: {
          select: { critiques: true },
        },
      },
    });

    return NextResponse.json(newPost, { status: 201 });
  } catch (error) {
    console.error('Error creating idea post:', error);
    return NextResponse.json({ error: 'Lỗi khi tạo hạt giống ý tưởng' }, { status: 500 });
  }
}
