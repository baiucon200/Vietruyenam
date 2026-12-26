'use client';

import React from 'react';
import type { RightTabKey } from '@/components/workspace/RightSidebarPanel';

export interface CenterEditorPanelProps {
  activeChapter: any;
  isLeftOpen: boolean;
  onOpenLeft: () => void;

  title: string;
  onChangeTitle: (value: string) => void;

  content: string;
  onChangeContent: (value: string) => void;
  editorTextAreaRef: React.RefObject<HTMLTextAreaElement | null>;

  wordCount: number;
  saveStatus: string;
  draftToast: string | null;

  // Cụm 2: Xử lý văn bản
  group2Ref: React.RefObject<HTMLDivElement | null>;
  isGroup2Open: boolean;
  onToggleGroup2: (nextState: boolean) => void;
  onCloseGroup2: () => void;
  onNormalizeContent: () => void;
  onOpenFindReplace: () => void;
  onOpenTranslateModal: () => void;
  editorFontSize: string;
  onUpdateFontSize: (size: string) => void;

  // Cụm 3: AI & Codex
  rightMenuRef: React.RefObject<HTMLDivElement | null>;
  isRightMenuOpen: boolean;
  onToggleRightMenu: (nextState: boolean) => void;
  onCloseRightMenu: () => void;
  isRightOpen: boolean;
  rightTab: RightTabKey;
  onToggleRightTab: (tab: RightTabKey) => void;
  codexCount: number;
  openPlotThreadsCount: number;
}

const FONT_SIZES = ['16px', '18px', '20px', '22px'] as const;

function getLineHeight(fontSize: string): string {
  switch (fontSize) {
    case '16px':
      return '1.7';
    case '18px':
      return '1.8';
    case '20px':
      return '1.9';
    default:
      return '2.0';
  }
}

export default function CenterEditorPanel(props: CenterEditorPanelProps) {
  const {
    activeChapter,
    isLeftOpen,
    onOpenLeft,
    title,
    onChangeTitle,
    content,
    onChangeContent,
    editorTextAreaRef,
    wordCount,
    saveStatus,
    draftToast,
    group2Ref,
    isGroup2Open,
    onToggleGroup2,
    onCloseGroup2,
    onNormalizeContent,
    onOpenFindReplace,
    onOpenTranslateModal,
    editorFontSize,
    onUpdateFontSize,
    rightMenuRef,
    isRightMenuOpen,
    onToggleRightMenu,
    onCloseRightMenu,
    isRightOpen,
    rightTab,
    onToggleRightTab,
    codexCount,
    openPlotThreadsCount,
  } = props;

  const isOfflineSave = saveStatus.includes('Mất mạng');

  return (
    <section className="flex-1 min-w-[240px] flex flex-col bg-slate-950 overflow-hidden">
      {activeChapter ? (
        <div className="flex-1 flex flex-col h-full">
          <div className="border-b border-slate-800 px-4 lg:px-6 py-3 flex flex-wrap justify-between items-center gap-3 bg-slate-900/40 shrink-0">
            <div className="flex items-center gap-2 flex-1 min-w-[200px] mr-2">
              {!isLeftOpen && (
                <button
                  type="button"
                  onClick={onOpenLeft}
                  className="text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 px-2.5 py-1 rounded-lg border border-slate-700 transition flex items-center gap-1 shrink-0"
                  title="Mở cột trái"
                >
                  ☰ Mở cột trái
                </button>
              )}
              <input
                type="text"
                value={title}
                onChange={(e) => onChangeTitle(e.target.value)}
                className="bg-transparent text-lg font-bold text-white focus:outline-none flex-1 min-w-[140px]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {/* Cụm 2: Xử lý văn bản */}
              <div className="relative" ref={group2Ref}>
                <button
                  type="button"
                  onClick={() => onToggleGroup2(!isGroup2Open)}
                  className="bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1.5 shadow whitespace-nowrap"
                  title="Cụm xử lý văn bản"
                >
                  ✨ Xử lý văn bản ▾
                </button>
                {isGroup2Open && (
                  <div className="absolute left-0 mt-2 min-w-56 whitespace-nowrap bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 p-2 space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        onCloseGroup2();
                        onNormalizeContent();
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-amber-300 hover:bg-slate-800 transition flex items-center gap-2"
                    >
                      🧹 Chuẩn hóa dấu
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onCloseGroup2();
                        onOpenFindReplace();
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-emerald-300 hover:bg-slate-800 transition flex items-center gap-2"
                    >
                      🔍 Tìm & thay thế nhanh
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onCloseGroup2();
                        onOpenTranslateModal();
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-sky-300 hover:bg-slate-800 transition flex items-center gap-2"
                    >
                      🌐 Việt ↔ Anh
                    </button>
                    <div className="pt-1.5 border-t border-slate-800 px-1">
                      <span className="text-[11px] text-slate-400 font-medium block mb-1">
                        Cỡ chữ & Giãn dòng:
                      </span>
                      <div className="grid grid-cols-4 gap-1">
                        {FONT_SIZES.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => onUpdateFontSize(sz)}
                            className={`px-2 py-1 text-[11px] font-bold rounded-lg border transition ${
                              editorFontSize === sz
                                ? 'bg-amber-500 text-slate-950 border-amber-400'
                                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Cụm 3: AI & Codex */}
              <div className="relative" ref={rightMenuRef}>
                <button
                  type="button"
                  onClick={() => onToggleRightMenu(!isRightMenuOpen)}
                  className={`border px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1.5 shadow whitespace-nowrap ${
                    isRightOpen
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                      : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'
                  }`}
                  title="Tóm tắt, Viết tiếp, Truyện tranh, Codex"
                >
                  📖 AI & Codex ▾
                </button>
                {isRightMenuOpen && (
                  <div className="absolute left-0 mt-2 min-w-52 whitespace-nowrap bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 p-1.5 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        onCloseRightMenu();
                        onToggleRightTab('summary');
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition flex items-center gap-2 ${
                        isRightOpen && rightTab === 'summary'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      📑 Tóm tắt
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onCloseRightMenu();
                        onToggleRightTab('continue');
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition flex items-center gap-2 ${
                        isRightOpen && rightTab === 'continue'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      ✍️ Viết tiếp
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onCloseRightMenu();
                        onToggleRightTab('comic');
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition flex items-center gap-2 ${
                        isRightOpen && rightTab === 'comic'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      🎨 Truyện tranh
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onCloseRightMenu();
                        onToggleRightTab('codex');
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition flex items-center gap-2 ${
                        isRightOpen && rightTab === 'codex'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      📜 Codex ({codexCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onCloseRightMenu();
                        onToggleRightTab('plot-threads');
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition flex items-center gap-2 ${
                        isRightOpen && rightTab === 'plot-threads'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      🪡 Sổ Nợ Tình Tiết ({openPlotThreadsCount})
                    </button>
                  </div>
                )}
              </div>

              <span className="text-slate-400">
                Số từ: <strong className="text-white">{wordCount}</strong>
              </span>
              <span
                className={`border px-2.5 py-1 rounded-full font-medium ${
                  isOfflineSave
                    ? 'bg-amber-950 text-amber-300 border-amber-600 animate-pulse'
                    : 'bg-emerald-950 text-emerald-400 border-emerald-800'
                }`}
              >
                {saveStatus}
              </span>
            </div>
          </div>

          <div className="flex-1 p-8 min-h-0 flex flex-col overflow-hidden relative">
            {draftToast && (
              <div className="absolute top-4 right-8 z-50 bg-amber-600 text-white px-4 py-2 rounded-xl shadow-xl font-medium text-sm flex items-center gap-2 animate-bounce">
                ⚠️ {draftToast}
              </div>
            )}
            <textarea
              ref={editorTextAreaRef}
              value={content}
              onChange={(e) => onChangeContent(e.target.value)}
              placeholder="Viết nội dung chương..."
              style={{
                fontFamily: "var(--font-lora), 'Times New Roman', serif",
                fontSize: editorFontSize,
                lineHeight: getLineHeight(editorFontSize),
              }}
              className="w-full flex-1 min-h-0 overflow-y-auto bg-transparent text-slate-100 focus:outline-none resize-none tracking-wide"
            />
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">
          Chọn chương để viết
        </div>
      )}
    </section>
  );
}