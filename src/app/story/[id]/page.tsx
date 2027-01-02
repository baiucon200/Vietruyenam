'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { SeriesReviewsSection } from '@/components/SeriesReviewsSection';
import type { SeriesRatingSummary } from '@/lib/reviews';

export default function PublicStoryOverviewPage() {
  const params = useParams();
  const id = params?.id as string;

  const [series, setSeries] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ratingSummary, setRatingSummary] = useState<SeriesRatingSummary | null>(null);

  useEffect(() => {
    const loadSeries = async () => {
      if (!id) return;
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/public/series/${id}`);
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || 'Không tìm thấy bộ truyện hoặc bộ truyện chưa được công khai.');
        }
        const data = await res.json();
        setSeries(data);
      } catch (err: any) {
        setError(err.message || 'Lỗi tải dữ liệu');
      } finally {
        setLoading(false);
      }
    };
    loadSeries();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="inline-block w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-slate-400">Đang tải thông tin bộ truyện...</p>
        </div>
      </div>
    );
  }

  if (error || !series) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 max-w-md w-full text-center space-y-4 shadow-xl">
          <div className="text-4xl">📚</div>
          <h1 className="text-xl font-bold text-white">Không tìm thấy bộ truyện</h1>
          <p className="text-sm text-slate-400">{error || 'Bộ truyện không tồn tại hoặc chưa được công khai.'}</p>
          <div className="pt-2">
            <Link href="/series" className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition shadow">
              Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  let firstChapterId: string | null = null;
  for (const b of series.books) {
    if (b.chapters && b.chapters.length > 0) {
      firstChapterId = b.chapters[0].id;
      break;
    }
  }

  const totalPublicChapters = series.books.reduce((acc: number, b: any) => acc + (b.chapters?.length || 0), 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-8 py-8 sm:py-12 space-y-8">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
          <div className="space-y-3 relative z-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                Bộ truyện công khai
              </span>
              <span className="text-slate-400 text-xs">
                Tác giả: <strong className="text-slate-200">{series.authorName}</strong>
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">{series.title}</h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-wrap">
              {series.description || 'Bộ truyện chưa có mô tả chi tiết.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-800 relative z-10">
            <div className="text-xs text-slate-400">
              Số chương công khai: <strong className="text-amber-400 text-sm font-bold">{totalPublicChapters}</strong> chương
            </div>
            <div className="text-xs text-slate-400">
              Số tập: <strong className="text-slate-200 font-bold">{series.books.length}</strong> tập
            </div>
            <div className="text-xs text-slate-400">
              Điểm: <strong className="text-amber-400 font-bold">{ratingSummary ? ratingSummary.ratingAvg.toFixed(1) : (series.ratingAvg || 0).toFixed(1)}</strong> ({ratingSummary ? ratingSummary.ratingCount : (series.ratingCount || 0)})
            </div>

            {firstChapterId && (
              <div className="ml-auto">
                <Link
                  href={`/read/${series.id}?chapter=${firstChapterId}`}
                  className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-extrabold px-6 py-3 rounded-2xl text-sm transition shadow-lg flex items-center gap-2"
                >
                  <span>⚡</span>
                  <span>Đọc từ đầu</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span>📚</span>
            <span>Danh sách tập & chương công khai</span>
          </h2>

          {series.books.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-sm">
              Bộ truyện hiện chưa có chương công khai nào.
            </div>
          ) : (
            <div className="space-y-6">
              {series.books.map((book: any) => (
                <div key={book.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow">
                  <div className="border-b border-slate-800 pb-3">
                    <h3 className="text-base font-bold text-amber-400">{book.title}</h3>
                    {book.summary && <p className="text-xs text-slate-400 mt-1">{book.summary}</p>}
                  </div>

                  {book.chapters.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">Tập này chưa có chương công khai.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {book.chapters.map((ch: any) => (
                        <Link
                          key={ch.id}
                          href={`/read/${series.id}?chapter=${ch.id}`}
                          className="bg-slate-950 border border-slate-800/80 hover:border-amber-500/50 hover:bg-slate-800/60 p-3 rounded-xl transition flex items-center justify-between gap-3 group"
                        >
                          <div className="min-w-0">
                            <h4 className="text-xs font-semibold text-slate-200 group-hover:text-amber-300 truncate transition">
                              {ch.title}
                            </h4>
                            {ch.summary && <p className="text-[11px] text-slate-400 truncate mt-0.5">{ch.summary}</p>}
                          </div>
                          <span className="text-xs text-slate-500 group-hover:text-amber-400 shrink-0 transition">Đọc →</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {series.codexEntries && series.codexEntries.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span>🗂️</span>
              <span>Codex công khai</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {series.codexEntries.map((entry: any) => (
                <div key={entry.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center gap-3">
                    {entry.avatarUrl ? (
                      <img src={entry.avatarUrl} alt={entry.name} className="w-12 h-12 rounded-xl object-cover border border-slate-700" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-lg text-slate-500">📜</div>
                    )}
                    <div>
                      <span className="text-[10px] uppercase tracking-wider bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-md font-semibold">
                        {entry.category}
                      </span>
                      <h3 className="text-sm font-bold text-white mt-1">{entry.name}</h3>
                      {entry.aliases && <p className="text-xs text-slate-400">Bi danh: {entry.aliases}</p>}
                    </div>
                  </div>
                  {entry.isRevealed && entry.description && (
                    <p className="text-xs text-slate-300 pt-2 border-t border-slate-800 leading-relaxed">
                      {entry.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <SeriesReviewsSection seriesId={series.id} onSummaryChange={setRatingSummary} />
      </main>
    </div>
  );
}
