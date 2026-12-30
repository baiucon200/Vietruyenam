import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';

const SESSION_COOKIE_NAME = 'vietruyenam_session';
const DEFAULT_SESSION_SECRET = 'vietruyenam_default_session_secret_change_me';
const SESSION_SECRET = process.env.SESSION_SECRET || DEFAULT_SESSION_SECRET;

if (process.env.NODE_ENV === 'production') {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET === DEFAULT_SESSION_SECRET) {
    throw new Error('FATAL: SESSION_SECRET environment variable is missing or using the insecure default value in production!');
  }
}

export interface SessionUser {
  userId: string;
  email: string;
  name: string;
  picture: string;
}

export async function getServerSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const cookieVal = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!cookieVal) return null;
    const parsed = JSON.parse(Buffer.from(cookieVal, 'base64').toString('utf8'));
    if (!parsed.data || !parsed.sig) return null;
    const hmac = crypto.createHmac('sha256', SESSION_SECRET);
    hmac.update(parsed.data);
    const expectedSig = hmac.digest('hex');
    if (expectedSig !== parsed.sig) return null;
    const user = JSON.parse(parsed.data);
    if (!user || !user.email) return null;
    return {
      userId: user.email,
      email: user.email,
      name: user.name || user.email,
      picture: user.picture || '',
    };
  } catch (err) {
    return null;
  }
}
