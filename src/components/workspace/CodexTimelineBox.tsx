'use client';

import React, { useState, useEffect } from 'react';

interface TimelineNote {
  id: string;
  codexEntryId: string;
  chapterId?: string | null;
  chapterLabel: string;
  note: string;
  createdAt: string;
}

interface ChapterOption {
  id: string;
  title: string;
  bookTitle: string;
}

interface CodexTimelineBoxProps {
  codexEntryId: string;
  seriesChapters: ChapterOption[];
}

export default function CodexTimelineBox({ codexEntryId, seriesChapters }: CodexTimelineBoxProps) {
  const [notes, setNotes] = useState<TimelineNote[]>([]);
  const [chapterId, setChapterId] = useState('');
  const [chapterLabel, setChapterLabel] = useState('');
  const [noteText, setNoteText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchNotes = async () => {
    try {
      const res = await fetch(`/api/codex/${codexEntryId}/timeline`);
      if (res.ok) {
        const data = await res.json();
        setNotes(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (codexEntryId) fetchNotes();
  }, [codexEntryId]);

  const handleChapterSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    setChapterId(selectedId);
    if (!selectedId) return;
    const found = seriesChapters.find((ch) => ch.id === selectedId);
    if (found) setChapterLabel(found.title);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterLabel.trim() || !noteText.trim()) {
      alert('Vui lòng nhập nhãn chương và nội dung ghi chú biến cố.');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/codex/${codexEntryId}/timeline`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chapterId: chapterId || null,
          chapterLabel: chapterLabel.trim(),
          note: noteText.trim(),
        }),
      });
      if (res.ok) {
        setNoteText('');
        await fetchNotes();
      } else {
        const data = await res.json();
        alert(data.error || 'Lỗi khi tạo mốc biến cố.');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi tạo mốc biến cố.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!confirm('Bạn có chắc muốn xóa mốc biến cố này?')) return;
    try {
      const res = await fetch(`/api/codex/${codexEntryId}/timeline?noteId=${noteId}`, {
        method: 'DELETE',
      });
      if (res.ok) await fetchNotes();
      else alert('Lỗi khi xóa mốc biến cố.');
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối.');
    }
  };

  return (
    <div className="pt-2 mt-2 border-t border-slate-800/80 space-y-2.5">
      <span className="text-[11px] font-bold text-amber-400 block">
        ⏳ Mốc biến cố theo chương ({notes.length})
      </span>
      <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
        {notes.length === 0 ? (
          <div className="text-[11px] text-slate-500 italic py-1 text-center bg-slate-900/40 rounded-xl p-2">
            Chưa có mốc biến cố nào.
          </div>
        ) : (
          notes.map((n) => (
            <div key={n.id} className="bg-slate-900 border border-slate-800 rounded-xl p-2 text-xs flex justify-between gap-2 group">
              <div className="space-y-1 min-w-0 flex-1">
                <span className="text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full inline-block">
                  {n.chapterLabel}
                </span>
                <p className="text-xs text-slate-300 font-serif leading-relaxed">{n.note}</p>
              </div>
              <button type="button" onClick={() => handleDeleteNote(n.id)} className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition p-1 font-bold">✕</button>
            </div>
          ))
        )}
      </div>
      <form onSubmit={handleAddNote} className="space-y-2 pt-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          <select value={chapterId} onChange={handleChapterSelectChange} className="bg-slate-900 border border-slate-800 rounded-xl px-2 py-1 text-xs text-slate-300">
            <option value="">-- Chọn chương --</option>
            {seriesChapters.map((ch) => (
              <option key={ch.id} value={ch.id}>{ch.bookTitle} › {ch.title}</option>
            ))}
          </select>
          <input type="text" placeholder="Tên chương (gõ tay)..." value={chapterLabel} onChange={(e) => setChapterLabel(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1 text-xs text-white" />
        </div>
        <div className="flex gap-1.5">
          <input type="text" placeholder="Ghi chú biến cố..." value={noteText} onChange={(e) => setNoteText(e.target.value)} className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1 text-xs text-white" />
          <button type="submit" disabled={isSubmitting} className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1 rounded-xl text-xs shrink-0 disabled:opacity-50">
            {isSubmitting ? '...' : '+ Thêm mốc'}
          </button>
        </div>
      </form>
    </div>
  );
}
