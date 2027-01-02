'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getAiConfig, saveAiConfig, getAiUsage, AiConfig, AiUsage } from '@/lib/aiClient';
import AiConfigModal from '@/components/AiConfigModal';
import NewSeriesModal from '@/components/NewSeriesModal';

export default function ClientHeader({
  user,
  version,
  onToggleLeft,
  onToggleLeftSidebar,
  seriesTitle,
  chapterTitle,
  onChangeChapterTitle,
}: {
  user: any;
  version?: string;
  onToggleLeft?: () => void;
  onToggleLeftSidebar?: () => void;
  seriesTitle?: string;
  chapterTitle?: string;
  onChangeChapterTitle?: (value: string) => void;
}) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [fsz, setFsz] = useState('18px');
  const [avatarError, setAvatarError] = useState(false);
  const [isNewSeriesOpen, setIsNewSeriesOpen] = useState(false);
  const [isAiConfigModalOpen, setIsAiConfigModalOpen] = useState(false);
  const [isWorkspacePage, setIsWorkspacePage] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);

  const headerHiddenRef = useRef(false);
  const lastScrollYRef = useRef(0);
  const lastScrollElRef = useRef<HTMLElement | null>(null);
  const rafIdRef = useRef<number | null>(null);

  const setHiddenState = useCallback((next: boolean) => {
    if (headerHiddenRef.current === next) return;
    headerHiddenRef.current = next;
    setHeaderHidden(next);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('vietruyenam_header_visibility', { detail: { hidden: next } })
      );
    }
  }, []);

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

  const showToggle = onToggleLeftSidebar || onToggleLeft || isWorkspacePage;
  const hasChapterContext = Boolean(seriesTitle || typeof chapterTitle === 'string');

  const handleToggle = () => {
    if (onToggleLeftSidebar) {
      onToggleLeftSidebar();
    } else if (onToggleLeft) {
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

  useEffect(() => {
    const handleOpenModal = () => setIsNewSeriesOpen(true);
    window.addEventListener('open-new-series-modal', handleOpenModal);
    return () => {
      window.removeEventListener('open-new-series-modal', handleOpenModal);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const getScrollY = (target: EventTarget | null): { y: number; el: HTMLElement | null } => {
      if (target instanceof HTMLElement) {
        return { y: target.scrollTop, el: target };
      }
      return { y: window.scrollY || 0, el: null };
    };

    const handleScroll = (event: Event) => {
      const { y, el } = getScrollY(event.target);

      if (lastScrollElRef.current !== el) {
        lastScrollElRef.current = el;
        lastScrollYRef.current = y;
      }

      if (rafIdRef.current !== null) return;
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        const currentY = el ? el.scrollTop : window.scrollY || 0;
        const lastY = lastScrollYRef.current;
        const delta = currentY - lastY;

        if (currentY <= 64) {
          setHiddenState(false);
        } else if (delta > 8 && currentY > 64) {
          setMenuOpen(false);
          setHiddenState(true);
        } else if (delta < -8) {
          setHiddenState(false);
        }

        lastScrollYRef.current = currentY;
      });
    };

    lastScrollYRef.current = window.scrollY || 0;
    document.addEventListener('scroll', handleScroll, { capture: true, passive: true });

    return () => {
      document.removeEventListener('scroll', handleScroll, { capture: true });
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [setHiddenState]);

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', {
        method: 'POST',
      });
      if (res.ok) {
        window.location.assign('/');
        return;
      }
    } catch {
      // ignore
    }
    // Fallback nếu API chỉ hỗ trợ GET hoặc POST thất bại
    window.location.assign('/api/auth/logout');
  };

  const handleToggleMenu = () => {
    setMenuOpen((prev) => !prev);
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

  const hasConfigured =
    aiConfig.provider === 'openai'
      ? !!aiConfig.openaiKey.trim() && !!aiConfig.openaiModel.trim()
      : !!aiConfig.geminiKey.trim();

  return (
    <>
      <header
        className={`border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-50 max-w-full overflow-x-clip px-2.5 sm:px-6 py-2.5 sm:py-3.5 flex flex-wrap md:flex-nowrap items-center justify-between gap-2 sm:gap-3 shadow-xs transition-transform duration-200 will-change-transform ${
          headerHidden ? '-translate-y-full pointer-events-none' : 'translate-y-0'
        }`}
      >
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0">
          {showToggle && (
            <button
              type="button"
              onClick={handleToggle}
              aria-label="Mở/đóng cây thư mục"
              title="Mở/đóng cây thư mục"
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 p-1.5 sm:p-2 rounded-xl border border-slate-200 transition flex items-center justify-center shrink-0 shadow-2xs"
            >
              ☰
            </button>
          )}
          <a
            href="/"
            className="flex items-center gap-1.5 sm:gap-2 font-extrabold text-amber-600 text-lg sm:text-2xl shrink-0"
          >
            <img
              src="/images/logo-vietruyenam.png"
              alt="Vietruyenam"
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg object-cover shrink-0"
            />
            <span className="truncate max-w-[118px] sm:max-w-none">Vietruyenam</span>
          </a>
        </div>

        {hasChapterContext && (
          <div className="order-3 md:order-none w-full md:w-auto flex items-center gap-1.5 min-w-0 md:flex-1 max-w-full md:max-w-xl px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-slate-100/90 border border-slate-200/80 text-xs sm:text-sm">
            <button
              type="button"
              onClick={handleToggle}
              className="text-slate-600 hover:text-amber-700 font-semibold truncate shrink-0 transition flex items-center gap-1 cursor-pointer"
              title="Đóng/mở cây thư mục"
            >
              <span>📖</span>
              {seriesTitle ? (
                <span className="truncate max-w-[105px] sm:max-w-[180px]">{seriesTitle}</span>
              ) : null}
              {seriesTitle && typeof chapterTitle === 'string' ? (
                <span className="text-slate-400">›</span>
              ) : null}
            </button>
            {typeof chapterTitle === 'string' && onChangeChapterTitle ? (
              <input
                type="text"
                value={chapterTitle}
                onChange={(e) => onChangeChapterTitle(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-bold text-slate-900 focus:outline-none flex-1 min-w-[72px] truncate"
                title="Tên chương"
                placeholder="Tên chương..."
              />
            ) : (
              <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                {chapterTitle || ''}
              </span>
            )}
          </div>
        )}

        <div className="flex items-center gap-1 sm:gap-2 text-xs shrink-0">
          <div className="relative group">
            <a
              href="/series?tab=mine"
              className="bg-amber-600 hover:bg-amber-500 text-white px-2 sm:px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1 shrink-0 shadow-2xs"
            >
              ✍️ <span className="hidden sm:inline">My product</span>
              <span className="sm:hidden">Workspace</span>
            </a>
            <div className="opacity-0 invisible group-hover:opacity-100 group-hover:visible focus-within:opacity-100 focus-within:visible transition pt-1.5 absolute left-0 top-full z-50">
              <button
                type="button"
                onClick={() => {
                  setIsNewSeriesOpen(true);
                  window.dispatchEvent(new Event('open-new-series-modal'));
                }}
                className="bg-white hover:bg-slate-50 text-slate-700 px-3 py-2 rounded-xl font-bold transition flex items-center gap-1.5 shrink-0 shadow-xl border border-slate-200 whitespace-nowrap"
                title="Tạo bộ truyện mới"
              >
                + <span>Tạo truyện mới</span>
              </button>
            </div>
          </div>

          <a
            href="/ideas"
            className="hidden sm:flex bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 sm:px-2.5 py-1.5 rounded-xl font-bold transition items-center gap-1 shrink-0"
          >
            🌱 <span className="hidden md:inline">Hạt giống ý tưởng</span>
            <span className="md:hidden">Ý tưởng</span>
          </a>

          <a
            href="/upgrade"
            className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-1.5 sm:px-2.5 py-1.5 rounded-xl font-bold transition flex items-center gap-1 shrink-0"
            title="Nâng cấp PRO"
          >
            👑 <span className="hidden md:inline">Nâng cấp PRO</span>
            <span className="hidden sm:inline md:hidden">PRO</span>
          </a>

          {/* Khối thống nhất Nút Tài khoản & Cài đặt AI */}
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={handleToggleMenu}
              className="flex items-center gap-1.5 sm:gap-2 bg-slate-100 hover:bg-slate-200 px-2 sm:px-3 py-1.5 rounded-xl font-semibold text-slate-700 transition border border-slate-200/80 shadow-2xs"
              title="Tài khoản & Cài đặt AI"
            >
              <div className="relative flex items-center shrink-0">
                {user ? (
                  <div className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-xs">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full bg-slate-300 text-slate-700 flex items-center justify-center font-bold text-xs">
                    👤
                  </div>
                )}
                <span
                  className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white ${
                    hasConfigured ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                  title={hasConfigured ? 'AI đã cấu hình' : 'AI chưa cấu hình'}
                />
              </div>
              <span className="hidden sm:inline truncate max-w-[90px] sm:max-w-[130px] font-bold">
                {user ? user.name : 'Tài khoản & AI'}
              </span>
              <span className="text-slate-400 text-[10px]">&or;</span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-84 bg-white border border-slate-200 rounded-2xl p-4 space-y-4 shadow-2xl z-50 text-xs text-slate-800">
                <div className="flex justify-between items-center font-bold border-b pb-2.5">
                  <span className="text-sm text-slate-900">Tài khoản & Cài đặt AI</span>
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    className="w-6 h-6 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500"
                  >
                    ✕
                  </button>
                </div>

                {/* Phần thông tin tài khoản */}
                {user ? (
                  <div className="space-y-2 bg-slate-50/80 p-3 rounded-xl border border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        window.location.assign('/profile');
                      }}
                      className="w-full text-left flex items-center justify-between gap-2 p-1.5 -mx-1.5 rounded-xl hover:bg-slate-100 transition group cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 text-sm truncate group-hover:text-amber-600 transition">{user.name}</div>
                        <div className="text-slate-500 truncate text-[11px]">{user.email || ''}</div>
                      </div>
                      <span className="text-xs text-slate-400 group-hover:text-amber-600 font-extrabold pr-1">&rarr;</span>
                    </button>
                  </div>
                ) : (
                  <div className="bg-amber-50/80 border border-amber-200/60 p-3 rounded-xl flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-amber-900">Khách / Chưa đăng nhập</div>
                      <div className="text-[11px] text-amber-700">
                        Đăng nhập để đồng bộ thói quen và streak
                      </div>
                    </div>
                    <a
                      href="/api/auth/login"
                      className="bg-amber-600 hover:bg-amber-500 text-white px-3 py-1.5 rounded-xl font-bold shrink-0"
                    >
                      Đăng nhập
                    </a>
                  </div>
                )}

                {/* Thống kê thói quen (nếu có user) */}
                {user && (
                  <a
                    href="/achievements"
                    onClick={() => setMenuOpen(false)}
                    className="w-full text-left px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-xl font-bold transition flex items-center justify-between border border-amber-200/60"
                  >
                    <span>🏆 Thành tích cá nhân & Thống kê</span>
                    <span className="text-xs text-amber-600 font-extrabold">&rarr;</span>
                  </a>
                )}

                {/* Các nút điều hướng trong popover: Cài đặt AI, Hướng dẫn, Thành tựu */}
                <div className="space-y-2 pt-1 border-t">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setIsAiConfigModalOpen(true);
                    }}
                    className="w-full text-left px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold transition flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full inline-block ${
                          hasConfigured ? 'bg-emerald-500' : 'bg-rose-500'
                        }`}
                      />
                      ⚙️ Cài đặt AI (Gemini / OpenAI)
                    </span>
                    <span className="text-xs text-slate-500">&rarr;</span>
                  </button>

                  <a
                    href="/guide"
                    onClick={() => setMenuOpen(false)}
                    className="w-full text-left px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold transition flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">❓ Hướng dẫn & Mẹo dùng nhanh</span>
                    <span className="text-xs text-slate-500">&rarr;</span>
                  </a>

                  {user && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        handleLogout();
                      }}
                      className="w-full text-left px-3 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/70 rounded-xl font-bold transition flex items-center justify-between cursor-pointer"
                    >
                      <span>🚪 Đăng xuất</span>
                      <span className="text-xs text-rose-500 font-extrabold">&rarr;</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <AiConfigModal
        isOpen={isAiConfigModalOpen}
        onClose={() => setIsAiConfigModalOpen(false)}
        onSaved={() => {
          setAiConfigState(getAiConfig());
          setAiUsageState(getAiUsage());
        }}
      />
      <NewSeriesModal
        isOpen={isNewSeriesOpen}
        onClose={() => setIsNewSeriesOpen(false)}
      />
    </>
  );
}