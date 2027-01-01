import type { Metadata } from 'next';
import { Lora } from 'next/font/google';
import { cookies, headers } from 'next/headers';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import './globals.css';
import ClientHeader from '@/components/ClientHeader';

export const dynamic = 'force-dynamic';

const lora = Lora({
  subsets: ['vietnamese', 'latin'],
  variable: '--font-lora',
});

export const metadata: Metadata = {
  title: 'Vietruyenam - Viết Truyện Dài Kỳ Nối Chuỗi',
  description: 'Ứng dụng web quản lý và viết truyện dài kỳ nối chuỗi tối giản, tiếng Việt thuần túy',
  icons: {
    icon: '/images/logo-vietruyenam.png',
    shortcut: '/images/logo-vietruyenam.png',
    apple: '/images/logo-vietruyenam.png',
  },
};

const SESSION_COOKIE_NAME = 'vietruyenam_session';
const DEFAULT_SESSION_SECRET = 'vietruyenam_default_session_secret_change_me';
const SESSION_SECRET = process.env.SESSION_SECRET || DEFAULT_SESSION_SECRET;

if (process.env.NODE_ENV === 'production') {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET === DEFAULT_SESSION_SECRET) {
    throw new Error('FATAL: SESSION_SECRET environment variable is missing or using the insecure default value in production!');
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let user: { email: string; name: string; picture: string } | null = null;
  try {
    const cookieStore = await cookies();
    const cookieVal = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (cookieVal) {
      const parsed = JSON.parse(Buffer.from(cookieVal, 'base64').toString('utf8'));
      if (parsed.data && parsed.sig) {
        const hmac = crypto.createHmac('sha256', SESSION_SECRET);
        hmac.update(parsed.data);
        const expectedSig = hmac.digest('hex');
        if (expectedSig === parsed.sig) {
          user = JSON.parse(parsed.data);
        }
      }
    }
  } catch (err) {
    if ((err as any)?.digest !== 'DYNAMIC_SERVER_USAGE') {
      console.error('Session read error in layout:', err);
    }
  }

  // Get version from package.json
  let version = '1.0.0';
  try {
    const pkgPath = path.join(process.cwd(), 'package.json');
    const pkgContent = fs.readFileSync(pkgPath, 'utf8');
    const pkg = JSON.parse(pkgContent);
    if (pkg.version) {
      version = pkg.version;
    }
  } catch (e) {
    console.error('Error reading package.json version:', e);
  }

  let isWorkspace = false;
  try {
    const headersList = await headers();
    const pathname = headersList.get('x-invoke-path') || headersList.get('x-matched-path') || headersList.get('referer') || '';
    isWorkspace = pathname.includes('/series/');
  } catch {
    // ignore
  }

  return (
    <html lang="vi">
      <body className={`bg-slate-50 text-slate-900 min-h-screen flex flex-col font-sans ${lora.variable}`}>
        {!isWorkspace && <ClientHeader user={user} version={version} />}
        <main className="flex-1 flex flex-col">{children}</main>
      </body>
    </html>
  );
}


