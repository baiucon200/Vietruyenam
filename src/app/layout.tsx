import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Vietruyenam - Viết Truyện Dài Kỳ Nối Chuỗi',
  description: 'Ứng dụng web quản lý và viết truyện dài kỳ nối chuỗi tối giản, tiếng Việt thuần túy',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className="dark">
      <body className="bg-slate-950 text-slate-100 min-h-screen flex flex-col">
        <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
          <a href="/" className="text-xl font-bold tracking-tight text-amber-500 hover:text-amber-400 transition">
            📖 Vietruyenam
          </a>
          <span className="text-xs text-slate-400 bg-slate-800 px-3 py-1 rounded-full">
            Viết truyện dài kỳ nối chuỗi
          </span>
        </header>
        <main className="flex-1 flex flex-col">{children}</main>
        <footer className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
          Vietruyenam &copy; {new Date().getFullYear()} - Nền tảng viết truyện chuyên nghiệp
        </footer>
      </body>
    </html>
  );
}
