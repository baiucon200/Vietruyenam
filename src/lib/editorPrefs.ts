export interface ResumePoint {
  seriesId: string;
  bookId?: string;
  chapterId?: string;
  scrollRatio?: number;
  updatedAt: number;
}

const RESUME_PREFIX = 'vietruyenam_resume_v1:';
const COLLAPSE_PREFIX = 'vietruyenam_collapsed_books_v1:';

function hasStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadResumePoint(seriesId: string): ResumePoint | null {
  if (!hasStorage() || !seriesId) return null;
  try {
    const raw = window.localStorage.getItem(`${RESUME_PREFIX}${seriesId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ResumePoint;
    return parsed?.seriesId === seriesId ? parsed : null;
  } catch {
    return null;
  }
}

export function saveResumePoint(point: Omit<ResumePoint, 'updatedAt'>): void {
  if (!hasStorage() || !point.seriesId) return;
  try {
    const payload: ResumePoint = {
      ...point,
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(`${RESUME_PREFIX}${point.seriesId}`, JSON.stringify(payload));
  } catch {
    // Bỏ qua nếu localStorage bị chặn
  }
}

export function loadCollapsedBookIds(seriesId: string): Record<string, boolean> | null {
  if (!hasStorage() || !seriesId) return null;
  try {
    const raw = window.localStorage.getItem(`${COLLAPSE_PREFIX}${seriesId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : null;
  } catch {
    return null;
  }
}

export function saveCollapsedBookIds(seriesId: string, state: Record<string, boolean>): void {
  if (!hasStorage() || !seriesId) return;
  try {
    window.localStorage.setItem(`${COLLAPSE_PREFIX}${seriesId}`, JSON.stringify(state));
  } catch {
    // Bỏ qua nếu localStorage bị chặn
  }
}
