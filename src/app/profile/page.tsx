import Link from 'next/link';
import { getServerSession } from '@/lib/auth';

export const metadata = {
  title: 'Hồ sơ tài khoản - Vietruyenam',
  description: 'Quản lý thông tin tài khoản và liên kết bảo mật Vietruyenam',
};

export default async function ProfilePage() {
  const session = await getServerSession();

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Hồ sơ tài khoản</h1>
            <p className="text-sm text-slate-500 mt-1">Quản lý thông tin cá nhân và bảo mật tài khoản</p>
          </div>
          <Link
            href="/"
            className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-3 py-2 rounded-xl text-sm font-bold transition shadow-2xs"
          >
            &larr; Trang chủ
          </Link>
        </div>

        {!session ? (
          <div className="bg-white border border-amber-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 mx-auto flex items-center justify-center text-xl font-bold">
              👤
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Bạn chưa đăng nhập</h2>
              <p className="text-sm text-slate-500 mt-1">Vui lòng đăng nhập bằng tài khoản Google để truy cập đầy đủ tính năng hồ sơ.</p>
            </div>
            <div>
              <a
                href="/api/auth/login"
                className="inline-block bg-amber-600 hover:bg-amber-500 text-white font-bold px-5 py-2.5 rounded-xl transition shadow-sm"
              >
                Đăng nhập với Google
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-4">
                {session.picture ? (
                  <img
                    src={session.picture}
                    alt={session.name || 'Avatar'}
                    className="w-16 h-16 rounded-full object-cover border-2 border-amber-500 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-amber-600 text-white font-extrabold text-2xl flex items-center justify-center shrink-0">
                    {session.name ? session.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="text-xl font-extrabold text-slate-900 truncate">{session.name}</h2>
                  <p className="text-sm text-slate-500 truncate">{session.email}</p>
                  <span className="inline-block mt-1 bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-xs font-bold px-2 py-0.5 rounded-full">
                    Đã xác thực Google
                  </span>
                </div>
              </div>

              <div className="border-t pt-5 space-y-2">
                <h3 className="text-sm font-bold text-slate-900">Bảo mật & Mật khẩu</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Tài khoản xác thực qua Google OAuth (không lưu mật khẩu riêng). Quản lý bảo mật tại Google.
                </p>
                <div className="pt-1">
                  <a
                    href="https://myaccount.google.com/security"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200/60 px-3 py-2 rounded-xl transition"
                  >
                    <span>Quản lý bảo mật Google</span>
                    <span>&rarr;</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                href="/achievements"
                className="bg-white hover:bg-slate-50 border border-slate-200 p-4 rounded-2xl transition shadow-2xs flex flex-col justify-between gap-2 group"
              >
                <div className="text-xl">🏆</div>
                <div>
                  <div className="font-bold text-slate-900 group-hover:text-amber-600 transition">Thành tích</div>
                  <div className="text-xs text-slate-500">Xem streak & thống kê</div>
                </div>
              </Link>

              <Link
                href="/upgrade"
                className="bg-white hover:bg-slate-50 border border-slate-200 p-4 rounded-2xl transition shadow-2xs flex flex-col justify-between gap-2 group"
              >
                <div className="text-xl">👑</div>
                <div>
                  <div className="font-bold text-slate-900 group-hover:text-amber-600 transition">Gói PRO</div>
                  <div className="text-xs text-slate-500">Nâng cấp tính năng</div>
                </div>
              </Link>

              <Link
                href="/guide"
                className="bg-white hover:bg-slate-50 border border-slate-200 p-4 rounded-2xl transition shadow-2xs flex flex-col justify-between gap-2 group"
              >
                <div className="text-xl">❓</div>
                <div>
                  <div className="font-bold text-slate-900 group-hover:text-amber-600 transition">Hướng dẫn</div>
                  <div className="text-xs text-slate-500">Mẹo sử dụng</div>
                </div>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}