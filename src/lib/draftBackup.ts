export interface DraftBackupPayload {
  chapterId: string;
  title: string;
  content: string;
  summary?: string;
  synced: boolean;
  updatedAt?: number;
  serverUpdatedAt?: string;
}

export interface DraftBackupRecord {
  chapterId: string;
  title: string;
  content: string;
  summary: string;
  synced: boolean;
  updatedAt: number;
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
const MAX_ENTRIES = 30;
const DEFAULT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function hasStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function getDraftKey(chapterId: string): string {
  return `${DRAFT_PREFIX}${chapterId}`;
}

export function saveDraftBackup(payload: DraftBackupPayload): void {
  if (!hasStorage() || !payload?.chapterId) return;

  const record: DraftBackupRecord = {
    chapterId: payload.chapterId,
    title: payload.title,
    content: payload.content,
    summary: payload.summary ?? '',
    synced: Boolean(payload.synced),
    updatedAt: payload.updatedAt ?? Date.now(),
    serverUpdatedAt: payload.serverUpdatedAt ?? '',
  };

  try {
    window.localStorage.setItem(getDraftKey(payload.chapterId), JSON.stringify(record));
    pruneDraftBackups(DEFAULT_MAX_AGE_MS, payload.chapterId);
  } catch {
    pruneDraftBackups(DEFAULT_MAX_AGE_MS, payload.chapterId, 5);
    try {
      window.localStorage.setItem(getDraftKey(payload.chapterId), JSON.stringify(record));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }
}

export function loadDraftBackup(chapterId: string): DraftBackupRecord | null {
  if (!hasStorage() || !chapterId) return null;
  try {
    const raw = window.localStorage.getItem(getDraftKey(chapterId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DraftBackupRecord;
    if (!parsed || typeof parsed.content !== 'string' || typeof parsed.updatedAt !== 'number') {
      return null;
    }
    if (Date.now() - parsed.updatedAt > DEFAULT_MAX_AGE_MS) {
      clearDraftBackup(chapterId);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearDraftBackup(chapterId: string): void {
  if (!hasStorage() || !chapterId) return;
  try {
    window.localStorage.removeItem(getDraftKey(chapterId));
  } catch {
    // Bỏ qua
  }
}

export function shouldRestoreDraft(
  draft: DraftBackupRecord | null | undefined,
  serverUpdatedAt?: string | number | Date | null,
  serverContent?: string,
  serverTitle?: string
): boolean {
  if (!draft || draft.synced) return false;
  if (!draft.content.trim()) return false;
  if (serverContent !== undefined && serverTitle !== undefined) {
    if (draft.content === serverContent && draft.title === serverTitle) return false;
  }
  const serverTs = serverUpdatedAt ? new Date(serverUpdatedAt).getTime() : 0;
  return draft.updatedAt >= serverTs - 2000;
}

export function pruneDraftBackups(
  maxAgeMs = DEFAULT_MAX_AGE_MS,
  keepChapterId?: string,
  keepLimit = MAX_ENTRIES
): void {
  if (!hasStorage()) return;
  try {
    const now = Date.now();
    const keepKey = keepChapterId ? getDraftKey(keepChapterId) : '';
    const entries: { key: string; updatedAt: number }[] = [];

    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith(DRAFT_PREFIX) || key.startsWith(SNAPSHOTS_PREFIX)) continue;

      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw) as DraftBackupRecord;
        const ts = parsed?.updatedAt ?? 0;
        if (key !== keepKey && now - ts > maxAgeMs) {
          window.localStorage.removeItem(key);
          continue;
        }
        entries.push({ key, updatedAt: ts });
      } catch {
        window.localStorage.removeItem(key);
      }
    }

    if (entries.length <= keepLimit) return;
    entries.sort((a, b) => b.updatedAt - a.updatedAt);
    const keepSet = new Set(entries.slice(0, keepLimit).map((e) => e.key));
    if (keepKey) keepSet.add(keepKey);

    for (const entry of entries) {
      if (!keepSet.has(entry.key)) {
        window.localStorage.removeItem(entry.key);
      }
    }
  } catch {
    // Bỏ qua
  }
}

export function saveChapterSnapshot(
  chapterId: string,
  label: string,
  title: string,
  content: string
): ChapterSnapshot[] {
  if (!hasStorage() || !chapterId) return [];
  const key = `${SNAPSHOTS_PREFIX}${chapterId}`;
  const current = loadChapterSnapshots(chapterId);
  const next: ChapterSnapshot[] = [
    {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      label,
      title,
      content,
      createdAt: Date.now(),
    },
    ...current,
  ].slice(0, MAX_SNAPSHOTS);

  try {
    window.localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // Bỏ qua
  }
  return next;
}

export function loadChapterSnapshots(chapterId: string): ChapterSnapshot[] {
  if (!hasStorage() || !chapterId) return [];
  try {
    const raw = window.localStorage.getItem(`${SNAPSHOTS_PREFIX}${chapterId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}