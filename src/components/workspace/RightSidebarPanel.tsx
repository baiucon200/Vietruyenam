'use client';

import React, { useEffect, useState, useMemo } from 'react';
import AnchorAuditBox from '@/components/workspace/AnchorAuditBox';
import ConsistencyCheckPanel from '@/components/workspace/ConsistencyCheckPanel';
import CodexTimelineBox from '@/components/workspace/CodexTimelineBox';
import AnchorTimelineView from '@/components/workspace/AnchorTimelineView';

export type RightTabKey = 'codex' | 'summary' | 'continue' | 'comic' | 'plot-threads' | 'timeline';

export interface RightSidebarPanelProps {
  seriesId: string;
  series: any;
  activeChapter: any;
  content: string;
  isRightOpen: boolean;
  onCloseRight: () => void;
  rightTab: RightTabKey;
  onChangeRightTab: (tab: RightTabKey) => void;

  // Summary
  chapterSummary: string;
  onChangeChapterSummary: (val: string) => void;
  isAiLoading: boolean;
  onAiSummarizeChapter: () => void;
  onSaveSummary: () => void;
  summaryScrollRef: React.RefObject<HTMLTextAreaElement | null>;

  // Continue / Plot-threads
  aiInstruction: string;
  onChangeAiInstruction: (val: string) => void;
  aiContinueResult: string;
  isAiContinueLoading: boolean;
  onAiContinue: () => void;
  onInsertAiContent: () => void;
  continueScrollRef: React.RefObject<HTMLDivElement | null>;

  // Comic
  comicScriptResult: string;
  isComicLoading: boolean;
  onGenerateComicScript: () => void;
  comicScrollRef: React.RefObject<HTMLDivElement | null>;

  // AI & Anchor/Consistency
  apiKey: string;
  getAiHeaders: () => Record<string, string>;
  onOpenAiModal: () => void;
  onChapterMetaSaved: (updated: any) => void;
  onTrackStat: (payload: { wordsAdded?: number; uploadCountDelta?: number; aiUsageDelta?: number }) => Promise<void> | void;
  onReloadSeries: () => void;

  // Codex form & list
  editingCodexId: string | null;
  onCancelEditCodex: () => void;
  cCat: string;
  onChangeCCat: (val: string) => void;
  cName: string;
  onChangeCName: (val: string) => void;
  cAliases: string;
  onChangeCAliases: (val: string) => void;
  cDesc: string;
  onChangeCDesc: (val: string) => void;
  cPronouns: string;
  onChangeCPronouns: (val: string) => void;
  cStatus: string;
  onChangeCStatus: (val: string) => void;
  cAvatarUrl: string;
  onChangeCAvatarUrl: (val: string) => void;
  isUploadingAvatar: boolean;
  codexAvatarInputRef: React.RefObject<HTMLInputElement | null>;
  onAvatarUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSaveCodex: (e: React.FormEvent) => void;
  onEditCodex: (entry: any) => void;
  onDeleteCodex: (id: string) => Promise<void> | void;

  // Backlinks & timeline
  seriesChaptersList: any[];
  codexBacklinksMap: Map<string, Array<{ bookTitle: string; chapter: any; snippet: string }>>;
  onOpenCodexBacklinks: (payload: { entry: any; links: any[] }) => void;
  onSelectChapter: (ch: any) => void;
  anchorEvents?: any[];

  // Rate limit / quota props
  aiRateWarning?: boolean;
  aiQuotaError?: string | null;
  onClearAiQuotaError?: () => void;

  // Codex spoiler level update
  onCodexUpdated?: (updatedEntry: any) => void;
  onRefreshCodex?: () => void;
}

export default function RightSidebarPanel(props: RightSidebarPanelProps) {
  const {
    seriesId,
    series,
    activeChapter,
    content,
    isRightOpen,
    onCloseRight,
    rightTab,
    onChangeRightTab,
    chapterSummary,
    onChangeChapterSummary,
    isAiLoading,
    onAiSummarizeChapter,
    onSaveSummary,
    summaryScrollRef,
    aiInstruction,
    onChangeAiInstruction,
    aiContinueResult,
    isAiContinueLoading,
    onAiContinue,
    onInsertAiContent,
    continueScrollRef,
    comicScriptResult,
    isComicLoading,
    onGenerateComicScript,
    comicScrollRef,
    apiKey,
    getAiHeaders,
    onOpenAiModal,
    onChapterMetaSaved,
    onTrackStat,
    onReloadSeries,
    editingCodexId,
    onCancelEditCodex,
    cCat,
    onChangeCCat,
    cName,
    onChangeCName,
    cAliases,
    onChangeCAliases,
    cDesc,
    onChangeCDesc,
    cPronouns,
    onChangeCPronouns,
    cStatus,
    onChangeCStatus,
    cAvatarUrl,
    onChangeCAvatarUrl,
    isUploadingAvatar,
    codexAvatarInputRef,
    onAvatarUpload,
    onSaveCodex,
    onEditCodex,
    onDeleteCodex,
    seriesChaptersList,
    codexBacklinksMap,
    onOpenCodexBacklinks,
    onSelectChapter,
    anchorEvents = [],
    aiRateWarning,
    aiQuotaError,
    onClearAiQuotaError,
    onCodexUpdated,
    onRefreshCodex,
  } = props;

  const [savingSpoilerId, setSavingSpoilerId] = useState<string | null>(null);

  const handleSpoilerLevelChange = async (entry: any, nextLevel: string) => {
    const prevLevel = entry.spoilerLevel || 'AUTHOR_ONLY';
    if (prevLevel === nextLevel) return;

    setSavingSpoilerId(entry.id);
    // Optimistic update if series/codex entries are mutable or via callback
    try {
      const res = await fetch('/api/codex', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: entry.id, spoilerLevel: nextLevel }),
      });
      if (!res.ok) {
        throw new Error('Failed to update spoilerLevel');
      }
      const updated = await res.json();
      if (onCodexUpdated) {
        onCodexUpdated(updated);
      }
      if (onRefreshCodex) {
        onRefreshCodex();
      }
    } catch (err) {
      console.error(err);
      alert('Không thể cập nhật spoiler level!');
    } finally {
      setSavingSpoilerId(null);
    }
  };

  const codexEntries = series?.codexEntries || series?.codex || [];

  return (
    <>
      {isRightOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={onCloseRight}
        />
      )}

      <aside
        className={`
          ${
            isRightOpen
              ? 'fixed md:relative inset-y-0 right-0 z-50 w-72 sm:w-80 md:w-60 lg:w-[30%] shadow-2xl md:shadow-none translate-x-0'
              : 'w-0 overflow-hidden p-0 border-0 translate-x-full md:translate-x-0'
          }
          transition-all duration-200 bg-slate-900/95 md:bg-slate-900/60 border-l border-slate-800 flex flex-col overflow-hidden
        `}
      >
        <div className="flex border-b border-slate-800 bg-slate-950 shrink-0 items-center justify-between px-2 relative">
          <div className="flex flex-1 min-w-0">
            <button
              type="button"
              onClick={() => onChangeRightTab('summary')}
              className={`flex-1 py-3 text-[11px] font-semibold text-center truncate px-1 ${
                rightTab === 'summary'
                  ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-900'
                  : 'text-slate-400'
              }`}
            >
              📑 Tóm Tắt
            </button>
            <button
              type="button"
              onClick={() => onChangeRightTab('continue')}
              className={`flex-1 py-3 text-[11px] font-semibold text-center truncate px-1 ${
                rightTab === 'continue'
                  ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-900'
                  : 'text-slate-400'
              }`}
            >
              ✍️ Viết tiếp
            </button>
            <button
              type="button"
              onClick={() => onChangeRightTab('codex')}
              className={`flex-1 py-3 text-[11px] font-semibold text-center truncate px-1 ${
                rightTab === 'codex'
                  ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-900'
                  : 'text-slate-400'
              }`}
            >
              📜 Codex ({codexEntries.length})
            </button>
            <button
              type="button"
              onClick={() => onChangeRightTab('plot-threads')}
              className={`flex-1 py-3 text-[11px] font-semibold text-center truncate px-1 ${
                rightTab === 'plot-threads'
                  ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-900'
                  : 'text-slate-400'
              }`}
            >
              🪡 Sổ Nợ
            </button>
            <button
              type="button"
              onClick={() => onChangeRightTab('timeline')}
              className={`flex-1 py-3 text-[11px] font-semibold text-center truncate px-1 ${
                rightTab === 'timeline'
                  ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-900'
                  : 'text-slate-400'
              }`}
            >
              ⏱️ Dòng thời gian
            </button>

            {/* Menu ⋮ chứa Truyện tranh và các tab phụ */}
            <div className="relative flex items-center">
              <button
                type="button"
                onClick={() => {
                  const menuEl = document.getElementById('right-sidebar-overflow-menu');
                  if (menuEl) menuEl.classList.toggle('hidden');
                }}
                className={`px-2 py-3 text-sm font-bold transition-colors ${
                  ['comic'].includes(rightTab)
                    ? 'text-amber-400 bg-slate-900'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Thêm tab"
              >
                ⋮
              </button>
              <div
                id="right-sidebar-overflow-menu"
                className="absolute right-0 top-full mt-1 w-44 bg-slate-900 border border-slate-700 rounded-lg shadow-xl z-50 hidden py-1"
              >
                <button
                  type="button"
                  onClick={() => {
                    onChangeRightTab('comic');
                    document.getElementById('right-sidebar-overflow-menu')?.classList.add('hidden');
                  }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-slate-800 ${
                    rightTab === 'comic' ? 'text-amber-400 font-semibold bg-slate-800/50' : 'text-slate-300'
                  }`}
                >
                  <span>🎨 Truyện tranh</span>
                </button>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseRight}
            className="text-slate-400 hover:text-white px-2.5 py-1 text-sm font-bold shrink-0 ml-1"
            title="Đóng cột phải"
          >
            &times;
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {aiRateWarning && !aiQuotaError && (
            <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs px-3 py-2 rounded-xl flex items-center justify-between gap-2">
              <span className="truncate">⚠️ Cảnh báo: Đã dùng ~80% hạn mức AI hôm nay.</span>
            </div>
          )}

          {aiQuotaError && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs p-3 rounded-xl space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold">🚫 Lỗi Quota AI (429): {aiQuotaError}</span>
                {onClearAiQuotaError && (
                  <button onClick={onClearAiQuotaError} className="text-rose-400 hover:text-white font-bold">&times;</button>
                )}
              </div>
              <div>
                <a href="/upgrade" className="inline-block bg-rose-500 hover:bg-rose-400 text-white font-bold px-3 py-1 rounded-lg transition shadow">
                  Nâng cấp Pro / Mua thêm Quota &rarr;
                </a>
              </div>
            </div>
          )}

          {rightTab === 'summary' ? (
            activeChapter ? (
              <div className="space-y-3 bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow">
                <div className="flex justify-between items-center gap-2">
                  <h3 className="text-sm font-bold text-white truncate">
                    Tóm Tắt: {activeChapter.title}
                  </h3>
                  <button
                    type="button"
                    onClick={onAiSummarizeChapter}
                    disabled={isAiLoading}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 shadow disabled:opacity-50 shrink-0"
                  >
                    {isAiLoading ? '🤖 Đang tóm tắt...' : '✨ AI Tóm tắt chương này'}
                  </button>
                </div>
                <textarea
                  ref={summaryScrollRef}
                  value={chapterSummary}
                  onChange={(e) => onChangeChapterSummary(e.target.value)}
                  rows={6}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
                />
                <button
                  type="button"
                  onClick={onSaveSummary}
                  disabled={isAiLoading}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold py-2 rounded-xl text-xs transition disabled:opacity-50"
                >
                  💾 Lưu Tóm Tắt
                </button>
              </div>
            ) : (
              <div className="text-center py-10 text-slate-500 text-xs">Chưa chọn chương</div>
            )
          ) : rightTab === 'plot-threads' || rightTab === 'continue' ? (
            activeChapter ? (
              <div className="space-y-4 bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  ✍️ AI Viết tiếp mạch truyện
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  AI sẽ tự động đọc 800 chữ cuối chương, tóm tắt các tập trước, các chương trước và lọc thông tin Codex để viết tiếp mạch văn liền mạch.
                </p>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Gợi ý cảnh tiếp theo (tùy chọn)
                  </label>
                  <input
                    type="text"
                    placeholder="Ví dụ: Nhân vật A rút kiếm đối đầu với kẻ thù..."
                    value={aiInstruction}
                    onChange={(e) => onChangeAiInstruction(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={onAiContinue}
                  disabled={isAiContinueLoading}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl text-xs transition shadow flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isAiContinueLoading ? '🤖 AI đang viết tiếp...' : '✨ Viết tiếp mạch truyện'}
                </button>

                {aiContinueResult && (
                  <div className="space-y-3 pt-3 border-t border-slate-800">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-amber-400">📖 Đoạn AI vừa viết:</span>
                      <span className="text-[10px] text-slate-400">
                        {aiContinueResult.trim().split(/\s+/).filter(Boolean).length} từ
                      </span>
                    </div>
                    <div
                      ref={continueScrollRef}
                      className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 font-serif leading-relaxed max-h-60 overflow-y-auto whitespace-pre-wrap"
                    >
                      {aiContinueResult}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={onInsertAiContent}
                        disabled={isAiContinueLoading}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-xl text-xs transition shadow disabled:opacity-50"
                      >
                        📥 Chèn vào bản thảo
                      </button>
                      <button
                        type="button"
                        onClick={onAiContinue}
                        disabled={isAiContinueLoading}
                        className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-2 rounded-xl text-xs transition border border-slate-700 disabled:opacity-50"
                      >
                        🔄 Viết lại
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-10 text-slate-500 text-xs">Chưa chọn chương</div>
            )
          ) : rightTab === 'comic' ? (
            activeChapter ? (
              <div className="space-y-4 bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  🎨 Chuyển cảnh sang Truyện tranh
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  AI sẽ chuyển đoạn văn đang bôi đen trong khung soạn thảo (hoặc đoạn cuối/toàn bộ chương nếu không bôi đen) thành danh sách phân cảnh truyện tranh chi tiết.
                </p>
                <button
                  type="button"
                  onClick={onGenerateComicScript}
                  disabled={isComicLoading}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl text-xs transition shadow flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isComicLoading ? '🤖 AI đang tạo phân cảnh...' : '✨ Tạo phân cảnh truyện tranh'}
                </button>

                {comicScriptResult && (
                  <div className="space-y-3 pt-3 border-t border-slate-800">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-amber-400">📖 Phân cảnh truyện tranh:</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(comicScriptResult);
                          alert('Đã sao chép kịch bản truyện tranh vào clipboard!');
                        }}
                        disabled={isComicLoading}
                        className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-2 py-1 rounded font-medium disabled:opacity-50"
                      >
                        📋 Sao chép
                      </button>
                    </div>
                    <div
                      ref={comicScrollRef}
                      className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 font-serif leading-relaxed max-h-80 overflow-y-auto whitespace-pre-wrap"
                    >
                      {comicScriptResult}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-10 text-slate-500 text-xs">Chưa chọn chương</div>
            )
          ) : rightTab === 'timeline' ? (
            <div className="space-y-4">
              <AnchorTimelineView
                series={series}
                anchorEvents={anchorEvents}
                seriesId={seriesId || series?.id}
                activeChapterId={activeChapter?.id}
                onSelectChapter={(chId: string) => {
                  const ch = seriesChaptersList.find(c => c.id === chId) || { id: chId };
                  onSelectChapter(ch);
                  onCloseRight();
                }}
                onReloadSeries={onReloadSeries}
              />
            </div>
          ) : (
            <div className="space-y-4">
              {series?.id && (
                <AnchorAuditBox
                  seriesId={series.id}
                  chapterId={activeChapter?.id}
                  chapterMeta={activeChapter}
                  draftText={activeChapter?.content || content || ''}
                  getAiHeaders={getAiHeaders}
                  onMetaSaved={onChapterMetaSaved}
                />
              )}

              <ConsistencyCheckPanel
                seriesId={seriesId || series?.id || ''}
                activeChapter={activeChapter}
                content={content}
                chapterSummary={chapterSummary}
                seriesCodex={codexEntries}
                apiKey={apiKey}
                setIsAiModalOpen={onOpenAiModal}
                trackStat={onTrackStat}
                loadSeries={() => Promise.resolve(onReloadSeries())}
              />

              <form
                onSubmit={onSaveCodex}
                className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3"
              >
                <h3 className="text-xs font-bold text-white uppercase flex justify-between">
                  <span>{editingCodexId ? 'Sửa Codex' : 'Thêm Codex'}</span>
                  {editingCodexId && (
                    <button
                      type="button"
                      onClick={onCancelEditCodex}
                      className="text-[10px] text-slate-400 underline"
                    >
                      Hủy
                    </button>
                  )}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={cCat}
                    onChange={(e) => onChangeCCat(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded-xl px-2 py-1.5 text-xs text-white"
                  >
                    <option value="CHARACTER">Nhân vật</option>
                    <option value="LOCATION">Địa điểm</option>
                    <option value="ITEM">Vật phẩm</option>
                    <option value="RULE">Quy tắc</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Tên *"
                    value={cName}
                    onChange={(e) => onChangeCName(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded-xl px-2 py-1.5 text-xs text-white"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Bí danh (Aliases)"
                  value={cAliases}
                  onChange={(e) => onChangeCAliases(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
                />
                <textarea
                  placeholder="Mô tả..."
                  value={cDesc}
                  onChange={(e) => onChangeCDesc(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white resize-none"
                />
                <input
                  type="text"
                  placeholder="Quy tắc xưng hô (Pronouns Rule)"
                  value={cPronouns}
                  onChange={(e) => onChangeCPronouns(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="Trạng thái hiện tại (Status Note)"
                  value={cStatus}
                  onChange={(e) => onChangeCStatus(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
                />

                <div className="space-y-1.5 pt-1">
                  <label className="text-[11px] font-semibold text-slate-300">
                    Ảnh đại diện (Avatar, &lt;= 2MB)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      ref={codexAvatarInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={onAvatarUpload}
                    />
                    <button
                      type="button"
                      onClick={() => codexAvatarInputRef.current?.click()}
                      disabled={isUploadingAvatar}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-xl text-xs font-medium transition disabled:opacity-50"
                    >
                      {isUploadingAvatar ? '⏳ Đang tải ảnh...' : '📷 Chọn ảnh đại diện'}
                    </button>
                    {cAvatarUrl && (
                      <div className="flex items-center gap-2">
                        <img
                          src={cAvatarUrl}
                          alt="Avatar preview"
                          className="w-8 h-8 rounded-full object-cover border border-slate-700"
                        />
                        <button
                          type="button"
                          onClick={() => onChangeCAvatarUrl('')}
                          className="text-[10px] text-red-400 hover:underline"
                        >
                          Xóa
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-amber-500 text-slate-950 font-semibold py-2 rounded-xl text-xs"
                >
                  {editingCodexId ? 'Cập Nhật' : 'Thêm Vào Sổ Tay'}
                </button>
              </form>

              <div className="space-y-3">
                {codexEntries.map((c: any) => {
                  const links = codexBacklinksMap.get(c.id) || [];
                  return (
                    <div
                      key={c.id}
                      className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-2"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] uppercase font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full">
                          {c.category}
                        </span>
                        <div className="flex items-center gap-2">
                          <select
                            value={c.spoilerLevel || 'AUTHOR_ONLY'}
                            onChange={(e) => handleSpoilerLevelChange(c, e.target.value)}
                            disabled={savingSpoilerId === c.id}
                            className="bg-slate-900 border border-slate-700 text-slate-200 text-[10px] rounded px-1.5 py-0.5 focus:outline-none focus:border-amber-500 disabled:opacity-50"
                            title="Chọn mức độ spoiler"
                          >
                            <option value="AUTHOR_ONLY">AUTHOR_ONLY</option>
                            <option value="FORESHADOW">FORESHADOW</option>
                            <option value="REVEALED">REVEALED</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => onEditCodex(c)}
                            className="text-[10px] text-slate-400"
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCodex(c.id)}
                            className="text-[10px] text-red-400"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {c.avatarUrl && (
                          <img
                            src={c.avatarUrl}
                            alt={c.name}
                            className="w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0 shadow"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-bold text-white truncate">
                            {c.name}{' '}
                            {c.aliases && (
                              <span className="text-amber-400/80 font-normal text-xs">
                                ({c.aliases})
                              </span>
                            )}
                          </h4>
                        </div>
                      </div>
                      {c.description && (
                        <p className="text-xs text-slate-300 line-clamp-3">{c.description}</p>
                      )}
                      {(c.pronounsRule || c.statusNote) && (
                        <div className="text-[11px] text-slate-400 space-y-0.5 pt-1 border-t border-slate-800">
                          {c.pronounsRule && (
                            <div>
                              💬 Xưng hô:{' '}
                              <span className="text-slate-300">{c.pronounsRule}</span>
                            </div>
                          )}
                          {c.statusNote && (
                            <div>
                              📌 Trạng thái:{' '}
                              <span className="text-slate-300">{c.statusNote}</span>
                            </div>
                          )}
                        </div>
                      )}

                      <CodexTimelineBox
                        codexEntryId={c.id}
                        seriesChapters={seriesChaptersList}
                      />

                      <div className="pt-2 mt-2 border-t border-slate-800/80">
                        <button
                          type="button"
                          onClick={() => onOpenCodexBacklinks({ entry: c, links })}
                          className="w-full text-left bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-xl p-2 transition flex items-center justify-between text-xs group"
                        >
                          <span className="font-semibold text-amber-400/90 group-hover:text-amber-300 flex items-center gap-1.5">
                            🔗 Xuất hiện trong bản thảo ({links.length} chương)
                          </span>
                          <span className="text-[10px] text-slate-400 group-hover:underline">
                            Xem tất cả &rarr;
                          </span>
                        </button>
                        {links.length > 0 && (
                          <div className="mt-2 space-y-1.5 max-h-36 overflow-y-auto pr-1">
                            {links.slice(0, 3).map((l, idx) => (
                              <div
                                key={idx}
                                onClick={() => {
                                  onSelectChapter(l.chapter);
                                  onCloseRight();
                                }}
                                className="bg-slate-900 hover:bg-slate-855 border border-slate-800 hover:border-amber-500/30 rounded-lg p-2 text-xs cursor-pointer transition space-y-0.5"
                                title="Bấm để chuyển tới chương này"
                              >
                                <div className="text-[10px] font-bold text-amber-400/90 truncate">
                                  {l.bookTitle} &rsaquo; {l.chapter.title}
                                </div>
                                <p className="text-[11px] text-slate-300 italic line-clamp-1">
                                  &ldquo;{l.snippet}&rdquo;
                                </p>
                              </div>
                            ))}
                            {links.length > 3 && (
                              <button
                                type="button"
                                onClick={() => onOpenCodexBacklinks({ entry: c, links })}
                                className="w-full text-center text-[10px] text-slate-400 hover:text-amber-400 py-1"
                              >
                                + Xem thêm {links.length - 3} chương khác...
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}