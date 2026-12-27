'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getWeeklyChallenge, WRITING_CHALLENGES, WritingChallenge } from '@/lib/writingChallenges';

interface SeriesItem {
  id: string;
  title: string;
  description: string | null;
  isPublic?: boolean;
  createdAt: string;
  _count: { books: number; codexEntries: number };
}

export default function HomePage() {
  const router = useRouter();
  const [list, setList] = useState<SeriesItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'my' | 'all'>('my');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Delete Confirmation State
  const [deletingSeries, setDeletingSeries] = useState<SeriesItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Weekly Challenge State
  const [currentChallenge, setCurrentChallenge] = useState<WritingChallenge>(getWeeklyChallenge());
  const [copiedChallenge, setCopiedChallenge] = useState(false);

  const handleRotateChallenge = () => {
    const currentIndex = WRITING_CHALLENGES.findIndex(c => c.id === currentChallenge.id);
    const nextIndex = (currentIndex + 1) % WRITING_CHALLENGES.length;
    setCurrentChallenge(WRITING_CHALLENGES[nextIndex]);
  };

  const handleCopyChallenge = async () => {
    try {
      const text = `✨ THỬ THÁCH GÓC NHÌN TUẦN NÀY [${currentChallenge.tag}] - ${currentChallenge.title}\n${currentChallenge.constraint}`;
      await navigator.clipboard.writeText(text);
      setCopiedChallenge(true);
      setTimeout(() => setCopiedChallenge(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  const load = async () => {
    try {
      const res = await fetch('/api/series');
      if (res.status === 401) {
        router.push('/api/auth/login');
        return;
      }
      if (!res.ok) {
        setError('Không thể tải danh sách series');
        return;
      }
      const data = await res.json();
      if (Array.isArray(data)) setList(data);
    } catch (e) {
      console.error(e);
      setError('Lỗi kết nối khi tải danh sách series');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const res = await fetch('/api/onboarding');
        if (res.ok) {
          const data = await res.json();
          if (data && data.onboardingCompleted === false) {
            router.push('/onboarding');
            return;
          }
        }
      } catch (e) {
        console.error(e);
      }
    };
    checkOnboarding();
  }, [router]);


  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setError('Nhập tên Series.'); return; }
    setSubmitting(true); setError('');
    try {
      const res = await fetch('/api/series', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description }),
      });
      if (!res.ok) throw new Error();
      const s = await res.json();
      router.push(`/series/${s.id}`);
    } catch (e) {
      setError('Lỗi khi tạo series');
      setSubmitting(false);
    }
  };

  const confirmRemove = (s: SeriesItem) => {
    setDeletingSeries(s);
  };

  const executeRemove = async () => {
    if (!deletingSeries) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/series/${deletingSeries.id}`, { method: 'DELETE' });
      if (res.ok) {
        setList(list.filter(x => x.id !== deletingSeries.id));
        setDeletingSeries(null);
      } else {
        alert('Lỗi khi xóa series.');
      }
    } catch (e) {
      console.error(e);
      alert('Lỗi kết nối khi xóa series.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 py-6 sm:py-12 w-full overflow-x-hidden text-slate-900">
      <div className="text-center mb-8 sm:mb-12">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-2 sm:mb-3 tracking-tight">
          Kho Tàng <span className="text-amber-600">Vietruyenam</span>
        </h1>
        <p className="text-slate-600 text-xs sm:text-sm max-w-lg mx-auto leading-relaxed px-2">
          Viết truyện dài kỳ nối chuỗi tối giản, quản lý cốt truyện, chương sách và bách khoa nhân vật.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 sm:gap-8 items-start">
        <div className="space-y-6">
          {/* Thẻ Thử thách Góc Nhìn tuần này tối giản */}
          <div className="bg-gradient-to-br from-amber-50/80 via-white to-amber-50/40 border border-amber-200/80 rounded-2xl p-4 sm:p-5 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 transform translate-x-2 -translate-y-2 opacity-10 text-6xl select-none pointer-events-none">
              🎯
            </div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-amber-800 tracking-wide uppercase flex items-center gap-1.5">
                <span>✨</span> Thử Thách Tuần Này
              </h3>
              <span className="bg-amber-100 text-amber-800 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-amber-200">
                {currentChallenge.tag}
              </span>
            </div>

            <div className="mb-3">
              <h4 className="text-sm font-bold text-slate-900 mb-1">
                {currentChallenge.title}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {currentChallenge.constraint}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-amber-100 text-xs">
              <button
                onClick={handleRotateChallenge}
                className="text-amber-700 hover:text-amber-900 font-semibold transition flex items-center gap-1 text-[11px]"
                title="Đổi ý tưởng thử thách khác"
              >
                🔄 Đổi ý tưởng khác
              </button>
              <button
                onClick={handleCopyChallenge}
                className="bg-white hover:bg-amber-100 text-amber-800 border border-amber-300 px-2.5 py-1 rounded-lg font-medium transition text-[11px] shadow-sm flex items-center gap-1"
              >
                {copiedChallenge ? '✓ Đã chép' : '📋 Sao chép'}
              </button>
            </div>
            {/* Link đến Ruye Studio */}
            <div className="mt-4 pt-4 border-t border-amber-100 flex items-center justify-between">
              <span className="text-xs text-slate-600 font-medium">✨ Đồng sáng tác với AI Ruye:</span>
              <Link
                href="/studio"
                className="bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
              >
                🤖 Đồng sáng tác cùng Ruye →
              </Link>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">✨ Tạo Series Mới</h2>
            {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-xl text-xs">{error}</div>}
            <form onSubmit={create} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Tên Series *</label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="VD: Phong Vân Truyện"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-600 focus:ring-1 focus:ring-amber-600 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Mô tả ngắn</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Bối cảnh cốt truyện..."
                  rows={4}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-600 focus:ring-1 focus:ring-amber-600 resize-none transition"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 rounded-xl text-sm transition shadow-sm disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {submitting ? 'Đang tạo...' : 'Tạo & Vào Workspace →'}
              </button>
            </form>
          </div>
        </div>

        <div className="md:col-span-2 space-y-4 sm:space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h2 className="text-base font-bold text-slate-900">📚 Series</h2>
            <div className="flex gap-2 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setActiveTab('my')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'my'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                My product
              </button>
              <button
                onClick={() => setActiveTab('all')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All product
              </button>
            </div>
          </div>
          {loading ? (
            <div className="text-center py-12 text-slate-500 text-sm">Đang tải...</div>
          ) : activeTab === 'all' ? (
            <div className="space-y-4">
              {list.filter(s => s.isPublic).length === 0 ? (
                <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center text-slate-500 text-sm shadow-sm">
                  Chưa có sản phẩm nào được công khai trong danh sách.
                </div>
              ) : (
                <div className="grid gap-4">
                  {list.filter(s => s.isPublic).map(s => (
                    <div key={s.id} className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 shadow-sm hover:border-slate-300 transition">
                      <div className="min-w-0 flex-1 w-full">
                        <div className="flex items-center gap-2">
                          <Link href={`/series/${s.id}`} className="text-base font-bold text-slate-900 hover:text-amber-600 truncate block">
                            {s.title}
                          </Link>
                          <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                            Công khai
                          </span>
                        </div>
                        {s.description && <p className="text-xs text-slate-600 mt-1 line-clamp-1 leading-relaxed">{s.description}</p>}
                        <div className="flex gap-4 text-xs text-slate-500 mt-2.5 font-medium">
                          <span>📖 {s._count.books} Sách</span>
                          <span>📜 {s._count.codexEntries} Codex</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <Link
                          href={`/series/${s.id}`}
                          className="bg-amber-600 hover:bg-amber-500 text-white px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
                        >
                          📖 Mở
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : list.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-8 sm:p-12 text-center text-slate-500 text-sm shadow-sm">
              Chưa có series nào. Hãy tạo bộ truyện đầu tiên!
            </div>
          ) : (
            <div className="grid gap-4">
              {list.map(s => (
                <div key={s.id} className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 shadow-sm hover:border-slate-300 transition">
                  <div className="min-w-0 flex-1 w-full">
                    <div className="flex items-center gap-2">
                      <Link href={`/series/${s.id}`} className="text-base font-bold text-slate-900 hover:text-amber-600 truncate block">
                        {s.title}
                      </Link>
                      {s.isPublic && (
                        <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                          Công khai
                        </span>
                      )}
                    </div>
                    {s.description && <p className="text-xs text-slate-600 mt-1 line-clamp-1 leading-relaxed">{s.description}</p>}
                    <div className="flex gap-4 text-xs text-slate-500 mt-2.5 font-medium">
                      <span>📖 {s._count.books} Sách</span>
                      <span>📜 {s._count.codexEntries} Codex</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <Link
                      href={`/series/${s.id}`}
                      className="bg-amber-600 hover:bg-amber-500 text-white px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
                    >
                      📖 Mở
                    </Link>
                    <button
                      onClick={() => confirmRemove(s)}
                      className="bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 border border-slate-200 hover:border-red-200 px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1"
                      title="Xóa Series"
                    >
                      🗑️ Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Series Deletion Confirmation Modal */}
      {deletingSeries && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-red-600 flex items-center gap-2">⚠️ Xác nhận xóa Series</h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              Bạn có chắc chắn muốn xóa vĩnh viễn series <strong className="text-slate-900">&ldquo;{deletingSeries.title}&rdquo;</strong> không?
            </p>
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-700 leading-relaxed space-y-1">
              <p className="font-semibold">Hành động này sẽ xóa toàn bộ:</p>
              <ul className="list-disc list-inside space-y-0.5 text-red-600">
                <li>Tất cả các Tập (Books)</li>
                <li>Tất cả các Chương (Chapters) và nội dung bản thảo</li>
                <li>Toàn bộ mục trong Sổ tay / Codex</li>
              </ul>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingSeries(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={executeRemove}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition shadow-xs disabled:opacity-50"
              >
                {isDeleting ? 'Đang xóa...' : 'Xác nhận xóa'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
