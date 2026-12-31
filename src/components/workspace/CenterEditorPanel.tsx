'use client';

import React, { useRef } from 'react';
import type { RightTabKey } from '@/components/workspace/RightSidebarPanel';

export interface CenterEditorPanelProps {
  activeChapter: any;
  seriesTitle?: string;
  onToggleLeft?: () => void;

  title: string;
  onChangeTitle: (value: string) => void;

  content: string;
  onChangeContent: (value: string) => void;
  editorTextAreaRef: React.RefObject<HTMLTextAreaElement | null>;

  wordCount: number;
  saveStatus: string;
  draftToast: string | null;

  // File import props
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  multiFileInputRef: React.RefObject<HTMLInputElement | null>;
  group1Ref: React.RefObject<HTMLDivElement | null>;
  isGroup1Open: boolean;
  onToggleGroup1: (nextState: boolean) => void;
  onCloseGroup1: () => void;
  showImportHint: boolean;
  onDismissImportHint: () => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onMultiFilesChange: (e: React.ChangeEvent<HTMLInputElement>) => void;

  // Cụm 2: Xử lý văn bản (không còn chứa Cỡ chữ & Giãn dòng)
  group2Ref: React.RefObject<HTMLDivElement | null>;
  isGroup2Open: boolean;
  onToggleGroup2: (nextState: boolean) => void;
  onCloseGroup2: () => void;
  onNormalizeContent: () => void;
  onOpenFindReplace: () => void;
  onOpenTranslateModal: () => void;

  // Cụm riêng: Cỡ chữ & Giãn dòng
  fontSizeMenuRef: React.RefObject<HTMLDivElement | null>;
  isFontSizeMenuOpen: boolean;
  onToggleFontSizeMenu: (nextState: boolean) => void;
  onCloseFontSizeMenu: () => void;
  editorFontSize: string;
  onUpdateFontSize: (size: string) => void;

  // Cụm 3: Tác vụ AI (Tóm tắt, Viết tiếp, Truyện tranh...)
  aiMenuRef: React.RefObject<HTMLDivElement | null>;
  isAiMenuOpen: boolean;
  onToggleAiMenu: (nextState: boolean) => void;
  onCloseAiMenu: () => void;
  isRightOpen: boolean;
  rightTab: RightTabKey;
  onToggleRightTab: (tab: RightTabKey) => void;

  // Cụm 4: Dữ liệu & Công cụ truyện (Codex, Sổ nợ tình tiết)
  storyToolsMenuRef: React.RefObject<HTMLDivElement | null>;
  isStoryToolsMenuOpen: boolean;
  onToggleStoryToolsMenu: (nextState: boolean) => void;
  onCloseStoryToolsMenu: () => void;
  codexCount: number;
  openPlotThreadsCount: number;
}

const FONT_SIZES = ['12px', '14px', '16px', '18px', '20px', '22px'] as const;

function getLineHeight(fontSize: string): string {
  switch (fontSize) {
    case '12px':
    case '14px':
      return '1.6';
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
    seriesTitle,
    onToggleLeft,
    title,
    onChangeTitle,
    content,
    onChangeContent,
    editorTextAreaRef,
    wordCount,
    saveStatus,
    draftToast,
    fileInputRef,
    multiFileInputRef,
    group1Ref,
    isGroup1Open,
    onToggleGroup1,
    onCloseGroup1,
    showImportHint,
    onDismissImportHint,
    onFileChange,
    onMultiFilesChange,
    group2Ref,
    isGroup2Open,
    onToggleGroup2,
    onCloseGroup2,
    onNormalizeContent,
    onOpenFindReplace,
    onOpenTranslateModal,
    fontSizeMenuRef,
    isFontSizeMenuOpen,
    onToggleFontSizeMenu,
    onCloseFontSizeMenu,
    editorFontSize,
    onUpdateFontSize,
    aiMenuRef,
    isAiMenuOpen,
    onToggleAiMenu,
    onCloseAiMenu,
    storyToolsMenuRef,
    isStoryToolsMenuOpen,
    onToggleStoryToolsMenu,
    onCloseStoryToolsMenu,
    isRightOpen,
    rightTab,
    onToggleRightTab,
    codexCount,
    openPlotThreadsCount,
  } = props;

  const isOfflineSave = saveStatus.includes('Mất mạng');

  return (
    <section className="flex-1 min-w-[240px] flex flex-col bg-slate-950 min-h-0 overflow-hidden">
      {activeChapter ? (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="sticky top-0 z-20 border-b border-slate-800 px-4 lg:px-6 py-3 flex flex-col lg:flex-row lg:justify-between items-stretch lg:items-center gap-3 bg-slate-950/95 backdrop-blur shrink-0">
            <div className="flex items-center gap-2 w-full lg:w-auto lg:flex-1 lg:min-w-[200px] text-xs sm:text-sm truncate">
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
              {seriesTitle ? (
                <button
                  type="button"
                  onClick={onToggleLeft}
                  className="text-slate-400 font-medium truncate shrink-0 hover:text-amber-400 transition cursor-pointer text-left"
                  title="Đóng/mở sidebar trái"
                >
                  📖 {seriesTitle} ›
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onToggleLeft}
                  className="text-slate-400 font-medium truncate shrink-0 hover:text-amber-400 transition cursor-pointer text-left"
                  title="Đóng/mở sidebar trái"
                >
                  📖
                </button>
              )}
              <input
                type="text"
                value={title}
                onChange={(e) => onChangeTitle(e.target.value)}
                className="bg-transparent text-sm lg:text-base font-bold text-white focus:outline-none flex-1 min-w-[120px] truncate"
                title="Tên chương"
              />
            </div>
          </div>
              <div className="relative" ref={group1Ref}>
                <button
                  type="button"
                  onClick={() => onToggleGroup1(!isGroup1Open)}
                  className={`bg-slate-800 hover:bg-slate-700 text-slate-200 border px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1.5 shadow whitespace-nowrap text-xs ${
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
                  <div className="absolute left-0 mt-2 min-w-56 whitespace-nowrap bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 p-1.5 space-y-1">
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
                  </div>
                )}
              </div>

              {/* Cụm riêng: Cỡ chữ & Giãn dòng */}
              <div className="relative" ref={fontSizeMenuRef}>
                <button
                  type="button"
                  onClick={() => onToggleFontSizeMenu(!isFontSizeMenuOpen)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1.5 shadow whitespace-nowrap"
                  title="Cỡ chữ"
                >
                  Aa {editorFontSize} ▾
                </button>
                {isFontSizeMenuOpen && (
                  <div className="absolute left-0 mt-2 min-w-36 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 p-1.5 space-y-0.5">
                    <span className="text-[11px] text-slate-400 font-medium px-2 py-1 block">
                      Cỡ chữ:
                    </span>
                    {FONT_SIZES.map((sz) => {
                      const isSelected = editorFontSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => {
                            onUpdateFontSize(sz);
                            onCloseFontSizeMenu();
                          }}
                          className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center justify-between ${
                            isSelected
                              ? 'bg-amber-500/20 text-amber-300 font-bold'
                              : 'text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          <span>{sz}</span>
                          {isSelected && <span className="text-amber-400 text-sm">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Cụm 3: Tác vụ AI (Tóm tắt, Viết tiếp, Truyện tranh) */}
              <div className="relative" ref={aiMenuRef}>
                <button
                  type="button"
                  onClick={() => onToggleAiMenu(!isAiMenuOpen)}
                  className={`border px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1.5 shadow whitespace-nowrap ${
                    isRightOpen && (rightTab === 'summary' || rightTab === 'continue' || rightTab === 'comic')
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                      : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'
                  }`}
                  title="Tác vụ AI (Tóm tắt, Viết tiếp, Truyện tranh)"
                >
                  ⚡ Tác vụ AI ▾
                </button>
                {isAiMenuOpen && (
                  <div className="absolute left-0 mt-2 min-w-52 whitespace-nowrap bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 p-1.5 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        onCloseAiMenu();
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
                        onCloseAiMenu();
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
                          onCloseAiMenu();
                          onOpenTranslateModal();
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-sky-300 hover:bg-slate-800 transition flex items-center gap-2"
                      >
                        🌐 Việt ↔ Anh
                      </button>
                    <button
                      type="button"
                      onClick={() => {
                        onCloseAiMenu();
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
                  </div>
                )}
              </div>

              {/* Cụm 4: Dữ liệu & Công cụ truyện (Codex, Sổ nợ tình tiết) */}
              <div className="relative" ref={storyToolsMenuRef}>
                <button
                  type="button"
                  onClick={() => onToggleStoryToolsMenu(!isStoryToolsMenuOpen)}
                  className={`border px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1.5 shadow whitespace-nowrap ${
                    isRightOpen && (rightTab === 'codex' || rightTab === 'plot-threads')
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                      : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'
                  }`}
                  title="Dữ liệu & Công cụ truyện (Codex, Sổ nợ)"
                >
                  📜 Dữ liệu truyện ▾
                </button>
                {isStoryToolsMenuOpen && (
                  <div className="absolute left-0 mt-2 min-w-52 whitespace-nowrap bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 p-1.5 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        onCloseStoryToolsMenu();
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
                        onCloseStoryToolsMenu();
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
              <span
                className={`hidden lg:inline-block border px-2.5 py-1 rounded-full font-medium ${
                  isOfflineSave
                    ? 'bg-amber-950 text-amber-300 border-amber-600 animate-pulse'
                    : 'bg-emerald-950 text-emerald-400 border-emerald-800'
                }`}
              >
                {saveStatus}
              </span>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-8 flex flex-col relative">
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
              rows={Math.max(25, (content.match(/\n/g) || []).length + 5)}
              style={{
                fontFamily: "var(--font-lora), 'Times New Roman', serif",
                fontSize: editorFontSize,
                lineHeight: getLineHeight(editorFontSize),
              }}
              className="w-full flex-1 min-h-[500px] bg-transparent text-slate-100 focus:outline-none resize-none tracking-wide"
            />
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-slate-500 text-sm py-32">
          Chọn chương để viết
        </div>
      )}
    </section>
  );
}