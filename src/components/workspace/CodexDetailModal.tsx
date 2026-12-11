'use client';

export interface BacklinkItem {
  bookTitle: string;
  chapter: any;
  snippet: string;
  matchCount: number;
}

export interface CodexEntry {
  id: string;
  category: string;
  name: string;
  aliases?: string;
  description?: string;
  pronounsRule?: string;
  statusNote?: string;
  avatarUrl?: string;
  anomalyCode?: string;
  trueNature?: string;
  publicClues?: string;
  consequenceRule?: string;
  anchorChapters?: string;
  spoilerLevel?: string;
}

export interface CodexDetailData {
  entry: CodexEntry;
  links: BacklinkItem[];
}

interface CodexDetailModalProps {
  selectedCodex: CodexDetailData | null;
  onClose: () => void;
  onSelectChapter: (chapter: any) => void;
}

export default function CodexDetailModal({
  selectedCodex,
  onClose,
  onSelectChapter,
}: CodexDetailModalProps) {
  if (!selectedCodex) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <div>
            <span className="text-[10px] uppercase font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full">
              {selectedCodex.entry.category}
            </span>
            <h2 className="text-base font-bold text-white mt-1 flex items-center gap-2">
              🔗 Tất cả Backlinks của &ldquo;{selectedCodex.entry.name}&rdquo; ({selectedCodex.links.length} chương)
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-sm font-bold px-2 py-1 rounded-lg bg-slate-800"
          >
            ✕
          </button>
        </div>

        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
          {selectedCodex.links.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">
              Thực thể này chưa xuất hiện trong chương nào của bản thảo.
            </div>
          ) : (
            selectedCodex.links.map((l: BacklinkItem, idx: number) => (
              <div
                key={idx}
                onClick={() => {
                  onSelectChapter(l.chapter);
                  onClose();
                }}
                className="bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/40 rounded-xl p-3 cursor-pointer transition space-y-1"
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-amber-400">
                    {l.bookTitle} &rsaquo; {l.chapter.title}
                  </span>
                  <span className="text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded">
                    {l.matchCount} lần nhắc tới
                  </span>
                </div>
                <p className="text-xs text-slate-300 italic">
                  &ldquo;{l.snippet}&rdquo;
                </p>
              </div>
            ))
          )}
        </div>

        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-4 py-2 rounded-xl text-xs transition"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
