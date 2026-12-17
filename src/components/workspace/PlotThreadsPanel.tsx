'use client';

import React, { useState } from 'react';

export interface PlotThread {
  id: string;
  seriesId: string;
  title: string;
  status: string;
  chapterLabel?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PlotThreadsPanelProps {
  seriesId: string;
  activeChapterTitle?: string;
  plotThreads: PlotThread[];
  onUpdatePlotThreads: (updatedThreads: PlotThread[]) => void;
}

export default function PlotThreadsPanel({
  seriesId,
  activeChapterTitle,
  plotThreads,
  onUpdatePlotThreads,
}: PlotThreadsPanelProps) {
  const [newThreadTitle, setNewThreadTitle] = useState('');
  const [newThreadChapterLabel, setNewThreadChapterLabel] = useState('');
  const [plotThreadFilter, setPlotThreadFilter] = useState<'ALL' | 'OPEN' | 'PLANTED' | 'RESOLVED'>('ALL');
  const [isPlotThreadSubmitting, setIsPlotThreadSubmitting] = useState(false);

  const handleCreatePlotThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThreadTitle.trim() || !seriesId) return;
    setIsPlotThreadSubmitting(true);
    try {
      const res = await fetch(`/api/series/${seriesId}/plot-threads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newThreadTitle,
          chapterLabel: newThreadChapterLabel || activeChapterTitle || '',
          status: 'OPEN',
        }),
      });
      if (res.ok) {
        const created = await res.json();
        onUpdatePlotThreads([created, ...plotThreads]);
        setNewThreadTitle('');
        setNewThreadChapterLabel('');
      } else {
        const err = await res.json();
        alert(err.error || 'Lỗi khi tạo tình tiết');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi tạo tình tiết');
    } finally {
      setIsPlotThreadSubmitting(false);
    }
  };

  const handleUpdatePlotThreadStatus = async (threadId: string, status: string) => {
    if (!seriesId) return;
    try {
      const res = await fetch(`/api/series/${seriesId}/plot-threads`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threadId, status }),
      });
      if (res.ok) {
        const updated = await res.json();
        onUpdatePlotThreads(plotThreads.map((t) => (t.id === threadId ? updated : t)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePlotThread = async (threadId: string) => {
    if (!seriesId || !confirm('Bạn có chắc muốn xóa tình tiết này khỏi sổ nợ?')) return;
    try {
      const res = await fetch(`/api/series/${seriesId}/plot-threads?threadId=${threadId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        onUpdatePlotThreads(plotThreads.filter((t: PlotThread) => t.id !== threadId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredPlotThreads = plotThreads.filter((t: PlotThread) => {
    if (plotThreadFilter === 'ALL') return true;
    return t.status === plotThreadFilter;
  });

  return (
    <div className="space-y-4 bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          🪡 Sổ Nợ Tình Tiết ({plotThreads.filter((t: PlotThread) => t.status === 'OPEN').length} mở)
        </h3>
        <div className="flex gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1 text-[10px]">
          {(['ALL', 'OPEN', 'PLANTED', 'RESOLVED'] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setPlotThreadFilter(filter)}
              className={`px-2 py-0.5 rounded-lg font-semibold transition ${
                plotThreadFilter === filter
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {filter === 'ALL'
                ? 'Tất cả'
                : filter === 'OPEN'
                ? 'Mở'
                : filter === 'PLANTED'
                ? 'Đã gieo'
                : 'Đã giải'}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-slate-400 leading-relaxed">
        Quản lý các phục bút, tình tiết chưa gỡ hoặc các nút thắt cốt truyện cần giải quyết trong tác phẩm.
      </p>

      <form onSubmit={handleCreatePlotThread} className="space-y-2 bg-slate-900 border border-slate-800 rounded-xl p-3">
        <input
          type="text"
          placeholder="Nội dung tình tiết / phục bút cần ghi nhớ..."
          value={newThreadTitle}
          onChange={(e) => setNewThreadTitle(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
        />
        <div className="flex gap-2">
          <input
            type="text"
            placeholder={activeChapterTitle ? `Chương gắn (Mặc định: ${activeChapterTitle})` : 'Tên chương gắn (tùy chọn)...'}
            value={newThreadChapterLabel}
            onChange={(e) => setNewThreadChapterLabel(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            disabled={isPlotThreadSubmitting || !newThreadTitle.trim()}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-xl text-xs transition shadow disabled:opacity-50 shrink-0"
          >
            {isPlotThreadSubmitting ? '...' : '+ Thêm'}
          </button>
        </div>
      </form>

      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
        {filteredPlotThreads.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-xs italic bg-slate-900/40 rounded-xl p-3">
            Không có tình tiết nào trong danh mục này.
          </div>
        ) : (
          filteredPlotThreads.map((t: PlotThread) => (
            <div
              key={t.id}
              className={`bg-slate-900 border rounded-xl p-3 space-y-2 transition ${
                t.status === 'RESOLVED'
                  ? 'border-emerald-900/50 bg-emerald-950/10 opacity-75'
                  : t.status === 'PLANTED'
                  ? 'border-amber-900/50'
                  : 'border-slate-800'
              }`}
            >
              <div className="flex justify-between items-start gap-2">
                <div className="space-y-1 min-w-0 flex-1">
                  {t.chapterLabel && (
                    <span className="text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full inline-block">
                      {t.chapterLabel}
                    </span>
                  )}
                  <p className="text-xs text-white font-serif leading-relaxed">{t.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeletePlotThread(t.id)}
                  className="text-slate-500 hover:text-red-400 p-1 font-bold text-xs shrink-0"
                  title="Xóa tình tiết"
                >
                  ✕
                </button>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[10px]">
                <span className="text-slate-500">
                  {new Date(t.createdAt).toLocaleDateString('vi-VN')}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => handleUpdatePlotThreadStatus(t.id, 'OPEN')}
                    className={`px-2 py-0.5 rounded font-semibold transition ${
                      t.status === 'OPEN'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    Mở
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdatePlotThreadStatus(t.id, 'PLANTED')}
                    className={`px-2 py-0.5 rounded font-semibold transition ${
                      t.status === 'PLANTED'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    Đã gieo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdatePlotThreadStatus(t.id, 'RESOLVED')}
                    className={`px-2 py-0.5 rounded font-semibold transition ${
                      t.status === 'RESOLVED'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    Đã giải
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}