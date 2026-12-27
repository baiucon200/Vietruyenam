'use client';
import { useState, useEffect } from 'react';

export default function IdeasPage() {
  const [ideas, setIdeas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [genre, setGenre] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const p = new URLSearchParams();
        if (genre) p.append('genre', genre);
        if (status) p.append('status', status);
        const res = await fetch(`/api/ideas?${p.toString()}`);
        if (res.ok) setIdeas(await res.json());
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [genre, status]);

  const badge = (s: string) => {
    if (s === 'OPEN') return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">Đang thảo luận</span>;
    if (s === 'FORKABLE') return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Sẵn sàng rẽ nhánh</span>;
    return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">Đã chốt</span>;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 w-full flex-1 flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">🌱 Hạt giống Ý tưởng & Phản biện</h1>
          <p className="text-slate-600 text-sm mt-1">Khám phá tiền đề, nhận phản biện chuyên sâu và biến ý tưởng thành bộ truyện mới.</p>
        </div>
        <a href="/series" className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition">
          &larr; Về trang chủ & Truyện của tôi
        </a>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap gap-4 items-center mb-6 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-500">Thể loại:</span>
          <input type="text" placeholder="Lọc thể loại..." value={genre} onChange={e => setGenre(e.target.value)} className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20" />
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-500">Trạng thái:</span>
          <select value={status} onChange={e => setStatus(e.target.value)} className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20">
            <option value="">Tất cả</option>
            <option value="OPEN">Đang thảo luận</option>
            <option value="FORKABLE">Sẵn sàng rẽ nhánh</option>
            <option value="SETTLED">Đã chốt</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-sm">Đang tải...</div>
      ) : ideas.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 text-sm">Chưa có hạt giống ý tưởng nào.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ideas.map(item => (
            <div key={item.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">{item.genre}</span>
                    {item.authorId === 'ai_daily_seed' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1">
                        🤖 Ý tưởng mỗi ngày
                      </span>
                    )}
                  </div>
                  {badge(item.status)}
                </div>
                <h2 className="font-bold text-slate-900 text-base mb-2 line-clamp-2 hover:text-amber-600 transition">
                  <a href={`/ideas/${item.id}`}>{item.title}</a>
                </h2>
                <div className="space-y-2 mb-4 text-xs text-slate-600">
                  <div>
                    <strong className="text-slate-800">Tiền đề:</strong>
                    <p className="line-clamp-3 mt-0.5 text-slate-700">{item.premise}</p>
                  </div>
                  <div>
                    <strong className="text-slate-800">Điểm kẹt:</strong>
                    <p className="line-clamp-2 mt-0.5 text-rose-600 font-medium">{item.stuckPoint}</p>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto text-xs">
                <span className="text-slate-400">{item._count?.critiques ?? 0} phản biện</span>
                <a href={`/ideas/${item.id}`} className="bg-slate-100 hover:bg-amber-600 hover:text-white text-slate-800 px-3 py-1.5 rounded-xl font-bold transition">
                  Chi tiết &rarr;
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
