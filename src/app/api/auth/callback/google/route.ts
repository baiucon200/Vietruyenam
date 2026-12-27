import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';

const SESSION_COOKIE_NAME = 'vietruyenam_session';

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('SESSION_SECRET is required in production');
    }
    return 'vietruyenam_default_session_secret_change_me';
  }
  return secret;
}

function signData(data: string): string {
  const hmac = crypto.createHmac('sha256', getSessionSecret());
  hmac.update(data);
  return hmac.digest('hex');
}

export async function GET(request: Request) {
  const urlObj = new URL(request.url);
  const code = urlObj.searchParams.get('code');

  if (!code) {
    return NextResponse.redirect(new URL('/api/auth/login?error=google_auth_failed', urlObj.origin));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || `${urlObj.protocol}//${urlObj.host}`;
  const redirectUri = `${baseUrl}/api/auth/callback/google`;

  if (!clientId || !clientSecret) {
    return NextResponse.json({ error: 'Missing Google OAuth credentials in environment variables' }, { status: 500 });
  }

  try {
    if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
      return NextResponse.json({ error: 'Internal Server Error: SESSION_SECRET is not configured' }, { status: 500 });
    }

    // 1. Exchange authorization code for tokens
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      console.error('Google token exchange error:', tokenData);
      return NextResponse.redirect(new URL('/api/auth/login?error=token_exchange_failed', urlObj.origin));
    }

    // 2. Fetch user profile from Google
    const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const userData = await userRes.json();
    if (!userRes.ok || !userData.email) {
      console.error('Google userinfo error:', userData);
      return NextResponse.redirect(new URL('/api/auth/login?error=userinfo_failed', urlObj.origin));
    }

    const userPayload = {
      email: userData.email,
      name: userData.name || userData.email,
      picture: userData.picture || '',
    };

    const sessionDataStr = JSON.stringify(userPayload);
    const signature = signData(sessionDataStr);
    const cookieValue = Buffer.from(JSON.stringify({ data: sessionDataStr, sig: signature })).toString('base64');

    const cookieStore = await cookies();
    cookieStore.set({
      name: SESSION_COOKIE_NAME,
      value: cookieValue,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return NextResponse.redirect(new URL('/', urlObj.origin));
  } catch (err) {
    console.error('Google callback exception:', err);
    if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
      return NextResponse.json({ error: 'Internal Server Error: SESSION_SECRET is not configured' }, { status: 500 });
    }
    return NextResponse.redirect(new URL('/api/auth/login?error=auth_exception', urlObj.origin));
  }
}
