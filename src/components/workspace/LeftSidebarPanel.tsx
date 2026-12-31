'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { SeriesPublicToggle, ChapterPublicToggle } from '@/components/workspace/PublicToggles';
import type { RightTabKey } from '@/components/workspace/RightSidebarPanel';

export interface LeftSidebarSearchResults {
  codexResults: any[];
  chapterResults: Array<{
    bookTitle: string;
    chapter: any;
    snippet: string;
  }>;
}

export interface LeftSidebarPanelProps {
  seriesId: string;
  series: any;
  activeChapter: any;
  content: string;
  isLeftOpen: boolean;
  onCollapseLeft: () => void;

  // Reload & toggles
  onReloadSeries: () => Promise<void> | void;

  // File import
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  multiFileInputRef: React.RefObject<HTMLInputElement | null>;
  group1Ref: React.RefObject<HTMLDivElement | null>;
  isGroup1Open: boolean;
  onToggleGroup1: (nextState: boolean) => void;
  onCloseGroup1: () => void;
  dismissedImportHint: boolean;
  onDismissImportHint: () => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onMultiFilesChange: (e: React.ChangeEvent<HTMLInputElement>) => void;

  // Quick search
  quickQuery: string;
  onChangeQuickQuery: (val: string) => void;
  searchResults: LeftSidebarSearchResults;
  onSelectRightTab: (tab: RightTabKey) => void;
  onHighlightCodex: (id: string) => void;
  onSelectChapter: (chapter: any) => void;

  // Books & chapters
  bookTitle: string;
  onChangeBookTitle: (val: string) => void;
  onAddBook: (e: React.FormEvent) => void;
  aiBookLoadingId: string | null;
  onAiSummarizeBook: (book: any) => void;
  editingBookId: string | null;
  onStartEditBookSummary: (book: any) => void;
  onCancelEditBookSummary: () => void;
  bookSummaryText: string;
  onChangeBookSummaryText: (val: string) => void;
  onSaveBookSummary: (bookId: string, summary: string) => Promise<void> | void;
  onDeleteBook: (bookId: string) => Promise<void> | void;

  targetBookId: string;
  onToggleTargetBook: (bookId: string) => void;
  chapterTitle: string;
  onChangeChapterTitle: (val: string) => void;
  onAddChapter: (bookId: string, e: React.FormEvent) => void;
  onDeleteChapter: (chapterId: string) => Promise<void> | void;
  productTab?: 'all' | 'my';
  onChangeProductTab?: (tab: 'all' | 'my') => void;
  currentUserId?: string | null;

  // Book collapse & tree
  collapsedBookIds?: Record<string, boolean>;
  onToggleBookCollapse?: (bookId: string) => void;
}

export default function LeftSidebarPanel(props: LeftSidebarPanelProps) {
  const params = useParams();
  const currentSeriesId = typeof params?.id === 'string' ? params.id : '';
  const [seriesOptions, setSeriesOptions] = useState<Array<{ id: string; title: string }>>([]);

  useEffect(() => {
    let active = true;
    fetch('/api/series')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active || !Array.isArray(data)) return;
        setSeriesOptions(
          data.map((s: { id: string; title?: string }) => ({
            id: s.id,
            title: s.title || 'Chưa đặt tên',
          }))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [currentSeriesId]);

  const {
    seriesId,
    series,
    activeChapter,
    content,
    isLeftOpen,
    onCollapseLeft,
    onReloadSeries,
    fileInputRef,
    multiFileInputRef,
    group1Ref,
    isGroup1Open,
    onToggleGroup1,
    onCloseGroup1,
    dismissedImportHint,
    onDismissImportHint,
    onFileChange,
    onMultiFilesChange,
    quickQuery,
    onChangeQuickQuery,
    searchResults,
    onSelectRightTab,
    onHighlightCodex,
    onSelectChapter,
    bookTitle,
    onChangeBookTitle,
    onAddBook,
    aiBookLoadingId,
    onAiSummarizeBook,
    editingBookId,
    onStartEditBookSummary,
    onCancelEditBookSummary,
    bookSummaryText,
    onChangeBookSummaryText,
    onSaveBookSummary,
    onDeleteBook,
    targetBookId,
    onToggleTargetBook,
    chapterTitle,
    onChangeChapterTitle,
    onAddChapter,
    onDeleteChapter,
    productTab,
    onChangeProductTab,
    currentUserId,
    collapsedBookIds = {},
    onToggleBookCollapse,
  } = props;

  const [isNewSeriesModalOpen, setIsNewSeriesModalOpen] = React.useState(false);
  const [newSeriesTitle, setNewSeriesTitle] = React.useState('');
  const [newSeriesDesc, setNewSeriesDesc] = React.useState('');
  const [isCreatingSeries, setIsCreatingSeries] = React.useState(false);
  const [newSeriesError, setNewSeriesError] = React.useState<string | null>(null);
  const handleSelectChapterMobile = (chapter: any) => {
    onSelectChapter(chapter);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      onCollapseLeft();
    }
  };

  const books = series?.books || [];
  const totalBooks = books.length;
  const totalChapters = books.reduce(
    (acc: number, b: any) => acc + (b.chapters?.length || 0),
    0
  );
  const isSingleChapterEmpty =
    totalBooks === 1 && totalChapters === 1 && (!content || !content.trim());
  const showImportHint = isSingleChapterEmpty && !dismissedImportHint && !isGroup1Open;

  return (
    <div className="contents">
      {isLeftOpen && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Đóng cột trái"
          onClick={onCollapseLeft}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onCollapseLeft();
          }}
          className="fixed inset-0 bg-[#060913]/80 backdrop-blur-sm z-30 lg:hidden cursor-default w-screen h-screen"
        />
      )}
      <aside
        className={`${
          isLeftOpen
            ? 'fixed inset-y-0 left-0 z-40 w-72 sm:w-80 lg:static lg:w-64 xl:w-72 shrink-0 shadow-2xl lg:shadow-none'
            : 'w-0 overflow-hidden p-0 border-0 lg:static lg:w-0'
        } transition-all duration-200 bg-slate-950 border-r border-slate-800 h-full flex flex-col`}
      >
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 space-y-4">
          <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            setNewSeriesTitle('');
            setNewSeriesDesc('');
            setNewSeriesError(null);
            setIsNewSeriesModalOpen(true);
          }}
          className="bg-amber-600 hover:bg-amber-500 text-white px-2 py-1 rounded-lg text-[11px] font-bold transition shadow-sm flex items-center gap-1 shrink-0"
          title="Tạo bộ truyện mới"
        >
          + Tạo truyện mới
        </button>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          TẬP & CHƯƠNG
        </span>
      </div>

      {seriesOptions.length > 0 && (
        <select
          aria-label="Chuyển bộ truyện"
          value={currentSeriesId}
          onChange={(e) => {
            const nextId = e.target.value;
            if (nextId && nextId !== currentSeriesId) {
              window.location.assign(`/series/${nextId}`);
            }
          }}
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 outline-none focus:border-amber-500"
        >
          {seriesOptions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.docx"
        className="hidden"
        onChange={onFileChange}
      />
      <input
        ref={multiFileInputRef}
        type="file"
        accept=".txt,.docx"
        multiple
        className="hidden"
        onChange={onMultiFilesChange}
      />

      {/* Cụm 1: Nhập file */}
      <div className="relative" ref={group1Ref}>
        <button
          type="button"
          onClick={() => onToggleGroup1(!isGroup1Open)}
          className={`w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border px-3 py-2 rounded-xl font-medium transition flex items-center justify-between shadow text-xs ${
            showImportHint
              ? 'border-amber-500 ring-2 ring-amber-500/40 animate-pulse'
              : 'border-slate-700'
          }`}
          title="Cụm nhập file (.txt / .docx)"
        >
          <span className="flex items-center gap-1.5">📥 Nhập file / Nhiều file</span>
          <span>▾</span>
        </button>

        {showImportHint && (
          <div className="absolute left-0 top-full mt-2 w-64 bg-slate-900 border border-amber-500/60 rounded-xl shadow-2xl z-40 p-3 text-xs text-slate-200 space-y-2 animate-fadeIn">
            <div className="absolute -top-1.5 left-6 w-3 h-3 bg-slate-900 border-t border-l border-amber-500/60 rotate-45" />
            <div className="flex items-start justify-between gap-2">
              <p className="leading-snug font-medium text-amber-200">
                ↖ Đã có bản thảo sẵn? Nhập hàng loạt file tại đây
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDismissImportHint();
                }}
                className="text-slate-400 hover:text-white font-bold px-1 text-sm shrink-0"
                title="Đóng gợi ý"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {isGroup1Open && (
          <div className="absolute left-0 mt-2 w-full bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 p-1.5 space-y-1">
            <button
              type="button"
              onClick={() => {
                onCloseGroup1();
                fileInputRef.current?.click();
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition flex items-center gap-2"
            >
              📥 Nhập file vào chương (.txt / .docx)
            </button>
            <button
              type="button"
              onClick={() => {
                onCloseGroup1();
                multiFileInputRef.current?.click();
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-amber-300 hover:bg-slate-800 hover:text-amber-200 transition flex items-center gap-2"
            >
              📚 Nhập nhiều file &rarr; Tập & Chương
            </button>
          </div>
        )}
      </div>

      {/* Tìm nhanh */}
      <div className="relative">
        <input
          type="text"
          placeholder="🔍 Tìm nhanh (chương, nhân vật...)"
          value={quickQuery}
          onChange={(e) => onChangeQuickQuery(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3 pr-7 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
        />
        {quickQuery && (
          <button
            type="button"
            onClick={() => onChangeQuickQuery('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold"
            title="Xóa nhanh"
          >
            ×
          </button>
        )}
      </div>



      {quickQuery.trim() ? (
        <div className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-amber-400 uppercase">
              📜 Codex ({searchResults.codexResults.length})
            </span>
            {searchResults.codexResults.length === 0 ? (
              <div className="text-[11px] text-slate-500 italic py-1">
                Không tìm thấy mục Codex phù hợp.
              </div>
            ) : (
              searchResults.codexResults.map((c: any) => (
                <div
                  key={c.id}
                  onClick={() => {
                    onSelectRightTab('codex');
                    onHighlightCodex(c.id);
                  }}
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl p-2 cursor-pointer transition space-y-1"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] uppercase font-bold bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded">
                      {c.category}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold truncate max-w-[100px]">
                      {c.name}
                    </span>
                  </div>
                  {c.description && (
                    <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                      {c.description}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <span className="text-[11px] font-bold text-amber-400 uppercase">
              📖 Chương ({searchResults.chapterResults.length})
            </span>
            {searchResults.chapterResults.length === 0 ? (
              <div className="text-[11px] text-slate-500 italic py-1">
                Không tìm thấy chương phù hợp.
              </div>
            ) : (
              searchResults.chapterResults.map((res: any) => (
                <div
                  key={res.chapter.id}
                  onClick={() => handleSelectChapterMobile(res.chapter)}
                  className={`bg-slate-950 hover:bg-slate-800 border rounded-xl p-2.5 cursor-pointer transition space-y-1 ${
                    activeChapter?.id === res.chapter.id
                      ? 'border-amber-500 bg-amber-500/10'
                      : 'border-slate-800'
                  }`}
                >
                  <div className="text-[10px] font-bold text-amber-400 truncate">
                    {res.bookTitle} &rsaquo; {res.chapter.title}
                  </div>
                  <p className="text-[11px] text-slate-300 font-serif italic line-clamp-2 leading-relaxed">
                    &ldquo;{res.snippet}&rdquo;
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <form onSubmit={onAddBook} className="flex gap-2">
            <input
              type="text"
              placeholder="Thêm tập..."
              value={bookTitle}
              onChange={(e) => onChangeBookTitle(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white"
            />
            <button
              type="submit"
              className="bg-amber-500 text-slate-950 px-3 py-1.5 rounded-xl text-xs font-semibold"
            >
              +
            </button>
          </form>

          <div className="space-y-4">
            {books.map((b: any) => {
              const isCollapsed = collapsedBookIds[b.id] ?? false;
              const chCount = b.chapters?.length || 0;
              return (
                <div
                  key={b.id}
                  className="space-y-2 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800"
                >
                  <div
                    onClick={() => onToggleBookCollapse?.(b.id)}
                    className="flex justify-between items-center gap-1 cursor-pointer select-none group/book"
                  >
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <span className="text-slate-400 text-xs font-bold transition">
                        {isCollapsed ? '▶' : '▼'}
                      </span>
                      <span className="text-xs font-bold text-amber-400 truncate" title={b.title}>
                        📖 {b.title} ({chCount})
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => onToggleTargetBook(b.id)}
                        className="text-[10px] bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded font-semibold transition"
                        title="Thêm chương mới"
                      >
                        + Chương
                      </button>

                      <div className="relative group/menu">
                        <button
                          type="button"
                          className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded transition"
                          title="Tùy chọn tập"
                        >
                          ⚙️
                        </button>
                        <div className="absolute right-0 top-full mt-1 hidden group-hover/menu:block bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 p-1.5 min-w-36 space-y-1">
                          <button
                            type="button"
                            onClick={() => onAiSummarizeBook(b)}
                            disabled={aiBookLoadingId === b.id}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-amber-300 hover:bg-slate-800 transition flex items-center gap-1.5 disabled:opacity-50"
                          >
                            {aiBookLoadingId === b.id ? '🤖 Đang gộp...' : '✨ AI Gộp tập'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onStartEditBookSummary(b)}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-slate-200 hover:bg-slate-800 transition flex items-center gap-1.5"
                          >
                            📝 Sửa tóm tắt
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteBook(b.id)}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-red-400 hover:bg-slate-800 transition flex items-center gap-1.5"
                          >
                            ✕ Xóa tập
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                {editingBookId === b.id && (
                  <div className="space-y-2 pt-1">
                    <textarea
                      value={bookSummaryText}
                      onChange={(e) => onChangeBookSummaryText(e.target.value)}
                      placeholder="Tóm tắt tập..."
                      rows={2}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1 text-xs text-white resize-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={onCancelEditBookSummary}
                        className="text-[10px] text-slate-400"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={() => onSaveBookSummary(b.id, bookSummaryText)}
                        className="bg-amber-500 text-slate-950 text-[10px] px-2 py-0.5 rounded font-semibold"
                      >
                        Lưu
                      </button>
                    </div>
                  </div>
                )}

                {b.summary && editingBookId !== b.id && !isCollapsed && (
                  <p className="text-[11px] text-slate-400 italic line-clamp-2">
                    Tóm tắt: {b.summary}
                  </p>
                )}

                {targetBookId === b.id && (
                  <form onSubmit={(e) => onAddChapter(b.id, e)} className="flex gap-1 pt-1">
                    <input
                      type="text"
                      placeholder="Tên chương..."
                      value={chapterTitle}
                      onChange={(e) => onChangeChapterTitle(e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-white"
                    />
                    <button
                      type="submit"
                      className="bg-amber-500 text-slate-950 px-2 rounded text-xs font-semibold"
                    >
                      Thêm
                    </button>
                  </form>
                )}

                {!isCollapsed && (
                  <div className="pl-2 space-y-1 border-l border-slate-800 mt-2">
                    {(b.chapters || []).map((x: any) => (
                      <div
                        key={x.id}
                        onClick={() => handleSelectChapterMobile(x)}
                        className={`group flex justify-between text-xs px-2.5 py-1.5 rounded-lg cursor-pointer ${
                          activeChapter?.id === x.id
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                            : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <span className="truncate flex-1">{x.title}</span>
                        <div
                          className="flex items-center gap-1.5 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ChapterPublicToggle
                            chapterId={x.id}
                            isPublic={!!x.isPublic}
                            onUpdate={onReloadSeries}
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteChapter(x.id);
                            }}
                            className="text-red-400 opacity-0 group-hover:opacity-100 px-1 hover:text-red-300"
                            title="Xóa chương"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          </div>
        </div>
      )}
    </div>
  </aside>
      {isNewSeriesModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#060913]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-md p-5 space-y-4 animate-fadeIn text-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-amber-400">✨ Tạo bộ truyện mới</h3>
              <button
                type="button"
                onClick={() => setIsNewSeriesModalOpen(false)}
                disabled={isCreatingSeries}
                className="text-slate-400 hover:text-white font-bold text-base"
              >
                ×
              </button>
            </div>

            {newSeriesError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-300 px-3 py-2 rounded-xl text-xs space-y-2">
                <p>{newSeriesError}</p>
                {newSeriesError.includes('/upgrade') && (
                  <div>
                    <a
                      href="/upgrade"
                      className="inline-block bg-amber-600 hover:bg-amber-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition"
                    >
                      🚀 Nâng cấp PRO ngay
                    </a>
                  </div>
                )}
              </div>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const trimmedTitle = newSeriesTitle.trim();
                if (!trimmedTitle) {
                  setNewSeriesError('Vui lòng nhập tên bộ truyện.');
                  return;
                }
                setIsCreatingSeries(true);
                setNewSeriesError(null);
                try {
                  const res = await fetch('/api/series', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      title: trimmedTitle,
                      description: newSeriesDesc.trim() || undefined,
                    }),
                  });
                  const data = await res.json().catch(() => ({}));
                  if (!res.ok) {
                    setNewSeriesError(data.error || 'Lỗi khi tạo bộ truyện mới.');
                    setIsCreatingSeries(false);
                    return;
                  }
                  const newSeriesId = data.id || data.series?.id;
                  if (!newSeriesId) {
                    setNewSeriesError('Không nhận được ID bộ truyện từ server.');
                    setIsCreatingSeries(false);
                    return;
                  }
                  setIsNewSeriesModalOpen(false);
                  window.location.assign(`/series/${newSeriesId}`);
                } catch (err) {
                  console.error(err);
                  setNewSeriesError('Lỗi kết nối khi gửi yêu cầu tạo bộ truyện.');
                  setIsCreatingSeries(false);
                }
              }}
              className="space-y-3"
            >
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">
                  Tên bộ truyện <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Đại Đạo Tiên Tôn..."
                  value={newSeriesTitle}
                  onChange={(e) => setNewSeriesTitle(e.target.value)}
                  disabled={isCreatingSeries}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 disabled:opacity-50"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">
                  Mô tả ngắn <span className="text-slate-500">(tùy chọn)</span>
                </label>
                <textarea
                  placeholder="Giới thiệu sơ lược về cốt truyện, bối cảnh..."
                  value={newSeriesDesc}
                  onChange={(e) => setNewSeriesDesc(e.target.value)}
                  disabled={isCreatingSeries}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 resize-none disabled:opacity-50"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewSeriesModalOpen(false)}
                  disabled={isCreatingSeries}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition disabled:opacity-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isCreatingSeries}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isCreatingSeries ? (
                    <>
                      <span className="animate-spin inline-block w-3 h-3 border-2 border-white border-t-transparent rounded-full" />
                      Đang tạo...
                    </>
                  ) : (
                    '✨ Tạo truyện'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}