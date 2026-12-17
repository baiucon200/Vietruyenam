'use client';

import React from 'react';
import { ChapterPublicToggle } from '@/components/workspace/PublicToggles';

interface BookListSectionProps {
  books: any[];
  activeCh: any;
  selectCh: (ch: any) => void;
  addB: (e: React.FormEvent) => void;
  bTitle: string;
  setBTitle: (t: string) => void;
  aiBookLoadingId: string | null;
  handleAiSummarizeBook: (book: any) => void;
  editingBookId: string | null;
  setEditingBookId: (id: string | null) => void;
  bookSummaryText: string;
  setBookSummaryText: (text: string) => void;
  targetB: string;
  setTargetB: (bId: string) => void;
  cTitle: string;
  setCTitle: (t: string) => void;
  addC: (bookId: string, e: React.FormEvent) => void;
  load: () => void;
}

export default function BookListSection({
  books,
  activeCh,
  selectCh,
  addB,
  bTitle,
  setBTitle,
  aiBookLoadingId,
  handleAiSummarizeBook,
  editingBookId,
  setEditingBookId,
  bookSummaryText,
  setBookSummaryText,
  targetB,
  setTargetB,
  cTitle,
  setCTitle,
  addC,
  load,
}: BookListSectionProps) {
  return (
    <div className="space-y-4">
      <form onSubmit={addB} className="flex gap-2">
        <input type="text" placeholder="Thêm tập..." value={bTitle} onChange={e => setBTitle(e.target.value)} className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white" />
        <button type="submit" className="bg-amber-500 text-slate-950 px-3 py-1.5 rounded-xl text-xs font-semibold">+</button>
      </form>

      <div className="space-y-4">
        {books.map((b: any) => (
          <div key={b.id} className="space-y-2 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-amber-400 truncate">📖 {b.title}</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleAiSummarizeBook(b)}
                  disabled={aiBookLoadingId === b.id}
                  title="AI Gộp tóm tắt tập"
                  className="text-[10px] bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 px-1.5 py-0.5 rounded font-medium disabled:opacity-50"
                >
                  {aiBookLoadingId === b.id ? '🤖 Đang gộp...' : '✨ AI Gộp tập'}
                </button>
                <button onClick={() => { setEditingBookId(b.id); setBookSummaryText(b.summary || ''); }} className="text-[10px] text-slate-400" title="Sửa tóm tắt tập">📝</button>
                <button onClick={() => setTargetB(targetB === b.id ? '' : b.id)} className="text-[10px] bg-slate-800 text-slate-300 px-1.5 rounded" title="Thêm chương">+ Chương</button>
                <button onClick={async () => { if(confirm('Xóa tập?')) { await fetch(`/api/books?id=${b.id}`, {method:'DELETE'}); load(); }}} className="text-[10px] text-red-400" title="Xóa tập">✕</button>
              </div>
            </div>

            {editingBookId === b.id && (
              <div className="space-y-2 pt-1">
                <textarea value={bookSummaryText} onChange={e => setBookSummaryText(e.target.value)} placeholder="Tóm tắt tập..." rows={2} className="w-full bg-slate-900 border border-slate-800 rounded p-1 text-xs text-white resize-none" />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setEditingBookId(null)} className="text-[10px] text-slate-400">Hủy</button>
                  <button onClick={async () => { await fetch('/api/books', {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({id:b.id, summary:bookSummaryText})}); setEditingBookId(null); load(); }} className="bg-amber-500 text-slate-950 text-[10px] px-2 py-0.5 rounded font-semibold">Lưu</button>
                </div>
              </div>
            )}
            {b.summary && editingBookId !== b.id && <p className="text-[11px] text-slate-400 italic line-clamp-2">Tóm tắt: {b.summary}</p>}

            {targetB === b.id && (
              <form onSubmit={(e) => addC(b.id, e)} className="flex gap-1 pt-1">
                <input type="text" placeholder="Tên chương..." value={cTitle} onChange={e => setCTitle(e.target.value)} className="flex-1 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-white" />
                <button type="submit" className="bg-amber-500 text-slate-950 px-2 rounded text-xs font-semibold">Thêm</button>
              </form>
            )}

            <div className="pl-2 space-y-1 border-l border-slate-800 mt-2">
              {b.chapters.map((x: any) => (
                <div key={x.id} onClick={() => selectCh(x)} className={`group flex justify-between text-xs px-2.5 py-1.5 rounded-lg cursor-pointer ${activeCh?.id === x.id ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' : 'text-slate-300 hover:bg-slate-800'}`}>
                  <span className="truncate flex-1">{x.title}</span>
                  <div className="flex items-center gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
                    <ChapterPublicToggle chapterId={x.id} isPublic={!!x.isPublic} onUpdate={load} />
                    <button onClick={async (e) => { e.stopPropagation(); if(confirm('Xóa chương?')) { await fetch(`/api/chapters?id=${x.id}`, {method:'DELETE'}); load(); }}} className="text-red-400 opacity-0 group-hover:opacity-100 px-1 hover:text-red-300">✕</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
