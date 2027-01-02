'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { SeriesReviewsSection } from '@/components/SeriesReviewsSection';

interface ChapterData {
  id: string;
  title: string;
  content: string | null;
  summary: string | null;
  orderIndex: number;
  updatedAt: string;
  bookId: string;
  bookTitle: string;
  seriesId: string;
  seriesTitle: string;
}

interface SeriesBook {
  id: string;
  title: string;
  summary: string | null;
  orderIndex: number;
  chapters: {
    id: string;
    title: string;
    summary: string | null;
    orderIndex: number;
    updatedAt: string;
  }[];
}

interface SeriesData {
  id: string;
  title: string;
  description: string | null;
  authorName: string;
  books: SeriesBook[];
}

export default function PublicReadPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const chapterIdFromQuery = searchParams.get('chapter');
  const routeId = params?.id as string;

  const [chapter, setChapter] = useState<ChapterData | null>(null);
  const [series, setSeries] = useState<SeriesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!routeId) return;
    const controller = new AbortController();

    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        // Thử coi routeId là seriesId trước; nếu 404 thì fallback sang chapterId
        const seriesRes = await fetch(`/api/public/series/${routeId}`, { signal: controller.signal });
        if (seriesRes.ok) {
          const seriesData: SeriesData = await seriesRes.json();
          setSeries(seriesData);

          const flatChapters = seriesData.books.flatMap((b) => b.chapters);
          const targetChapterId = chapterIdFromQuery || flatChapters[0]?.id;
          if (!targetChapterId) {
            setChapter(null);
            setError('Bộ truyện chưa có chương công khai.');
            return;
          }

          const chRes = await fetch(`/api/public/chapters/${targetChapterId}`, { signal: controller.signal });
          if (!chRes.ok) {
            setError('Không tải được nội dung chương.');
            return;
          }
          setChapter(await chRes.json());
          return;
        }

        const chRes = await fetch(`/api/public/chapters/${routeId}`, { signal: controller.signal });
        if (!chRes.ok) {
          setError('Không tìm thấy truyện hoặc chương không công khai.');
          return;
        }
        const chData: ChapterData = await chRes.json();
        setChapter(chData);

        const sRes = await fetch(`/api/public/series/${chData.seriesId}`, { signal: controller.signal });
        if (sRes.ok) {
          setSeries(await sRes.json());
        }
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
        setError(err?.message || 'Lỗi tải dữ liệu');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadData();
    return () => controller.abort();
  }, [routeId, chapterIdFromQuery]);

  useEffect(() => {
    if (!chapter?.seriesId || !chapter?.id) return;
    try {
      const payload = {
        seriesId: chapter.seriesId,
        seriesTitle: series?.title || chapter.seriesTitle || 'Bộ truyện',
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        updatedAt: new Date().toISOString(),
      };
      window.localStorage.setItem('vietruyenam_reading_resume', JSON.stringify(payload));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, [chapter, series?.title]);

  const { prevChapter, nextChapter } = useMemo(() => {
    if (!series || !chapter) return { prevChapter: null, nextChapter: null };
    const flat = series.books.flatMap((b) => b.chapters);
    const idx = flat.findIndex((c) => c.id === chapter.id);
    if (idx === -1) return { prevChapter: null, nextChapter: null };
    return {
      prevChapter: idx > 0 ? flat[idx - 1] : null,
      nextChapter: idx < flat.length - 1 ? flat[idx + 1] : null,
    };
  }, [series, chapter]);

  const goToChapter = (chapterId: string) => {
    setSidebarOpen(false);
    const targetSeriesId = series?.id || chapter?.seriesId || routeId;
    router.push(`/read/${targetSeriesId}?chapter=${chapterId}`);
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center text-sm">Đang tải chương...</div>;
  }

  if (error || !chapter) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col items-center justify-center gap-3 p-6">
        <p className="text-sm text-rose-300">{error || 'Không có dữ liệu chương.'}</p>
        <Link href="/" className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold">
          Về trang chủ
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold shrink-0"
          >
            ☰ Mục lục
          </button>
          <Link
            href={`/story/${chapter.seriesId}`}
            className="text-sm font-bold text-amber-400 hover:text-amber-300 truncate"
          >
            {chapter.seriesTitle}
          </Link>
          <span className="text-slate-600">/</span>
          <span className="text-xs text-slate-400 truncate hidden sm:inline">{chapter.bookTitle}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!prevChapter}
            onClick={() => prevChapter && goToChapter(prevChapter.id)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold"
          >
            ← Trước
          </button>
          <button
            type="button"
            disabled={!nextChapter}
            onClick={() => nextChapter && goToChapter(nextChapter.id)}
            className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white text-xs font-bold"
          >
            Sau →
          </button>
        </div>
      </header>

      <div className="flex flex-1 relative">
        {sidebarOpen && series && (
          <aside className="w-72 shrink-0 border-r border-slate-800 bg-slate-900 p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)] sticky top-[57px]">
            {series.books.map((book) => (
              <div key={book.id} className="space-y-1.5">
                <div className="text-xs font-bold text-slate-300">{book.title}</div>
                <div className="space-y-1">
                  {book.chapters.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => goToChapter(ch.id)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition ${
                        ch.id === chapter.id
                          ? 'bg-amber-600/20 text-amber-300 font-semibold border border-amber-500/40'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                      }`}
                    >
                      {ch.title}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </aside>
        )}

        <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-8 py-8 space-y-6">
          <div className="space-y-1 border-b border-slate-800 pb-4">
            <h1 className="text-xl sm:text-2xl font-bold text-white">{chapter.title}</h1>
            {series && <p className="text-xs text-slate-400">Tác giả: {series.authorName}</p>}
          </div>

          <article className="whitespace-pre-wrap leading-8 text-slate-200 text-[16px]">
            {chapter.content || 'Chương chưa có nội dung.'}
          </article>

          <div className="flex items-center justify-between pt-6 border-t border-slate-800">
            <button
              type="button"
              disabled={!prevChapter}
              onClick={() => prevChapter && goToChapter(prevChapter.id)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold"
            >
              ← Chương trước
            </button>
            <button
              type="button"
              disabled={!nextChapter}
              onClick={() => nextChapter && goToChapter(nextChapter.id)}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white text-xs font-bold"
            >
              Chương sau →
            </button>
          </div>

          {chapter && (
            <div className="pt-6 border-t border-slate-800">
              <SeriesReviewsSection
                seriesId={chapter.seriesId}
                chapterContext={{ id: chapter.id, title: chapter.title }}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}