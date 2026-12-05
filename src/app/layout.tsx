import type { Metadata } from 'next';
import { Lora } from 'next/font/google';
import './globals.css';

const lora = Lora({
  subsets: ['vietnamese', 'latin'],
  variable: '--font-lora',
});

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
    <html lang="vi">
      <body className={`bg-slate-50 text-slate-900 min-h-screen flex flex-col font-sans ${lora.variable}`}>
        <header className="border-b border-slate-200 bg-white/80 backdrop-blur sticky top-0 z-50 px-6 py-4 flex items-center justify-between shadow-xs">
          <a href="/" className="text-xl font-bold tracking-tight text-amber-600 hover:text-amber-700 transition">
            📖 Vietruyenam
          </a>
          <span className="text-xs text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full font-medium">
            Viết truyện dài kỳ nối chuỗi
          </span>
        </header>
        <main className="flex-1 flex flex-col">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
          Vietruyenam &copy; {new Date().getFullYear()} - Nền tảng viết truyện chuyên nghiệp
        </footer>
      </body>
    </html>
  );
}
