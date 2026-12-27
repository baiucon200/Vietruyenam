import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { getServerSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'Không tìm thấy file tải lên.' }, { status: 400 });
    }

    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      return NextResponse.json({ error: 'Chỉ chấp nhận file ảnh an toàn (JPEG, PNG, WEBP, GIF).' }, { status: 400 });
    }

    const mimeToExt: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/gif': '.gif',
    };

    const ext = mimeToExt[file.type];
    if (!ext) {
      return NextResponse.json({ error: 'Định dạng ảnh không được hỗ trợ.' }, { status: 400 });
    }

    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json({ error: 'Dung lượng ảnh vượt quá giới hạn 2MB.' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uniqueName = `codex_${Date.now()}_${Math.random().toString(36).substring(2, 8)}${ext}`;
    
    const uploadDir = path.join(process.cwd(), 'public', 'codex');
    await mkdir(uploadDir, { recursive: true });

    const filePath = path.join(uploadDir, uniqueName);
    await writeFile(filePath, buffer);

    const avatarUrl = `/codex/${uniqueName}`;
    return NextResponse.json({ avatarUrl }, { status: 200 });
  } catch (error) {
    console.error('Error uploading codex avatar:', error);
    return NextResponse.json({ error: 'Lỗi server khi tải lên ảnh đại diện.' }, { status: 500 });
  }
}

