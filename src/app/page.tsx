'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface PublicSeriesItem {
  id: string;
  title: string;
  description: string | null;
  updatedAt: string;
  _count: {
    books: number;
    codexEntries: number;
  };
}

export default function HomeAllProductsPage() {
  const [items, setItems] = useState<PublicSeriesItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadPublicSeries = async () => {
      try {
        const res = await fetch('/api/series?scope=all', { cache: 'no-store' });
        if (!res.ok) {
          throw new Error('Không thể tải danh sách truyện công khai.');
        }
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
      } catch (err: any) {
        setError(err?.message || 'Lỗi kết nối khi tải danh sách.');
      } finally {
        setLoading(false);
      }
    };
    loadPublicSeries();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-8 sm:py-12 space-y-8 text-slate-900">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            All product <span className="text-amber-600">Vietruyenam</span>
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Tổng hợp các bộ truyện và nhánh sáng tác đang công khai từ cộng đồng tác giả.
          </p>
        </div>
        <Link
          href="/series"
          className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition shadow-sm shrink-0 text-center"
        >
          ✍️ Vào My product (Workspace) →
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-16 text-sm text-slate-500">Đang tải danh sách truyện công khai...</div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-6 text-sm text-center">
          {error}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3 shadow-xs">
          <p className="text-sm text-slate-600">Chưa có bộ truyện nào được công khai.</p>
          <Link
            href="/series"
            className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition"
          >
            Mở Workspace của bạn
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((series) => (
            <Link
              key={series.id}
              href={`/story/${series.id}`}
              className="group bg-white border border-slate-200 hover:border-amber-400 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xs transition"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-900 group-hover:text-amber-600 transition line-clamp-2">
                    {series.title}
                  </h2>
                  <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
                    Công khai
                  </span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  {series.description || 'Chưa có mô tả cho bộ truyện này.'}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                <span>📖 {series._count?.books ?? 0} Tập</span>
                <span>📜 {series._count?.codexEntries ?? 0} Codex</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}