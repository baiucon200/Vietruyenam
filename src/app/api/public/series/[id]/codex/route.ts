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
        codexEntries: {
          where: {
            NOT: {
              spoilerLevel: 'AUTHOR_ONLY',
            },
          },
          select: {
            id: true,
            name: true,
            category: true,
            description: true,
            avatarUrl: true,
            aliases: true,
            spoilerLevel: true,
          },
        },
      },
    });

    if (!series || !series.isPublic) {
      return NextResponse.json({ error: 'Không tìm thấy bộ truyện hoặc bộ truyện chưa công khai' }, { status: 404 });
    }

    const safeCodex = series.codexEntries.map((entry) => ({
      id: entry.id,
      name: entry.name,
      category: entry.category,
      description: entry.spoilerLevel === 'REVEALED' ? entry.description : null,
      imageUrl: entry.avatarUrl || null,
      aliases: entry.aliases,
    }));

    return NextResponse.json(safeCodex);
  } catch (error) {
    console.error('Error fetching public series codex:', error);
    return NextResponse.json({ error: 'Lỗi khi tải tủ nhớ nhân vật' }, { status: 500 });
  }
}
