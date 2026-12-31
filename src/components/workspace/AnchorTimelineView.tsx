'use client';

import React, { useState, useMemo } from 'react';

export interface AnchorEventItem {
  id: string;
  title: string;
  orderIndex: number;
  summary?: string | null;
  yearLabel?: string | null;
  code?: string | null;
}

export type EntryTypeFilter = 'ALL' | 'CANON_CORE' | 'SPINOFF' | 'FAN_ACT' | 'DOSSIER';

export interface SeriesFlattenedChapter {
  id: string;
  title: string;
  orderIndex?: number;
  wordCount?: number;
  summary?: string | null;
  anchorEventId?: string | null;
  entryType?: string | null;
  bookTitle?: string;
  bookOrderIndex?: number;
  [key: string]: any;
}

interface AnchorTimelineViewProps {
  series: any;
  anchorEvents?: AnchorEventItem[];
  seriesId?: string;
  activeChapterId?: string | null;
  onSelectChapter: (chapterId: string) => void | Promise<void>;
  onReloadSeries?: () => void | Promise<void>;
}

const ENTRY_TYPE_LABELS: Record<EntryTypeFilter, { label: string; badgeColor: string }> = {
  ALL: { label: 'Tất cả', badgeColor: 'bg-slate-800 text-slate-200 border-slate-700' },
  CANON_CORE: { label: 'Chính truyện', badgeColor: 'bg-emerald-950 text-emerald-300 border-emerald-800/60' },
  SPINOFF: { label: 'Ngoại truyện / Spinoff', badgeColor: 'bg-indigo-950 text-indigo-300 border-indigo-800/60' },
  FAN_ACT: { label: 'Fan Act / Hư cấu', badgeColor: 'bg-amber-950 text-amber-300 border-amber-800/60' },
  DOSSIER: { label: 'Hồ sơ / Tài liệu', badgeColor: 'bg-purple-950 text-purple-300 border-purple-800/60' },
};

export default function AnchorTimelineView({
  series,
  anchorEvents = [],
  seriesId,
  activeChapterId,
  onSelectChapter,
  onReloadSeries,
}: AnchorTimelineViewProps) {
  const [activeFilter, setActiveFilter] = useState<EntryTypeFilter>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedAnchors, setExpandedAnchors] = useState<Record<string, boolean>>({});

  // Quick create anchor form state
  const [isCreatingAnchor, setIsCreatingAnchor] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [isSubmittingAnchor, setIsSubmittingAnchor] = useState(false);
  const [anchorError, setAnchorError] = useState<string | null>(null);

  const resolvedSeriesId = seriesId || series?.id;

  const handleCreateAnchor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !resolvedSeriesId) return;
    setIsSubmittingAnchor(true);
    setAnchorError(null);

    try {
      const res = await fetch(`/api/series/${resolvedSeriesId}/anchor-events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          code: newCode.trim() || undefined,
          summary: newSummary.trim() || undefined,
          orderIndex: anchorEvents.length,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Lỗi khi tạo mốc neo (HTTP ${res.status})`);
      }

      setNewTitle('');
      setNewCode('');
      setNewSummary('');
      setIsCreatingAnchor(false);

      if (onReloadSeries) {
        await onReloadSeries();
      }
    } catch (err: any) {
      console.error(err);
      setAnchorError(err.message || 'Không thể tạo mốc neo');
    } finally {
      setIsSubmittingAnchor(false);
    }
  };

  const flattenedChapters = useMemo(() => {
    const list: SeriesFlattenedChapter[] = [];

    if (Array.isArray(series)) {
      for (const item of series) {
        if (item && item.id && item.title) {
          const entryTypeVal = typeof item.entryType === 'string' ? item.entryType : 'CANON_CORE';
          list.push({
            ...item,
            entryType: ['CANON_CORE', 'SPINOFF', 'FAN_ACT', 'DOSSIER'].includes(entryTypeVal) ? entryTypeVal : 'CANON_CORE',
            anchorEventId: item.anchorEventId || null,
            bookTitle: item.bookTitle || item.book?.title || 'Tập đơn',
          });
        }
      }
    } else if (series && typeof series === 'object') {
      const books = Array.isArray(series.books) ? series.books : [];
      if (books.length > 0) {
        for (const book of books) {
          const chapters = Array.isArray(book.chapters) ? book.chapters : [];
          for (const ch of chapters) {
            const entryTypeVal = typeof ch.entryType === 'string' ? ch.entryType : 'CANON_CORE';
            list.push({
              ...ch,
              entryType: ['CANON_CORE', 'SPINOFF', 'FAN_ACT', 'DOSSIER'].includes(entryTypeVal) ? entryTypeVal : 'CANON_CORE',
              anchorEventId: ch.anchorEventId || null,
              bookTitle: book.title || 'Tập không tên',
              bookOrderIndex: book.orderIndex ?? 0,
            });
          }
        }
      } else if (Array.isArray(series.chapters)) {
        for (const ch of series.chapters) {
          const entryTypeVal = typeof ch.entryType === 'string' ? ch.entryType : 'CANON_CORE';
          list.push({
            ...ch,
            entryType: ['CANON_CORE', 'SPINOFF', 'FAN_ACT', 'DOSSIER'].includes(entryTypeVal) ? entryTypeVal : 'CANON_CORE',
            anchorEventId: ch.anchorEventId || null,
            bookTitle: ch.book?.title || 'Tập đơn',
          });
        }
      }
    }

    return list;
  }, [series]);

  const sortedAnchorEvents = useMemo(() => {
    return [...anchorEvents].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
  }, [anchorEvents]);

  const filteredChapters = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return flattenedChapters.filter((ch) => {
      if (activeFilter !== 'ALL' && ch.entryType !== activeFilter) {
        return false;
      }
      if (term) {
        const titleMatch = ch.title?.toLowerCase().includes(term);
        const summaryMatch = ch.summary?.toLowerCase().includes(term);
        const bookMatch = ch.bookTitle?.toLowerCase().includes(term);
        const matchedAnchor = sortedAnchorEvents.find(a => a.id === ch.anchorEventId);
        const anchorTitleMatch = matchedAnchor?.title?.toLowerCase().includes(term);
        const anchorCodeMatch = matchedAnchor?.code?.toLowerCase().includes(term);

        if (!titleMatch && !summaryMatch && !bookMatch && !anchorTitleMatch && !anchorCodeMatch) {
          return false;
        }
      }
      return true;
    });
  }, [flattenedChapters, activeFilter, searchTerm, sortedAnchorEvents]);

  const groupedTimeline = useMemo(() => {
    const map = new Map<string, SeriesFlattenedChapter[]>();
    for (const anchor of sortedAnchorEvents) {
      map.set(anchor.id, []);
    }
    const unanchoredKey = '__UNANCHORED__';
    map.set(unanchoredKey, []);

    for (const ch of filteredChapters) {
      const anchorId = ch.anchorEventId;
      if (anchorId && map.has(anchorId)) {
        map.get(anchorId)!.push(ch);
      } else {
        map.get(unanchoredKey)!.push(ch);
      }
    }

    return map;
  }, [sortedAnchorEvents, filteredChapters]);

  const counts = useMemo(() => {
    const res: Record<EntryTypeFilter, number> = {
      ALL: flattenedChapters.length,
      CANON_CORE: 0,
      SPINOFF: 0,
      FAN_ACT: 0,
      DOSSIER: 0,
    };
    for (const ch of flattenedChapters) {
      const t = ch.entryType as EntryTypeFilter;
      if (res[t] !== undefined) {
        res[t]++;
      }
    }
    return res;
  }, [flattenedChapters]);
  const toggleExpand = (anchorId: string) => {
    setExpandedAnchors(prev => ({
      ...prev,
      [anchorId]: !prev[anchorId],
    }));
  };

  const handleSelect = async (chapterId: string) => {
    await onSelectChapter(chapterId);
  };
  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 p-4 select-none space-y-4 overflow-y-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/80 border border-slate-800/80 p-4 rounded-2xl shadow-lg">
        <div>
          <h2 className="text-base font-bold text-amber-300 flex items-center gap-2">
            <span>⏳</span> Dòng thời gian mốc neo (Anchor Timeline)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Góc nhìn trực quan quản lý cốt truyện theo các mốc sự kiện neo và phân loại thể loại chương.
          </p>
        </div>

        <div className="relative w-full md:w-64">
          <input
            type="text"
            placeholder="Tìm mốc neo, tên chương..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
            >
              ✕
            </button>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/50 border border-slate-800/50 p-2.5 rounded-xl">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 mr-1">Bộ lọc:</span>
          {(['ALL', 'CANON_CORE', 'SPINOFF', 'FAN_ACT', 'DOSSIER'] as EntryTypeFilter[]).map((filterKey) => {
            const meta = ENTRY_TYPE_LABELS[filterKey];
            const isActive = activeFilter === filterKey;
            const count = counts[filterKey];

            return (
              <button
                key={filterKey}
                onClick={() => setActiveFilter(filterKey)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md font-semibold'
                    : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span>{meta.label}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${isActive ? 'bg-slate-950/20 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {!isCreatingAnchor && (
          <button
            type="button"
            onClick={() => {
              setIsCreatingAnchor(true);
              setAnchorError(null);
            }}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 shadow shrink-0"
          >
            <span>+ Thêm mốc neo</span>
          </button>
        )}
      </div>

      {isCreatingAnchor && (
        <form
          onSubmit={handleCreateAnchor}
          className="bg-slate-900/90 border border-amber-500/40 rounded-2xl p-4 space-y-3 shadow-xl animate-fadeIn"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-amber-300 uppercase flex items-center gap-1.5">
              <span>📌</span> Thêm mốc neo mới
            </h3>
            <button
              type="button"
              onClick={() => {
                setIsCreatingAnchor(false);
                setAnchorError(null);
              }}
              className="text-slate-400 hover:text-white text-xs font-bold px-1.5 py-0.5 rounded"
              title="Hủy"
            >
              &times;
            </button>
          </div>

          {anchorError && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs px-3 py-2 rounded-xl">
              {anchorError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="sm:col-span-2">
              <input
                type="text"
                placeholder="Tiêu đề / Tên mốc neo *"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                autoFocus
              />
            </div>
            <div>
              <input
                type="text"
                placeholder="Nhãn / Mã (ví dụ: M1, Act I)"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <textarea
            placeholder="Ghi chú ngắn / Tóm tắt mốc neo (tùy chọn)..."
            value={newSummary}
            onChange={(e) => setNewSummary(e.target.value)}
            rows={2}
            className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 resize-none"
          />

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setIsCreatingAnchor(false);
                setAnchorError(null);
              }}
              disabled={isSubmittingAnchor}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-3 py-1.5 rounded-xl text-xs transition border border-slate-700 disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmittingAnchor || !newTitle.trim()}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-1.5 rounded-xl text-xs transition shadow disabled:opacity-50 flex items-center gap-1.5"
            >
              {isSubmittingAnchor ? '⏳ Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4 pb-12">
        {sortedAnchorEvents.length === 0 && flattenedChapters.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center bg-slate-900/40 border border-dashed border-slate-800 rounded-2xl">
            <div className="text-3xl mb-2">🧭</div>
            <p className="text-sm font-semibold text-slate-300">Chưa có mốc neo hoặc chương nào trong cốt truyện</p>
            <p className="text-xs text-slate-500 mt-1">Hãy tạo mốc neo hoặc thêm chương để kích hoạt góc nhìn dòng thời gian.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Danh sách mốc neo và sự kiện</p>
          </div>
        )}
      </div>
    </div>
  );
}
