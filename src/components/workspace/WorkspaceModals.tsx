'use client';

import React from 'react';

interface WorkspaceModalsProps {
  isAiModalOpen: boolean;
  onCloseAiModal: () => void;
  apiKey: string;
  onSaveApiKey: (newKey: string) => void;

  isTranslateModalOpen: boolean;
  onCloseTranslateModal: () => void;
  translateDirection: 'vi-to-en' | 'en-to-vi';
  onChangeTranslateDirection: (dir: 'vi-to-en' | 'en-to-vi') => void;
  translateSourceText: string;
  onChangeTranslateSourceText: (text: string) => void;
  translateResultText: string;
  isTranslateLoading: boolean;
  translateSelRange: { start: number; end: number } | null;
  onRunTranslate: () => void;
  onReplaceWithTranslation: () => void;

  isFindReplaceOpen: boolean;
  onCloseFindReplaceModal: () => void;
  findQuery: string;
  onChangeFindQuery: (q: string) => void;
  replaceQuery: string;
  onChangeReplaceQuery: (q: string) => void;
  findMatchCount: number | null;
  onFindMatches: () => void;
  onReplaceNext: () => void;
  onReplaceAll: () => void;
}

export default function WorkspaceModals({
  isAiModalOpen,
  onCloseAiModal,
  apiKey,
  onSaveApiKey,
  isTranslateModalOpen,
  onCloseTranslateModal,
  translateDirection,
  onChangeTranslateDirection,
  translateSourceText,
  onChangeTranslateSourceText,
  translateResultText,
  isTranslateLoading,
  translateSelRange,
  onRunTranslate,
  onReplaceWithTranslation,
  isFindReplaceOpen,
  onCloseFindReplaceModal,
  findQuery,
  onChangeFindQuery,
  replaceQuery,
  onChangeReplaceQuery,
  findMatchCount,
  onFindMatches,
  onReplaceNext,
  onReplaceAll,
}: WorkspaceModalsProps) {
  return (
    <>
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">⚙️ Cài đặt Gemini API Key (BYOK)</h3>
              <button onClick={onCloseAiModal} className="text-slate-500 hover:text-slate-900 text-sm">✕</button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Nhập khóa Gemini API Key của bạn để sử dụng tính năng AI Tóm tắt chương và Gộp tóm tắt tập. Key được lưu trực tiếp trên trình duyệt của bạn (<code className="text-amber-600">localStorage</code>).
            </p>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700">Gemini API Key</label>
              <input
                type="password"
                placeholder="Dán AI Key vào đây (ví dụ: AIzaSy...)"
                defaultValue={apiKey}
                id="modalApiKeyInput"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-600"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={onCloseAiModal}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200"
              >
                Hủy
              </button>
              <button
                onClick={() => {
                  const val = (document.getElementById('modalApiKeyInput') as HTMLInputElement)?.value || '';
                  onSaveApiKey(val);
                }}
                className="px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-500 shadow-xs"
              >
                Lưu Key
              </button>
            </div>
          </div>
        </div>
      )}

      {isTranslateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">🌐 Dịch nhanh AI (Việt ↔ Anh)</h3>
              <button onClick={onCloseTranslateModal} className="text-slate-500 hover:text-slate-900 text-sm">✕</button>
            </div>
            
            <div className="flex items-center gap-4">
              <label className="text-xs font-semibold text-slate-700">Chiều dịch:</label>
              <select
                value={translateDirection}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'vi-to-en' || val === 'en-to-vi') {
                    onChangeTranslateDirection(val);
                  }
                }}
                className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-amber-600"
              >
                <option value="vi-to-en">Việt &rarr; Anh (Vietnamese to English)</option>
                <option value="en-to-vi">Anh &rarr; Việt (English to Vietnamese)</option>
              </select>
              <span className="text-[11px] text-amber-600 italic font-medium">
                {translateSelRange ? 'Đang dịch đoạn bôi đen' : 'Đang dịch toàn bộ chương'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Văn bản gốc:</label>
                <textarea
                  value={translateSourceText}
                  onChange={(e) => onChangeTranslateSourceText(e.target.value)}
                  rows={8}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:border-amber-600 resize-none font-serif leading-relaxed"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-amber-600">Kết quả dịch:</label>
                  {translateResultText && (
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(translateResultText);
                        alert('Đã sao chép bản dịch vào clipboard!');
                      }}
                      className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 px-2 py-0.5 rounded font-medium"
                    >
                      📋 Sao chép
                    </button>
                  )}
                </div>
                <textarea
                  value={translateResultText}
                  readOnly
                  placeholder="Bản dịch sẽ hiển thị ở đây..."
                  rows={8}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-amber-600 resize-none font-serif leading-relaxed"
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                onClick={onRunTranslate}
                disabled={isTranslateLoading}
                className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-2 disabled:opacity-50"
              >
                {isTranslateLoading ? '🤖 Đang dịch...' : '✨ Dịch ngay'}
              </button>
              <div className="flex gap-2">
                <button
                  onClick={onCloseTranslateModal}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200"
                >
                  Đóng
                </button>
                {translateResultText && (
                  <button
                    onClick={onReplaceWithTranslation}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-xs"
                  >
                    {translateSelRange ? '📥 Thay thế đoạn chọn' : '📥 Thay thế toàn bộ chương'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {isFindReplaceOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">🔍 Tìm & Thay Thế Nhanh</h3>
              <button onClick={onCloseFindReplaceModal} className="text-slate-500 hover:text-slate-900 text-sm">✕</button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Tìm cụm từ:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={findQuery}
                    onChange={(e) => onChangeFindQuery(e.target.value)}
                    placeholder="Nhập từ cần tìm..."
                    className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-600"
                  />
                  <button
                    onClick={onFindMatches}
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
                  onChange={(e) => onChangeReplaceQuery(e.target.value)}
                  placeholder="Nhập cụm từ thay thế..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-600"
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-100">
              <button
                onClick={onCloseFindReplaceModal}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200"
              >
                Đóng
              </button>
              <div className="flex gap-2">
                <button
                  onClick={onReplaceNext}
                  disabled={!findQuery}
                  className="px-3 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition shadow-xs disabled:opacity-50"
                >
                  Thay thế 1 lần
                </button>
                <button
                  onClick={onReplaceAll}
                  disabled={!findQuery}
                  className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-xs disabled:opacity-50"
                >
                  Thay thế tất cả
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

