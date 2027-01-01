export const SERIES_AVATARS_KEY = 'vietruyenam_series_avatars';

export function readSeriesAvatars(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(SERIES_AVATARS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSeriesAvatar(seriesId: string, dataUrl: string): { ok: boolean; error?: string } {
  if (typeof window === 'undefined') return { ok: false, error: 'SSR environment' };
  try {
    const current = readSeriesAvatars();
    const updated = { ...current, [seriesId]: dataUrl };
    window.localStorage.setItem(SERIES_AVATARS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('vietruyenam:avatars-updated'));
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Không thể lưu ảnh đại diện' };
  }
}

export function removeSeriesAvatar(seriesId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const current = readSeriesAvatars();
    if (current[seriesId]) {
      delete current[seriesId];
      window.localStorage.setItem(SERIES_AVATARS_KEY, JSON.stringify(current));
      window.dispatchEvent(new CustomEvent('vietruyenam:avatars-updated'));
    }
  } catch {}
}

export function compressImageFileToDataUrl(file: File, maxSize = 512): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc file ảnh.'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('File không hợp lệ hoặc lỗi giải mã ảnh.'));
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Không khởi tạo được canvas context.'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        resolve(dataUrl);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}
