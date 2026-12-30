'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

interface AchievementItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  current: number;
  target: number;
  unlocked: boolean;
}

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [statsData, setStatsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError('');
      try {
        const [achRes, statsRes] = await Promise.all([
          fetch('/api/achievements'),
          fetch('/api/stats/daily')
        ]);
        if (achRes.ok) {
          const achData = await achRes.json();
          setAchievements(achData.achievements || []);
        } else {
          setError('Không thể tải thành tích cá nhân');
        }
        if (statsRes.ok) {
          const stData = await statsRes.json();
          setStatsData(stData);
        }
      } catch {
        setError('Lỗi kết nối khi tải thành tích');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 w-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🏆</span>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Thành tích cá nhân</h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Đã mở khóa <span className="font-bold text-amber-600">{unlockedCount}</span> / {achievements.length} huy hiệu
            </p>
          </div>
        </div>
        <Link
          href="/series"
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5 shadow-2xs"
        >
          &larr; Quay lại danh sách truyện
        </Link>
      </div>

      {statsData && (
        <div className="bg-amber-50/75 border border-amber-200/80 p-4 rounded-2xl space-y-2 shadow-xs">
          <div className="font-bold text-amber-900 flex items-center justify-between">
            <span className="text-sm">⚡ Thói quen hôm nay</span>
            <span className="bg-amber-200/80 px-2.5 py-0.5 rounded-full text-xs text-amber-900 font-extrabold">Streak: {statsData.streak} ngày</span>
          </div>
          {(statsData.today?.wordsWritten || 0) > 0 && (
            <div className="text-slate-700 bg-white/90 p-3 rounded-xl border border-amber-100 text-xs leading-relaxed italic">
              💡 {getSuggestionByStyle(statsData.authorStyle)}
            </div>
          )}
        </div>
      )}

      {loading && (
        <div className="py-20 text-center text-slate-400 text-sm font-medium animate-pulse">
          Đang tính toán thành tích on-the-fly từ dữ liệu truyện...
        </div>
      )}

      {error && !loading && (
        <div className="py-8 text-center text-rose-600 text-xs sm:text-sm font-medium bg-rose-50 rounded-2xl p-6 border border-rose-200">
          {error}
        </div>
      )}

      {!loading && !error && achievements.length === 0 && (
        <div className="py-16 text-center text-slate-400 text-xs sm:text-sm">
          Chưa có dữ liệu thành tích nào.
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map(item => {
            const percentage = Math.min(100, Math.round((item.current / item.target) * 100));
            return (
              <div
                key={item.id}
                className={`p-4 sm:p-5 rounded-2xl border transition flex items-start gap-4 ${
                  item.unlocked
                    ? 'bg-gradient-to-br from-amber-50/80 via-white to-amber-50/45 border-amber-300 shadow-sm'
                    : 'bg-white/80 border-slate-200 opacity-80'
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-xs ${
                    item.unlocked ? 'bg-amber-500 text-white shadow-amber-200' : 'bg-slate-200 grayscale'
                  }`}
                >
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`font-bold text-sm sm:text-base truncate ${item.unlocked ? 'text-amber-950' : 'text-slate-700'}`}>
                      {item.title}
                    </h3>
                    <span
                      className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full shrink-0 ${
                        item.unlocked ? 'bg-amber-200/80 text-amber-900' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {item.unlocked ? 'Đã mở khóa' : `${item.current} / ${item.target}`}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  {!item.unlocked && (
                    <div className="pt-2 space-y-1">
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-amber-500 h-full rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <span>💡 Thành tích được tự động tổng hợp từ hoạt động viết truyện dài kỳ nối chuỗi của bạn.</span>
        <Link
          href="/series"
          className="bg-amber-600 hover:bg-amber-500 text-white px-5 py-2.5 rounded-xl font-bold transition shadow-xs"
        >
          Quay lại danh sách truyện &rarr;
        </Link>
      </div>
    </div>
  );
}
