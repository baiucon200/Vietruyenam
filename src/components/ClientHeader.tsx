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
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-50 px-6 py-4 flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-4 min-w-0">
        <a href="/" className="flex items-center gap-2.5 group shrink-0 min-w-0">
          <img
            src="/images/logo-vietruyenam.png"
            alt="Vietruyenam Logo"
            className="w-10 h-10 rounded-2xl shadow-xs group-hover:scale-105 transition object-cover shrink-0"
          />
          <span className="text-2xl font-extrabold tracking-tight text-amber-600 group-hover:text-amber-700 transition truncate">Vietruyenam</span>
        </a>
      </div>
      <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
        {user ? (
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-2xl shadow-2xs">
            <div className="flex items-center gap-2.5 min-w-0">
              {renderAvatar("w-8 h-8 rounded-full object-cover border border-slate-300 shadow-2xs shrink-0", "w-8 h-8 rounded-full bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xs border border-amber-300 shrink-0")}
              <div className="flex flex-col min-w-0 text-left">
                <span className="font-bold text-slate-900 text-xs truncate">{user.name || 'Người dùng'}</span>
                <span className="text-slate-500 text-[10px] truncate">{user.email}</span>
              </div>
            </div>
            <a
              href="/api/auth/logout"
              className="text-xs bg-red-50 hover:bg-red-100 active:bg-red-200 text-red-700 font-bold px-3 py-2 rounded-xl border border-red-200 transition shrink-0 cursor-pointer"
            >
              Đăng xuất
            </a>
          </div>
        ) : (
          <a
            href="/api/auth/login"
            className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white text-sm font-bold py-2.5 px-4 rounded-xl shadow-sm transition cursor-pointer"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M12.24 10.285V13.5h6.806c-.275 1.765-2.056 5.174-6.806 5.174-4.095 0-7.439-3.389-7.439-7.584s3.344-7.584 7.439-7.584c2.333 0 3.894.99 4.785 1.843l2.55-2.464C17.92 1.83 15.358 1 12.24 1 6.038 1 1 6.038 1 12.24s5.038 11.24 11.24 11.24c6.486 0 10.785-4.551 10.785-10.965 0-.759-.079-1.334-.175-1.93h-21.36z"/>
            </svg>
            Đăng nhập Google
          </a>
        )}
        <div className="relative" ref={sRef}>
          <button
            onClick={() => { setSOpen(!sOpen); setAOpen(false); }}
            className="flex items-center justify-center bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 p-2.5 rounded-xl border border-slate-300 font-bold transition cursor-pointer"
            title="Cài đặt & Tùy chọn"
          >
            ⚙️ Cài đặt
          </button>
          {sOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl p-4 space-y-3.5 shadow-2xl z-50">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2"><h3 className="text-sm font-bold text-slate-900">⚙️ Cài đặt hệ thống</h3><button onClick={() => setSOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold px-1 text-xs">✕</button></div>
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Cỡ chữ (Lora):</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['16px', '18px', '20px', '22px'].map(sz => (
                      <button key={sz} onClick={() => { setFsz(sz); localStorage.setItem('vietruyenam_editor_font_size', sz); }} className={`py-1.5 font-bold rounded-lg border transition text-xs ${fsz === sz ? 'bg-amber-600 text-white border-amber-600 shadow-xs' : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'}`}>{sz}</button>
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
