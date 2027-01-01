'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { readSeriesAvatars } from '@/lib/seriesAvatars';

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

const GENRES = ['Tất cả', 'Tiên hiệp', 'Đô thị', 'Khoa huyễn', 'Kỳ ảo', 'Đời thường', 'Khác'] as const;
type GenreType = (typeof GENRES)[number];

const READING_RESUME_KEY = 'vietruyenam_reading_resume';

function inferGenre(title: string, description: string | null): GenreType {
  const text = `${title} ${description || ''}`.toLowerCase();

  if (
    text.includes('tiên hiệp') ||
    text.includes('tu tiên') ||
    text.includes('kiếm tu') ||
    text.includes('độ kiếp') ||
    text.includes('huyền huyễn') ||
    text.includes('phi thăng') ||
    text.includes('linh căn') ||
    text.includes('đạo gia')
  ) {
    return 'Tiên hiệp';
  }
  if (
    text.includes('đô thị') ||
    text.includes('hiện đại') ||
    text.includes('thương trường') ||
    text.includes('hào môn') ||
    text.includes('vườn trường') ||
    text.includes('trọng sinh')
  ) {
    return 'Đô thị';
  }
  if (
    text.includes('khoa huyễn') ||
    text.includes('khoa học') ||
    text.includes('vũ trụ') ||
    text.includes('tương lai') ||
    text.includes('cyberpunk') ||
    text.includes('ngoài hành tinh')
  ) {
    return 'Khoa huyễn';
  }
  if (
    text.includes('kỳ ảo') ||
    text.includes('dị giới') ||
    text.includes('fantasy') ||
    text.includes('ma thuật') ||
    text.includes('rồng')
  ) {
    return 'Kỳ ảo';
  }
  if (
    text.includes('đời thường') ||
    text.includes('slice of life') ||
    text.includes('nhẹ nhàng') ||
    text.includes('chữa lành') ||
    text.includes('làm ruộng') ||
    text.includes('thường ngày')
  ) {
    return 'Đời thường';
  }

  return 'Khác';
}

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
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
  });
}

function isNewSeries(iso: string): boolean {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
  return Date.now() - date.getTime() <= fourteenDaysMs;
}

export default function HomeReaderShelfPage() {
  const [items, setItems] = useState<PublicSeriesItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<GenreType>('Tất cả');
  const [sortBy, setSortBy] = useState<'featured' | 'updated' | 'title'>('featured');
  const [resume, setResume] = useState<ReadingResume | null>(null);
  const [seriesAvatarsMap, setSeriesAvatarsMap] = useState<Record<string, string>>({});

  useEffect(() => {
    setResume(readResumeFromStorage());
    setSeriesAvatarsMap(readSeriesAvatars());

    const handleAvatarsUpdated = () => {
      setSeriesAvatarsMap(readSeriesAvatars());
    };
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === 'vietruyenam_series_avatars') {
        setSeriesAvatarsMap(readSeriesAvatars());
      }
    };
    window.addEventListener('vietruyenam:avatars-updated', handleAvatarsUpdated as EventListener);
    window.addEventListener('storage', handleStorage);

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

    return () => {
      window.removeEventListener('vietruyenam:avatars-updated', handleAvatarsUpdated as EventListener);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const itemsWithGenre = useMemo(() => {
    return items.map((item) => ({
      ...item,
      genre: inferGenre(item.title, item.description),
    }));
  }, [items]);

  const featuredItems = useMemo(() => {
    const sorted = [...itemsWithGenre].sort((a, b) => {
      const scoreA = (a._count?.books || 0) * 10 + new Date(a.updatedAt).getTime() / 1e12;
      const scoreB = (b._count?.books || 0) * 10 + new Date(b.updatedAt).getTime() / 1e12;
      return scoreB - scoreA;
    });
    return sorted.slice(0, 3);
  }, [itemsWithGenre]);

  const filteredItems = useMemo(() => {
    let list = [...itemsWithGenre];

    if (selectedGenre !== 'Tất cả') {
      list = list.filter((s) => s.genre === selectedGenre);
    }

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          (s.description || '').toLowerCase().includes(q)
      );
    }

    if (sortBy === 'title') {
      return list.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
    }
    if (sortBy === 'updated') {
      return list.sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    }
    return list.sort((a, b) => {
      const scoreA = (a._count?.books || 0) * 10 + new Date(a.updatedAt).getTime() / 1e12;
      const scoreB = (b._count?.books || 0) * 10 + new Date(b.updatedAt).getTime() / 1e12;
      return scoreB - scoreA;
    });
  }, [itemsWithGenre, selectedGenre, query, sortBy]);

  const showFeaturedSection = !query.trim() && selectedGenre === 'Tất cả' && featuredItems.length > 0;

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

      {/* Thanh tìm kiếm + sort trên 1 hàng cân đối */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm theo tên truyện hoặc mô tả..."
          className="flex-1 min-w-[240px] bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 transition"
        />
        <div className="flex items-center gap-2 text-xs flex-wrap">
          <button
            type="button"
            onClick={() => setSortBy('featured')}
            className={`px-3 py-2 rounded-xl font-bold border transition ${
              sortBy === 'featured'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            Nổi bật
          </button>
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

      {/* Bộ lọc thể loại dạng chip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {GENRES.map((genre) => {
          const active = selectedGenre === genre;
          return (
            <button
              key={genre}
              type="button"
              onClick={() => setSelectedGenre(genre)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition border ${
                active
                  ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {genre}
            </button>
          );
        })}
      </div>

      {/* Dải gọn Truyện nổi bật (tối đa 3 card) */}
      {showFeaturedSection && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <span>🔥</span> Truyện nổi bật
            </h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {featuredItems.map((series) => {
              const avatarUrl = seriesAvatarsMap[series.id];
              const firstLetter = (series.title || 'T').trim().charAt(0).toUpperCase();
              return (
                <Link
                  key={`featured-${series.id}`}
                  href={`/story/${series.id}`}
                  className="group relative bg-gradient-to-br from-amber-50/60 via-white to-white border border-amber-200/80 hover:border-amber-400 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-2xs transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-start gap-3">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={series.title}
                          className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200 shadow-2xs"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 font-bold flex items-center justify-center shrink-0 text-base shadow-2xs">
                          {firstLetter}
                        </div>
                      )}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-600 transition line-clamp-2">
                            {series.title}
                          </h3>
                        </div>
                        <div className="flex items-center gap-1">
                          {isNewSeries(series.updatedAt) && (
                            <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-2xs">
                              Mới
                            </span>
                          )}
                          <span className="text-[11px] font-medium text-slate-400">
                            {formatRelativeDate(series.updatedAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {series.description || 'Chưa có mô tả cho bộ truyện này.'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2.5 border-t border-amber-100 text-xs text-slate-500 font-medium">
                    <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md text-[11px] font-bold">
                      {series.genre}
                    </span>
                    <span>📖 {series._count?.books ?? 0} Tập</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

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
            {query.trim() || selectedGenre !== 'Tất cả'
              ? 'Không tìm thấy bộ truyện khớp với bộ lọc hoặc từ khóa.'
              : 'Chưa có bộ truyện nào được công khai.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {showFeaturedSection && (
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider pt-2">
              Tất cả truyện
            </h2>
          )}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((series) => {
              const avatarUrl = seriesAvatarsMap[series.id];
              const firstLetter = (series.title || 'T').trim().charAt(0).toUpperCase();
              return (
                <Link
                  key={series.id}
                  href={`/story/${series.id}`}
                  className="group bg-white border border-slate-200 hover:border-amber-400 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-2xs transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-start gap-3.5">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={series.title}
                          className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200 shadow-2xs"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 font-bold flex items-center justify-center shrink-0 text-base shadow-2xs">
                          {firstLetter}
                        </div>
                      )}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="text-base font-bold text-slate-900 group-hover:text-amber-600 transition line-clamp-2">
                            {series.title}
                          </h2>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {isNewSeries(series.updatedAt) && (
                            <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-2xs">
                              Mới
                            </span>
                          )}
                          <span className="text-[11px] font-medium text-slate-400">
                            {formatRelativeDate(series.updatedAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {series.description || 'Chưa có mô tả cho bộ truyện này.'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                    <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md text-[11px] font-semibold">
                      {series.genre}
                    </span>
                    <div className="flex items-center gap-3">
                      <span>📖 {series._count?.books ?? 0} Tập</span>
                      <span>📜 {series._count?.codexEntries ?? 0} Codex</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}