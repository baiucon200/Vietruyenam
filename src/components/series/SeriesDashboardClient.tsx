'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import NewSeriesModal from '@/components/NewSeriesModal';
import { loadLastActiveSeriesId, loadResumePoint } from '@/lib/editorPrefs';
import { readSeriesAvatars, saveSeriesAvatar, removeSeriesAvatar, compressImageFileToDataUrl } from '@/lib/seriesAvatars';


export default function SeriesDashboardClient() {
  const [tab, setTab] = useState<'all' | 'mine'>('all');
  const [allSeries, setAllSeries] = useState<any[]>([]);
  const [mySeries, setMySeries] = useState<any[]>([]);
  const [loadingAll, setLoadingAll] = useState(false);
  const [loadingMine, setLoadingMine] = useState(false);
  const [mineError, setMineError] = useState<string | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [expandedSeriesIds, setExpandedSeriesIds] = useState<Record<string, boolean>>({});

  const [seriesAvatarsMap, setSeriesAvatarsMap] = useState<Record<string, string>>({});
  const [avatarMsg, setAvatarMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const avatarFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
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
    return () => {
      window.removeEventListener('vietruyenam:avatars-updated', handleAvatarsUpdated as EventListener);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedSeriesId) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 512);
      const res = saveSeriesAvatar(selectedSeriesId, dataUrl);
      if (res.ok) {
        setSeriesAvatarsMap(readSeriesAvatars());
        setAvatarMsg({ text: 'Đã cập nhật ảnh avt thành công!', type: 'success' });
      } else {
        setAvatarMsg({ text: res.error || 'Lỗi lưu ảnh avt', type: 'error' });
      }
    } catch (err: any) {
      setAvatarMsg({ text: err?.message || 'Không thể xử lý ảnh', type: 'error' });
    } finally {
      if (e.target) e.target.value = '';
      setTimeout(() => setAvatarMsg(null), 3500);
    }
  };

  const handleRemoveAvatar = () => {
    if (!selectedSeriesId) return;
    removeSeriesAvatar(selectedSeriesId);
    setSeriesAvatarsMap(readSeriesAvatars());
    setAvatarMsg({ text: 'Đã xóa ảnh avt', type: 'success' });
    setTimeout(() => setAvatarMsg(null), 3000);
  };

  // 3-level navigation state for 'mine' tab
  const [selectedSeriesId, setSelectedSeriesId] = useState<string | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [isAddChapterOpen, setIsAddChapterOpen] = useState(false);
  const [newBookTitle, setNewBookTitle] = useState('');
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const newChapterInputRef = useRef<HTMLInputElement>(null);
  const hasRestoredUrl = useRef(false);
  const continueTarget = React.useMemo(() => {
    if (!mySeries || mySeries.length === 0) return null;
    const lastId = loadLastActiveSeriesId();
    let targetSeries = null;
    let resume = null;

    if (lastId) {
      targetSeries = mySeries.find((s) => s.id === lastId);
      if (targetSeries) {
        resume = loadResumePoint(lastId);
      }
    }

    if (!targetSeries) {
      const sorted = [...mySeries].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      targetSeries = sorted[0];
      if (targetSeries) {
        resume = loadResumePoint(targetSeries.id);
      }
    }

    if (!targetSeries) return null;

    let bookId = resume?.bookId;
    let chapterId = resume?.chapterId;
    let bookTitle = '';
    let chapterTitle = '';

    const books = targetSeries.books || [];

    if (bookId) {
      const foundBook = books.find((b: any) => b.id === bookId);
      if (foundBook) {
        bookTitle = foundBook.title || '';
        if (chapterId) {
          const foundChapter = (foundBook.chapters || []).find((c: any) => c.id === chapterId);
          if (foundChapter) {
            chapterTitle = foundChapter.title || '';
          }
        }
      }
    }

    // Fallback an toàn nếu chưa có resume hoặc không tìm thấy khớp chính xác
    if (!bookId || !bookTitle) {
      if (books.length > 0) {
        const firstBook = books[0];
        bookId = firstBook.id;
        bookTitle = firstBook.title || '';
        if (!chapterId || !chapterTitle) {
          const chapters = firstBook.chapters || [];
          if (chapters.length > 0) {
            const firstChapter = chapters[0];
            chapterId = firstChapter.id;
            chapterTitle = firstChapter.title || '';
          }
        }
      }
    } else if (!chapterId || !chapterTitle) {
      const foundBook = books.find((b: any) => b.id === bookId);
      if (foundBook) {
        const chapters = foundBook.chapters || [];
        if (chapters.length > 0) {
          const firstChapter = chapters[0];
          chapterId = firstChapter.id;
          chapterTitle = firstChapter.title || '';
        }
      }
    }

    const params = new URLSearchParams();
    if (bookId) params.set('book', bookId);
    if (chapterId) params.set('chapter', chapterId);
    const queryStr = params.toString();
    const href = queryStr ? `/series/${targetSeries.id}?${queryStr}` : `/series/${targetSeries.id}`;

    return {
      seriesId: targetSeries.id,
      seriesTitle: targetSeries.title,
      bookId,
      bookTitle,
      chapterId,
      chapterTitle,
      href,
    };
  }, [mySeries]);

  // Sync state changes with URL query parameters on initial load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'mine') {
      setTab('mine');
    } else if (tabParam === 'all') {
      setTab('all');
    }
    fetchAll();
    fetchMine();
  }, []);

  // When mySeries loads or updates, check URL params for initial deep-linking of selectedSeriesId / selectedBookId (only once via ref guard)
  useEffect(() => {
    if (mySeries.length > 0 && !hasRestoredUrl.current) {
      hasRestoredUrl.current = true;
      const params = new URLSearchParams(window.location.search);
      const seriesParam = params.get('series');
      const bookParam = params.get('book');
      if (seriesParam && mySeries.some((s) => s.id === seriesParam)) {
        setSelectedSeriesId(seriesParam);
        if (bookParam) {
          const targetSeries = mySeries.find((s) => s.id === seriesParam);
          if (targetSeries?.books?.some((b: any) => b.id === bookParam)) {
            setSelectedBookId(bookParam);
          }
        }
      }
    }
  }, [mySeries]);

  // Reset isAddChapterOpen when selectedSeriesId or selectedBookId changes
  useEffect(() => {
    setIsAddChapterOpen(false);
  }, [selectedSeriesId, selectedBookId]);

  const updateUrlParams = (newSeriesId: string | null, newBookId: string | null) => {
    const params = new URLSearchParams(window.location.search);
    params.set('tab', 'mine');
    if (newSeriesId) {
      params.set('series', newSeriesId);
    } else {
      params.delete('series');
    }
    if (newBookId) {
      params.set('book', newBookId);
    } else {
      params.delete('book');
    }
    const queryStr = params.toString();
    const url = queryStr ? `/series?${queryStr}` : '/series?tab=mine';
    window.history.replaceState({}, '', url);
  };

  const handleSelectSeries = (sId: string | null) => {
    setSelectedSeriesId(sId);
    setSelectedBookId(null);
    updateUrlParams(sId, null);
  };

  const handleSelectBook = (bId: string | null) => {
    setSelectedBookId(bId);
    updateUrlParams(selectedSeriesId, bId);
  };

  const handleTabChange = (newTab: 'all' | 'mine') => {
    setTab(newTab);
    if (newTab === 'mine') {
      updateUrlParams(selectedSeriesId, selectedBookId);
    } else {
      const params = new URLSearchParams(window.location.search);
      params.set('tab', 'all');
      params.delete('series');
      params.delete('book');
      const queryStr = params.toString();
      window.history.replaceState({}, '', queryStr ? `/series?${queryStr}` : '/series');
    }
  };

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBookTitle.trim() || !selectedSeriesId) return;
    try {
      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seriesId: selectedSeriesId, title: newBookTitle.trim() }),
      });
      if (res.ok) {
        setNewBookTitle('');
        await fetchMine();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChapterTitle.trim() || !selectedBookId) return;
    try {
      const res = await fetch('/api/chapters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId: selectedBookId, title: newChapterTitle.trim() }),
      });
      if (res.ok) {
        setNewChapterTitle('');
        await fetchMine();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleChapterPublic = async (chapter: any) => {
    try {
      const endpoint = `/api/chapters/${chapter.id}`;
      const res = await fetch(endpoint, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: chapter.title,
          content: chapter.content ?? '',
          isPublic: !chapter.isPublic,
          ...(chapter.authorId ? { authorId: chapter.authorId } : {}),
        }),
      });
      if (res.ok) {
        await fetchMine();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAll = async () => {
    setLoadingAll(true);
    try {
      const res = await fetch('/api/series?scope=all');
      if (res.ok) {
        const data = await res.json();
        setAllSeries(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAll(false);
    }
  };

  const fetchMine = async () => {
    setLoadingMine(true);
    setMineError(null);
    try {
      const res = await fetch('/api/series?scope=mine');
      if (res.status === 401) {
        setMineError('UNAUTHENTICATED');
        setMySeries([]);
      } else if (res.ok) {
        const data = await res.json();
        setMySeries(Array.isArray(data) ? data : []);
      } else {
        setMySeries([]);
      }
    } catch (err) {
      console.error(err);
      setMySeries([]);
    } finally {
      setLoadingMine(false);
    }
  };
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-10 space-y-6">
        {tab === 'all' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-black text-white">Tất cả truyện công khai</h1>
                <p className="text-xs text-slate-400 mt-1">Khám phá các tác phẩm nổi bật từ cộng đồng tác giả.</p>
              </div>
              <button
                type="button"
                onClick={fetchAll}
                className="text-xs text-amber-400 hover:underline font-semibold"
              >
                Làm mới
              </button>
            </div>

            {loadingAll ? (
              <div className="text-center py-20 text-slate-500 text-sm">Đang tải danh sách truyện...</div>
            ) : allSeries.length === 0 ? (
              <div className="text-center py-20 bg-slate-900/40 border border-slate-800 rounded-2xl p-8 space-y-3">
                <p className="text-slate-400 text-sm">Chưa có bộ truyện công khai nào.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {allSeries.map((s) => (
                  <Link
                    key={s.id}
                    href={`/story/${s.id}`}
                    className="group bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm hover:shadow-md transition"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-base font-bold text-slate-100 group-hover:text-amber-400 transition line-clamp-1">
                          {s.title}
                        </h2>
                        <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md font-medium shrink-0">
                          {s._count?.books || 0} tập
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {s.description || 'Chưa có mô tả ngắn cho bộ truyện này.'}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-[11px] text-slate-500">
                      <span>Cập nhật: {new Date(s.updatedAt).toLocaleDateString('vi-VN')}</span>
                      <span className="text-amber-400 font-semibold group-hover:underline">Đọc ngay &rarr;</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}


        {tab === 'mine' && (
          <div className="space-y-6">
            {/* Thanh khu mục với Quay lại, Breadcrumb, và Nút góc phải */}
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-wrap">
                {selectedBookId ? (
                  <button
                    type="button"
                    onClick={() => { setSelectedBookId(null); updateUrlParams(selectedSeriesId, null); }}
                    className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700/50"
                  >
                    &larr; Quay lại
                  </button>
                ) : selectedSeriesId ? (
                  <button
                    type="button"
                    onClick={() => { setSelectedSeriesId(null); setSelectedBookId(null); updateUrlParams(null, null); }}
                    className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700/50"
                  >
                    &larr; Quay lại
                  </button>
                ) : (
                  <Link
                    href="/"
                    className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700/50"
                  >
                    &larr; Quay lại
                  </Link>
                )}
                <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                  <button
                    type="button"
                    onClick={() => { setSelectedSeriesId(null); setSelectedBookId(null); updateUrlParams(null, null); }}
                    className="hover:text-amber-400 transition"
                  >
                    Truyện của tôi
                  </button>
                  {selectedSeriesId && (
                    <>
                      <span className="text-slate-600">/</span>
                      <button
                        type="button"
                        onClick={() => { setSelectedBookId(null); updateUrlParams(selectedSeriesId, null); }}
                        className="hover:text-amber-400 transition font-semibold text-amber-300 truncate max-w-[200px]"
                      >
                        {mySeries.find(s => s.id === selectedSeriesId)?.title || 'Bộ truyện'}
                      </button>
                    </>
                  )}
                  {selectedBookId && (
                    <>
                      <span className="text-slate-600">/</span>
                      <span className="text-slate-100 font-semibold truncate max-w-[200px]">
                        {(() => {
                          const s = mySeries.find(item => item.id === selectedSeriesId);
                          const b = s?.books?.find((book: any) => book.id === selectedBookId);
                          return b?.title || 'Tập';
                        })()}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Thanh khu mục góc phải: cấp 1 = + Tạo truyện mới; cấp 2 = Mở editor → (/series/${s.id}); cấp 3 = link phụ Mở editor → + nút phụ + Thêm chương */}
              <div className="flex flex-wrap items-center gap-2">
                {!selectedSeriesId ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleTabChange('all')}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-4 py-2 rounded-xl transition border border-slate-700 shadow flex items-center gap-1.5"
                    >
                      <span>Bản xem thử</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsNewModalOpen(true)}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition shadow flex items-center gap-1.5"
                    >
                      <span>+ Tạo truyện mới</span>
                    </button>
                  </>
                ) : !selectedBookId ? (
                  <>
                    <form onSubmit={handleCreateBook} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={newBookTitle}
                        onChange={(e) => setNewBookTitle(e.target.value)}
                        placeholder="Nhập tên tập mới..."
                        className="w-44 sm:w-52 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition"
                      />
                      <button
                        type="submit"
                        className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition shadow shrink-0"
                      >
                        + Thêm tập
                      </button>
                    </form>
                    <button
                      type="button"
                      onClick={() => handleTabChange('all')}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-4 py-2 rounded-xl transition border border-slate-700 shadow flex items-center gap-1.5"
                    >
                      <span>Bản xem thử</span>
                    </button>
                    <input type="file" ref={avatarFileInputRef} accept="image/*" className="hidden" onChange={handleAvatarFileChange} />
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => avatarFileInputRef.current?.click()} className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-3 py-2 rounded-xl transition border border-slate-700 shadow flex items-center gap-1">
                        <span>Ảnh avt</span>
                      </button>
                      {selectedSeriesId && seriesAvatarsMap[selectedSeriesId] && (
                        <button type="button" onClick={handleRemoveAvatar} className="bg-slate-800 hover:bg-red-950/80 text-red-400 text-xs font-bold px-2 py-2 rounded-xl transition border border-slate-700 hover:border-red-800" title="Xóa ảnh avt">
                          &times;
                        </button>
                      )}
                    </div>
                    {avatarMsg && (
                      <span className={`text-[11px] font-semibold px-2 py-1 rounded-md ${avatarMsg.type === 'success' ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/50' : 'bg-red-950/80 text-red-300 border border-red-800/50'}`}>
                        {avatarMsg.text}
                      </span>
                    )}
                    <Link
                      href={`/series/${selectedSeriesId}`}
                      className="text-amber-400 hover:text-amber-300 text-xs font-semibold px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700/50 transition flex items-center gap-1"
                    >
                      <span>Mở editor &rarr;</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleTabChange('all')}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-4 py-2 rounded-xl transition border border-slate-700 shadow flex items-center gap-1.5"
                    >
                      <span>Bản xem thử</span>
                    </button>
                    <input type="file" ref={avatarFileInputRef} accept="image/*" className="hidden" onChange={handleAvatarFileChange} />
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => avatarFileInputRef.current?.click()} className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-3 py-2 rounded-xl transition border border-slate-700 shadow flex items-center gap-1">
                        <span>Ảnh avt</span>
                      </button>
                      {selectedSeriesId && seriesAvatarsMap[selectedSeriesId] && (
                        <button type="button" onClick={handleRemoveAvatar} className="bg-slate-800 hover:bg-red-950/80 text-red-400 text-xs font-bold px-2 py-2 rounded-xl transition border border-slate-700 hover:border-red-800" title="Xóa ảnh avt">
                          &times;
                        </button>
                      )}
                    </div>
                    {avatarMsg && (
                      <span className={`text-[11px] font-semibold px-2 py-1 rounded-md ${avatarMsg.type === 'success' ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/50' : 'bg-red-950/80 text-red-300 border border-red-800/50'}`}>
                        {avatarMsg.text}
                      </span>
                    )}
                    <Link
                      href={`/series/${selectedSeriesId}`}
                      className="text-amber-400 hover:text-amber-300 text-xs font-semibold px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700/50 transition flex items-center gap-1"
                    >
                      <span>Mở editor &rarr;</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddChapterOpen((v) => {
                          const next = !v;
                          if (next) {
                            requestAnimationFrame(() => {
                              newChapterInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                              newChapterInputRef.current?.focus();
                            });
                          }
                          return next;
                        });
                      }}
                      className="bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold px-4 py-2 rounded-xl transition border border-amber-500/30 shadow flex items-center gap-1.5"
                    >
                      <span>+ Thêm chương</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {continueTarget && !selectedSeriesId && (
              <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold tracking-wider uppercase bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded">
                    Tiếp tục viết
                  </span>
                  <h2 className="text-base font-bold text-white line-clamp-1">{continueTarget.seriesTitle}</h2>
                  <p className="text-xs text-slate-400">{[continueTarget.bookTitle, continueTarget.chapterTitle].filter(Boolean).join(' · ')}</p>
                </div>
                <Link
                  href={continueTarget.href}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-5 py-2.5 rounded-xl transition shadow shrink-0 flex items-center gap-1.5"
                >
                  <span>Vào viết ngay &rarr;</span>
                </Link>
              </div>
            )}

            {loadingMine ? (
              <div className="text-center py-20 text-slate-500 text-sm">Đang tải truyện của bạn...</div>
            ) : mineError === 'UNAUTHENTICATED' ? (
              <div className="text-center py-20 bg-slate-900/40 border border-slate-800 rounded-2xl p-8 space-y-4">
                <p className="text-slate-300 text-sm font-medium">Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn.</p>
                <div>
                  <a
                    href="/api/auth/login"
                    className="inline-block bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-5 py-2.5 rounded-xl transition shadow"
                  >
                    Đăng nhập ngay
                  </a>
                </div>
              </div>
            ) : mySeries.length === 0 ? (
              <div className="text-center py-20 bg-slate-900/40 border border-slate-800 rounded-2xl p-8 space-y-4">
                <p className="text-slate-400 text-sm">Bạn chưa có bộ truyện nào.</p>
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(true)}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition shadow inline-block"
                >
                  Tạo truyện ngay
                </button>
              </div>
            ) : null}

            {!loadingMine && mineError !== 'UNAUTHENTICATED' && mySeries.length > 0 && !selectedSeriesId && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {mySeries.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => handleSelectSeries(s.id)}
                    className="group bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm transition cursor-pointer"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 font-bold flex items-center justify-center shrink-0 text-base">
                            {s.title ? s.title.charAt(0).toUpperCase() : '?'}
                          </div>
                          <div className="min-w-0">
                            <span className="text-base font-bold text-slate-100 group-hover:text-amber-400 transition block truncate">
                              {s.title}
                            </span>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {(() => {
                                const books = s.books || [];
                                const bookCount = books.length;
                                let totalCh = 0;
                                let publicCh = 0;
                                for (const b of books) {
                                  const chs = b.chapters || [];
                                  totalCh += chs.length;
                                  publicCh += chs.filter((c: any) => c.isPublic).length;
                                }
                                return `${bookCount} tập · ${publicCh}/${totalCh} chương public`;
                              })()}
                            </div>
                          </div>
                        </div>
                        {s.isPublic ? (
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-md font-semibold shrink-0">
                            Công khai
                          </span>
                        ) : (
                          <span className="text-[10px] bg-slate-800 text-slate-400 border border-slate-700 px-2 py-0.5 rounded-md font-semibold shrink-0">
                            Bản nháp
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {s.description || 'Chưa có mô tả ngắn cho bộ truyện này.'}
                      </p>

                      {expandedSeriesIds[s.id] && (
                        <div className="mt-3 pt-3 border-t border-slate-800 space-y-2 max-h-48 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                          {(s.books || []).map((b: any) => (
                            <div key={b.id} className="text-xs space-y-1">
                              <div className="font-bold text-amber-400">📖 {b.title} ({b.chapters?.length || 0})</div>
                              <div className="pl-3 space-y-1 border-l border-slate-800">
                                {(b.chapters || []).map((ch: any) => (
                                  <div key={ch.id} className="text-slate-300 truncate flex items-center justify-between">
                                    <span className="truncate pr-2">- {ch.title}</span>
                                    {ch.isPublic && <span className="text-[9px] text-emerald-400 shrink-0">public</span>}
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/series/${s.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-amber-400 hover:underline font-bold flex items-center gap-1"
                        >
                          Vào viết &rarr;
                        </Link>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedSeriesIds(prev => ({ ...prev, [s.id]: !prev[s.id] }));
                          }}
                          className="text-slate-300 hover:text-white font-medium bg-slate-800 px-2.5 py-1 rounded-lg transition"
                        >
                          {expandedSeriesIds[s.id] ? 'Thu gọn' : 'Chi tiết'}
                        </button>
                      </div>
                      {s.isPublic && (
                        <Link
                          href={`/story/${s.id}`}
                          target="_blank"
                          onClick={(e) => e.stopPropagation()}
                          className="text-slate-400 hover:text-slate-200 text-[11px] underline"
                        >
                          Xem công khai
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loadingMine && mineError !== 'UNAUTHENTICATED' && mySeries.length > 0 && selectedSeriesId && !selectedBookId && (() => {
              const s = mySeries.find(item => item.id === selectedSeriesId);
              if (!s) return null;
              const books = s.books || [];
              return (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-slate-200">Danh sách tập ({books.length})</h3>
                    {books.length === 0 ? (
                      <div className="text-center py-12 bg-slate-900/40 border border-slate-800 rounded-2xl text-slate-400 text-xs">
                        Bộ truyện này chưa có tập nào. Hãy tạo tập đầu tiên ở trên!
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {books.map((b: any) => {
                          const chs = b.chapters || [];
                          const publicChs = chs.filter((c: any) => c.isPublic).length;
                          return (
                            <div key={b.id} onClick={() => handleSelectBook(b.id)} className="group bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm transition cursor-pointer">
                              <div className="space-y-2">
                                <span className="text-sm font-bold text-slate-100 group-hover:text-amber-400 transition truncate block">{b.title}</span>
                                <p className="text-[11px] text-slate-400">{chs.length} chương · {publicChs} public</p>
                              </div>
                              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-amber-400 font-semibold">
                                <span>Quản lý chương &rarr;</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {!loadingMine && mineError !== 'UNAUTHENTICATED' && mySeries.length > 0 && selectedSeriesId && selectedBookId && (() => {
              const s = mySeries.find(item => item.id === selectedSeriesId);
              if (!s) return null;
              const b = s.books?.find((book: any) => book.id === selectedBookId);
              if (!b) return null;
              const chapters = b.chapters || [];
              return (
                <div className="space-y-6">
                  {isAddChapterOpen && (
                    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5">
                      <form onSubmit={handleCreateChapter} className="flex flex-col sm:flex-row items-center gap-3">
                        <input
                          type="text"
                          ref={newChapterInputRef}
                          value={newChapterTitle}
                          onChange={(e) => setNewChapterTitle(e.target.value)}
                          placeholder="Nhập tên chương mới (VD: Chương 1)..."
                          className="flex-1 w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition"
                        />
                        <button type="submit" className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-5 py-2.5 rounded-xl transition shadow shrink-0">
                          + Thêm chương
                        </button>
                      </form>
                    </div>
                  )}

                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-slate-200">Danh sách chương ({chapters.length})</h3>
                    {chapters.length === 0 ? (
                      <div className="text-center py-12 bg-slate-900/40 border border-slate-800 rounded-2xl text-slate-400 text-xs">
                        Tập này chưa có chương nào. Hãy tạo chương đầu tiên ở trên!
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {chapters.map((ch: any) => (
                          <div key={ch.id} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-sm">
                            <div className="min-w-0 flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 font-bold flex items-center justify-center shrink-0 text-xs">#</div>
                              <div className="min-w-0">
                                <Link href={`/series/${s.id}?book=${b.id}&chapter=${ch.id}`} className="text-xs font-bold text-slate-100 hover:text-amber-400 transition block truncate">
                                  {ch.title}
                                </Link>
                                <span className="text-[10px] text-slate-400">{ch.updatedAt ? new Date(ch.updatedAt).toLocaleDateString('vi-VN') : ''}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleToggleChapterPublic(ch)}
                                className={`text-[10px] px-2.5 py-1 rounded-md font-semibold transition border ${
                                  ch.isPublic ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20' : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                                }`}
                              >
                                {ch.isPublic ? 'Công khai' : 'Bản nháp'}
                              </button>
                              <Link href={`/series/${s.id}?book=${b.id}&chapter=${ch.id}`} className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-[11px] font-bold px-3 py-1.5 rounded-xl border border-amber-500/30 transition">
                                Viết &rarr;
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </main>

      <NewSeriesModal isOpen={isNewModalOpen} onClose={() => setIsNewModalOpen(false)} />
    </div>
  );
}
