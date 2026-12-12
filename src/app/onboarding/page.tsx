'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [language, setLanguage] = useState('vi');
  const [displayName, setDisplayName] = useState('');
  const [gender, setGender] = useState('male');
  const [targetAudience, setTargetAudience] = useState('young_adults');
  const [aiUsage, setAiUsage] = useState('little');

  useEffect(() => {
    fetch('/api/onboarding')
      .then(res => {
        if (res.status === 401) { router.push('/api/auth/login'); return null; }
        return res.ok ? res.json() : null;
      })
      .then(data => {
        if (data) {
          if (data.language) setLanguage(data.language);
          if (data.displayName) setDisplayName(data.displayName);
          if (data.gender) setGender(data.gender);
          if (data.targetAudience) setTargetAudience(data.targetAudience);
          if (data.aiUsage) setAiUsage(data.aiUsage);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [router]);

  const postData = async (payload: any) => {
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();
      router.push('/');
      router.refresh();
    } catch {
      setError('Lỗi khi lưu dữ liệu');
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="min-h-[70vh] flex items-center justify-center text-slate-500 text-sm">Đang tải...</div>;
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8 sm:py-16 w-full text-slate-900">
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm relative">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-1 rounded-full">Bước {step}/5</span>
            <span className="text-xs text-slate-500 font-medium">Thiết lập tài khoản</span>
          </div>
          <button type="button" disabled={saving} onClick={() => postData({ skip: true })} className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition">
            Bỏ qua →
          </button>
        </div>

        {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-xl text-xs">{error}</div>}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">1. Chọn ngôn ngữ giao diện & sáng tác</h2>
            <div className="grid gap-3 pt-2">
              {[{ id: 'vi', label: '🇻🇳 Tiếng Việt' }, { id: 'en', label: '🇬🇧 English' }, { id: 'other', label: '🌐 Khác' }].map(opt => (
                <button key={opt.id} type="button" onClick={() => setLanguage(opt.id)} className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm font-semibold transition flex items-center justify-between ${language === opt.id ? 'border-amber-600 bg-amber-50/50 text-amber-900 shadow-sm' : 'border-slate-200 hover:border-slate-300 text-slate-700'}`}>
                  <span>{opt.label}</span>{language === opt.id && <span className="text-amber-600 font-bold">✓</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">2. Mọi người nên gọi bạn là gì?</h2>
            <div className="pt-2">
              <input type="text" value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="VD: Bút danh của bạn..." className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-3 text-sm text-slate-900 focus:outline-none focus:border-amber-600 focus:ring-1 focus:ring-amber-600 transition" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">3. Giới tính của bạn</h2>
            <div className="grid gap-3 pt-2">
              {[{ id: 'male', label: 'Nam' }, { id: 'female', label: 'Nữ' }, { id: 'other', label: 'Khác' }].map(opt => (
                <button key={opt.id} type="button" onClick={() => setGender(opt.id)} className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm font-semibold transition flex items-center justify-between ${gender === opt.id ? 'border-amber-600 bg-amber-50/50 text-amber-900 shadow-sm' : 'border-slate-200 hover:border-slate-300 text-slate-700'}`}>
                  <span>{opt.label}</span>{gender === opt.id && <span className="text-amber-600 font-bold">✓</span>}
                </button>
              ))}
            </div>
          </div>
        )}
        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">4. Đối tượng độc giả mục tiêu</h2>
            <div className="grid gap-2.5 pt-2">
              {[{ id: 'kids', label: 'Thiếu nhi' }, { id: 'teens', label: 'Thiếu niên' }, { id: 'young_adults', label: 'Thanh thiếu niên' }, { id: 'adults', label: 'Trung niên / Người lớn' }, { id: 'other', label: 'Khác' }].map(opt => (
                <button key={opt.id} type="button" onClick={() => setTargetAudience(opt.id)} className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm font-semibold transition flex items-center justify-between ${targetAudience === opt.id ? 'border-amber-600 bg-amber-50/50 text-amber-900 shadow-sm' : 'border-slate-200 hover:border-slate-300 text-slate-700'}`}>
                  <span>{opt.label}</span>{targetAudience === opt.id && <span className="text-amber-600 font-bold">✓</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">5. Mức độ sử dụng AI trong sáng tác</h2>
            <div className="grid gap-3 pt-2">
              {[{ id: 'none', label: 'Không sử dụng' }, { id: 'little', label: 'Ít sử dụng' }, { id: 'often', label: 'Thường xuyên' }].map(opt => (
                <button key={opt.id} type="button" onClick={() => setAiUsage(opt.id)} className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm font-semibold transition flex items-center justify-between ${aiUsage === opt.id ? 'border-amber-600 bg-amber-50/50 text-amber-900 shadow-sm' : 'border-slate-200 hover:border-slate-300 text-slate-700'}`}>
                  <span>{opt.label}</span>{aiUsage === opt.id && <span className="text-amber-600 font-bold">✓</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-6 mt-6 border-t border-slate-100">
          {step > 1 ? (
            <button type="button" disabled={saving} onClick={() => setStep(step - 1)} className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition">← Quay lại</button>
          ) : <div />}

          {step < 5 ? (
            <button type="button" onClick={() => setStep(step + 1)} className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition shadow-sm">Tiếp theo →</button>
          ) : (
            <button type="button" disabled={saving} onClick={() => postData({ language, displayName: displayName.trim() || null, gender, targetAudience, aiUsage, skip: false })} className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition shadow-sm disabled:opacity-50">
              {saving ? 'Đang lưu...' : '✨ Hoàn tất & Bắt đầu viết'}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
