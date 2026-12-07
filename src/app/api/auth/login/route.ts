import { NextResponse } from 'next/server';

export async function GET(request: Request) {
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
