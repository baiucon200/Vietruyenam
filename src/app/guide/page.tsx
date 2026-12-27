'use client';
import Link from 'next/link';

export default function GuidePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6 w-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl">❓</span>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Mẹo dùng nhanh & Hướng dẫn trực quan</h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Khám phá các phím tắt, tính năng Codex Obsidian và mẹo viết truyện tối ưu trên Vietruyenam
            </p>
          </div>
        </div>
        <Link
          href="/series"
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5 shadow-2xs shrink-0"
        >
          &larr; Quay lại danh sách truyện
        </Link>
      </div>

      <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 shadow-xs">
          <h2 className="font-bold text-amber-800 text-sm sm:text-base flex items-center gap-2">
            <span>1.</span> Gõ <code className="bg-amber-50 text-amber-900 px-1.5 py-0.5 rounded border border-amber-200">[[</code> chèn nhanh nhân vật, địa danh
          </h2>
          <p className="text-slate-600">
            Trong lúc viết nội dung chương tại ô soạn thảo, bạn chỉ cần gõ <strong><code>[[</code></strong> kèm từ khóa (ví dụ: <code>[[Huy</code>), bảng gợi ý nhanh Obsidian Codex sẽ hiện ngay phía trên thanh công cụ.
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-600">
            <li>Dùng phím <strong>Mũi tên lên / xuống</strong> để chọn mục.</li>
            <li>Bấm <strong>Enter</strong> hoặc <strong>Tab</strong> để tự động điền tên chuẩn.</li>
            <li>Nếu chưa có, hệ thống có sẵn nút bấm tạo nhanh mục mới ngay trong popover.</li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 shadow-xs">
          <h2 className="font-bold text-amber-800 text-sm sm:text-base flex items-center gap-2">
            <span>2.</span> Theo dõi mạch truyện qua Backlinks tự động
          </h2>
          <p className="text-slate-600">
            Mở tab <strong>Codex</strong> ở cột phải, dưới mỗi thẻ nhân vật/địa điểm sẽ có mục <strong>&ldquo;Xuất hiện trong bản thảo (N chương)&rdquo;</strong>.
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-600">
            <li>Hệ thống tự động quét toàn bộ các chương trong bộ truyện (không phân biệt hoa thường, chống dính từ ghép) và hiển thị trích đoạn ngữ cảnh.</li>
            <li>Bấm vào bất kỳ dòng kết quả nào để nhảy thẳng sang chương đó đối chiếu ngay lập tức.</li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 shadow-xs">
          <h2 className="font-bold text-amber-800 text-sm sm:text-base flex items-center gap-2">
            <span>3.</span> An toàn dữ liệu 2 lớp & Công cụ hỗ trợ
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
            <li><strong>Tự động lưu nháp:</strong> Văn bản được lưu cục bộ và tự động đồng bộ khi bạn chỉnh sửa.</li>
            <li><strong>Tìm & thay thế nhanh:</strong> Hỗ trợ tìm cụm từ và thay thế hàng loạt trong chương (có đếm số vị trí).</li>
            <li><strong>Sao lưu / Lịch sử chụp:</strong> Quay lui hoặc trích xuất AI an toàn không lo mất dữ liệu.</li>
          </ul>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200 flex items-center justify-end">
        <Link
          href="/series"
          className="bg-amber-600 hover:bg-amber-500 text-white px-5 py-2.5 rounded-xl font-bold transition shadow-xs text-xs sm:text-sm"
        >
          Đã hiểu, quay lại danh sách truyện &rarr;
        </Link>
      </div>
    </div>
  );
}
