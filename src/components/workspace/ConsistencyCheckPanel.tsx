'use client';

import React, { useState } from 'react';
import { buildAiHeaders } from '@/lib/aiClient';

interface ConsistencyCheckPanelProps {
  seriesId: string;
  activeChapter: any;
  content: string;
  chapterSummary: string;
  seriesCodex: any[];
  apiKey: string;
  setIsAiModalOpen: (open: boolean) => void;
  trackStat: (delta: any) => void;
  loadSeries: () => Promise<void>;
}

export default function ConsistencyCheckPanel({
  seriesId,
  activeChapter,
  content,
  chapterSummary,
  seriesCodex,
  apiKey,
  setIsAiModalOpen,
  trackStat,
  loadSeries,
}: ConsistencyCheckPanelProps) {
  const [isCheckingConsistency, setIsCheckingConsistency] = useState(false);
  const [consistencyResult, setConsistencyResult] = useState<{ contradictions: any[]; suggestions: any[] } | null>(null);

  const [isExtractingCodex, setIsExtractingCodex] = useState(false);
  const [extractedCodexSuggestions, setExtractedCodexSuggestions] = useState<any[]>([]);

  const handleRunConsistencyCheck = async () => {
    if (!activeChapter) {
      alert('Vui lòng chọn một chương trước khi kiểm tra nhất quán.');
      return;
    }
    const headers = buildAiHeaders();
    if (!headers['x-ai-key'] && !apiKey.trim()) {
      alert('Chưa cấu hình AI API Key. Vui lòng nhập API Key ở phần Cài đặt AI.');
      setIsAiModalOpen(true);
      return;
    }
    if (!content.trim() || content.trim().length < 10) {
      alert('Bản thảo chương đang trống hoặc quá ngắn (dưới 10 ký tự). Vui lòng viết nội dung chương trước khi chạy kiểm tra nhất quán AI.');
      return;
    }
    if (!seriesCodex || seriesCodex.length === 0) {
      alert('Truyện chưa có mục Codex nào. Vui lòng thêm các nhân vật/địa điểm vào Codex trước để AI có dữ liệu đối soát độ nhất quán.');
      return;
    }

    setIsCheckingConsistency(true);
    setConsistencyResult(null);
    try {
      const existingCodex = seriesCodex || [];
      const res = await fetch('/api/ai/extract-codex', {
        method: 'POST',
        headers: buildAiHeaders(),
        body: JSON.stringify({
          chapterContent: content,
          chapterSummary: chapterSummary || activeChapter.summary || '',
          existingCodex,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Lỗi khi gọi AI kiểm tra nhất quán.');
        return;
      }

      setConsistencyResult({
        contradictions: data.contradictions || [],
        suggestions: data.suggestions || [],
      });
      trackStat({ aiUsageDelta: 1 });

      if ((!data.contradictions || data.contradictions.length === 0) && (!data.suggestions || data.suggestions.length === 0)) {
        alert('AI rà soát thấy chương hoàn toàn nhất quán với Codex và không phát hiện điểm mâu thuẫn hay mục mới nào.');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi gọi AI kiểm tra nhất quán.');
    } finally {
      setIsCheckingConsistency(false);
    }
  };

  const handleAddConsistencySuggestion = async (item: any, index: number) => {
    try {
      const payload = {
        seriesId,
        category: item.category || 'CHARACTER',
        name: item.name,
        aliases: item.aliases || '',
        description: item.description || '',
        pronounsRule: item.pronounsRule || '',
        statusNote: item.statusNote || '',
        avatarUrl: item.avatarUrl || '',
      };

      const res = await fetch('/api/codex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Lỗi khi thêm mục Codex.');
        return;
      }

      setConsistencyResult((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          suggestions: prev.suggestions.filter((_, idx) => idx !== index),
        };
      });
      await loadSeries();
      alert(`Đã thêm mục "${item.name}" vào Codex thành công!`);
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi thêm mục Codex.');
    }
  };

  const handleExtractCodexSuggestions = async () => {
    if (!activeChapter) {
      alert('Vui lòng chọn một chương trước khi gợi ý Codex.');
      return;
    }
    const headers = buildAiHeaders();
    if (!headers['x-ai-key'] && !apiKey.trim()) {
      alert('Chưa cấu hình AI API Key. Vui lòng nhập API Key ở phần Cài đặt AI.');
      setIsAiModalOpen(true);
      return;
    }
    if (!content.trim() || content.trim().length < 10) {
      alert('Bản thảo chương đang trống hoặc quá ngắn (dưới 10 ký tự). Vui lòng viết nội dung chương trước khi trích xuất Codex.');
      return;
    }

    setIsExtractingCodex(true);
    setExtractedCodexSuggestions([]);
    try {
      const existingNames = seriesCodex ? seriesCodex.map((c: any) => c.name) : [];
      const res = await fetch('/api/ai/extract-codex', {
        method: 'POST',
        headers: buildAiHeaders(),
        body: JSON.stringify({
          chapterContent: content,
          existingNames,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Lỗi khi gọi AI gợi ý Codex.');
        return;
      }

      setExtractedCodexSuggestions(data.entries || []);
      trackStat({ aiUsageDelta: 1 });
      if (!data.entries || data.entries.length === 0) {
        alert('AI không tìm thấy mục Codex mới nào phù hợp trong chương này.');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi gọi AI trích xuất Codex.');
    } finally {
      setIsExtractingCodex(false);
    }
  };


  const handleAddExtractedCodexEntry = async (entry: any, index: number) => {
    try {
      const payload = {
        seriesId,
        category: entry.category || 'CHARACTER',
        name: entry.name,
        aliases: entry.aliases || '',
        description: entry.description || '',
        pronounsRule: entry.pronounsRule || '',
        statusNote: entry.statusNote || '',
        avatarUrl: entry.avatarUrl || '',
      };

      const res = await fetch('/api/codex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Lỗi khi thêm mục Codex.');
        return;
      }

      setExtractedCodexSuggestions((prev) => prev.filter((_, idx) => idx !== index));
      await loadSeries();
      alert(`Đã thêm mục "${entry.name}" vào Codex thành công!`);
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi thêm mục Codex.');
    }
  };


  return (
    <div className="space-y-4">
      {/* AI Kiểm tra nhất quán chương hiện tại */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-white uppercase">🔍 Kiểm tra nhất quán AI</h3>
          <button
            onClick={handleRunConsistencyCheck}
            disabled={isCheckingConsistency}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-xl transition shadow disabled:opacity-50 flex items-center gap-1.5"
          >
            {isCheckingConsistency ? '🤖 Đang kiểm tra...' : '✨ Kiểm tra chương'}
          </button>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          AI rà soát nội dung chương hiện tại với dữ liệu Codex để phát hiện mâu thuẫn hoặc gợi ý cập nhật/thêm mới mục bách khoa.
        </p>

        {consistencyResult && (
          <div className="space-y-4 pt-3 border-t border-slate-800">
            {/* Nhóm 1: Điểm mâu thuẫn */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-rose-400 flex items-center gap-1">
                ⚠️ Điểm mâu thuẫn / lệch lạc ({consistencyResult.contradictions.length}):
              </span>
              {consistencyResult.contradictions.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-emerald-400 font-medium">
                  ✓ Không phát hiện mâu thuẫn nào với dữ liệu Codex.
                </div>
              ) : (
                consistencyResult.contradictions.map((item, idx) => (
                  <div key={idx} className="bg-slate-900 border border-rose-900/50 rounded-xl p-3 space-y-1">
                    <span className="text-xs font-bold text-rose-300">{item.title}</span>
                    <p className="text-xs text-slate-300 font-serif leading-relaxed">{item.description}</p>
                  </div>
                ))
              )}
            </div>

            {/* Nhóm 2: Gợi ý thêm/cập nhật Codex */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                💡 Gợi ý mục / cập nhật Codex ({consistencyResult.suggestions.length}):
              </span>
              {consistencyResult.suggestions.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-400 font-medium">
                  Không có đề xuất mục mới hay cập nhật trạng thái trong chương này.
                </div>
              ) : (
                consistencyResult.suggestions.map((item, idx) => (
                  <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[10px] uppercase font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full">{item.category || 'CHARACTER'}</span>
                      <button
                        onClick={() => handleAddConsistencySuggestion(item, idx)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2.5 py-1 rounded-lg text-xs transition shadow"
                      >
                        + Thêm vào Codex
                      </button>
                    </div>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setConsistencyResult((prev) => {
                          if (!prev) return null;
                          const nextSug = [...prev.suggestions];
                          nextSug[idx] = { ...nextSug[idx], name: val };
                          return { ...prev, suggestions: nextSug };
                        });
                      }}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white font-bold mb-1"
                    />
                    <textarea
                      value={item.description || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setConsistencyResult((prev) => {
                          if (!prev) return null;
                          const nextSug = [...prev.suggestions];
                          nextSug[idx] = { ...nextSug[idx], description: val };
                          return { ...prev, suggestions: nextSug };
                        });
                      }}
                      rows={2}
                      placeholder="Mô tả..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-300 resize-none mb-1"
                    />
                    {item.statusNote && (
                      <input
                        type="text"
                        value={item.statusNote}
                        onChange={(e) => {
                          const val = e.target.value;
                          setConsistencyResult((prev) => {
                            if (!prev) return null;
                            const nextSug = [...prev.suggestions];
                            nextSug[idx] = { ...nextSug[idx], statusNote: val };
                            return { ...prev, suggestions: nextSug };
                          });
                        }}
                        placeholder="Trạng thái..."
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-300"
                      />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
      {/* AI Gợi ý Codex từ chương hiện tại */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-white uppercase">✨ Gợi ý từ chương hiện tại</h3>
          <button
            onClick={handleExtractCodexSuggestions}
            disabled={isExtractingCodex}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-xl transition shadow disabled:opacity-50 flex items-center gap-1.5"
          >
            {isExtractingCodex ? '🤖 Đang quét...' : '✨ Gợi ý từ chương'}
          </button>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          AI sẽ đọc chương hiện tại và đề xuất các mục nổi bật (nhân vật, sự kiện, địa danh, quy tắc) chưa có trong Codex để bạn duyệt nhanh.
        </p>

        {extractedCodexSuggestions.length > 0 && (
          <div className="space-y-2.5 pt-2 border-t border-slate-800">
            <span className="text-[11px] font-bold text-amber-400">Danh sách gợi ý ({extractedCodexSuggestions.length}):</span>
            {extractedCodexSuggestions.map((item, idx) => (
              <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-[10px] uppercase font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full">{item.category}</span>
                  <button
                    onClick={() => handleAddExtractedCodexEntry(item, idx)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2.5 py-1 rounded-lg text-xs transition shadow"
                  >
                    + Thêm vào Codex
                  </button>
                </div>
                <div>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setExtractedCodexSuggestions((prev) =>
                        prev.map((el, i) => (i === idx ? { ...el, name: val } : el))
                      );
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white font-bold mb-1"
                  />
                  <textarea
                    value={item.description || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setExtractedCodexSuggestions((prev) =>
                        prev.map((el, i) => (i === idx ? { ...el, description: val } : el))
                      );
                    }}
                    rows={2}
                    placeholder="Mô tả..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-300 resize-none mb-1"
                  />
                  {item.pronounsRule && (
                    <input
                      type="text"
                      value={item.pronounsRule}
                      onChange={(e) => {
                        const val = e.target.value;
                        setExtractedCodexSuggestions((prev) =>
                          prev.map((el, i) => (i === idx ? { ...el, pronounsRule: val } : el))
                        );
                      }}
                      placeholder="Quy tắc xưng hô..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-300 mb-1"
                    />
                  )}
                  {item.statusNote && (
                    <input
                      type="text"
                      value={item.statusNote}
                      onChange={(e) => {
                        const val = e.target.value;
                        setExtractedCodexSuggestions((prev) =>
                          prev.map((el, i) => (i === idx ? { ...el, statusNote: val } : el))
                        );
                      }}
                      placeholder="Trạng thái..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-300"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

