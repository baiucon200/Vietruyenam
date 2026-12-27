import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getServerSession } from '@/lib/auth';

function generateTransferContent(userId?: string | null): string {
  if (!userId) {
    return 'VRA PRO VIP';
  }
  const prefix = userId.split('@')[0].replace(/[^a-zA-Z0-9]/g, '').slice(0, 8).toUpperCase();
  const hash = crypto.createHash('md5').update(userId).digest('hex').slice(0, 4).toUpperCase();
  return `VRA PRO ${prefix || 'USER'}${hash}`;
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));

    const bankId = process.env.VIETQR_BANK_ID || 'MB';
    const accountNo = process.env.VIETQR_ACCOUNT_NO || '0000000000';
    const accountName = process.env.VIETQR_ACCOUNT_NAME || 'VIETRUYENAM';
    const amount = parseInt(process.env.PRO_PRICE_VND || '59000', 10) || 59000;

    const rawContent = body?.content || body?.transferContent;
    const transferContent: string = rawContent 
      ? String(rawContent).trim().slice(0, 40) 
      : generateTransferContent(session.userId);

    // Template compact2 là template chuẩn VietQR hiển thị đầy đủ thông tin tài khoản và logo
    const template = 'compact2';
    const encodedAccountName = encodeURIComponent(accountName);
    const encodedAddInfo = encodeURIComponent(transferContent);

    const qrUrl = `https://img.vietqr.io/image/${bankId}-${accountNo}-${template}.png?amount=${amount}&addInfo=${encodedAddInfo}&accountName=${encodedAccountName}`;

    return NextResponse.json({
      qrUrl,
      transferContent,
      amount,
      bankId,
      accountNo,
      accountName,
    });
  } catch (error) {
    console.error('Error generating VietQR:', error);
    return NextResponse.json({ error: 'Lỗi khi tạo mã VietQR thanh toán' }, { status: 500 });
  }
}
