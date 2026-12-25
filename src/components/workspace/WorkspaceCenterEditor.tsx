'use client';

import React from 'react';

interface WorkspaceCenterEditorProps {
  activeCh: any;
  isLeftOpen: boolean;
  setIsLeftOpen: (val: boolean) => void;
  title: string;
  setTitle: (t: string) => void;
  group2Ref: React.RefObject<HTMLDivElement | null>;
  isGroup2Open: boolean;
  setIsGroup2Open: React.Dispatch<React.SetStateAction<boolean>>;
  setIsGroup1Open: (val: boolean) => void;
  setIsRightMenuOpen: (val: boolean) => void;
  handleNormalizeContent: () => void;
  setIsFindReplaceOpen: (val: boolean) => void;
  handleOpenTranslateModal: () => void;
  editorFontSize: string;
  handleUpdateFontSize: (sz: string) => void;
  rightMenuRef: React.RefObject<HTMLDivElement | null>;
  isRightMenuOpen: boolean;
  isRightOpen: boolean;
  rightTab: string;
  handleToggleRightTab: (tab: 'summary' | 'continue' | 'comic' | 'codex' | 'plot-threads') => void;
  s: any;
  plotThreads: any[];
  wordCount: number;
  saveStatus: string;
  draftToast: string | null;
  editorTextAreaRef: React.RefObject<HTMLTextAreaElement | null>;
  content: string;
  setContent: (c: string) => void;
}

export default function WorkspaceCenterEditor({
  activeCh,
  isLeftOpen,
  setIsLeftOpen,
  title,
  setTitle,
  group2Ref,
  isGroup2Open,
  setIsGroup2Open,
  setIsGroup1Open,
  setIsRightMenuOpen,
  handleNormalizeContent,
  setIsFindReplaceOpen,
  handleOpenTranslateModal,
  editorFontSize,
  handleUpdateFontSize,
  rightMenuRef,
  isRightMenuOpen,
  isRightOpen,
  rightTab,
  handleToggleRightTab,
  s,
  plotThreads,
  wordCount,
  saveStatus,
  draftToast,
  editorTextAreaRef,
  content,
  setContent,
}: WorkspaceCenterEditorProps) {
  return (
    <div className="flex-1 min-w-[240px] flex flex-col bg-slate-950 overflow-hidden">
      {activeCh ? (
        <div className="flex-1 flex flex-col h-full">
          <div className="border-b border-slate-800 px-4 lg:px-6 py-3 flex flex-wrap justify-between items-center gap-3 bg-slate-900/40 shrink-0">
            <div className="flex items-center gap-2 flex-1 min-w-[200px] mr-2">
              {!isLeftOpen && (
                <button
                  onClick={() => setIsLeftOpen(true)}
                  className="text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 px-2.5 py-1 rounded-lg border border-slate-700 transition flex items-center gap-1 shrink-0"
                  title="Mở cột trái"
                >
                  ☰ Mở cột trái
                </button>
              )}
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="bg-transparent text-lg font-bold text-white focus:outline-none flex-1 min-w-[140px]" />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400">Số từ: <strong className="text-white">{wordCount}</strong></span>
              <span className={`border px-2.5 py-1 rounded-full font-medium ${
                saveStatus.includes('Mất mạng')
                  ? 'bg-amber-950 text-amber-300 border-amber-600 animate-pulse'
                  : 'bg-emerald-950 text-emerald-400 border-emerald-800'
              }`}>
                {saveStatus}
              </span>
            </div>
          </div>
          <div className="flex-1 p-8 min-h-0 flex flex-col overflow-hidden relative">
            <textarea
              ref={editorTextAreaRef}
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Viết nội dung chương..."
              className="w-full flex-1 min-h-0 overflow-y-auto bg-transparent text-slate-100 focus:outline-none resize-none tracking-wide"
            />
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">Chọn chương để viết</div>
      )}
    </div>
  );
}