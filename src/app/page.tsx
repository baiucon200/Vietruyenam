'use client';

import React, { useEffect, useMemo, useState } from 'react';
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

interface ReadingResume {
  seriesId: string;
  seriesTitle: string;
  chapterId: string;
  chapterTitle?: string;
  updatedAt?: string;
}

const READING_RESUME_KEY = 'vietruyenam_reading_resume';

function readResumeFromStorage(): ReadingResume | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(READING_RESUME_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.seriesId && parsed?.chapterId) return parsed;
    return null;
  } catch {
    return null;
  }
}

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
}

export default function HomeReaderShelfPage() {
  const [items, setItems] = useState<PublicSeriesItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'updated' | 'title'>('updated');
  const [resume, setResume] = useState<ReadingResume | null>(null);

  useEffect(() => {
    setResume(readResumeFromStorage());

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

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? items.filter(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            (s.description || '').toLowerCase().includes(q)
        )
      : [...items];

    if (sortBy === 'title') {
      return list.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
    }
    return list.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [items, query, sortBy]);

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6 text-slate-900">
      {resume && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
              Đang đọc dở
            </span>
            <p className="text-sm font-bold text-slate-900 truncate">
              {resume.seriesTitle}
              {resume.chapterTitle ? ` · ${resume.chapterTitle}` : ''}
            </p>
          </div>
          <Link
            href={`/read/${resume.chapterId}`}
            className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition shrink-0 text-center"
          >
            Đọc tiếp →
          </Link>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm theo tên truyện hoặc mô tả..."
          className="w-full sm:max-w-md bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 transition"
        />
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setSortBy('updated')}
            className={`px-3 py-2 rounded-xl font-bold border transition ${
              sortBy === 'updated'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            Mới cập nhật
          </button>
          <button
            type="button"
            onClick={() => setSortBy('title')}
            className={`px-3 py-2 rounded-xl font-bold border transition ${
              sortBy === 'title'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            A–Z
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[0, 1, 2].map((n) => (
            <div
              key={n}
              className="h-40 bg-white border border-slate-200 rounded-2xl p-5 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-6 text-sm text-center">
          {error}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
          <p className="text-sm text-slate-600">
            {query.trim()
              ? 'Không tìm thấy bộ truyện khớp từ khóa.'
              : 'Chưa có bộ truyện nào được công khai.'}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((series) => (
            <Link
              key={series.id}
              href={`/story/${series.id}`}
              className="group bg-white border border-slate-200 hover:border-amber-400 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-2xs transition"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-900 group-hover:text-amber-600 transition line-clamp-2">
                    {series.title}
                  </h2>
                  <span className="text-[11px] font-medium text-slate-400 shrink-0">
                    {formatRelativeDate(series.updatedAt)}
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