'use client';

interface QuickGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function QuickGuideModal({ isOpen, onClose }: QuickGuideModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            💡 Hướng dẫn sử dụng tính năng Codex Obsidian
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-sm font-bold px-2 py-1 rounded-lg bg-slate-800"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4 text-xs text-slate-300 leading-relaxed max-h-[65vh] overflow-y-auto pr-1">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
            <h3 className="font-bold text-amber-400 text-sm flex items-center gap-1.5">
              <span>1.</span> Gõ <code>[[</code> chèn nhanh nhân vật, địa danh
            </h3>
            <p>
              Trong lúc viết nội dung chương tại ô soạn thảo, bạn chỉ cần gõ <strong><code>[[</code></strong> kèm từ khóa (ví dụ: <code>[[Huy</code>), bảng gợi ý nhanh Obsidian Codex sẽ hiện ngay phía trên thanh công cụ.
            </p>
            <p className="text-slate-400">
              &bull; Dùng phím <strong>Mũi tên lên / xuống</strong> để chọn mục.<br />
              &bull; Bấm <strong>Enter</strong> hoặc <strong>Tab</strong> để tự động điền tên chuẩn.<br />
              &bull; Nếu chưa có, hệ thống có sẵn nút bấm tạo nhanh mục mới ngay trong popover.
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
            <h3 className="font-bold text-amber-400 text-sm flex items-center gap-1.5">
              <span>2.</span> Theo dõi mạch truyện qua Backlinks tự động
            </h3>
            <p>
              Mở tab <strong>Codex</strong> ở cột phải, dưới mỗi thẻ nhân vật/địa điểm sẽ có mục <strong>&ldquo;Xuất hiện trong bản thảo (N chương)&rdquo;</strong>.
            </p>
            <p className="text-slate-400">
              &bull; Hệ thống tự động quét toàn bộ các chương trong bộ truyện (không phân biệt hoa thường, chống dính từ ghép) và hiển thị trích đoạn ngữ cảnh.<br />
              &bull; Bấm vào bất kỳ dòng kết quả nào để nhảy thẳng sang chương đó đối chiếu ngay lập tức.
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
            <h3 className="font-bold text-amber-400 text-sm flex items-center gap-1.5">
              <span>3.</span> An toàn dữ liệu 2 lớp & Công cụ hỗ trợ
            </h3>
            <p>
              &bull; <strong>Tự động lưu nháp:</strong> Văn bản được lưu cục bộ và tự động đồng bộ khi bạn chỉnh sửa.<br />
              &bull; <strong>Tìm & thay thế nhanh:</strong> Hỗ trợ tìm cụm từ và thay thế hàng loạt trong chương (có đếm số vị trí).<br />
              &bull; <strong>Sao lưu / Lịch sử chụp:</strong> Quay lui hoặc trích xuất AI an toàn không lo mất dữ liệu.
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2 rounded-xl text-xs transition shadow"
          >
            Đã hiểu, bắt đầu viết
          </button>
        </div>
      </div>
    </div>
  );
}
