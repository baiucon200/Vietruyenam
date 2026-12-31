'use client';

import React, { useState, useEffect } from 'react';

interface NewSeriesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NewSeriesModal({ isOpen, onClose }: NewSeriesModalProps) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setDesc('');
      setError(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleOpen = () => {
      window.dispatchEvent(new CustomEvent('vietruyenam_open_new_series_internal'));
    };
    window.addEventListener('open-new-series-modal', handleOpen);
    return () => window.removeEventListener('open-new-series-modal', handleOpen);
  }, []);

  if (!isOpen) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2147483647 }} className="bg-[#060913]/80 backdrop-blur-sm flex overflow-y-auto items-start sm:items-center justify-center p-4 py-12">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-md p-5 space-y-4 animate-fadeIn text-slate-100 max-h-[90vh] overflow-y-auto my-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-amber-400">✨ Tạo bộ truyện mới</h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-slate-400 hover:text-white font-bold text-base"
          >
            ×
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 px-3 py-2 rounded-xl text-xs space-y-2">
            <p>{error}</p>
            {error.includes('/upgrade') && (
              <div>
                <a
                  href="/upgrade"
                  className="inline-block bg-amber-600 hover:bg-amber-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition"
                >
                  🚀 Nâng cấp PRO ngay
                </a>
              </div>
            )}
          </div>
        )}

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const trimmedTitle = title.trim();
            if (!trimmedTitle) {
              setError('Vui lòng nhập tên bộ truyện.');
              return;
            }
            setIsSubmitting(true);
            setError(null);
            try {
              const res = await fetch('/api/series', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  title: trimmedTitle,
                  description: desc.trim() || undefined,
                }),
              });
              const data = await res.json().catch(() => ({}));
              if (!res.ok) {
                setError(data.error || 'Lỗi khi tạo bộ truyện mới.');
                setIsSubmitting(false);
                return;
              }
              const newSeriesId = data.id || data.series?.id;
              if (!newSeriesId) {
                setError('Không nhận được ID bộ truyện từ server.');
                setIsSubmitting(false);
                return;
              }
              onClose();
              window.location.assign(`/series/${newSeriesId}`);
            } catch (err) {
              console.error(err);
              setError('Lỗi kết nối khi gửi yêu cầu tạo bộ truyện.');
              setIsSubmitting(false);
            }
          }}
          className="space-y-3"
        >
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-300">
              Tên bộ truyện <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Đại Đạo Tiên Tôn..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isSubmitting}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 disabled:opacity-50"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-300">
              Mô tả ngắn <span className="text-slate-500">(tùy chọn)</span>
            </label>
            <textarea
              placeholder="Giới thiệu sơ lược về cốt truyện, bối cảnh..."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              disabled={isSubmitting}
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 resize-none disabled:opacity-50"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition shadow-sm disabled:opacity-50 flex items-center gap-1.5"
            >
              {isSubmitting ? (
                <>
                  <span className="animate-spin inline-block w-3 h-3 border-2 border-white border-t-transparent rounded-full" />
                  Đang tạo...
                </>
              ) : (
                '✨ Tạo truyện'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
