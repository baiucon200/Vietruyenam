export interface LocalDraft {
  title: string;
  content: string;
  savedAt: number;
  serverUpdatedAt: string;
}

export interface ChapterSnapshot {
  id: string;
  label: string;
  title: string;
  content: string;
  createdAt: number;
}

const DRAFT_PREFIX = 'vietruyenam_draft_';
const SNAPSHOTS_PREFIX = 'vietruyenam_snapshots_';
const MAX_SNAPSHOTS = 5;

/**
 * Lưu bản nháp dự phòng vào localStorage theo chapterId
 */
export function saveLocalDraft(chapterId: string, title: string, content: string, serverUpdatedAt: string): void {
  if (!chapterId) return;
  try {
    const draft: LocalDraft = {
      title,
      content,
      savedAt: Date.now(),
      serverUpdatedAt: serverUpdatedAt || '',
    };
    localStorage.setItem(`${DRAFT_PREFIX}${chapterId}`, JSON.stringify(draft));
  } catch (err) {
    console.error('Failed to save local draft:', err);
  }
}

/**
 * Lấy bản nháp dự phòng từ localStorage theo chapterId
 */
export function getLocalDraft(chapterId: string): LocalDraft | null {
  if (!chapterId) return null;
  try {
    const raw = localStorage.getItem(`${DRAFT_PREFIX}${chapterId}`);
    if (!raw) return null;
    return JSON.parse(raw) as LocalDraft;
  } catch (err) {
    console.error('Failed to get local draft:', err);
    return null;
  }
}

/**
 * Kiểm tra xem có bản nháp mới hơn server hay không.
 * Chỉ trả về bản nháp nếu savedAt mới hơn serverUpdatedAt ít nhất 2 giây (2000ms)
 * và nội dung/tiêu đề khác bản hiện tại (hoặc luôn kiểm tra với serverUpdatedAt).
 */
export function getNewerLocalDraft(chapterId: string, serverUpdatedAt: string, currentContent: string): LocalDraft | null {
  const draft = getLocalDraft(chapterId);
  if (!draft) return null;

  // Nếu bản nháp trống hoàn toàn và hiện tại cũng trống thì bỏ qua
  if (!draft.content && !currentContent) return null;

  const serverTime = serverUpdatedAt ? new Date(serverUpdatedAt).getTime() : 0;
  // Kiểm tra savedAt mới hơn serverUpdatedAt ít nhất 2 giây
  const isNewerTime = draft.savedAt > serverTime + 2000;
  // Kiểm tra nội dung khác với nội dung hiện tại
  const isDifferentContent = draft.content !== currentContent;

  if (isNewerTime && isDifferentContent) {
    return draft;
  }

  return null;
}

/**
 * Xóa bản nháp dự phòng sau khi đã lưu server thành công
 */
export function clearLocalDraft(chapterId: string): void {
  if (!chapterId) return;
  try {
    localStorage.removeItem(`${DRAFT_PREFIX}${chapterId}`);
  } catch (err) {
    console.error('Failed to clear local draft:', err);
  }
}

/**
 * Thêm một snapshot mới trước các thao tác rủi ro. Lưu tối đa 5 bản gần nhất.
 */
export function pushChapterSnapshot(chapterId: string, label: string, title: string, content: string): void {
  if (!chapterId) return;
  try {
    const snapshots = getChapterSnapshots(chapterId);
    const newSnapshot: ChapterSnapshot = {
      id: `${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      label: label || 'Thao tác rủi ro',
      title,
      content,
      createdAt: Date.now(),
    };

    // Đưa lên đầu mảng, giữ tối đa MAX_SNAPSHOTS (5)
    const updated = [newSnapshot, ...snapshots].slice(0, MAX_SNAPSHOTS);
    localStorage.setItem(`${SNAPSHOTS_PREFIX}${chapterId}`, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to push chapter snapshot:', err);
  }
}

/**
 * Lấy danh sách snapshot của chương
 */
export function getChapterSnapshots(chapterId: string): ChapterSnapshot[] {
  if (!chapterId) return [];
  try {
    const raw = localStorage.getItem(`${SNAPSHOTS_PREFIX}${chapterId}`);
    if (!raw) return [];
    return JSON.parse(raw) as ChapterSnapshot[];
  } catch (err) {
    console.error('Failed to get chapter snapshots:', err);
    return [];
  }
}

/**
 * Xóa các bản nháp đã quá hạn (mặc định 7 ngày)
 */
export function pruneExpiredDrafts(maxAgeMs = 7 * 24 * 60 * 60 * 1000): void {
  if (typeof window === 'undefined') return;
  try {
    const keysToRemove: string[] = [];
    const now = Date.now();
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(DRAFT_PREFIX)) {
        const raw = localStorage.getItem(key);
        if (!raw) {
          keysToRemove.push(key);
          continue;
        }
        try {
          const draft = JSON.parse(raw);
          const savedAt = Number(draft?.savedAt ?? draft?.updatedAt);
          if (!savedAt || isNaN(savedAt) || now - savedAt > maxAgeMs) {
            keysToRemove.push(key);
          }
        } catch {
          keysToRemove.push(key);
        }
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
  } catch (err) {
    console.error('Failed to prune expired drafts:', err);
  }
}

