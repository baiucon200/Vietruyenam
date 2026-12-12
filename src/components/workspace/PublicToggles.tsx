import React from 'react';
import Link from 'next/link';

interface SeriesPublicToggleProps {
  seriesId: string;
  isPublic: boolean;
  onUpdate: () => void;
}

export function SeriesPublicToggle({ seriesId, isPublic, onUpdate }: SeriesPublicToggleProps) {
  const [loading, setLoading] = React.useState(false);

  const handleToggle = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/series/${seriesId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublic: !isPublic }),
      });
      const data = await res.json();
      if (res.ok) {
        onUpdate();
      } else if (res.status === 403 || data.code === 'PRO_REQUIRED') {
        const upgradeUrl = data.upgradeUrl || '/upgrade';
        const errorMsg = data.error || 'Tính năng công khai bộ truyện yêu cầu tài khoản PRO.';
        if (confirm(`${errorMsg}\n\nBạn có muốn chuyển đến trang Nâng cấp PRO ngay không?`)) {
          window.location.href = upgradeUrl;
        }
      } else {
        alert(data.error || 'Lỗi khi cập nhật trạng thái công khai');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi cập nhật trạng thái công khai');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 px-3 py-1.5 rounded-xl text-xs">
      <span className="text-slate-400 font-medium">Trạng thái:</span>
      <button
        onClick={handleToggle}
        disabled={loading}
        className={`px-2.5 py-1 rounded-lg font-semibold transition flex items-center gap-1.5 disabled:opacity-50 ${
          isPublic
            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30'
            : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700'
        }`}
      >
        <span>{isPublic ? '🌐 Công khai' : '🔒 Riêng tư'}</span>
      </button>

      {isPublic && (
        <Link
          href={`/read/${seriesId}`}
          target="_blank"
          className="text-amber-400 hover:text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-1 rounded-lg transition flex items-center gap-1 font-medium"
          title="Mở trang đọc công khai"
        >
          <span>🔗 Đọc ngay</span>
        </Link>
      )}
    </div>
  );
}

interface ChapterPublicToggleProps {
  chapterId: string;
  isPublic: boolean;
  onUpdate: () => void;
}

export function ChapterPublicToggle({ chapterId, isPublic, onUpdate }: ChapterPublicToggleProps) {
  const [loading, setLoading] = React.useState(false);

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setLoading(true);
    try {
      const res = await fetch('/api/chapters', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: chapterId, isPublic: !isPublic }),
      });
      const data = await res.json();
      if (res.ok) {
        onUpdate();
      } else if (res.status === 403 || data.code === 'PRO_REQUIRED') {
        const upgradeUrl = data.upgradeUrl || '/upgrade';
        const errorMsg = data.error || 'Tính năng yêu cầu tài khoản PRO.';
        if (confirm(`${errorMsg}\n\nBạn có muốn chuyển đến trang Nâng cấp PRO ngay không?`)) {
          window.location.href = upgradeUrl;
        }
      } else {
        alert(data.error || 'Lỗi khi cập nhật trạng thái chương');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi cập nhật trạng thái chương');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      title={isPublic ? 'Đang công khai (Click để chuyển riêng tư)' : 'Đang riêng tư (Click để chuyển công khai)'}
      className={`px-2 py-0.5 rounded text-[11px] font-medium transition flex items-center gap-1 disabled:opacity-50 ${
        isPublic
          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
          : 'bg-slate-800 text-slate-500 border border-slate-700/60 hover:bg-slate-700 hover:text-slate-300'
      }`}
    >
      <span>{isPublic ? '🌐 Công khai' : '🔒 Riêng tư'}</span>
    </button>
  );
}
