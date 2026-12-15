import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID series' }, { status: 400 });
    }

    const series = await prisma.series.findUnique({
      where: { id },
      include: {
        books: {
          orderBy: { orderIndex: 'asc' },
          include: {
            chapters: {
              where: { isPublic: true },
              orderBy: { orderIndex: 'asc' },
              select: {
                id: true,
                title: true,
                summary: true,
                orderIndex: true,
                updatedAt: true,
              },
            },
          },
        },
        codexEntries: {
          where: {
            NOT: {
              spoilerLevel: 'AUTHOR_ONLY',
            },
          },
          select: {
            id: true,
            category: true,
            name: true,
            aliases: true,
            description: true,
            pronounsRule: true,
            statusNote: true,
            avatarUrl: true,
            anomalyCode: true,
            publicClues: true,
            anchorChapters: true,
            spoilerLevel: true,
          },
        },
      },
    });

    if (!series || !series.isPublic) {
      return NextResponse.json({ error: 'Không tìm thấy bộ truyện hoặc bộ truyện không công khai' }, { status: 404 });
    }

    // Fetch author profile if available
    const userProfile = await prisma.userProfile.findUnique({
      where: { userId: series.userId },
    });
    const authorName = userProfile?.displayName || series.userId || 'Tác giả';

    const safeSeries = {
      id: series.id,
      title: series.title,
      description: series.description,
      authorName,
      createdAt: series.createdAt,
      updatedAt: series.updatedAt,
      books: series.books
        .map((book) => ({
          id: book.id,
          title: book.title,
          summary: book.summary,
          orderIndex: book.orderIndex,
          chapters: book.chapters,
        }))
        .filter((book) => book.chapters.length > 0),
      codexEntries: series.codexEntries.map((entry) => {
        return {
          id: entry.id,
          category: entry.category,
          name: entry.name,
          aliases: entry.aliases,
          description: entry.spoilerLevel === 'REVEALED' ? entry.description : null,
          publicClues: entry.publicClues,
          pronounsRule: entry.pronounsRule,
          statusNote: entry.statusNote,
          avatarUrl: entry.avatarUrl,
          anomalyCode: entry.anomalyCode,
          anchorChapters: entry.anchorChapters,
          spoilerLevel: entry.spoilerLevel,
        };
      }),
    };

    return NextResponse.json(safeSeries);
  } catch (error) {
    console.error('Error fetching public series:', error);
    return NextResponse.json({ error: 'Lỗi khi tải bộ truyện công khai' }, { status: 500 });
  }
}


