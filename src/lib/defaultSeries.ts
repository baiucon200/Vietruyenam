import { prisma } from '@/lib/prisma';

export async function ensureDefaultSeries(userId: string) {
  // 1. Tìm series mới nhất của user (theo createdAt desc)
  let series = await prisma.series.findFirst({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      books: {
        include: {
          chapters: true,
        },
      },
    },
  });

  if (series) {
    return series;
  }

  // 2. Nếu chưa có series nào, tạo 1 series mặc định + book 1 + chapter 1
  series = await prisma.series.create({
    data: {
      userId,
      title: 'Bộ truyện đầu tay',
      description: 'Bộ truyện tự động khởi tạo khi bạn bắt đầu.',
      books: {
        create: {
          title: 'Tập 1',
          orderIndex: 0,
          chapters: {
            create: {
              title: 'Chương 1',
              orderIndex: 0,
              content: '',
              authorId: userId,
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
        userId,
        seriesId: series.id,
        kind: 'SERIES',
        action: 'CREATED',
        label: series.title,
      },
    });
  } catch (logErr) {
    console.error('Error logging default series activity:', logErr);
  }

  return series;
}
