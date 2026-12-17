'use client';

import React, { useState } from 'react';

interface FindReplaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: string;
  onApplyContent: (newContent: string) => void;
}

export default function FindReplaceModal({
  isOpen,
  onClose,
  content,
  onApplyContent,
}: FindReplaceModalProps) {
  const [findQuery, setFindQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [findMatchCount, setFindMatchCount] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleFindMatches = () => {
    if (!findQuery.trim() || !content) {
      setFindMatchCount(0);
      return;
    }
    const regex = new RegExp(findQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    const matches = content.match(regex);
    setFindMatchCount(matches ? matches.length : 0);
  };

  const handleReplaceNext = () => {
    if (!findQuery.trim() || !content) return;
    const idx = content.indexOf(findQuery);
    if (idx === -1) {
      alert('Không tìm thấy cụm từ cần thay thế trong chương.');
      return;
    }
    const newContent = content.substring(0, idx) + replaceQuery + content.substring(idx + findQuery.length);
    onApplyContent(newContent);
    alert('Đã thay thế 1 lần! Hệ thống sẽ tự động lưu.');
    handleFindMatches();
  };

  const handleReplaceAll = () => {
    if (!findQuery.trim() || !content) return;
    const regex = new RegExp(findQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    const matches = content.match(regex);
    if (!matches || matches.length === 0) {
      alert('Không tìm thấy cụm từ nào để thay thế trong chương.');
      return;
    }
    if (confirm(`Bạn có chắc muốn thay thế tất cả ${matches.length} vị trí xuất hiện của "${findQuery}"?`)) {
      const newContent = content.replace(regex, replaceQuery);
      onApplyContent(newContent);
      alert(`Đã thay thế tất cả ${matches.length} vị trí! Hệ thống sẽ tự động lưu.`);
      setFindMatchCount(0);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex justify-between items-center">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">🔍 Tìm & Thay Thế Nhanh</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-900 text-sm">✕</button>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Tìm cụm từ:</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={findQuery}
                onChange={(e) => {
                  setFindQuery(e.target.value);
                  setFindMatchCount(null);
                }}
                placeholder="Nhập từ cần tìm..."
                className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-600"
              />
              <button
                onClick={handleFindMatches}
                className="px-3 py-2 bg-slate-800 text-white rounded-xl text-xs font-semibold hover:bg-slate-700"
              >
                Kiểm tra
              </button>
            </div>
            {findMatchCount !== null && (
              <p className="text-[11px] text-amber-600 font-medium pt-1">
                {findMatchCount === 0 ? 'Không tìm thấy kết quả nào trong chương.' : `Tìm thấy ${findMatchCount} vị trí trong chương.`}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Thay thế bằng:</label>
            <input
              type="text"
              value={replaceQuery}
              onChange={(e) => setReplaceQuery(e.target.value)}
              placeholder="Nhập cụm từ thay thế..."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-600"
            />
          </div>
        </div>

        <div className="flex justify-between items-center pt-3 border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200"
          >
            Đóng
          </button>
          <div className="flex gap-2">
            <button
              onClick={handleReplaceNext}
              disabled={!findQuery}
              className="px-3 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition shadow-xs disabled:opacity-50"
            >
              Thay thế 1 lần
            </button>
            <button
              onClick={handleReplaceAll}
              disabled={!findQuery}
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-xs disabled:opacity-50"
            >
              Thay thế tất cả
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
