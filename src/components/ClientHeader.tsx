'use client';
import { useState, useEffect, useRef } from 'react';
import { getAiConfig, saveAiConfig, getAiUsage, resetAiUsage, AiConfig, AiUsage } from '@/lib/aiClient';
import QuickGuideModal from '@/components/workspace/QuickGuideModal';
import AchievementsPanel from '@/components/AchievementsPanel';

export default function ClientHeader({ user, version }: { user: any; version: string }) {
  const [sOpen, setSOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const [statsData, setStatsData] = useState<any>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [fsz, setFsz] = useState('18px');
  const [avatarError, setAvatarError] = useState(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [aiConfig, setAiConfigState] = useState<AiConfig>({
    provider: 'gemini',
    geminiKey: '',
    openaiBaseUrl: 'https://api.openai.com/v1',
    openaiKey: '',
    openaiModel: '',
  });
  const [aiUsage, setAiUsageState] = useState<AiUsage>({
    date: '',
    calls: 0,
    estimatedChars: 0,
  });
  const sRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const interval = setInterval(async () => {
      if (document.visibilityState === 'visible') {
        try {
          await fetch('/api/stats/daily', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ activeMinutesDelta: 1 }),
          });
        } catch {
          // bỏ qua êm ái
        }
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const s = localStorage.getItem('vietruyenam_editor_font_size');
    if (s) setFsz(s);
    setAiConfigState(getAiConfig());
    setAiUsageState(getAiUsage());
    const handleUsageUpdate = (e: any) => {
      if (e.detail) setAiUsageState(e.detail);
    };
    window.addEventListener('vietruyenam_ai_usage_updated', handleUsageUpdate);
    return () => {
      window.removeEventListener('vietruyenam_ai_usage_updated', handleUsageUpdate);
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (sRef.current && !sRef.current.contains(event.target as Node)) {
        setSOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleUserMenu = async () => {
    const nextOpen = !userMenuOpen;
    setUserMenuOpen(nextOpen);
    if (nextOpen && user) {
      setStatsLoading(true);
      try {
        const res = await fetch('/api/stats/daily');
        if (res.ok) {
          const data = await res.json();
          setStatsData(data);
        }
      } catch {
        // bỏ qua êm ái
      } finally {
        setStatsLoading(false);
      }
    }
  };

  const handleSaveConfig = () => {
    if (aiConfig.provider === 'openai' && !aiConfig.openaiModel.trim()) {
      alert('Vui lòng nhập Tên Model (Model Name) khi sử dụng OpenAI-compatible.');
      return;
    }
    saveAiConfig(aiConfig);
    setSOpen(false);
    alert('Đã lưu cấu hình AI!');
  };

  const getSuggestionByStyle = (style: string) => {
    switch (style) {
      case 'WRITER':
        return 'Ngòi bút đang rất mượt mà! Hãy tiếp tục duy trì đà sáng tác ấn tượng này.';
      case 'UPLOADER':
        return 'Tốc độ lên chương thần tốc! Đừng quên kiểm tra lại cấu trúc và chính tả nhé.';
      case 'BALANCED':
        return 'Cân bằng hoàn hảo giữa sáng tác và cập nhật! Bạn đang đi đúng hướng.';
      case 'NEWBIE':
      default:
        return 'Khởi đầu là bước chân quan trọng nhất. Hãy viết vài dòng hoặc nhập chương đầu tiên ngay hôm nay!';
    }
  };

  const hasConfigured = aiConfig.provider === 'openai' ? !!aiConfig.openaiKey.trim() && !!aiConfig.openaiModel.trim() : !!aiConfig.geminiKey.trim();
  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-50 px-3 sm:px-6 py-3 sm:py-4 flex items-center justify-between shadow-xs">
      <a href="/" className="flex items-center gap-2 font-extrabold text-amber-600 text-xl sm:text-2xl shrink-0">
        <img src="/images/logo-vietruyenam.png" alt="Vietruyenam" className="w-7 h-7 rounded-lg object-cover" />
        <span>Vietruyenam</span>
      </a>
      <div className="flex items-center gap-1.5 sm:gap-3 text-xs">
        <a href="/ideas" className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl font-bold transition flex items-center gap-1 shrink-0">
          🌱 <span className="hidden md:inline">Hạt giống ý tưởng</span><span className="md:hidden">Ý tưởng</span>
        </a>
        <button
          onClick={() => setIsGuideModalOpen(true)}
          className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl font-bold transition flex items-center gap-1 shrink-0 whitespace-nowrap"
          title="Mẹo dùng nhanh & Hướng dẫn trực quan"
        >
          ❓ <span className="hidden md:inline">Mẹo dùng nhanh</span><span className="md:hidden">Mẹo</span>
        </button>
        <a href="/upgrade" className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl font-bold transition flex items-center gap-1 shrink-0">
          👑 <span className="hidden sm:inline">Nâng cấp PRO</span><span className="sm:hidden">PRO</span>
        </a>
        {user ? (
          <div className="relative shrink-0" ref={userMenuRef}>
            <button
              onClick={handleToggleUserMenu}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-xl font-semibold text-slate-700 transition"
            >
              <div className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-xs">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <span className="truncate max-w-[90px] sm:max-w-[140px]">{user.name}</span>
            </button>
            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-2xl z-50 text-xs text-slate-800">
                <div className="flex justify-between items-center font-bold border-b pb-2">
                  <span>Tài khoản & Thói quen</span>
                  <button onClick={() => setUserMenuOpen(false)}>✕</button>
                </div>
                <div className="space-y-1">
                  <div className="font-semibold text-slate-900">{user.name}</div>
                  <div className="text-slate-500 truncate">{user.email || ''}</div>
                </div>
                {statsLoading && <div className="text-slate-400 py-2 text-center">Đang tải thống kê thói quen...</div>}
                {statsData && !statsLoading && (
                  <div className="bg-amber-50/70 border border-amber-200/60 p-3 rounded-xl space-y-2">
                    <div className="font-bold text-amber-900 flex items-center justify-between">
                      <span>⚡ Thói quen hôm nay</span>
                      <span className="bg-amber-200/70 px-2 py-0.5 rounded-full text-[11px] text-amber-900 font-extrabold">Streak: {statsData.streak} ngày</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-amber-950 font-medium pt-1">
                      <div className="bg-white/80 p-2 rounded-lg border border-amber-100">
                        ⏱️ Online: <span className="font-bold text-amber-700">{statsData.today?.activeMinutes || 0} phút</span>
                      </div>
                      <div className="bg-white/80 p-2 rounded-lg border border-amber-100">
                        ✍️ Viết: <span className="font-bold text-amber-700">{statsData.today?.wordsWritten || 0} chữ</span>
                      </div>
                    </div>
                    <div className="text-slate-700 bg-white/90 p-2 rounded-lg border border-amber-100 text-[11px] leading-relaxed italic">
                      💡 {getSuggestionByStyle(statsData.authorStyle)}
                    </div>
                  </div>
                )}
                <div className="pt-1 flex flex-col gap-2">
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      setIsAchievementsOpen(true);
                    }}
                    className="w-full text-left px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-xl font-bold transition flex items-center justify-between"
                  >
                    <span>🏆 Thành tích cá nhân</span>
                    <span className="text-xs text-amber-600 font-extrabold">&rarr;</span>
                  </button>
                  <a href="/api/auth/logout" className="w-full text-center bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-xl font-bold transition">
                    Đăng xuất
                  </a>
                </div>
              </div>
            )}
          </div>
        ) : (
          <a href="/api/auth/login" className="bg-amber-600 hover:bg-amber-500 text-white px-2.5 sm:px-3 py-1.5 rounded-xl font-bold shrink-0">Đăng nhập</a>
        )}
        <div className="relative shrink-0" ref={sRef}>
          <button onClick={() => setSOpen(!sOpen)} className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl font-bold">
            <span className={`w-2 h-2 rounded-full shrink-0 ${hasConfigured ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
            <span className="hidden sm:inline">⚙️ Cài đặt AI</span>
            <span className="sm:hidden">⚙️</span>
          </button>
          {sOpen && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-2xl z-50 text-xs">
              <div className="flex justify-between items-center font-bold"><span>Cài đặt AI</span><button onClick={() => setSOpen(false)}>✕</button></div>
              <select value={aiConfig.provider} onChange={e => setAiConfigState({...aiConfig, provider: e.target.value as any})} className="w-full bg-slate-50 border p-2 rounded-xl">
                <option value="gemini">Gemini (Mặc định)</option>
                <option value="openai">OpenAI-compatible</option>
              </select>
              {aiConfig.provider === 'gemini' ? (
                <input type="password" placeholder="Gemini Key" value={aiConfig.geminiKey} onChange={e => setAiConfigState({...aiConfig, geminiKey: e.target.value})} className="w-full bg-slate-50 border p-2 rounded-xl" />
              ) : (
                <div className="space-y-2">
                  <input type="text" placeholder="Base URL" value={aiConfig.openaiBaseUrl} onChange={e => setAiConfigState({...aiConfig, openaiBaseUrl: e.target.value})} className="w-full bg-slate-50 border p-2 rounded-xl" />
                  <input type="password" placeholder="API Key" value={aiConfig.openaiKey} onChange={e => setAiConfigState({...aiConfig, openaiKey: e.target.value})} className="w-full bg-slate-50 border p-2 rounded-xl" />
                  <input type="text" placeholder="Model Name" value={aiConfig.openaiModel} onChange={e => setAiConfigState({...aiConfig, openaiModel: e.target.value})} className="w-full bg-slate-50 border p-2 rounded-xl" />
                </div>
              )}
              <div className="bg-amber-50 p-2 rounded-xl text-amber-900">Hôm nay: {aiUsage.calls} lượt &middot; ~{Math.round(aiUsage.estimatedChars/1000)}k ký tự</div>
              <button onClick={handleSaveConfig} className="w-full bg-amber-600 text-white py-2 rounded-xl font-bold">Lưu</button>
            </div>
          )}
        </div>
      </div>
      <QuickGuideModal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
      />
      <AchievementsPanel
        isOpen={isAchievementsOpen}
        onClose={() => setIsAchievementsOpen(false)}
      />
    </header>
  );
}
