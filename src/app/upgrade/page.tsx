'use client';

import { useState, useEffect } from 'react';
import { PLANS, PlanDetails } from '@/lib/plans';

interface PlanStatus {
  userId?: string;
  plan: 'FREE' | 'PRO';
  isPro: boolean;
  proExpiresAt: string | null;
  limits: PlanDetails;
  details: PlanDetails;
  usage: { seriesCount: number; maxSeries: number; canCreateMoreSeries: boolean };
}

interface VietQRInfo {
  qrUrl: string;
  transferContent: string;
  amount: number;
  bankId: string;
  accountNo: string;
  accountName: string;
}

function PlanHeader() {
  return (
    <div className="text-center mb-8">
      <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-xs font-semibold mb-3">
        👑 Nâng Cấp Tài Khoản
      </div>
      <h1 className="text-3xl font-extrabold text-slate-900 mb-2">
        Nâng Cấp Gói <span className="text-amber-600">Vietruyenam PRO</span>
      </h1>
      <p className="text-slate-600 text-sm max-w-xl mx-auto">
        Mở khóa toàn bộ giới hạn sáng tác, xuất bản ePub/PDF và liên kết nhân vật đa series.
      </p>
    </div>
  );
}

function PlanComparisonTable() {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden mb-8 shadow-xs">
      <div className="p-4 border-b border-slate-100 font-bold text-slate-900">So sánh quyền lợi gói FREE vs PRO</div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
              <th className="p-3">Tính năng / Quyền lợi</th>
              <th className="p-3 text-center bg-slate-100/50">FREE</th>
              <th className="p-3 text-center bg-amber-50/60 text-amber-900">PRO (Chuyên Nghiệp)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            <tr>
              <td className="p-3 font-semibold">Số lượng Series tối đa</td>
              <td className="p-3 text-center">{PLANS.FREE.maxSeries} bộ</td>
              <td className="p-3 text-center font-bold text-amber-700">Không giới hạn ({PLANS.PRO.maxSeries})</td>
            </tr>
            <tr>
              <td className="p-3 font-semibold">Lịch sử phiên bản (Snapshot)</td>
              <td className="p-3 text-center">Cơ bản ({PLANS.FREE.snapshotHistory})</td>
              <td className="p-3 text-center font-bold text-amber-700">Không giới hạn ({PLANS.PRO.snapshotHistory})</td>
            </tr>
            <tr>
              <td className="p-3 font-semibold">Xuất bản Ebook (ePub / PDF)</td>
              <td className="p-3 text-center text-slate-400">❌ Không hỗ trợ</td>
              <td className="p-3 text-center font-bold text-emerald-700">✅ Có hỗ trợ</td>
            </tr>
            <tr>
              <td className="p-3 font-semibold">Liên kết Ma trận nhân vật</td>
              <td className="p-3 text-center text-slate-400">❌ Trong series</td>
              <td className="p-3 text-center font-bold text-emerald-700">✅ Đa series nâng cao</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
function VietQRCard({ loadingQr, qrInfo, copied, handleCopy }: { loadingQr: boolean; qrInfo: VietQRInfo | null; copied: boolean; handleCopy: () => void }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col justify-between">
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-1">💳 Thanh Toán VietQR</h2>
        <p className="text-xs text-slate-500 mb-3">Quét mã QR bằng app ngân hàng hoặc MoMo</p>
        {loadingQr ? (
          <div className="h-44 flex items-center justify-center text-xs text-slate-400">Đang tạo mã VietQR...</div>
        ) : qrInfo ? (
          <div className="space-y-3">
            <div className="flex justify-center bg-slate-50 p-2 rounded-xl border border-slate-200">
              <img src={qrInfo.qrUrl} alt="VietQR Thanh Toán" className="w-40 h-40 sm:w-48 sm:h-48 object-contain rounded-lg" />
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1.5">
              <div className="flex justify-between border-b border-slate-200 pb-1">
                <span className="text-slate-500">Ngân hàng:</span>
                <span className="font-bold text-slate-800">{qrInfo.bankId}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-1">
                <span className="text-slate-500">Số tài khoản:</span>
                <span className="font-bold text-slate-800">{qrInfo.accountNo}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-1">
                <span className="text-slate-500">Chủ tài khoản:</span>
                <span className="font-bold text-slate-800">{qrInfo.accountName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-1">
                <span className="text-slate-500">Số tiền:</span>
                <span className="font-bold text-amber-600">{qrInfo.amount.toLocaleString('vi-VN')} VNĐ</span>
              </div>
              <div className="pt-1">
                <span className="text-slate-500 block mb-1">Nội dung chuyển khoản:</span>
                <div className="flex items-center gap-2">
                  <code className="bg-amber-100 text-amber-900 font-mono font-bold px-2 py-1 rounded flex-1 text-center text-xs border border-amber-300 truncate">
                    {qrInfo.transferContent}
                  </code>
                  <button
                    onClick={handleCopy}
                    className="bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0"
                  >
                    {copied ? '✓ Đã chép' : '📋 Chép'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-xs text-rose-500">Không thể tải VietQR</div>
        )}
      </div>
    </div>
  );
}


export default function UpgradePage() {
  const [planStatus, setPlanStatus] = useState<PlanStatus | null>(null);
  const [qrInfo, setQrInfo] = useState<VietQRInfo | null>(null);
  const [loadingPlan, setLoadingPlan] = useState(true);
  const [loadingQr, setLoadingQr] = useState(true);
  const [activating, setActivating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/plan').then(r => r.ok ? r.json() : null).then(data => {
      if (data) setPlanStatus(data);
      setLoadingPlan(false);
    }).catch(() => setLoadingPlan(false));

    fetch('/api/plan/vietqr', { method: 'POST' }).then(r => r.ok ? r.json() : null).then(data => {
      if (data) setQrInfo(data);
      setLoadingQr(false);
    }).catch(() => setLoadingQr(false));
  }, []);

  const handleCopy = () => {
    if (!qrInfo?.transferContent) return;
    navigator.clipboard.writeText(qrInfo.transferContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleActivate = async () => {
    setActivating(true);
    setMessage(null);
    try {
      const r = await fetch('/api/plan/activate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ days: 30 }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Lỗi');
      setMessage({ type: 'success', text: data.message || 'Thành công' });
      const pr = await fetch('/api/plan');
      if (pr.ok) setPlanStatus(await pr.json());
    } catch (e: any) {
      setMessage({ type: 'error', text: e.message || 'Lỗi kích hoạt' });
    } finally {
      setActivating(false);
    }
  };

  const formatDate = (d?: string | null) => {
    if (!d) return 'Vĩnh viễn';
    try {
      return new Date(d).toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return d;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-6 sm:py-10 w-full overflow-x-hidden text-slate-900">
      <PlanHeader />

      {message && (
        <div
          className={`mb-6 p-4 rounded-2xl text-xs font-semibold flex items-center justify-between ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} className="text-slate-400 hover:text-slate-600">✕</button>
        </div>
      )}

      {/* Trạng thái gói hiện tại */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 shadow-xs">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Trạng thái gói hiện tại</h2>
        {loadingPlan ? (
          <div className="text-slate-500 text-sm">Đang tải thông tin gói...</div>
        ) : planStatus ? (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <span className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {planStatus.isPro ? PLANS.PRO.displayName : PLANS.FREE.displayName}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    planStatus.isPro ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {planStatus.plan}
                </span>
              </div>
              <div className="text-xs text-slate-600 space-y-1 pt-1">
                {planStatus.isPro && (
                  <p className="text-emerald-700 font-medium">
                    🕒 Hạn sử dụng Pro: <strong>{formatDate(planStatus.proExpiresAt)}</strong>
                  </p>
                )}
                <p className="text-slate-500">
                  Số lượng series đã dùng: <strong className="text-slate-800">{planStatus.usage.seriesCount}</strong> /{' '}
                  {planStatus.isPro ? 'Không giới hạn' : `${planStatus.usage.maxSeries} series`}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-sm text-slate-500">
            Chưa đăng nhập. <a href="/api/auth/login" className="text-amber-600 font-bold underline">Đăng nhập ngay</a>
          </div>
        )}
      </div>

      <PlanComparisonTable />

      {/* VietQR & Kích hoạt */}
      <div className="grid md:grid-cols-2 gap-6">
        <VietQRCard loadingQr={loadingQr} qrInfo={qrInfo} copied={copied} handleCopy={handleCopy} />

        <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col justify-between">
          <div className="space-y-3">
            <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2.5 py-1 rounded-full text-xs font-semibold inline-block">
              ⚡ Kích hoạt Nhanh / Demo
            </span>
            <h2 className="text-base sm:text-lg font-bold">Xác Nhận & Kích Hoạt Gói PRO</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Bấm nút bên dưới để thử nghiệm hoặc kích hoạt đối soát tự động gói PRO (+30 ngày) ngay lập tức trên giao diện.
            </p>
          </div>
          <button
            onClick={handleActivate}
            disabled={activating}
            className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold py-3.5 rounded-xl text-xs transition shadow-lg disabled:opacity-50 mt-6"
          >
            {activating ? '⏳ Đang xử lý...' : '🚀 Xác nhận / Kích hoạt gói Pro (demo/đối soát)'}
          </button>
        </div>
      </div>
    </div>
  );
}
