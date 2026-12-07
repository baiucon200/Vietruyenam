'use client';
import { useState, useEffect, useRef } from 'react';

export default function ClientHeader({ user, version }: { user: any; version: string }) {
  const [sOpen, setSOpen] = useState(false);
  const [aOpen, setAOpen] = useState(false);
  const [fsz, setFsz] = useState('18px');
  const [key, setKey] = useState('');
  const [avatarError, setAvatarError] = useState(false);

  const sRef = useRef<HTMLDivElement>(null);
  const aRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = localStorage.getItem('vietruyenam_editor_font_size');
    if (s) setFsz(s);
    const k = localStorage.getItem('vietruyenam_gemini_key');
    if (k) setKey(k);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (sRef.current && !sRef.current.contains(event.target as Node)) {
        setSOpen(false);
      }
      if (aRef.current && !aRef.current.contains(event.target as Node)) {
        setAOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSOpen(false);
        setAOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const renderAvatar = (imgClassName: string, fallbackClassName: string) => {
    if (user && user.picture && !avatarError) {
      return (
        <img
          src={user.picture}
          alt={user.name || 'Avatar'}
          referrerPolicy="no-referrer"
          onError={() => setAvatarError(true)}
          className={imgClassName}
        />
      );
    }
    return (
      <div className={fallbackClassName}>
        {((user && (user.name || user.email)) || 'U').charAt(0).toUpperCase()}
      </div>
    );
  };

  return (
    <header className="border-b border-slate-200 bg-white/85 backdrop-blur sticky top-0 z-50 px-6 py-3.5 flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-4 min-w-0">
        <a href="/" className="flex items-center gap-2.5 group shrink-0 min-w-0">
          <img
            src="/images/logo-vietruyenam.png"
            alt="Vietruyenam Logo"
            className="w-9 h-9 rounded-xl shadow-xs group-hover:scale-105 transition object-cover shrink-0"
          />
          <span className="text-xl font-bold tracking-tight text-amber-600 group-hover:text-amber-700 transition truncate">Vietruyenam</span>
        </a>
      </div>
      <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
        <div className="relative" ref={sRef}>
          {user ? (
            <button
              onClick={() => { setSOpen(!sOpen); setAOpen(false); }}
              className="group flex items-center bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-300 font-semibold transition"
            >
              {renderAvatar("w-6 h-6 rounded-full object-cover border border-slate-300 shrink-0", "w-6 h-6 rounded-full bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xs border border-amber-300 shrink-0")}
              <span className="max-w-0 opacity-0 overflow-hidden group-hover:max-w-[180px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-200 whitespace-nowrap text-xs">
                Quản lý tài khoản
              </span>
            </button>
          ) : (
            <button
              onClick={() => { setSOpen(!sOpen); setAOpen(false); }}
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-300 font-semibold transition"
            >
              ⚙️ Cài đặt
            </button>
          )}
          {sOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl p-4 space-y-3.5 shadow-2xl z-50">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2"><h3 className="text-sm font-bold text-slate-900">⚙️ Cài đặt</h3><button onClick={() => setSOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold px-1 text-xs">✕</button></div>
              <div className="space-y-3 text-xs">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-500">Tài khoản Google</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${user ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{user ? 'Đã đăng nhập' : 'Chưa đăng nhập'}</span>
                  </div>
                  {user ? (
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {renderAvatar("w-8 h-8 rounded-full object-cover border border-slate-300 shadow-2xs shrink-0", "w-8 h-8 rounded-full bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xs border border-amber-300 shrink-0")}
                        <div className="flex flex-col min-w-0"><span className="font-bold text-slate-900 text-xs truncate">{user.name || 'Người dùng'}</span><span className="text-slate-500 text-[10px] truncate">{user.email}</span></div>
                      </div>
                      <a href="/api/auth/logout" className="text-[11px] bg-red-50 hover:bg-red-100 text-red-700 font-semibold px-2.5 py-1 rounded-lg border border-red-200 transition shrink-0">Đăng xuất</a>
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between gap-2">
                      <span className="text-slate-600 text-[11px]">Đăng nhập để đồng bộ dữ liệu.</span>
                      <a href="/api/auth/login" className="text-[11px] bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-3 py-1 rounded-lg shadow-xs transition shrink-0">Đăng nhập</a>
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Cỡ chữ (Lora):</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['16px', '18px', '20px', '22px'].map(sz => (
                      <button key={sz} onClick={() => { setFsz(sz); localStorage.setItem('vietruyenam_editor_font_size', sz); }} className={`py-1 font-bold rounded-lg border transition text-xs ${fsz === sz ? 'bg-amber-600 text-white border-amber-600 shadow-xs' : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'}`}>{sz}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Gemini Key:</label>
                  <div className="flex gap-1.5">
                    <input type="password" defaultValue={key} id="stK" placeholder="AIzaSy..." className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500" />
                    <button onClick={() => { const v = (document.getElementById('stK') as HTMLInputElement)?.value || ''; setKey(v); localStorage.setItem('vietruyenam_gemini_key', v.trim()); alert('Đã lưu!'); }} className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold transition shadow-xs">Lưu</button>
                  </div>
                </div>
                <div className="border-t border-slate-200 pt-2.5 mt-2.5 text-[11px] text-slate-500 space-y-1">
                  <div className="flex items-center justify-between font-medium"><span className="text-amber-600 font-bold">📖 Vietruyenam</span><span>&copy; 2026 Vietruyenam</span></div>
                  <div className="flex items-center gap-1.5 text-slate-600"><span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span><span>Tự động lưu bản thảo (Ctrl + S)</span></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
