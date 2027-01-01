'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';

interface CritiqueItem {
  id: string;
  label: 'PLOT_HOLE' | 'BRANCH' | 'REMIX' | string;
  content: string;
  authorName?: string;
  createdAt?: string;
}

interface IdeaDetail {
  id: string;
  title: string;
  premise: string;
  stuckPoint: string;
  genre: string;
  status: string;
  authorName?: string;
  critiques?: CritiqueItem[];
}

const LABELS = [
  { value: 'PLOT_HOLE', text: 'Soi lỗ hổng (PLOT_HOLE)' },
  { value: 'BRANCH', text: 'Gợi ý rẽ nhánh (BRANCH)' },
  { value: 'REMIX', text: 'Biến tấu / Remix (REMIX)' },
];

export default function IdeaDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;

  const [idea, setIdea] = useState<IdeaDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Form gửi phản biện
  const [label, setLabel] = useState('PLOT_HOLE');
  const [content, setContent] = useState('');
  const [postingCritique, setPostingCritique] = useState(false);
  const [critiqueError, setCritiqueError] = useState('');

  // Nút biến thành truyện
  const [converting, setConverting] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await fetch(`/api/ideas/${id}`);
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'Không tải được chi tiết ý tưởng');
        setIdea(null);
        return;
      }
      setIdea(data);
    } catch {
      setErrorMsg('Lỗi kết nối khi tải ý tưởng');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleSubmitCritique = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setCritiqueError('');
    try {
      setPostingCritique(true);
      const res = await fetch(`/api/ideas/${id}/critiques`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label, content }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCritiqueError(data?.error || 'Không gửi được phản biện');
        return;
      }
      setContent('');
      await loadDetail();
    } catch {
      setCritiqueError('Lỗi kết nối khi gửi phản biện');
    } finally {
      setPostingCritique(false);
    }
  };

  const handleConvertToSeries = async () => {
    if (!idea) return;
    setErrorMsg('');
    try {
      setConverting(true);
      const description = `[Thể loại: ${idea.genre}]\n\nTiền đề:\n${idea.premise}\n\nĐiểm kẹt ban đầu:\n${idea.stuckPoint}`;
      const res = await fetch('/api/series', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: idea.title,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'Không tạo được bộ truyện từ ý tưởng này');
        return;
      }
      const firstBook = data?.books?.[0];
      const firstChapter = firstBook?.chapters?.[0];
      const targetUrl =
        firstBook?.id && firstChapter?.id
          ? `/series/${data.id}?book=${firstBook.id}&chapter=${firstChapter.id}`
          : `/series/${data.id}`;
      router.push(targetUrl);
    } catch {
      setErrorMsg('Lỗi kết nối khi tạo bộ truyện mới');
    } finally {
      setConverting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center text-slate-400 text-sm">
        Đang tải chi tiết ý tưởng...
      </div>
    );
  }

  if (!idea) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-4">
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-2xl text-sm">
          {errorMsg || 'Không tìm thấy hạt giống ý tưởng.'}
        </div>
        <a
          href="/ideas"
          className="inline-block bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold"
        >
          &larr; Quay lại danh sách ý tưởng
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a
          href="/ideas"
          className="text-xs font-bold text-slate-600 hover:text-amber-600 transition"
        >
          &larr; Danh sách hạt giống ý tưởng
        </a>

        <button
          type="button"
          disabled={converting}
          onClick={handleConvertToSeries}
          className="bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition cursor-pointer"
        >
          {converting ? 'Đang khởi tạo truyện...' : '✨ Biến thành Truyện mới'}
        </button>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">
          {errorMsg}
        </div>
      )}

      <article className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-0.5 rounded-full font-bold bg-amber-50 text-amber-700 border border-amber-200">
            {idea.genre}
          </span>
          <span className="px-2.5 py-0.5 rounded-full font-bold bg-slate-100 text-slate-700">
            {idea.status}
          </span>
          {idea.authorName && (
            <span className="text-slate-400">Tác giả: {idea.authorName}</span>
          )}
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900">{idea.title}</h1>

        <div className="space-y-3 text-sm">
          <div>
            <h2 className="font-bold text-slate-800 mb-1">Tiền đề cốt truyện</h2>
            <p className="text-slate-700 whitespace-pre-line">{idea.premise}</p>
          </div>
          <div className="bg-rose-50/70 border border-rose-100 rounded-xl p-3.5">
            <h2 className="font-bold text-rose-800 mb-1">Điểm kẹt cần gỡ</h2>
            <p className="text-rose-700 whitespace-pre-line">{idea.stuckPoint}</p>
          </div>
        </div>
      </article>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-xs">
        <h2 className="text-base font-extrabold text-slate-900">
          Phản biện ({idea.critiques?.length ?? 0})
        </h2>

        <form onSubmit={handleSubmitCritique} className="space-y-3 border-b border-slate-100 pb-5">
          {critiqueError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-xl text-xs">
              {critiqueError}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-slate-50 font-semibold"
            >
              {LABELS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.text}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Nhập nhận xét, lỗ hổng logic hoặc hướng rẽ nhánh..."
              className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            />
            <button
              type="submit"
              disabled={postingCritique}
              className="bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer"
            >
              {postingCritique ? 'Đang gửi...' : 'Gửi phản biện'}
            </button>
          </div>
        </form>

        {!idea.critiques || idea.critiques.length === 0 ? (
          <p className="text-xs text-slate-400">Chưa có phản biện nào cho ý tưởng này.</p>
        ) : (
          <div className="space-y-3">
            {idea.critiques.map((c) => (
              <div
                key={c.id}
                className="border border-slate-100 bg-slate-50/70 rounded-xl p-3.5 space-y-1 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-amber-700">{c.label}</span>
                  <span className="text-slate-400">{c.authorName || 'Tác giả'}</span>
                </div>
                <p className="text-slate-700 text-sm whitespace-pre-line">{c.content}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}