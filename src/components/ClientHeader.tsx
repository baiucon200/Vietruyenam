'use client';
import { useState, useEffect, useRef } from 'react';
import { getAiConfig, saveAiConfig, getAiUsage, resetAiUsage, AiConfig, AiUsage } from '@/lib/aiClient';
import QuickGuideModal from '@/components/workspace/QuickGuideModal';
import AchievementsPanel from '@/components/AchievementsPanel';

export default function ClientHeader({ user, version, onToggleLeft }: { user: any; version?: string; onToggleLeft?: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const [statsData, setStatsData] = useState<any>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [fsz, setFsz] = useState('18px');
  const [avatarError, setAvatarError] = useState(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [isWorkspacePage, setIsWorkspacePage] = useState(false);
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
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const checkPath = () => {
        const path = window.location.pathname;
        setIsWorkspacePage(/^\/series\/[^/]+$/.test(path));
      };
      checkPath();
      window.addEventListener('popstate', checkPath);
      return () => window.removeEventListener('popstate', checkPath);
    }
  }, []);

  const showToggle = onToggleLeft || isWorkspacePage;

  const handleToggle = () => {
    if (onToggleLeft) {
      onToggleLeft();
    } else {
      window.dispatchEvent(new CustomEvent('vietruyenam_toggle_left'));
    }
  };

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
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleMenu = async () => {
    const nextOpen = !menuOpen;
    setMenuOpen(nextOpen);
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
    setMenuOpen(false);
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
      <div className="flex items-center gap-2 shrink-0">
        {showToggle && (
          <button
            type="button"
            onClick={handleToggle}
            className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-xl border border-slate-200 transition flex items-center justify-center shrink-0 shadow-2xs"
            title="Mở/đóng danh sách Tập & chương"
          >
            ☰
          </button>
        )}
        <a href="/" className="flex items-center gap-2 font-extrabold text-amber-600 text-xl sm:text-2xl shrink-0">
          <img src="/images/logo-vietruyenam.png" alt="Vietruyenam" className="w-7 h-7 rounded-lg object-cover" />
          <span>Vietruyenam</span>
        </a>
      </div>
      <div className="flex items-center gap-1.5 sm:gap-3 text-xs">
        <a href="/series" className="bg-amber-600 hover:bg-amber-500 text-white px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl font-bold transition flex items-center gap-1 shrink-0 shadow-2xs">
          ✍️ <span className="hidden sm:inline">My product</span><span className="sm:hidden">Workspace</span>
        </a>
        <a href="/ideas" className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl font-bold transition flex items-center gap-1 shrink-0">
          🌱 <span className="hidden md:inline">Hạt giống ý tưởng</span><span className="md:hidden">Ý tưởng</span>
        </a>
      </div>
      <div className="flex items-center gap-1.5 sm:gap-3 text-xs">
        <a href="/ideas" className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl font-bold transition flex items-center gap-1 shrink-0">
          🌱 <span className="hidden md:inline">Hạt giống ý tưởng</span><span className="md:hidden">Ý tưởng</span>
        </a>
        <a
          href="/guide"
          className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl font-bold transition flex items-center gap-1 shrink-0 whitespace-nowrap"
          title="Mẹo dùng nhanh & Hướng dẫn trực quan"
        >
          ❓ <span className="hidden md:inline">Mẹo dùng nhanh</span><span className="md:hidden">Mẹo</span>
        </a>
        <a href="/upgrade" className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl font-bold transition flex items-center gap-1 shrink-0">
          👑 <span className="hidden sm:inline">Nâng cấp PRO</span><span className="sm:hidden">PRO</span>
        </a>
        {/* Khối thống nhất Nút Tài khoản & Cài đặt AI */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            onClick={handleToggleMenu}
            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-2.5 sm:px-3 py-1.5 rounded-xl font-semibold text-slate-700 transition border border-slate-200/80 shadow-2xs"
            title="Tài khoản & Cài đặt AI"
          >
            <div className="relative flex items-center">
              {user ? (
                <div className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-xs">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
              ) : (
                <div className="w-6 h-6 rounded-full bg-slate-300 text-slate-700 flex items-center justify-center font-bold text-xs">
                  👤
                </div>
              )}
              <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white ${hasConfigured ? 'bg-emerald-500' : 'bg-rose-500'}`} title={hasConfigured ? 'AI đã cấu hình' : 'AI chưa cấu hình'}></span>
            </div>
            <span className="truncate max-w-[90px] sm:max-w-[130px] font-bold">
              {user ? user.name : 'Tài khoản & AI'}
            </span>
            <span className="text-slate-400 text-[10px]">&or;</span>
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-76 sm:w-84 bg-white border border-slate-200 rounded-2xl p-4 space-y-4 shadow-2xl z-50 text-xs text-slate-800">
              <div className="flex justify-between items-center font-bold border-b pb-2.5">
                <span className="text-sm text-slate-900">Tài khoản & Cài đặt AI</span>
                <button onClick={() => setMenuOpen(false)} className="w-6 h-6 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500">✕</button>
              </div>

              {/* Phần thông tin tài khoản */}
              {user ? (
                <div className="space-y-2 bg-slate-50/80 p-3 rounded-xl border border-slate-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-900 text-sm">{user.name}</div>
                      <div className="text-slate-500 truncate text-[11px]">{user.email || ''}</div>
                    </div>
                    <a href="/api/auth/logout" className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-2.5 py-1 rounded-lg font-bold text-[11px] transition">
                      Đăng xuất
                    </a>
                  </div>
                </div>
              ) : (
                <div className="bg-amber-50/80 border border-amber-200/60 p-3 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="font-bold text-amber-900">Khách / Chưa đăng nhập</div>
                    <div className="text-[11px] text-amber-700">Đăng nhập để đồng bộ thói quen và streak</div>
                  </div>
                  <a href="/api/auth/login" className="bg-amber-600 hover:bg-amber-500 text-white px-3 py-1.5 rounded-xl font-bold shrink-0">
                    Đăng nhập
                  </a>
                </div>
              )}

              {/* Thống kê thói quen (nếu có user) */}
              {user && (
                <>
                  {statsLoading && <div className="text-slate-400 py-1 text-center">Đang tải thống kê...</div>}
                  {statsData && !statsLoading && (
                    <div className="bg-amber-50/70 border border-amber-200/60 p-3 rounded-xl space-y-2">
                      <div className="font-bold text-amber-900 flex items-center justify-between">
                        <span>⚡ Thói quen hôm nay</span>
                        <span className="bg-amber-200/70 px-2 py-0.5 rounded-full text-[11px] text-amber-900 font-extrabold">Streak: {statsData.streak} ngày</span>
                      </div>
                      {(statsData.today?.wordsWritten || 0) > 0 && (
                        <div className="text-slate-700 bg-white/90 p-2 rounded-lg border border-amber-100 text-[11px] leading-relaxed italic">
                          💡 {getSuggestionByStyle(statsData.authorStyle)}
                        </div>
                      )}
                    </div>
                  )}
                  <a
                    href="/achievements"
                    onClick={() => setMenuOpen(false)}
                    className="w-full text-left px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-xl font-bold transition flex items-center justify-between border border-amber-200/60"
                  >
                    <span>🏆 Thành tích cá nhân & Thống kê</span>
                    <span className="text-xs text-amber-600 font-extrabold">&rarr;</span>
                  </a>
                </>
              )}
              {/* Phần Cài đặt AI */}
              <div className="border-t pt-3 space-y-2.5">
                <div className="font-bold text-slate-900 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-bold">
                    <span className={`w-2 h-2 rounded-full inline-block ${hasConfigured ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                    ⚙️ Cấu hình AI (Gemini / OpenAI)
                  </span>
                </div>
                <select
                  value={aiConfig.provider}
                  onChange={e => {
                    const provider = e.target.value;
                    if (provider === 'gemini' || provider === 'openai') {
                      setAiConfigState({...aiConfig, provider});
                    }
                  }}
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-xl text-xs font-semibold"
                >
                  <option value="gemini">Gemini (Mặc định)</option>
                  <option value="openai">OpenAI-compatible</option>
                </select>

                {aiConfig.provider === 'gemini' ? (
                  <input
                    type="password"
                    placeholder="Nhập Gemini API Key"
                    value={aiConfig.geminiKey}
                    onChange={e => setAiConfigState({...aiConfig, geminiKey: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded-xl text-xs"
                  />
                ) : (
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="Base URL (vd: https://api.openai.com/v1)"
                      value={aiConfig.openaiBaseUrl}
                      onChange={e => setAiConfigState({...aiConfig, openaiBaseUrl: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 p-2 rounded-xl text-xs"
                    />
                    <input
                      type="password"
                      placeholder="API Key"
                      value={aiConfig.openaiKey}
                      onChange={e => setAiConfigState({...aiConfig, openaiKey: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 p-2 rounded-xl text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Model Name (vd: gpt-4o)"
                      value={aiConfig.openaiModel}
                      onChange={e => setAiConfigState({...aiConfig, openaiModel: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 p-2 rounded-xl text-xs"
                    />
                  </div>
                )}

                <div className="bg-amber-50/80 border border-amber-200/50 p-2 rounded-xl text-amber-900 text-[11px] flex justify-between items-center">
                  <span>Hôm nay: {aiUsage.calls} lượt</span>
                  <span>~{Math.round(aiUsage.estimatedChars/1000)}k ký tự</span>
                </div>

                <button
                  onClick={handleSaveConfig}
                  className="w-full bg-amber-600 hover:bg-amber-500 text-white py-2 rounded-xl font-bold transition shadow-xs"
                >
                  Lưu cấu hình AI
                </button>
              </div>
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
