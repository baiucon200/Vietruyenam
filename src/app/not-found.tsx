import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-xl p-8 shadow-2xl space-y-6">
        <div className="text-6xl font-extrabold text-amber-500 tracking-wider">404</div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-white">Không tìm thấy trang</h1>
          <p className="text-sm text-slate-400">
            Đường dẫn bạn truy cập có thể không tồn tại hoặc đã bị gỡ bỏ khỏi Vietruyenam.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/"
            className="w-full inline-block bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold py-2.5 px-4 rounded-lg text-sm transition-colors"
          >
            Quay về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}