import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { getServerSession } from '@/lib/auth';

function isValidImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;

  switch (mimeType) {
    case 'image/jpeg':
      // JPEG starts with FF D8 FF
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case 'image/png':
      // PNG starts with 89 50 4E 47 0D 0A 1A 0A
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    case 'image/gif':
      // GIF starts with GIF87a (47 49 46 38 37 61) or GIF89a (47 49 46 38 39 61)
      return (
        buffer[0] === 0x47 &&
        buffer[1] === 0x49 &&
        buffer[2] === 0x46 &&
        buffer[3] === 0x38 &&
        (buffer[4] === 0x37 || buffer[4] === 0x39) &&
        buffer[5] === 0x61
      );
    case 'image/webp':
      // RIFF....WEBP (RIFF at 0..3, WEBP at 8..11)
      return (
        buffer[0] === 0x52 &&
        buffer[1] === 0x49 &&
        buffer[2] === 0x46 &&
        buffer[3] === 0x46 &&
        buffer[8] === 0x57 &&
        buffer[9] === 0x45 &&
        buffer[10] === 0x42 &&
        buffer[11] === 0x50
      );
    default:
      return false;
  }
}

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

    if (!isValidImageMagicBytes(buffer, file.type)) {
      return NextResponse.json({ error: 'Nội dung file không khớp với định dạng ảnh đã chọn.' }, { status: 400 });
    }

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

