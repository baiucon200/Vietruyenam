'use client';

import React, { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Captured Global Error:', error);
  }, [error]);

  return (
    <html lang="vi" className="dark">
      <body className="bg-slate-950 text-slate-100 antialiased min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 border border-red-500/30 rounded-xl p-8 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center mx-auto text-2xl">
            💥
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-white">Lỗi nghiêm trọng hệ thống</h1>
            <p className="text-sm text-slate-400">
              {error?.message || 'Hệ thống gặp sự cố kết nối hoặc lỗi khởi tạo cốt lõi.'}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => reset()}
              className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold py-2.5 px-4 rounded-lg text-sm transition-colors"
            >
              Thử lại ngay
            </button>
            <a
              href="/"
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-2.5 px-4 rounded-lg text-sm transition-colors flex items-center justify-center"
            >
              Về trang chủ
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}