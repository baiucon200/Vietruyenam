'use client';

import React, { useCallback, useEffect, useState } from 'react';
import type { PublicReviewItem, ReviewFocus, ReviewKind, SeriesRatingSummary } from '@/lib/reviews';

interface Props {
  seriesId: string;
  chapterContext?: { id: string; title: string } | null;
  onSummaryChange?: (summary: SeriesRatingSummary) => void;
}

const FOCUS_LABEL: Record<ReviewFocus, string> = {
  PLOT: 'Cốt truyện',
  LOGIC: 'Logic / Thiết lập',
  PACING: 'Nhịp truyện',
  PROSE: 'Hành văn',
};

const KIND_LABEL: Record<ReviewKind, string> = {
  RATING: 'Chấm điểm',
  REVIEW: 'Đánh giá',
  CRITIQUE: 'Phản biện',
};

export function SeriesReviewsSection({ seriesId, chapterContext, onSummaryChange }: Props) {
  const [summary, setSummary] = useState<SeriesRatingSummary>({
    ratingAvg: 0,
    ratingCount: 0,
    critiqueCount: 0,
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  });
  const [reviews, setReviews] = useState<PublicReviewItem[]>([]);
  const [viewerAuth, setViewerAuth] = useState(false);
  const [kindFilter, setKindFilter] = useState<'ALL' | ReviewKind>('ALL');
  const [sort, setSort] = useState<'recent' | 'helpful'>('recent');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [kind, setKind] = useState<ReviewKind>('CRITIQUE');
  const [score, setScore] = useState<number>(4);
  const [focus, setFocus] = useState<ReviewFocus>('LOGIC');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [attachChapter, setAttachChapter] = useState(Boolean(chapterContext));
  const [submitting, setSubmitting] = useState(false);
  const [votingId, setVotingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const load = useCallback(
    async (opts?: { silent?: boolean }) => {
      const hasExisting = reviews.length > 0;
      if (!opts?.silent) {
        if (hasExisting) setRefreshing(true);
        else setLoading(true);
      }
      try {
        const qs = new URLSearchParams({ sort });
        if (kindFilter !== 'ALL') qs.set('kind', kindFilter);
        const res = await fetch(`/api/public/series/${seriesId}/reviews?${qs.toString()}`);
        if (!res.ok) return;
        const data = await res.json();
        setSummary(data.summary);
        setReviews(data.reviews);
        setViewerAuth(Boolean(data.viewerAuthenticated));
        onSummaryChange?.(data.summary);
      } catch (err) {
        console.error('Failed to load reviews:', err);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [seriesId, kindFilter, sort, onSummaryChange, reviews.length]
  );

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/public/series/${seriesId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind,
          score,
          focus: kind === 'CRITIQUE' ? focus : null,
          chapterId: attachChapter && chapterContext ? chapterContext.id : null,
          chapterTitle: attachChapter && chapterContext ? chapterContext.title : null,
          title: title.trim() || null,
          body: body.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: 'err', msg: data.error || 'Không gửi được' });
        return;
      }
      setFeedback({ type: 'ok', msg: 'Đã lưu điểm & bài viết.' });
      setTitle('');
      setBody('');
      await load({ silent: true });
    } catch {
      setFeedback({ type: 'err', msg: 'Lỗi kết nối khi gửi đánh giá.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleVote = async (reviewId: string) => {
    if (votingId === reviewId) return;
    setVotingId(reviewId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/public/reviews/${reviewId}/vote`, { method: 'POST' });
      if (res.status === 401) {
        setFeedback({ type: 'err', msg: 'Đăng nhập để vote hữu ích.' });
        return;
      }
      if (!res.ok) {
        setFeedback({ type: 'err', msg: 'Không thể cập nhật lượt hữu ích.' });
        return;
      }
      await load({ silent: true });
    } catch {
      setFeedback({ type: 'err', msg: 'Lỗi kết nối khi vote.' });
    } finally {
      setVotingId(null);
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (deletingId === reviewId) return;
    setDeletingId(reviewId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/public/reviews/${reviewId}`, { method: 'DELETE' });
      if (!res.ok) {
        setFeedback({ type: 'err', msg: 'Không xóa được đánh giá.' });
        return;
      }
      await load({ silent: true });
    } catch {
      setFeedback({ type: 'err', msg: 'Lỗi kết nối khi xóa đánh giá.' });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section id="reviews" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-xl font-bold text-white">Điểm, đánh giá & phản biện</h2>
          <p className="text-xs text-slate-400 mt-0.5">1 tài khoản / 1 bài cập nhật (tránh spam điểm)</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-3xl font-black text-amber-400">
              {summary.ratingCount > 0 ? summary.ratingAvg.toFixed(1) : '—'}
              <span className="text-sm font-semibold text-slate-400"> / 5</span>
            </div>
            <div className="text-xs text-slate-400">
              {summary.ratingCount} lượt · {summary.critiqueCount} phản biện
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {([5, 4, 3, 2, 1] as const).map((star) => {
          const count = summary.distribution[star] || 0;
          const pct = summary.ratingCount > 0 ? Math.round((count / summary.ratingCount) * 100) : 0;
          return (
            <div key={star} className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
              <div className="text-xs font-bold text-amber-300">{star}★</div>
              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden my-1.5">
                <div className="h-full bg-amber-500" style={{ width: `${pct}%` }} />
              </div>
              <div className="text-[11px] text-slate-400">{count}</div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(['CRITIQUE', 'REVIEW', 'RATING'] as ReviewKind[]).map((k) => (
              <button
                key={k}
                type="button"
                disabled={submitting}
                onClick={() => setKind(k)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition disabled:opacity-50 ${
                  kind === k ? 'bg-amber-600 text-slate-950' : 'bg-slate-900 text-slate-300 border border-slate-800'
                }`}
              >
                {KIND_LABEL[k]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                disabled={submitting}
                onClick={() => setScore(n)}
                className={`w-8 h-8 rounded-lg text-xs font-extrabold disabled:opacity-50 ${
                  score >= n ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-slate-500 border border-slate-800'
                }`}
              >
                {n}★
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {kind === 'CRITIQUE' && (
            <select
              value={focus}
              disabled={submitting}
              onChange={(e) => setFocus(e.target.value as ReviewFocus)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 disabled:opacity-50"
            >
              {(Object.keys(FOCUS_LABEL) as ReviewFocus[]).map((f) => (
                <option key={f} value={f}>
                  Trọng tâm: {FOCUS_LABEL[f]}
                </option>
              ))}
            </select>
          )}
          <input
            value={title}
            disabled={submitting}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề ngắn (tùy chọn)"
            className="flex-1 min-w-[200px] bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 disabled:opacity-50"
          />
          {chapterContext && (
            <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                disabled={submitting}
                checked={attachChapter}
                onChange={(e) => setAttachChapter(e.target.checked)}
              />
              Gắn: {chapterContext.title}
            </label>
          )}
        </div>

        <textarea
          value={body}
          disabled={submitting}
          onChange={(e) => setBody(e.target.value)}
          rows={kind === 'RATING' ? 2 : 4}
          placeholder={
            kind === 'CRITIQUE'
              ? 'Chỉ rõ lỗ hổng logic, động cơ nhân vật, nhịp chuyển cảnh hoặc đề xuất sửa...'
              : kind === 'REVIEW'
                ? 'Nhận xét tổng thể về bộ truyện...'
                : 'Ghi chú thêm (tùy chọn)...'
          }
          className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-sm text-slate-100 disabled:opacity-50"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs">
            {feedback && (
              <span className={feedback.type === 'ok' ? 'text-emerald-400' : 'text-rose-400'}>{feedback.msg}</span>
            )}
            {!viewerAuth && !feedback && (
              <span className="text-slate-400">Cần đăng nhập để gửi.</span>
            )}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-slate-950 text-xs font-extrabold"
          >
            {submitting ? 'Đang lưu...' : 'Gửi / Cập nhật'}
          </button>
        </div>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'CRITIQUE', 'REVIEW', 'RATING'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setKindFilter(f)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                kindFilter === f ? 'bg-slate-700 text-white' : 'bg-slate-950 text-slate-400 border border-slate-800'
              }`}
            >
              {f === 'ALL' ? 'Tất cả' : KIND_LABEL[f]}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {refreshing && <span className="text-[11px] text-slate-400">Đang cập nhật...</span>}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as 'recent' | 'helpful')}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300"
          >
            <option value="recent">Mới nhất</option>
            <option value="helpful">Hữu ích nhất</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-xs text-slate-400 py-6 text-center">Đang tải...</div>
      ) : reviews.length === 0 ? (
        <div className="text-xs text-slate-400 py-6 text-center bg-slate-950/60 rounded-2xl border border-slate-800/70">
          Chưa có đánh giá hoặc phản biện nào trong bộ lọc này.
        </div>
      ) : (
        <div className={`space-y-3 transition-opacity ${refreshing ? 'opacity-60' : 'opacity-100'}`}>
          {reviews.map((r) => (
            <article key={r.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-white">{r.reviewerName}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 font-bold">
                    {r.score}★
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-semibold">
                    {KIND_LABEL[r.kind]}
                  </span>
                  {r.focus && (
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 font-semibold">
                      {FOCUS_LABEL[r.focus]}
                    </span>
                  )}
                  {r.chapterTitle && (
                    <span className="text-[11px] text-slate-400">· {r.chapterTitle}</span>
                  )}
                </div>
                <span className="text-[11px] text-slate-500">
                  {new Date(r.createdAt).toLocaleDateString('vi-VN')}
                </span>
              </div>

              {r.title && <h3 className="text-sm font-bold text-slate-100">{r.title}</h3>}
              {r.body && <p className="text-xs sm:text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">{r.body}</p>}

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={votingId === r.id}
                  onClick={() => handleVote(r.id)}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition disabled:opacity-50 ${
                    r.votedByMe
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {votingId === r.id ? 'Đang gửi...' : `Hữu ích (${r.helpfulCount})`}
                </button>
                {r.isOwner && (
                  <button
                    type="button"
                    disabled={deletingId === r.id}
                    onClick={() => handleDelete(r.id)}
                    className="text-xs text-rose-400 hover:text-rose-300 disabled:opacity-50"
                  >
                    {deletingId === r.id ? 'Đang xóa...' : 'Xóa'}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}