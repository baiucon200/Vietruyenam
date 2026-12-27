'use client';

import React, { useEffect, useState } from 'react';

interface AnchorEventItem {
  id: string;
  code?: string | null;
  title: string;
  summary?: string | null;
  orderIndex: number;
}

interface AuditIssueItem {
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category: 'CODEX' | 'ANCHOR_EVENT' | 'TIMELINE' | 'PERSPECTIVE';
  targetName: string;
  reason: string;
  suggestion: string;
}

interface AnchorAuditBoxProps {
  seriesId: string;
  draftText: string;
  getAiHeaders?: () => Record<string, string>;
  chapterId?: string | null;
  chapterMeta?: {
    anchorEventId?: string | null;
    entryType?: string | null;
    perspective?: string | null;
    reliability?: string | null;
  } | null;
  onMetaSaved?: (updatedChapter: any) => void;
}

export default function AnchorAuditBox({
  seriesId,
  draftText,
  getAiHeaders,
  chapterId,
  chapterMeta,
  onMetaSaved,
}: AnchorAuditBoxProps) {
  const [anchors, setAnchors] = useState<AnchorEventItem[]>([]);
  const [selectedAnchorId, setSelectedAnchorId] = useState<string>('');
  const [newTitle, setNewTitle] = useState('');
  const [newCode, setNewCode] = useState('');
  const [entryType, setEntryType] = useState<'CANON_CORE' | 'SPINOFF' | 'FAN_ACT' | 'DOSSIER'>('CANON_CORE');
  const [perspective, setPerspective] = useState<'OMNISCIENT' | 'WITNESS' | 'RUMOR' | 'REDACTED'>('OMNISCIENT');
  const [reliability, setReliability] = useState<'CONFIRMED' | 'DISPUTED' | 'UNVERIFIED'>('CONFIRMED');
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingMeta, setIsSavingMeta] = useState(false);
  const [metaMsg, setMetaMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [report, setReport] = useState<{ summary: string; issues: any[]; cached?: boolean; rateLimitWarning?: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
    setMetaMsg(null);
  }, [chapterId, chapterMeta]);

  const handleCreateAnchor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setErrorMsg(null);
    const res = await fetch(`/api/series/${seriesId}/anchor-events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newTitle.trim(),
        code: newCode.trim() || undefined,
        orderIndex: anchors.length,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setErrorMsg(err.error || 'Không tạo được mốc neo.');
      return;
    }
    const created = await res.json();
    setNewTitle('');
    setNewCode('');
    await loadAnchors();
    setSelectedAnchorId(created.id);
  };

  const handleSaveMeta = async () => {
    if (!chapterId) {
      setMetaMsg({ text: 'Chưa chọn chương để lưu.', isError: true });
      return;
    }
    setIsSavingMeta(true);
    setMetaMsg(null);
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
        setMetaMsg({ text: data.error || 'Lỗi khi lưu neo chương.', isError: true });
        return;
      }
      setMetaMsg({ text: 'Lưu neo chương thành công!', isError: false });
      if (onMetaSaved) {
        onMetaSaved(data);
      }
    } catch (err) {
      setMetaMsg({ text: 'Lỗi kết nối khi lưu neo chương.', isError: true });
    } finally {
      setIsSavingMeta(false);
    }
  };

  const [activeModal, setActiveModal] = useState<'NONE' | 'AUDIT' | 'TWISTS' | 'BRIEF'>('NONE');
  const [tokenLog, setTokenLog] = useState<string | null>(null);
  const [twistsReport, setTwistsReport] = useState<{ summary: string; twists: any[]; cached?: boolean; rateLimitWarning?: string } | null>(null);
  const [briefReport, setBriefReport] = useState<{ metaSuggestion: string; sceneBrief: string; cached?: boolean; rateLimitWarning?: string } | null>(null);

  const estimateTokens = (text: string) => Math.round(text.length / 4);

  const handleAudit = async (forceRefreshOrEvent: boolean | React.MouseEvent = false) => {
    const forceRefresh = typeof forceRefreshOrEvent === 'boolean' ? forceRefreshOrEvent : false;
    setIsLoading(true);
    setErrorMsg(null);
    setActiveModal('AUDIT');
    if (!forceRefresh) {
      setReport(null);
    }
    setTokenLog(null);

    const sliced = draftText.slice(0, 10000);
    const est = estimateTokens(sliced);
    const start = Date.now();

    try {
      const res = await fetch('/api/ai/audit-lore', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(getAiHeaders ? getAiHeaders() : {}),
        },
        body: JSON.stringify({
          seriesId,
          anchorEventId: selectedAnchorId || undefined,
          entryType,
          perspective,
          reliability,
          draftText: sliced,
          forceRefresh,
        }),
      });
      const data = await res.json().catch(() => ({}));
      const duration = Date.now() - start;

      if (!res.ok) {
        setErrorMsg(data.error || 'Lỗi khi đối soát Lore.');
        return;
      }
      setReport({
        summary: data.summary || 'Hoàn tất đối soát.',
        issues: Array.isArray(data.issues) ? data.issues : [],
        cached: Boolean(data.cached),
        rateLimitWarning: data.rateLimitWarning,
      });
      setTokenLog(`Action: [Soi mâu thuẫn] | Token ước lượng: ~${est} | Thời gian: ${duration}ms`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTwists = async (forceRefreshOrEvent: boolean | React.MouseEvent = false) => {
    const forceRefresh = typeof forceRefreshOrEvent === 'boolean' ? forceRefreshOrEvent : false;
    if (!selectedAnchorId) {
      setErrorMsg('Vui lòng chọn mốc neo trước.');
      return;
    }
    setIsLoading(true);
    setErrorMsg(null);
    setActiveModal('TWISTS');
    if (!forceRefresh) {
      setTwistsReport(null);
    }
    setTokenLog(null);

    const sliced = draftText.slice(0, 8000);
    const est = estimateTokens(sliced);
    const start = Date.now();

    try {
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
          draftText: sliced,
          forceRefresh,
        }),
      });
      const data = await res.json().catch(() => ({}));
      const duration = Date.now() - start;

      if (!res.ok) {
        setErrorMsg(data.error || 'Lỗi khi gợi ý nút thắt.');
        return;
      }
      setTwistsReport({
        summary: data.summary || 'Gợi ý nút thắt thành công.',
        twists: Array.isArray(data.twists) ? data.twists : [],
        cached: Boolean(data.cached),
        rateLimitWarning: data.rateLimitWarning,
      });
      setTokenLog(`Action: [Gợi ý 2-3 nút thắt] | Token ước lượng: ~${est} | Thời gian: ${duration}ms`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBrief = async (forceRefreshOrEvent: boolean | React.MouseEvent = false) => {
    const forceRefresh = typeof forceRefreshOrEvent === 'boolean' ? forceRefreshOrEvent : false;
    if (!selectedAnchorId) {
      setErrorMsg('Vui lòng chọn mốc neo trước.');
      return;
    }
    setIsLoading(true);
    setErrorMsg(null);
    setActiveModal('BRIEF');
    if (!forceRefresh) {
      setBriefReport(null);
    }
    setTokenLog(null);

    const sliced = draftText.slice(0, 8000);
    const est = estimateTokens(sliced);
    const start = Date.now();

    try {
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
          draftText: sliced,
          forceRefresh,
        }),
      });
      const data = await res.json().catch(() => ({}));
      const duration = Date.now() - start;

      if (!res.ok) {
        setErrorMsg(data.error || 'Lỗi khi sinh Scene Brief.');
        return;
      }
      setBriefReport({
        metaSuggestion: data.metaSuggestion || '',
        sceneBrief: data.sceneBrief || '',
        cached: Boolean(data.cached),
        rateLimitWarning: data.rateLimitWarning,
      });
      setTokenLog(`Action: [Scene Brief] | Token ước lượng: ~${est} | Thời gian: ${duration}ms`);
    } finally {
      setIsLoading(false);
    }
  };

  const isAnchorMissing = !selectedAnchorId;

  return (
    <div className="border border-slate-800 rounded-xl p-3 bg-slate-900/70 space-y-2.5 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-bold text-amber-300">⚓ Anchor & Audit Lore</span>
        <span className="text-[10px] text-slate-400">Không chặn đăng</span>
      </div>

      <select
        value={selectedAnchorId}
        onChange={(e) => setSelectedAnchorId(e.target.value)}
        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-slate-200"
      >
        <option value="">-- Mốc neo: Tự do / Chưa gắn --</option>
        {anchors.map((a) => (
          <option key={a.id} value={a.id}>
            {a.code ? `[${a.code}] ` : ''}{a.title}
          </option>
        ))}
      </select>

      <div className="grid grid-cols-3 gap-1.5">
        <select
          value={entryType}
          onChange={(e) => {
            const val = e.target.value;
            if (['CANON_CORE', 'SPINOFF', 'FAN_ACT', 'DOSSIER'].includes(val)) {
              setEntryType(val as 'CANON_CORE' | 'SPINOFF' | 'FAN_ACT' | 'DOSSIER');
            }
          }}
          className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-200"
        >
          <option value="CANON_CORE">CANON_CORE</option>
          <option value="SPINOFF">SPINOFF</option>
          <option value="FAN_ACT">FAN_ACT</option>
          <option value="DOSSIER">DOSSIER</option>
        </select>
        <select
          value={perspective}
          onChange={(e) => {
            const val = e.target.value;
            if (['OMNISCIENT', 'WITNESS', 'RUMOR', 'REDACTED'].includes(val)) {
              setPerspective(val as 'OMNISCIENT' | 'WITNESS' | 'RUMOR' | 'REDACTED');
            }
          }}
          className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-200"
        >
          <option value="OMNISCIENT">OMNISCIENT</option>
          <option value="WITNESS">WITNESS</option>
          <option value="RUMOR">RUMOR</option>
          <option value="REDACTED">REDACTED</option>
        </select>
        <select
          value={reliability}
          onChange={(e) => {
            const val = e.target.value;
            if (['CONFIRMED', 'DISPUTED', 'UNVERIFIED'].includes(val)) {
              setReliability(val as 'CONFIRMED' | 'DISPUTED' | 'UNVERIFIED');
            }
          }}
          className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-200"
        >
          <option value="CONFIRMED">CONFIRMED</option>
          <option value="DISPUTED">DISPUTED</option>
          <option value="UNVERIFIED">UNVERIFIED</option>
        </select>
      </div>

      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={handleSaveMeta}
          disabled={isSavingMeta}
          className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold transition"
        >
          {isSavingMeta ? 'Đang lưu...' : '💾 Lưu neo chương'}
        </button>
      </div>

      {metaMsg && (
        <p className={metaMsg.isError ? 'text-rose-400' : 'text-emerald-400'}>
          {metaMsg.text}
        </p>
      )}

      <form onSubmit={handleCreateAnchor} className="flex gap-1.5">
        <input
          value={newCode}
          onChange={(e) => setNewCode(e.target.value)}
          placeholder="Mã (ANC-01)"
          className="w-20 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-200"
        />
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Thêm mốc sự kiện..."
          className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-200"
        />
        <button type="submit" className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold">
          +
        </button>
      </form>

      {/* Cụm 3 nút BTV AI cố định (V1 Ycotloi) */}
      <div className="pt-2 border-t border-slate-800 space-y-1.5">
        <span className="text-[11px] text-slate-400 font-semibold block">Biên tập viên AI cố định:</span>
        <div className="grid grid-cols-3 gap-1">
          <button
            type="button"
            disabled={isAnchorMissing}
            onClick={handleAudit}
            className={`p-1.5 rounded-lg font-medium text-[11px] transition ${
              isAnchorMissing
                ? 'bg-slate-800/40 text-slate-500 border border-slate-800 cursor-not-allowed'
                : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40'
            }`}
            title={isAnchorMissing ? 'Chọn mốc neo trước' : 'Soi mâu thuẫn'}
          >
            🔍 [Soi mâu thuẫn]
          </button>

          <button
            type="button"
            disabled={isAnchorMissing}
            onClick={handleTwists}
            className={`p-1.5 rounded-lg font-medium text-[11px] transition ${
              isAnchorMissing
                ? 'bg-slate-800/40 text-slate-500 border border-slate-800 cursor-not-allowed'
                : 'bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40'
            }`}
            title={isAnchorMissing ? 'Chọn mốc neo trước' : 'Gợi ý nút thắt'}
          >
            ⚡ [2-3 nút thắt]
          </button>

          <button
            type="button"
            disabled={isAnchorMissing}
            onClick={handleBrief}
            className={`p-1.5 rounded-lg font-medium text-[11px] transition ${
              isAnchorMissing
                ? 'bg-slate-800/40 text-slate-500 border border-slate-800 cursor-not-allowed'
                : 'bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40'
            }`}
            title={isAnchorMissing ? 'Chọn mốc neo trước' : 'Scene Brief'}
          >
            📋 [Scene Brief]
          </button>
        </div>

        {isAnchorMissing && (
          <p className="text-[10px] text-amber-400 animate-pulse pt-0.5">
            ⚠️ Hãy chọn mốc neo (Anchor Event) ở trên trước khi gọi AI.
          </p>
        )}
      </div>

      {errorMsg && <p className="text-rose-400">{errorMsg}</p>}

      {report && (
        <div className="space-y-1.5 pt-1 border-t border-slate-800">
          <div className="flex items-center justify-between">
            {report.cached && (
              <span className="text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded">
                Từ cache · không tốn token mới
              </span>
            )}
            <button
              type="button"
              onClick={() => handleAudit(true)}
              disabled={isLoading}
              className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-0.5 rounded border border-slate-700 transition"
            >
              🔄 Làm mới
            </button>
          </div>

          {report.rateLimitWarning && (
            <div className="p-2 bg-amber-900/30 border border-amber-600/40 text-amber-200 rounded text-[11px]">
              ⚠️ {report.rateLimitWarning}
            </div>
          )}

          <p className="text-slate-300">{report.summary}</p>
          {report.issues.length === 0 ? (
            <p className="text-emerald-400">Không phát hiện mâu thuẫn đáng chú ý.</p>
          ) : (
            report.issues.map((issue, idx) => (
              <div key={idx} className="p-2 rounded-lg bg-slate-950 border border-slate-800 space-y-0.5">
                <div className="flex justify-between font-semibold text-amber-300">
                  <span>{issue.targetName}</span>
                  <span>{issue.severity} · {issue.category}</span>
                </div>
                <p className="text-slate-300">{issue.reason}</p>
                {issue.suggestion && <p className="text-slate-400">Gợi ý: {issue.suggestion}</p>}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}