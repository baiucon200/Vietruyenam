'use client';
import { useState, useEffect } from 'react';

interface AchievementItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  current: number;
  target: number;
  unlocked: boolean;
}

export default function AchievementsPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    async function fetchAchievements() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch('/api/achievements');
        if (res.ok) {
          const data = await res.json();
          setAchievements(data.achievements || []);
        } else {
          setError('Không thể tải thành tích cá nhân');
        }
      } catch {
        setError('Lỗi kết nối khi tải thành tích');
      } finally {
        setLoading(false);
      }
    }
    fetchAchievements();
  }, [isOpen]);

  if (!isOpen) return null;

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-amber-50/50">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🏆</span>
            <div>
              <h2 className="font-extrabold text-slate-900 text-base sm:text-lg">Thành tích cá nhân</h2>
              <p className="text-xs text-slate-500 font-medium">
                Đã mở khóa <span className="font-bold text-amber-600">{unlockedCount}</span> / {achievements.length} huy hiệu
              </p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 font-bold transition">
            ✕
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-3 flex-1">
          {loading && (
            <div className="py-12 text-center text-slate-400 text-xs font-medium animate-pulse">
              Đang tính toán thành tích on-the-fly từ dữ liệu truyện...
            </div>
          )}

          {error && !loading && (
            <div className="py-8 text-center text-rose-600 text-xs font-medium bg-rose-50 rounded-2xl p-4">
              {error}
            </div>
          )}

          {!loading && !error && achievements.length === 0 && (
            <div className="py-12 text-center text-slate-400 text-xs">
              Chưa có dữ liệu thành tích nào.
            </div>
          )}

          {!loading && !error && achievements.map(item => {
            const percentage = Math.min(100, Math.round((item.current / item.target) * 100));
            return (
              <div key={item.id} className={`p-3.5 sm:p-4 rounded-2xl border transition flex items-start gap-3.5 ${item.unlocked ? 'bg-gradient-to-br from-amber-50/75 via-white to-amber-50/30 border-amber-300 shadow-xs' : 'bg-slate-50/80 border-slate-200 opacity-75'}`}>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-xs ${item.unlocked ? 'bg-amber-500 text-white shadow-amber-200' : 'bg-slate-200 grayscale'}`}>
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`font-bold text-sm truncate ${item.unlocked ? 'text-amber-950' : 'text-slate-700'}`}>{item.title}</h3>
                    <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${item.unlocked ? 'bg-amber-200/80 text-amber-900' : 'bg-slate-200 text-slate-600'}`}>
                      {item.unlocked ? 'Đã mở khóa' : `${item.current} / ${item.target}`}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                  {!item.unlocked && (
                    <div className="pt-1.5 space-y-1">
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${percentage}%` }}></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
          <span>💡 Thành tích được tự động tổng hợp từ hoạt động viết truyện.</span>
          <button onClick={onClose} className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl font-bold transition">Đóng</button>
        </div>
      </div>
    </div>
  );
}
