import { createHash } from 'node:crypto';
import { prisma } from '@/lib/prisma';

interface AiCacheInput {
  action: string;
  seriesId: string;
  anchorEventId?: string;
  entryType?: string;
  perspective?: string;
  reliability?: string;
  excerpt?: string;
  promptVersion?: string;
}

interface CacheItem<T> {
  payload: T;
  expiresAt: number; // timestamp in ms
}

// Tầng 1: In-memory Map với TTL ~20 phút, tối đa 300 entries, LRU/FIFO đơn giản
const MEMORY_TTL_MS = 20 * 60 * 1000;
const MAX_MEMORY_ENTRIES = 300;
const memoryCache = new Map<string, CacheItem<any>>();

function pruneMemoryCache() {
  const now = Date.now();
  for (const [key, item] of memoryCache.entries()) {
    if (item.expiresAt <= now) {
      memoryCache.delete(key);
    }
  }
  // Nếu vẫn vượt quá tối đa, xóa bớt mục cũ nhất (Map giữ thứ tự chèn)
  if (memoryCache.size > MAX_MEMORY_ENTRIES) {
    const keysToDelete = Array.from(memoryCache.keys()).slice(0, memoryCache.size - MAX_MEMORY_ENTRIES);
    for (const key of keysToDelete) {
      memoryCache.delete(key);
    }
  }
}

/**
 * Hàm buildAiCacheKey(input):
 * Nhận input, chuẩn hóa excerpt (replace(/\r\n/g, '\n').trim()), băm SHA-256 bằng node:crypto theo payload JSON ổn định khóa.
 */
export function buildAiCacheKey(input: AiCacheInput): string {
  const normalizedExcerpt = input.excerpt ? input.excerpt.replace(/\r\n/g, '\n').trim() : '';
  const canonicalObj = {
    action: input.action || '',
    seriesId: input.seriesId || '',
    anchorEventId: input.anchorEventId || '',
    entryType: input.entryType || '',
    perspective: input.perspective || '',
    reliability: input.reliability || '',
    excerpt: normalizedExcerpt,
    promptVersion: input.promptVersion || 'v1',
  };

  const jsonString = JSON.stringify(canonicalObj, Object.keys(canonicalObj).sort());
  return createHash('sha256').update(jsonString).digest('hex');
}

/**
 * Xuất getCachedAiResult<T>(cacheKey)
 * Nạp lại vào memory nếu hit từ DB; xóa êm nếu bản ghi hết hạn.
 */
export async function getCachedAiResult<T>(cacheKey: string): Promise<T | null> {
  if (!cacheKey) return null;
  const now = Date.now();

  // Kiểm tra Tầng 1 (In-memory)
  const memItem = memoryCache.get(cacheKey);
  if (memItem) {
    if (memItem.expiresAt > now) {
      return memItem.payload as T;
    } else {
      memoryCache.delete(cacheKey);
    }
  }

  // Kiểm tra Tầng 2 (Prisma DB)
  try {
    const dbRecord = await prisma.aiResultCache.findUnique({
      where: { cacheKey },
    });

    if (!dbRecord) return null;

    if (dbRecord.expiresAt.getTime() <= now) {
      // Đã hết hạn -> xóa êm
      prisma.aiResultCache.delete({ where: { cacheKey } }).catch(() => {});
      return null;
    }

    const payload = JSON.parse(dbRecord.payloadJson) as T;

    // Nạp lại vào Tầng 1
    memoryCache.set(cacheKey, {
      payload,
      expiresAt: now + MEMORY_TTL_MS,
    });
    pruneMemoryCache();

    return payload;
  } catch (err: unknown) {
    // Lỗi DB đọc cache không được làm crash luồng AI
    return null;
  }
}

interface CacheMeta {
  userId?: string;
  seriesId: string;
  anchorId?: string;
  action: string;
  cacheKey: string;
}

/**
 * Xuất setCachedAiResult(meta, payload, ttlHours = 24)
 * Bọc .catch(...) an toàn, chỉ gọi cho kết quả hợp lệ.
 */
export async function setCachedAiResult(
  meta: CacheMeta,
  payload: any,
  ttlHours = 24
): Promise<void> {
  if (!meta || !meta.cacheKey || !payload) return;

  const now = new Date();
  const expiresAt = new Date(now.getTime() + ttlHours * 60 * 60 * 1000);
  const payloadJson = JSON.stringify(payload);

  // Cập nhật Tầng 1
  memoryCache.set(meta.cacheKey, {
    payload,
    expiresAt: expiresAt.getTime(),
  });
  pruneMemoryCache();

  // Cập nhật Tầng 2 (DB) với upsert an toàn
  prisma.aiResultCache
    .upsert({
      where: { cacheKey: meta.cacheKey },
      update: {
        payloadJson,
        expiresAt,
        createdAt: now,
      },
      create: {
        cacheKey: meta.cacheKey,
        userId: meta.userId || 'default_user',
        seriesId: meta.seriesId || 'default_series',
        anchorId: meta.anchorId || '',
        action: meta.action || 'UNKNOWN',
        payloadJson,
        expiresAt,
      },
    })
    .catch((err: unknown) => {
      // Bắt lỗi âm thầm theo yêu cầu an toàn
    });
}

