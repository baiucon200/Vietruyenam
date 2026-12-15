import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

async function checkCodexAccess(codexId: string, userId: string) {
  const entry = await prisma.codexEntry.findUnique({
    where: { id: codexId },
    include: { series: true },
  });
  if (!entry || !entry.series || entry.series.userId !== userId) return false;
  return true;
}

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
    const hasAccess = await checkCodexAccess(id, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy mục từ hoặc không có quyền truy cập' }, { status: 404 });
    }

    const notes = await prisma.codexTimelineNote.findMany({
      where: { codexEntryId: id },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json(notes);
  } catch (error) {
    console.error('Error fetching codex timeline notes:', error);
    return NextResponse.json({ error: 'Lỗi khi tải danh sách mốc biến cố' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { id } = await params;
    const hasAccess = await checkCodexAccess(id, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy mục từ hoặc không có quyền truy cập' }, { status: 404 });
    }

    const body = await request.json();
    const { chapterId, chapterLabel, note } = body;

    if (!chapterLabel || !note || typeof chapterLabel !== 'string' || typeof note !== 'string') {
      return NextResponse.json({ error: 'Thiếu thông tin nhãn chương hoặc nội dung biến cố' }, { status: 400 });
    }

    const newNote = await prisma.codexTimelineNote.create({
      data: {
        codexEntryId: id,
        chapterId: chapterId || null,
        chapterLabel: chapterLabel.trim(),
        note: note.trim(),
      },
    });

    return NextResponse.json(newNote, { status: 201 });
  } catch (error) {
    console.error('Error creating codex timeline note:', error);
    return NextResponse.json({ error: 'Lỗi khi tạo mốc biến cố' }, { status: 500 });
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

    const { id } = await params; // codexEntryId
    const hasAccess = await checkCodexAccess(id, session.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Không tìm thấy mục từ hoặc không có quyền truy cập' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const noteId = searchParams.get('noteId');
    if (!noteId) {
      return NextResponse.json({ error: 'Thiếu ID mốc biến cố (noteId)' }, { status: 400 });
    }

    const timelineNote = await prisma.codexTimelineNote.findUnique({
      where: { id: noteId },
    });

    if (!timelineNote || timelineNote.codexEntryId !== id) {
      return NextResponse.json({ error: 'Không tìm thấy mốc biến cố' }, { status: 404 });
    }

    await prisma.codexTimelineNote.delete({
      where: { id: noteId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting codex timeline note:', error);
    return NextResponse.json({ error: 'Lỗi khi xóa mốc biến cố' }, { status: 500 });
  }
}
