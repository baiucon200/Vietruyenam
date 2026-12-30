'use client';
import { useState, useEffect } from 'react';
import { getAiConfig, saveAiConfig, getAiUsage, AiConfig, AiUsage } from '@/lib/aiClient';

interface AiConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

export default function AiConfigModal({ isOpen, onClose, onSaved }: AiConfigModalProps) {
  const [cfg, setCfg] = useState<AiConfig>({
    provider: 'gemini',
    geminiKey: '',
    openaiBaseUrl: 'https://api.openai.com/v1',
    openaiKey: '',
    openaiModel: '',
  });
  const [usage, setUsage] = useState<AiUsage>({ date: '', calls: 0, estimatedChars: 0 });

  useEffect(() => {
    if (isOpen) {
      setCfg(getAiConfig());
      setUsage(getAiUsage());
    }
    const handleUpdate = (e: any) => { if (e.detail) setUsage(e.detail); };
    window.addEventListener('vietruyenam_ai_usage_updated', handleUpdate);
    return () => window.removeEventListener('vietruyenam_ai_usage_updated', handleUpdate);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (cfg.provider === 'openai' && !cfg.openaiModel.trim()) {
      alert('Vui lòng nhập Model Name khi dùng OpenAI-compatible.');
      return;
    }
    saveAiConfig(cfg);
    alert('Đã lưu cấu hình AI!');
    if (onSaved) onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 text-xs text-slate-800">
        <div className="flex justify-between items-center border-b pb-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            ⚙️ Cấu hình AI (Gemini / OpenAI)
          </h2>
          <button onClick={onClose} className="w-6 h-6 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
            ✕
          </button>
        </div>

        <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3 rounded-xl text-[11px] leading-relaxed">
          ⚠️ <strong>Lưu ý bảo mật:</strong> API Key được lưu cục bộ trên trình duyệt của người dùng (khuyến nghị dùng key cá nhân có giới hạn hạn mức).
        </div>

        <div className="space-y-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nhà cung cấp (Provider)</label>
            <select
              value={cfg.provider}
              onChange={e => setCfg({...cfg, provider: e.target.value as 'gemini' | 'openai'})}
              className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs font-semibold text-slate-800"
            >
              <option value="gemini">Gemini (Mặc định)</option>
              <option value="openai">OpenAI-compatible</option>
            </select>
          </div>

          {cfg.provider === 'gemini' ? (
            <div className="space-y-1">
              <label className="block font-semibold text-slate-700">Gemini API Key</label>
              <input
                type="password"
                placeholder="Nhập Gemini API Key"
                value={cfg.geminiKey}
                onChange={e => setCfg({...cfg, geminiKey: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs text-slate-800"
              />
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Base URL</label>
                <input
                  type="text"
                  placeholder="https://api.openai.com/v1"
                  value={cfg.openaiBaseUrl}
                  onChange={e => setCfg({...cfg, openaiBaseUrl: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs text-slate-800"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">API Key</label>
                <input
                  type="password"
                  placeholder="API Key"
                  value={cfg.openaiKey}
                  onChange={e => setCfg({...cfg, openaiKey: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs text-slate-800"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Model Name</label>
                <input
                  type="text"
                  placeholder="vd: gpt-4o"
                  value={cfg.openaiModel}
                  onChange={e => setCfg({...cfg, openaiModel: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs text-slate-800"
                />
              </div>
            </div>
          )}

          <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-slate-700 text-[11px] flex justify-between items-center font-medium">
            <span>Hôm nay: {usage.calls} lượt</span>
            <span>~{Math.round(usage.estimatedChars/1000)}k ký tự</span>
          </div>
        </div>

        <div className="pt-2 border-t flex items-center justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition">
            Hủy
          </button>
          <button onClick={handleSave} className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl transition shadow-xs">
            Lưu cấu hình AI
          </button>
        </div>
      </div>
    </div>
  );
}
