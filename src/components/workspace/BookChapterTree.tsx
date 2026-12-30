'use client';

import React from 'react';
import { SeriesPublicToggle } from '@/components/workspace/PublicToggles';
import BookListSection from '@/components/workspace/BookListSection';
import BookSearchList from '@/components/workspace/BookSearchList';

export default function BookChapterTree(props: any) {
  const {
    s, id, activeCh, isLeftOpen, setIsLeftOpen,
    fileInputRef, multiFileInputRef, handleFileChange, handleMultiFilesChange,
    quickQuery, setQuickQuery, searchResults, setRightTab, setHighlightCodexId,
    selectCh, addB, bTitle, setBTitle, aiBookLoadingId, handleAiSummarizeBook,
    editingBookId, setEditingBookId, bookSummaryText, setBookSummaryText,
    targetB, setTargetB, cTitle, setCTitle, addC, load, content,
    dismissedImportHint, setDismissedImportHint,
    isGroup1Open, setIsGroup1Open, setIsGroup2Open, setIsRightMenuOpen, group1Ref
  } = props;

  const showHint = (s?.books?.length === 1 && s?.books[0]?.chapters?.length === 1 && (!content || !content.trim())) && !dismissedImportHint && !isGroup1Open;
  
  const totalPublicChapters = (s?.books || []).reduce(
    (acc: number, b: any) => acc + (b.chapters?.filter((ch: any) => ch.isPublic).length || 0),
    0
  );
  const hasPublicChapters = totalPublicChapters > 0;

  return (
    <div className={`${isLeftOpen ? 'w-48 sm:w-56 lg:w-1/5 shrink-0' : 'w-0 overflow-hidden p-0 border-0'} transition-all duration-200 bg-slate-900/90 border-r border-slate-800 p-4 overflow-y-auto space-y-4`}>
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <span className="text-xs font-bold text-amber-400 truncate">📖 {s.title}</span>
        <SeriesPublicToggle seriesId={id as string} isPublic={!!s.isPublic} onUpdate={load} hasPublicChapters={hasPublicChapters} />
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Tập & Chương</span>
        <button onClick={() => setIsLeftOpen(false)} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded border border-slate-700 transition">◀ Thu gọn</button>
      </div>

      <input ref={fileInputRef} type="file" accept=".txt,.docx" className="hidden" onChange={handleFileChange} />
      <input ref={multiFileInputRef} type="file" accept=".txt,.docx" multiple className="hidden" onChange={handleMultiFilesChange} />

      <div className="relative" ref={group1Ref}>
        <button
          onClick={() => {
            const nextState = !isGroup1Open;
            setIsGroup1Open(nextState);
            if (nextState) { setDismissedImportHint(true); setIsGroup2Open(false); setIsRightMenuOpen(false); }
          }}
          className={`w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border px-3 py-2 rounded-xl font-medium transition flex items-center justify-between shadow text-xs ${showHint ? 'border-amber-500 ring-2 ring-amber-500/40 animate-pulse' : 'border-slate-700'}`}
        >
          <span className="flex items-center gap-1.5">📥 Nhập file / Nhiều file</span>
          <span>▾</span>
        </button>

        {showHint && (
          <div className="absolute left-0 top-full mt-2 w-64 bg-slate-900 border border-amber-500/60 rounded-xl shadow-2xl z-40 p-3 text-xs text-slate-200 space-y-2 animate-fadeIn">
            <div className="absolute -top-1.5 left-6 w-3 h-3 bg-slate-900 border-t border-l border-amber-500/60 rotate-45"></div>
            <div className="flex items-start justify-between gap-2">
              <p className="leading-snug font-medium text-amber-200">↖ Đã có bản thảo sẵn? Nhập hàng loạt file tại đây</p>
              <button onClick={(e) => { e.stopPropagation(); setDismissedImportHint(true); }} className="text-slate-400 hover:text-white font-bold px-1 text-sm">×</button>
            </div>
          </div>
        )}

        {isGroup1Open && (
          <div className="absolute left-0 mt-2 w-full bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 p-1.5 space-y-1">
            <button onClick={() => { setIsGroup1Open(false); fileInputRef.current?.click(); }} className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 transition">
              📥 Nhập file vào chương (.txt / .docx)
            </button>
            <button onClick={() => { setIsGroup1Open(false); multiFileInputRef.current?.click(); }} className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-amber-300 hover:bg-slate-800 transition">
              📚 Nhập nhiều file &rarr; Tập & Chương
            </button>
          </div>
        )}
      </div>

      <div className="relative">
        <input type="text" placeholder="🔍 Tìm nhanh (chương, nhân vật...)" value={quickQuery} onChange={(e) => setQuickQuery(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3 pr-7 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500" />
        {quickQuery && <button onClick={() => setQuickQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold">×</button>}
      </div>

      {quickQuery.trim() ? (
        <BookSearchList searchResults={searchResults} setRightTab={setRightTab} setHighlightCodexId={setHighlightCodexId} selectCh={selectCh} activeCh={activeCh} />
      ) : (
        <BookListSection books={s.books} activeCh={activeCh} selectCh={selectCh} addB={addB} bTitle={bTitle} setBTitle={setBTitle} aiBookLoadingId={aiBookLoadingId} handleAiSummarizeBook={handleAiSummarizeBook} editingBookId={editingBookId} setEditingBookId={setEditingBookId} bookSummaryText={bookSummaryText} setBookSummaryText={setBookSummaryText} targetB={targetB} setTargetB={setTargetB} cTitle={cTitle} setCTitle={setCTitle} addC={addC} load={load} />
      )}
    </div>
  );
}

