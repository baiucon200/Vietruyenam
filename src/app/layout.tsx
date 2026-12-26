import type { Metadata } from 'next';
import { Lora } from 'next/font/google';
import { cookies } from 'next/headers';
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
const SESSION_SECRET = process.env.SESSION_SECRET || 'vietruyenam_default_session_secret_change_me';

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

  return (
    <html lang="vi">
      <body className={`bg-slate-50 text-slate-900 min-h-screen flex flex-col font-sans ${lora.variable}`}>
        <ClientHeader user={user} version={version} />
        <main className="flex-1 flex flex-col">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-4 px-4 text-center text-xs text-slate-500 shrink-0">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-bold text-amber-700">
              <img src="/images/logo-vietruyenam.png" alt="Vietruyenam" className="w-4 h-4 rounded object-cover" />
              <span>Vietruyenam</span>
              <span className="text-slate-400 font-normal">&mdash; Ứng dụng viết truyện dài kỳ nối chuỗi</span>
            </div>
            <div className="text-slate-400">
              &copy; {new Date().getFullYear()} Vietruyenam. Bản quyền thuộc về tác giả.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}


