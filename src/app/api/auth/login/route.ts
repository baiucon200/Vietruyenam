import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const userAgent = request.headers.get('user-agent') || '';
  const isInAppBrowser = /FBAN|FBAV|Instagram|Zalo|Line|MicroMessenger|TikTok|WebView/i.test(userAgent);

  if (isInAppBrowser) {
    const urlObj = new URL(request.url);
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || `${urlObj.protocol}//${urlObj.host}`;
    const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mở bằng trình duyệt ngoài</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f9fafb; color: #1f2937; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; padding: 20px; text-align: center; }
    .card { background: #fff; padding: 30px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); max-width: 400px; width: 100%; }
    h2 { margin-top: 0; color: #111; font-size: 20px; }
    p { color: #4b5563; font-size: 14px; line-height: 1.5; margin-bottom: 24px; }
    .btn { display: inline-block; background: #2563eb; color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 14px; margin-bottom: 12px; width: 100%; box-sizing: border-box; }
    .btn:hover { background: #1d4ed8; }
    .home-link { display: inline-block; color: #6b7280; text-decoration: none; font-size: 14px; }
    .home-link:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Vui lòng mở bằng trình duyệt ngoài</h2>
    <p>Google không cho phép đăng nhập trong trình duyệt ứng dụng (Zalo, Facebook, v.v.). Vui lòng bấm vào nút dưới đây hoặc mở trang web bằng Safari/Chrome để tiếp tục.</p>
    <a href="${request.url}" class="btn" onclick="try { window.location.href='googlechrome://' + window.location.host + window.location.pathname; } catch(e){};">Mở trong Chrome / Safari</a>
    <br>
    <a href="${baseUrl}/" class="home-link">Về trang chủ</a>
  </div>
</body>
</html>`;
    return new NextResponse(html, {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json({ error: 'Missing GOOGLE_CLIENT_ID in environment variables' }, { status: 500 });
  }

  const urlObj = new URL(request.url);
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || `${urlObj.protocol}//${urlObj.host}`;
  const redirectUri = `${baseUrl}/api/auth/callback/google`;

  const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
    clientId
  )}&redirect_uri=${encodeURIComponent(
    redirectUri
  )}&response_type=code&scope=${encodeURIComponent(
    'openid email profile'
  )}&access_type=offline&prompt=select_account`;

  return NextResponse.redirect(googleAuthUrl);
}
