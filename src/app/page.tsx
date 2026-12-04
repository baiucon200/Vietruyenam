'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface SeriesItem {
  id: string;
  title: string;
  description: string | null;
  createdAt: string;
  _count: { books: number; codexEntries: number };
}

export default function HomePage() {
  const router = useRouter();
  const [list, setList] = useState<SeriesItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await fetch('/api/series');
      const data = await res.json();
      if (Array.isArray(data)) setList(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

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

  const remove = async (id: string) => {
    if (!confirm('Xóa series này?')) return;
    try {
      const res = await fetch(`/api/series/${id}`, { method: 'DELETE' });
      if (res.ok) setList(list.filter(x => x.id !== id));
    } catch (e) { console.error(e); }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 w-full">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-white mb-3">
          Kho Tàng <span className="text-amber-500">Vietruyenam</span>
        </h1>
        <p className="text-slate-400 text-sm max-w-lg mx-auto">
          Viết truyện dài kỳ nối chuỗi tối giản, quản lý cốt truyện, chương sách và bách khoa nhân vật.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">✨ Tạo Series Mới</h2>
          {error && <div className="mb-4 bg-red-950 text-red-200 px-3 py-2 rounded-lg text-xs">{error}</div>}
          <form onSubmit={create} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Tên Series *</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="VD: Phong Vân Truyện"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Mô tả ngắn</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Bối cảnh cốt truyện..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500 resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
            >
              {submitting ? 'Đang tạo...' : 'Tạo & Vào Workspace →'}
            </button>
          </form>
        </div>

        <div className="md:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold text-white">📚 Danh Sách Series ({list.length})</h2>
          {loading ? (
            <div className="text-center py-12 text-slate-500 text-sm">Đang tải...</div>
          ) : list.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-400 text-sm">
              Chưa có series nào. Hãy tạo bộ truyện đầu tiên!
            </div>
          ) : (
            <div className="grid gap-4">
              {list.map(s => (
                <div key={s.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between gap-4">
                  <div>
                    <Link href={`/series/${s.id}`} className="text-lg font-bold text-white hover:text-amber-400">
                      {s.title}
                    </Link>
                    {s.description && <p className="text-sm text-slate-400 mt-1 line-clamp-1">{s.description}</p>}
                    <div className="flex gap-4 text-xs text-slate-500 mt-2">
                      <span>📖 {s._count.books} Sách</span>
                      <span>📜 {s._count.codexEntries} Codex</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/series/${s.id}`} className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs">
                      Mở
                    </Link>
                    <button onClick={() => remove(s.id)} className="bg-red-950 hover:bg-red-900 text-red-400 p-1.5 rounded-xl text-xs">
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
