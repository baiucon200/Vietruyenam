'use client';

import React from 'react';

interface BookSearchListProps {
  searchResults: { codexResults: any[]; chapterResults: any[] };
  setRightTab: (tab: 'codex' | 'summary' | 'continue' | 'comic' | 'plot-threads') => void;
  setHighlightCodexId: (id: string | null) => void;
  selectCh: (ch: any) => void;
  activeCh: any;
}

export default function BookSearchList({
  searchResults,
  setRightTab,
  setHighlightCodexId,
  selectCh,
  activeCh,
}: BookSearchListProps) {
  return (
    <div className="space-y-4 pt-1">
      <div className="space-y-1.5">
        <span className="text-[11px] font-bold text-amber-400 uppercase">📜 Codex ({searchResults.codexResults.length})</span>
        {searchResults.codexResults.length === 0 ? (
          <div className="text-[11px] text-slate-500 italic py-1">Không tìm thấy mục Codex phù hợp.</div>
        ) : (
          searchResults.codexResults.map((c: any) => (
            <div
              key={c.id}
              onClick={() => {
                setRightTab('codex');
                setHighlightCodexId(c.id);
              }}
              className="bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl p-2 cursor-pointer transition space-y-1"
            >
              <div className="flex justify-between items-center">
                <span className="text-[9px] uppercase font-bold bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded">{c.category}</span>
                <span className="text-[10px] text-slate-400 font-bold truncate max-w-[100px]">{c.name}</span>
              </div>
              {c.description && <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">{c.description}</p>}
            </div>
          ))
        )}
      </div>

      <div className="space-y-1.5 pt-2 border-t border-slate-800">
        <span className="text-[11px] font-bold text-amber-400 uppercase">📖 Chương ({searchResults.chapterResults.length})</span>
        {searchResults.chapterResults.length === 0 ? (
          <div className="text-[11px] text-slate-500 italic py-1">Không tìm thấy chương phù hợp.</div>
        ) : (
          searchResults.chapterResults.map((res: any) => (
            <div
              key={res.chapter.id}
              onClick={() => selectCh(res.chapter)}
              className={`bg-slate-950 hover:bg-slate-800 border rounded-xl p-2.5 cursor-pointer transition space-y-1 ${activeCh?.id === res.chapter.id ? 'border-amber-500 bg-amber-500/10' : 'border-slate-800'}`}
            >
              <div className="text-[10px] font-bold text-amber-400 truncate">{res.bookTitle} &rsaquo; {res.chapter.title}</div>
              <p className="text-[11px] text-slate-300 font-serif italic line-clamp-2 leading-relaxed">&ldquo;{res.snippet}&rdquo;</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
