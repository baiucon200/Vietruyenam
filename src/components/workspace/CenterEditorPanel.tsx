'use client';

import React, { useState, useRef, useEffect } from 'react';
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
  const [barHidden, setBarHidden] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const lastScrollTopRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    lastScrollTopRef.current = 0;
    setBarHidden(false);
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [activeChapter?.id]);

  const handleScroll = () => {
    if (rafIdRef.current !== null) return;
    rafIdRef.current = requestAnimationFrame(() => {
      rafIdRef.current = null;
      const el = scrollContainerRef.current;
      if (!el) return;

      const y = el.scrollTop;
      const lastY = lastScrollTopRef.current;
      const delta = y - lastY;

      if (y <= 64) {
        setBarHidden(false);
      } else if (delta > 8 && y > 64) {
        setBarHidden(true);
      } else if (delta < -8) {
        setBarHidden(false);
      }

      lastScrollTopRef.current = y;
    });
  };

  return (
    <section className="flex-1 min-w-[240px] flex flex-col bg-slate-950 min-h-0 overflow-hidden">
      {activeChapter ? (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div
            className={`grid transition-[grid-template-rows] duration-200 ease-out shrink-0 ${
              barHidden ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'
            }`}
          >
            <div className="overflow-hidden">
              <div className="border-b border-slate-800 px-4 lg:px-6 py-3 flex items-center justify-between gap-3 bg-slate-950/95 backdrop-blur">
                <div className="flex items-center gap-2 w-full min-w-0 text-xs sm:text-sm">
                  <button
                    type="button"
                    onClick={onToggleLeft}
                    className="text-slate-400 hover:text-amber-300 font-medium truncate shrink-0 transition flex items-center gap-1 cursor-pointer"
                    title="Đóng/mở cây thư mục"
                  >
                    <span>📖</span>
                    {seriesTitle ? <span>{seriesTitle} ›</span> : null}
                  </button>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => onChangeTitle(e.target.value)}
                    className="bg-transparent text-sm lg:text-base font-bold text-white focus:outline-none flex-1 min-w-[120px] truncate"
                    title="Tên chương"
                  />
                </div>
              </div>
            </div>
          </div>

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

          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-8 flex flex-col relative"
          >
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