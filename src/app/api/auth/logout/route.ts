import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const SESSION_COOKIE_NAME = 'vietruyenam_session';

export async function GET(request: Request) {
  const urlObj = new URL(request.url);
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  return NextResponse.redirect(new URL('/', urlObj.origin));
}
