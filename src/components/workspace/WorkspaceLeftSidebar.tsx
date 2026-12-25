'use client';

import React from 'react';
import BookChapterTree from '@/components/workspace/BookChapterTree';
import BookListSection from '@/components/workspace/BookListSection';
import BookSearchList from '@/components/workspace/BookSearchList';
import { SeriesPublicToggle } from '@/components/workspace/PublicToggles';

interface WorkspaceLeftSidebarProps {
  s: any;
  id: string;
  load: () => void;
  isLeftOpen: boolean;
  setIsLeftOpen: (val: boolean) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  multiFileInputRef: React.RefObject<HTMLInputElement | null>;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleMultiFilesChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  group1Ref: React.RefObject<HTMLDivElement | null>;
  isGroup1Open: boolean;
  setIsGroup1Open: React.Dispatch<React.SetStateAction<boolean>>;
  dismissedImportHint: boolean;
  setDismissedImportHint: (val: boolean) => void;
  books: any[];
  activeCh: any;
  selectCh: (ch: any) => void;
  expandedBooks: Record<string, boolean>;
  toggleBookExpand: (bId: string) => void;
  handleCreateChapter: (bId: string) => void;
  handleDeleteChapter: (chId: string) => void;
  handleDeleteBook: (bId: string) => void;
  editingBookId: string | null;
  setEditingBookId: (bId: string | null) => void;
  bookSummaryText: string;
  setBookSummaryText: (txt: string) => void;
  handleSaveBookSummary: (bId: string) => void;
  bTitle: string;
  setBTitle: (t: string) => void;
  cTitle: string;
  setCTitle: (t: string) => void;
  targetB: string;
  setTargetB: (b: string) => void;
  handleCreateBook: (e: React.FormEvent) => void;
  handleMoveChapterUp: (chId: string) => void;
  handleMoveChapterDown: (chId: string) => void;
  handleMoveBookUp: (bId: string) => void;
  handleMoveBookDown: (bId: string) => void;
  searchResults?: { codexResults: any[]; chapterResults: any[] };
  setRightTab?: (tab: 'codex' | 'summary' | 'continue' | 'comic' | 'plot-threads') => void;
  setHighlightCodexId?: (id: string | null) => void;
  addB?: (e: React.FormEvent) => void;
  addC?: (bookId: string, e: React.FormEvent) => void;
  aiBookLoadingId?: string | null;
  handleAiSummarizeBook?: (book: any) => void;
}

export default function WorkspaceLeftSidebar({
  s,
  id,
  load,
  isLeftOpen,
  setIsLeftOpen,
  fileInputRef,
  multiFileInputRef,
  handleFileChange,
  handleMultiFilesChange,
  group1Ref,
  isGroup1Open,
  setIsGroup1Open,
  dismissedImportHint,
  setDismissedImportHint,
  books,
  activeCh,
  selectCh,
  expandedBooks,
  toggleBookExpand,
  handleCreateChapter,
  handleDeleteChapter,
  handleDeleteBook,
  editingBookId,
  setEditingBookId,
  bookSummaryText,
  setBookSummaryText,
  handleSaveBookSummary,
  bTitle,
  setBTitle,
  cTitle,
  setCTitle,
  targetB,
  setTargetB,
  handleCreateBook,
  handleMoveChapterUp,
  handleMoveChapterDown,
  handleMoveBookUp,
  handleMoveBookDown,
  searchResults,
  setRightTab,
  setHighlightCodexId,
  addB,
  addC,
  aiBookLoadingId,
  handleAiSummarizeBook,
}: WorkspaceLeftSidebarProps) {
  return (
    <div className={`${isLeftOpen ? 'w-48 sm:w-56 lg:w-1/5 shrink-0' : 'w-0 overflow-hidden p-0 border-0'} transition-all duration-200 bg-slate-900/90 border-r border-slate-800 p-4 overflow-y-auto space-y-4`}>
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2 truncate">
          <span className="text-xs font-bold text-amber-400 truncate">📖 {s?.title}</span>
        </div>
        <div className="shrink-0">
          <SeriesPublicToggle seriesId={id as string} isPublic={!!s?.isPublic} onUpdate={load} />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Tập & Chương</span>
        <button
          onClick={() => setIsLeftOpen(false)}
          className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded border border-slate-700 transition"
          title="Ẩn cột trái"
        >
          ◀ Thu gọn
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.docx"
        className="hidden"
        onChange={handleFileChange}
      />
      <input
        ref={multiFileInputRef}
        type="file"
        accept=".txt,.docx"
        multiple
        className="hidden"
        onChange={handleMultiFilesChange}
      />

      {/* Cụm 1: Nhập file */}
      <div className="relative" ref={group1Ref}>
        {(() => {
          const totalBooks = s?.books?.length || 0;
          const totalChapters = s?.books?.reduce((acc: number, b: any) => acc + (b.chapters?.length || 0), 0) || 0;
          const isSingleChapterEmpty = totalBooks === 1 && totalChapters === 1 && (!activeCh?.content || !activeCh?.content.trim());
          const showHint = isSingleChapterEmpty && !dismissedImportHint && !isGroup1Open;

          return (
            <div>
              {showHint && (
                <div className="mb-2 p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-[11px] text-amber-300 space-y-1.5 animate-pulse">
                  <div className="flex items-center justify-between font-bold">
                    <span>💡 Gợi ý nhanh</span>
                    <button
                      onClick={() => setDismissedImportHint(true)}
                      className="text-amber-400 hover:text-white px-1"
                    >
                      &times;
                    </button>
                  </div>
                  <p className="leading-relaxed">Bạn có sẵn bản thảo (.txt hoặc .docx)? Bấm nút dưới để nhập trực tiếp vào truyện thay vì gõ thủ công.</p>
                </div>
              )}

              <button
                onClick={() => setIsGroup1Open(!isGroup1Open)}
                className="w-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 shadow-xs"
              >
                📥 Nhập file / Thêm chương ▾
              </button>

              {isGroup1Open && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-slate-900 border border-slate-700 rounded-xl shadow-xl z-50 p-2 space-y-1 text-xs">
                  <button
                    onClick={() => { setIsGroup1Open(false); fileInputRef.current?.click(); }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-800 text-slate-200 transition flex items-center gap-2"
                  >
                    📄 Nhập file (.txt, .docx) vào chương này
                  </button>
                  <button
                    onClick={() => { setIsGroup1Open(false); multiFileInputRef.current?.click(); }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-800 text-slate-200 transition flex items-center gap-2"
                  >
                    📚 Nhập nhiều file (.txt, .docx) thành các chương mới
                  </button>
                </div>
              )}
            </div>
          );
        })()}
      </div>

      <BookSearchList
        searchResults={searchResults ?? { codexResults: [], chapterResults: [] }}
        setRightTab={setRightTab ?? (() => {})}
        setHighlightCodexId={setHighlightCodexId ?? (() => {})}
        selectCh={selectCh}
        activeCh={activeCh}
      />

      <BookChapterTree
        books={books}
        activeCh={activeCh}
        onSelectChapter={(ch: any) => selectCh(ch)}
        expandedBooks={expandedBooks}
        toggleBookExpand={toggleBookExpand}
        onCreateChapter={handleCreateChapter}
        onDeleteChapter={handleDeleteChapter}
        onDeleteBook={handleDeleteBook}
        editingBookId={editingBookId}
        setEditingBookId={setEditingBookId}
        bookSummaryText={bookSummaryText}
        setBookSummaryText={setBookSummaryText}
        onSaveBookSummary={handleSaveBookSummary}
        onMoveChapterUp={handleMoveChapterUp}
        onMoveChapterDown={handleMoveChapterDown}
        onMoveBookUp={handleMoveBookUp}
        onMoveBookDown={handleMoveBookDown}
      />

      <BookListSection
        books={books}
        activeCh={activeCh}
        selectCh={selectCh}
        addB={addB ?? handleCreateBook}
        bTitle={bTitle}
        setBTitle={setBTitle}
        aiBookLoadingId={aiBookLoadingId ?? null}
        handleAiSummarizeBook={handleAiSummarizeBook ?? (() => {})}
        editingBookId={editingBookId}
        setEditingBookId={setEditingBookId}
        bookSummaryText={bookSummaryText}
        setBookSummaryText={setBookSummaryText}
        targetB={targetB}
        setTargetB={setTargetB}
        cTitle={cTitle}
        setCTitle={setCTitle}
        addC={addC ?? ((bookId) => handleCreateChapter(bookId))}
        load={load}
      />
    </div>
  );
}