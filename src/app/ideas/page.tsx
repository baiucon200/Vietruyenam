'use client';

import { useState, useEffect, useCallback } from 'react';

const GENRES = [
  'Huyền Huyễn',
  'Tiên Hiệp',
  'Đô Thị',
  'Khoa Huyễn',
  'Kỳ Ảo',
  'Trinh Thám / Kinh Dị',
  'Lịch Sử / Quân Sự',
  'Khác',
];

interface IdeaItem {
  id: string;
  title: string;
  premise: string;
  stuckPoint: string;
  genre: string;
  status: string;
  authorId: string;
  authorName?: string;
  _count?: { critiques: number };
}

export default function IdeasPage() {
  const [ideas, setIdeas] = useState<IdeaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [genre, setGenre] = useState('');
  const [status, setStatus] = useState('');

  // State modal tạo ý tưởng mới
  const [openModal, setOpenModal] = useState(false);
  const [title, setTitle] = useState('');
  const [newGenre, setNewGenre] = useState(GENRES[0]);
  const [premise, setPremise] = useState('');
  const [stuckPoint, setStuckPoint] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const loadIdeas = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const p = new URLSearchParams();
      if (genre) p.set('genre', genre);
      if (status) p.set('status', status);
      const query = p.toString();
      const res = await fetch(`/api/ideas${query ? `?${query}` : ''}`);
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'Không tải được danh sách ý tưởng');
        return;
      }
      setIdeas(Array.isArray(data) ? data : []);
    } catch {
      setErrorMsg('Lỗi kết nối khi tải danh sách ý tưởng');
    } finally {
      setLoading(false);
    }
  }, [genre, status]);

  useEffect(() => {
    loadIdeas();
  }, [loadIdeas]);

  const handleCreateIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    try {
      setSubmitting(true);
      const res = await fetch('/api/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          genre: newGenre,
          premise,
          stuckPoint,
          status: 'OPEN',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data?.error || 'Không tạo được ý tưởng');
        return;
      }
      setTitle('');
      setPremise('');
      setStuckPoint('');
      setNewGenre(GENRES[0]);
      setOpenModal(false);
      await loadIdeas();
    } catch {
      setFormError('Lỗi kết nối khi gửi ý tưởng');
    } finally {
      setSubmitting(false);
    }
  };

  const badge = (s: string) => {
    if (s === 'OPEN') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
          Đang thảo luận
        </span>
      );
    }
    if (s === 'FORKABLE') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
          Sẵn sàng rẽ nhánh
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
        Đã chốt
      </span>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 w-full flex-1 flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            🌱 Hạt giống Ý tưởng & Phản biện
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Khám phá tiền đề, nhận phản biện chuyên sâu và biến ý tưởng thành bộ truyện mới.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setFormError('');
              setOpenModal(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition cursor-pointer"
          >
            + Tạo hạt giống
          </button>
          <a
            href="/series?tab=mine"
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition"
          >
            &larr; Truyện của tôi
          </a>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap gap-4 items-center mb-6 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-500">Thể loại:</span>
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="">Tất cả thể loại</option>
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-500">Trạng thái:</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="">Tất cả</option>
            <option value="OPEN">Đang thảo luận</option>
            <option value="FORKABLE">Sẵn sàng rẽ nhánh</option>
            <option value="SETTLED">Đã chốt</option>
          </select>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-sm">Đang tải...</div>
      ) : ideas.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
          <p className="text-slate-500 text-sm">Chưa có hạt giống ý tưởng nào khớp bộ lọc.</p>
          <button
            type="button"
            onClick={() => {
              setFormError('');
              setOpenModal(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition cursor-pointer"
          >
            + Tạo hạt giống ý tưởng đầu tiên
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ideas.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      {item.genre}
                    </span>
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
                <a
                  href={`/ideas/${item.id}`}
                  className="bg-slate-100 hover:bg-amber-600 hover:text-white text-slate-800 px-3 py-1.5 rounded-xl font-bold transition"
                >
                  Chi tiết &rarr;
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {openModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-slate-900">Tạo hạt giống ý tưởng</h2>
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-xl text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateIdea} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tiêu đề ý tưởng *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Kẻ thừa kế tiệm sửa ký ức ở phố cổ..."
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Thể loại *</label>
                <select
                  value={newGenre}
                  onChange={(e) => setNewGenre(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                >
                  {GENRES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tiền đề cốt truyện *</label>
                <textarea
                  required
                  rows={3}
                  value={premise}
                  onChange={(e) => setPremise(e.target.value)}
                  placeholder="Bối cảnh, nhân vật chính, động lực mở đầu..."
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Điểm kẹt cần phản biện *</label>
                <textarea
                  required
                  rows={2}
                  value={stuckPoint}
                  onChange={(e) => setStuckPoint(e.target.value)}
                  placeholder="Chỗ nào đang dễ vỡ logic, trùng motif hoặc khó triển khai dài hơi?"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white font-bold text-xs cursor-pointer"
                >
                  {submitting ? 'Đang lưu...' : 'Đăng hạt giống'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}