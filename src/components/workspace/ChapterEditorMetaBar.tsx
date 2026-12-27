'use client';

import React, { useEffect, useState } from 'react';

interface AnchorEventItem {
  id: string;
  code?: string | null;
  title: string;
  summary?: string | null;
  orderIndex: number;
}

interface ChapterMetaBarProps {
  seriesId: string;
  chapterId?: string | null;
  chapterMeta?: {
    anchorEventId?: string | null;
    entryType?: string | null;
    perspective?: string | null;
    reliability?: string | null;
  } | null;
  draftText: string;
  getAiHeaders?: () => Record<string, string>;
  onMetaSaved?: (updatedChapter: any) => void;
  onApplySceneBrief?: (briefText: string) => void;
}

interface AuditIssueItem {
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category: 'CODEX' | 'ANCHOR_EVENT' | 'TIMELINE' | 'PERSPECTIVE';
  targetName: string;
  reason: string;
  suggestion: string;
}

interface PlotTwistItem {
  title: string;
  description: string;
  impact: string;
}

export default function ChapterEditorMetaBar({
  seriesId,
  chapterId,
  chapterMeta,
  draftText,
  getAiHeaders,
  onMetaSaved,
  onApplySceneBrief,
}: ChapterMetaBarProps) {
  const [anchors, setAnchors] = useState<AnchorEventItem[]>([]);
  const [selectedAnchorId, setSelectedAnchorId] = useState<string>('');
  const [entryType, setEntryType] = useState<'CANON_CORE' | 'SPINOFF' | 'FAN_ACT' | 'DOSSIER'>('CANON_CORE');
  const [perspective, setPerspective] = useState<'OMNISCIENT' | 'WITNESS' | 'RUMOR' | 'REDACTED'>('OMNISCIENT');
  const [reliability, setReliability] = useState<'CONFIRMED' | 'DISPUTED' | 'UNVERIFIED'>('CONFIRMED');

  const [isSavingMeta, setIsSavingMeta] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ text: string; isError: boolean } | null>(null);

  const [activeAiModal, setActiveAiModal] = useState<'NONE' | 'AUDIT' | 'TWISTS' | 'BRIEF'>('NONE');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [tokenUsageLog, setTokenUsageLog] = useState<string | null>(null);

  const [auditResult, setAuditResult] = useState<{ summary: string; issues: AuditIssueItem[]; cached?: boolean; rateLimitWarning?: string } | null>(null);
  const [twistsResult, setTwistsResult] = useState<{ summary: string; twists: PlotTwistItem[]; cached?: boolean; rateLimitWarning?: string } | null>(null);
  const [briefResult, setBriefResult] = useState<{ metaSuggestion: string; sceneBrief: string; cached?: boolean; rateLimitWarning?: string } | null>(null);

  const isAnchorMissing = !selectedAnchorId;

  const loadAnchors = async () => {
    if (!seriesId) return;
    const res = await fetch(`/api/series/${seriesId}/anchor-events`);
    if (res.ok) {
      const data = await res.json();
      setAnchors(Array.isArray(data) ? data : []);
    }
  };

  useEffect(() => {
    void loadAnchors();
  }, [seriesId]);

  useEffect(() => {
    if (chapterMeta) {
      setSelectedAnchorId(chapterMeta.anchorEventId || '');
      if (chapterMeta.entryType && ['CANON_CORE', 'SPINOFF', 'FAN_ACT', 'DOSSIER'].includes(chapterMeta.entryType)) {
        setEntryType(chapterMeta.entryType as 'CANON_CORE' | 'SPINOFF' | 'FAN_ACT' | 'DOSSIER');
      }
      if (chapterMeta.perspective && ['OMNISCIENT', 'WITNESS', 'RUMOR', 'REDACTED'].includes(chapterMeta.perspective)) {
        setPerspective(chapterMeta.perspective as 'OMNISCIENT' | 'WITNESS' | 'RUMOR' | 'REDACTED');
      }
      if (chapterMeta.reliability && ['CONFIRMED', 'DISPUTED', 'UNVERIFIED'].includes(chapterMeta.reliability)) {
        setReliability(chapterMeta.reliability as 'CONFIRMED' | 'DISPUTED' | 'UNVERIFIED');
      }
    } else {
      setSelectedAnchorId('');
      setEntryType('CANON_CORE');
      setPerspective('OMNISCIENT');
      setReliability('CONFIRMED');
    }
  }, [chapterId, chapterMeta]);
  const handleSaveMeta = async () => {
    if (!chapterId) {
      setSaveMsg({ text: 'Chưa chọn chương.', isError: true });
      return;
    }
    setIsSavingMeta(true);
    setSaveMsg(null);
    try {
      const res = await fetch('/api/chapters', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: chapterId,
          anchorEventId: selectedAnchorId || null,
          entryType,
          perspective,
          reliability,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSaveMsg({ text: data.error || 'Lỗi khi lưu Meta.', isError: true });
        return;
      }
      setSaveMsg({ text: 'Đã lưu Meta!', isError: false });
      if (onMetaSaved) {
        onMetaSaved(data);
      }
      setTimeout(() => setSaveMsg(null), 3000);
    } catch {
      setSaveMsg({ text: 'Lỗi kết nối khi lưu Meta.', isError: true });
    } finally {
      setIsSavingMeta(false);
    }
  };

  const estimateTokens = (text: string) => {
    return Math.round(text.length / 4);
  };

  const handleAuditLore = async (forceRefreshOrEvent: boolean | React.MouseEvent = false) => {
    const forceRefresh = typeof forceRefreshOrEvent === 'boolean' ? forceRefreshOrEvent : false;
    if (!selectedAnchorId) return;
    setIsAiLoading(true);
    setAiError(null);
    setActiveAiModal('AUDIT');
    if (!forceRefresh) {
      setAuditResult(null);
    }
    setTokenUsageLog(null);

    const slicedText = draftText.slice(0, 10000);
    const est = estimateTokens(slicedText);

    try {
      const startTime = Date.now();
      const res = await fetch('/api/ai/audit-lore', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(getAiHeaders ? getAiHeaders() : {}),
        },
        body: JSON.stringify({
          seriesId,
          anchorEventId: selectedAnchorId,
          entryType,
          perspective,
          draftText: slicedText,
          forceRefresh,
        }),
      });
      const data = await res.json().catch(() => ({}));
      const duration = Date.now() - startTime;

      if (!res.ok) {
        setAiError(data.error || 'Lỗi khi đối soát lore.');
        return;
      }

      setAuditResult({
        summary: data.summary || 'Hoàn tất đối soát.',
        issues: Array.isArray(data.issues) ? data.issues : [],
        cached: Boolean(data.cached),
        rateLimitWarning: data.rateLimitWarning,
      });
      setTokenUsageLog(`Action: [Soi mâu thuẫn] | Ước lượng ~${est} tokens | Thời gian: ${duration}ms`);
    } catch (err: any) {
      setAiError(err?.message || 'Lỗi kết nối AI.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handlePlotTwists = async (forceRefreshOrEvent: boolean | React.MouseEvent = false) => {
    const forceRefresh = typeof forceRefreshOrEvent === 'boolean' ? forceRefreshOrEvent : false;
    if (!selectedAnchorId) return;
    setIsAiLoading(true);
    setAiError(null);
    setActiveAiModal('TWISTS');
    if (!forceRefresh) {
      setTwistsResult(null);
    }
    setTokenUsageLog(null);

    const slicedText = draftText.slice(0, 8000);
    const est = estimateTokens(slicedText);

    try {
      const startTime = Date.now();
      const res = await fetch('/api/ai/plot-twists', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(getAiHeaders ? getAiHeaders() : {}),
        },
        body: JSON.stringify({
          seriesId,
          anchorEventId: selectedAnchorId,
          entryType,
          perspective,
          draftText: slicedText,
          forceRefresh,
        }),
      });
      const data = await res.json().catch(() => ({}));
      const duration = Date.now() - startTime;

      if (!res.ok) {
        setAiError(data.error || 'Lỗi khi lấy gợi ý nút thắt.');
        return;
      }

      setTwistsResult({
        summary: data.summary || 'Gợi ý nút thắt thành công.',
        twists: Array.isArray(data.twists) ? data.twists : [],
        cached: Boolean(data.cached),
        rateLimitWarning: data.rateLimitWarning,
      });
      setTokenUsageLog(`Action: [Gợi ý 2-3 nút thắt] | Ước lượng ~${est} tokens | Thời gian: ${duration}ms`);
    } catch (err: any) {
      setAiError(err?.message || 'Lỗi kết nối AI.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSceneBrief = async (forceRefreshOrEvent: boolean | React.MouseEvent = false) => {
    const forceRefresh = typeof forceRefreshOrEvent === 'boolean' ? forceRefreshOrEvent : false;
    if (!selectedAnchorId) return;
    setIsAiLoading(true);
    setAiError(null);
    setActiveAiModal('BRIEF');
    if (!forceRefresh) {
      setBriefResult(null);
    }
    setTokenUsageLog(null);

    const slicedText = draftText.slice(0, 8000);
    const est = estimateTokens(slicedText);

    try {
      const startTime = Date.now();
      const res = await fetch('/api/ai/scene-brief', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(getAiHeaders ? getAiHeaders() : {}),
        },
        body: JSON.stringify({
          seriesId,
          anchorEventId: selectedAnchorId,
          entryType,
          perspective,
          draftText: slicedText,
          forceRefresh,
        }),
      });
      const data = await res.json().catch(() => ({}));
      const duration = Date.now() - startTime;

      if (!res.ok) {
        setAiError(data.error || 'Lỗi khi sinh Scene Brief.');
        return;
      }

      setBriefResult({
        metaSuggestion: data.metaSuggestion || '',
        sceneBrief: data.sceneBrief || '',
        cached: Boolean(data.cached),
        rateLimitWarning: data.rateLimitWarning,
      });
      setTokenUsageLog(`Action: [Tự điền meta / Scene Brief] | Ước lượng ~${est} tokens | Thời gian: ${duration}ms`);
    } catch (err: any) {
      setAiError(err?.message || 'Lỗi kết nối AI.');
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border-b border-slate-800 px-4 py-2.5 shrink-0 space-y-2 text-xs">
      <div className="flex flex-wrap items-center gap-2 justify-between">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <span className="font-bold text-amber-300 flex items-center gap-1">⚓ Meta Bar:</span>
          <select
            value={entryType}
            onChange={(e) => {
              const val = e.target.value;
              if (['CANON_CORE', 'SPINOFF', 'FAN_ACT', 'DOSSIER'].includes(val)) {
                setEntryType(val as 'CANON_CORE' | 'SPINOFF' | 'FAN_ACT' | 'DOSSIER');
              }
            }}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 text-xs focus:outline-none focus:border-amber-500"
          >
            <option value="CANON_CORE">CANON_CORE</option>
            <option value="SPINOFF">SPINOFF</option>
            <option value="FAN_ACT">FAN_ACT</option>
            <option value="DOSSIER">DOSSIER</option>
          </select>

          <select
            value={selectedAnchorId}
            onChange={(e) => setSelectedAnchorId(e.target.value)}
            className={`bg-slate-950 border rounded-lg px-2 py-1 text-xs focus:outline-none ${
              !selectedAnchorId ? 'border-amber-500/80 text-amber-300' : 'border-slate-700 text-slate-200'
            }`}
          >
            <option value="">-- Chọn Mốc Neo (Bắt buộc) --</option>
            {anchors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.code ? `[${a.code}] ` : ''}{a.title}
              </option>
            ))}
          </select>

          <select
            value={perspective}
            onChange={(e) => {
              const val = e.target.value;
              if (['OMNISCIENT', 'WITNESS', 'RUMOR', 'REDACTED'].includes(val)) {
                setPerspective(val as 'OMNISCIENT' | 'WITNESS' | 'RUMOR' | 'REDACTED');
              }
            }}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 text-xs focus:outline-none focus:border-amber-500"
          >
            <option value="OMNISCIENT">Toàn tri</option>
            <option value="WITNESS">Nhân chứng</option>
            <option value="RUMOR">Tin đồn</option>
            <option value="REDACTED">Đã biên tập</option>
          </select>

          <select
            value={reliability}
            onChange={(e) => {
              const val = e.target.value;
              if (['CONFIRMED', 'DISPUTED', 'UNVERIFIED'].includes(val)) {
                setReliability(val as 'CONFIRMED' | 'DISPUTED' | 'UNVERIFIED');
              }
            }}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 text-xs focus:outline-none focus:border-amber-500"
          >
            <option value="CONFIRMED">Xác thực</option>
            <option value="DISPUTED">Tranh cãi</option>
            <option value="UNVERIFIED">Chưa kiểm chứng</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSaveMeta}
            disabled={isSavingMeta}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-3 py-1 rounded-lg font-medium transition shadow"
          >
            {isSavingMeta ? 'Đang lưu...' : '💾 Lưu Meta'}
          </button>
          {saveMsg && (
            <span className={saveMsg.isError ? 'text-rose-400 font-medium' : 'text-emerald-400 font-medium'}>
              {saveMsg.text}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/80">
        <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Biên tập viên AI:</span>

        <button
          type="button"
          disabled={isAnchorMissing}
          onClick={handleAuditLore}
          className={`px-3 py-1 rounded-lg font-medium transition flex items-center gap-1.5 shadow ${
            isAnchorMissing
              ? 'bg-slate-800/50 text-slate-500 border border-slate-800 cursor-not-allowed'
              : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40'
          }`}
          title={isAnchorMissing ? 'Chọn mốc neo trước' : 'Soi mâu thuẫn'}
        >
          🔍 [Soi mâu thuẫn]
        </button>

        <button
          type="button"
          disabled={isAnchorMissing}
          onClick={handlePlotTwists}
          className={`px-3 py-1 rounded-lg font-medium transition flex items-center gap-1.5 shadow ${
            isAnchorMissing
              ? 'bg-slate-800/50 text-slate-500 border border-slate-800 cursor-not-allowed'
              : 'bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40'
          }`}
          title={isAnchorMissing ? 'Chọn mốc neo trước' : 'Gợi ý nút thắt'}
        >
          ⚡ [Gợi ý 2-3 nút thắt]
        </button>

        <button
          type="button"
          disabled={isAnchorMissing}
          onClick={handleSceneBrief}
          className={`px-3 py-1 rounded-lg font-medium transition flex items-center gap-1.5 shadow ${
            isAnchorMissing
              ? 'bg-slate-800/50 text-slate-500 border border-slate-800 cursor-not-allowed'
              : 'bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40'
          }`}
          title={isAnchorMissing ? 'Chọn mốc neo trước' : 'Scene Brief'}
        >
          📋 [Tự điền meta / Scene Brief]
        </button>

        {isAnchorMissing && (
          <span className="text-[11px] text-amber-400 font-medium animate-pulse ml-1">
            ⚠️ Chọn mốc neo (Anchor Event) trước để bật 3 nút AI.
          </span>
        )}
      </div>
      {activeAiModal !== 'NONE' && (
        <div className="mt-2 p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2 text-xs relative">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-bold text-amber-300">
              {activeAiModal === 'AUDIT' && '🔍 Kết quả Soi mâu thuẫn Lore (blocking: false)'}
              {activeAiModal === 'TWISTS' && '⚡ Gợi ý 2-3 Nút thắt cốt truyện'}
              {activeAiModal === 'BRIEF' && '📋 Gợi ý Meta & Scene Brief tĩnh'}
            </span>
            <button
              type="button"
              onClick={() => setActiveAiModal('NONE')}
              className="text-slate-400 hover:text-white px-2 py-0.5 rounded bg-slate-800"
            >
              ✕ Đóng
            </button>
          </div>

          {isAiLoading && (
            <div className="py-4 text-center text-amber-300 animate-pulse">
              ⏳ AI đang phân tích theo mốc neo...
            </div>
          )}

          {aiError && (
            <div className="p-2 bg-rose-950/50 border border-rose-800 text-rose-300 rounded">
              {aiError}
            </div>
          )}

          {!isAiLoading && !aiError && activeAiModal === 'AUDIT' && auditResult && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                {auditResult.cached && (
                  <span className="text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded">
                    Từ cache · không tốn token mới
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleAuditLore(true)}
                  disabled={isAiLoading}
                  className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-0.5 rounded border border-slate-700 transition"
                >
                  🔄 Làm mới
                </button>
              </div>

              {auditResult.rateLimitWarning && (
                <div className="p-2 bg-amber-900/30 border border-amber-600/40 text-amber-200 rounded text-[11px]">
                  ⚠️ {auditResult.rateLimitWarning}
                </div>
              )}

              <div className="p-2.5 bg-amber-950/30 border border-amber-500/40 rounded-lg text-amber-200">
                <span className="font-semibold block mb-0.5">Tóm tắt:</span>
                <p className="text-slate-300">{auditResult.summary}</p>
              </div>
              <div className="space-y-1.5 max-h-56 overflow-y-auto">
                {auditResult.issues.length === 0 ? (
                  <p className="text-emerald-400 italic">Không có mâu thuẫn nào phát hiện.</p>
                ) : (
                  auditResult.issues.map((iss, i) => (
                    <div key={i} className="p-2 bg-slate-900 border border-slate-800 rounded">
                      <span className="text-amber-300 font-bold">[{iss.category}] {iss.targetName}</span> ({iss.severity}): {iss.reason}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {!isAiLoading && !aiError && activeAiModal === 'TWISTS' && twistsResult && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                {twistsResult.cached && (
                  <span className="text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded">
                    Từ cache · không tốn token mới
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handlePlotTwists(true)}
                  disabled={isAiLoading}
                  className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-0.5 rounded border border-slate-700 transition"
                >
                  🔄 Làm mới
                </button>
              </div>

              {twistsResult.rateLimitWarning && (
                <div className="p-2 bg-amber-900/30 border border-amber-600/40 text-amber-200 rounded text-[11px]">
                  ⚠️ {twistsResult.rateLimitWarning}
                </div>
              )}

              <p className="text-slate-300 italic">{twistsResult.summary}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-56 overflow-y-auto">
                {twistsResult.twists.map((t, i) => (
                  <div key={i} className="p-2.5 bg-slate-900 border border-slate-800 rounded flex flex-col justify-between space-y-1">
                    <div>
                      <span className="font-bold text-indigo-300">Nút thắt #{i + 1}: {t.title}</span>
                      <p className="text-slate-300 mt-1">{t.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(`[Nút thắt: ${t.title}]\n${t.description}`);
                        alert('Đã sao chép nút thắt!');
                      }}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white px-2 py-1 rounded text-[11px] self-start"
                    >
                      📋 Sao chép
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isAiLoading && !aiError && activeAiModal === 'BRIEF' && briefResult && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              <div className="flex items-center justify-between">
                {briefResult.cached && (
                  <span className="text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded">
                    Từ cache · không tốn token mới
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleSceneBrief(true)}
                  disabled={isAiLoading}
                  className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-0.5 rounded border border-slate-700 transition"
                >
                  🔄 Làm mới
                </button>
              </div>

              {briefResult.rateLimitWarning && (
                <div className="p-2 bg-amber-900/30 border border-amber-600/40 text-amber-200 rounded text-[11px]">
                  ⚠️ {briefResult.rateLimitWarning}
                </div>
              )}

              <div className="p-2 bg-sky-950/30 border border-sky-500/40 rounded">
                <span className="font-semibold text-sky-300 block">💡 Gợi ý Meta:</span>
                <p className="text-slate-300">{briefResult.metaSuggestion}</p>
              </div>
              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded space-y-2">
                <span className="font-bold text-amber-300 block">📄 Scene Brief Tĩnh:</span>
                <pre className="text-slate-300 whitespace-pre-wrap font-sans text-xs bg-slate-950 p-2 rounded">
                  {briefResult.sceneBrief}
                </pre>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (onApplySceneBrief) {
                        onApplySceneBrief(`\n\n${briefResult.sceneBrief}\n`);
                        alert('Đã áp dụng Scene Brief vào cuối bài!');
                        setActiveAiModal('NONE');
                      }
                    }}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded"
                  >
                    ✔️ Áp dụng vào cuối bài
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveAiModal('NONE')}
                    className="bg-slate-800 text-slate-300 px-3 py-1 rounded"
                  >
                    ✕ Đóng
                  </button>
                </div>
              </div>
            </div>
          )}

          {tokenUsageLog && (
            <div className="pt-1.5 border-t border-slate-800 text-[10px] text-slate-400">
              {tokenUsageLog}
            </div>
          )}
        </div>
      )}
    </div>
  );
}



