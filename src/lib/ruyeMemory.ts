export type RuyeCategory = 'character' | 'world' | 'villain' | 'chapters';

export interface EditDiff {
  field: string;
  before: string;
  after: string;
}

export interface RuyeMemoryData {
  choiceCounts: {
    ruyeSuggestion: number;
    customInput: number;
  };
  categoryCounts: Record<RuyeCategory, number>;
  editDiffs: EditDiff[];
}

const STORAGE_KEY = 'vietruyenam_ruye_memory';

const DEFAULT_MEMORY: RuyeMemoryData = {
  choiceCounts: {
    ruyeSuggestion: 0,
    customInput: 0,
  },
  categoryCounts: {
    character: 0,
    world: 0,
    villain: 0,
    chapters: 0,
  },
  editDiffs: [],
};

export function getRuyeMemory(): RuyeMemoryData {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_MEMORY };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_MEMORY };

    const parsed = JSON.parse(raw);
    return {
      choiceCounts: {
        ruyeSuggestion: Number(parsed?.choiceCounts?.ruyeSuggestion || 0),
        customInput: Number(parsed?.choiceCounts?.customInput || 0),
      },
      categoryCounts: {
        character: Number(parsed?.categoryCounts?.character || 0),
        world: Number(parsed?.categoryCounts?.world || 0),
        villain: Number(parsed?.categoryCounts?.villain || 0),
        chapters: Number(parsed?.categoryCounts?.chapters || 0),
      },
      editDiffs: Array.isArray(parsed?.editDiffs)
        ? parsed.editDiffs.slice(-8).map((d: any) => ({
            field: String(d.field || ''),
            before: String(d.before || ''),
            after: String(d.after || ''),
          }))
        : [],
    };
  } catch {
    return { ...DEFAULT_MEMORY };
  }
}

export function saveRuyeMemory(data: RuyeMemoryData): void {
  if (typeof window === 'undefined') return;

  try {
    const sanitized: RuyeMemoryData = {
      choiceCounts: {
        ruyeSuggestion: Math.max(0, data.choiceCounts?.ruyeSuggestion || 0),
        customInput: Math.max(0, data.choiceCounts?.customInput || 0),
      },
      categoryCounts: {
        character: Math.max(0, data.categoryCounts?.character || 0),
        world: Math.max(0, data.categoryCounts?.world || 0),
        villain: Math.max(0, data.categoryCounts?.villain || 0),
        chapters: Math.max(0, data.categoryCounts?.chapters || 0),
      },
      editDiffs: (data.editDiffs || []).slice(-8),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
  } catch (e) {
    console.error('Lỗi khi lưu ruyeMemory:', e);
  }
}

export function recordChoice(
  source: 'ruye' | 'custom',
  category?: RuyeCategory
): RuyeMemoryData {
  const current = getRuyeMemory();
  if (source === 'ruye') {
    current.choiceCounts.ruyeSuggestion += 1;
  } else {
    current.choiceCounts.customInput += 1;
  }

  if (category && current.categoryCounts[category] !== undefined) {
    current.categoryCounts[category] += 1;
  }

  saveRuyeMemory(current);
  return current;
}

export function recordCategoryLock(category: RuyeCategory): RuyeMemoryData {
  const current = getRuyeMemory();
  if (current.categoryCounts[category] !== undefined) {
    current.categoryCounts[category] += 1;
  }
  saveRuyeMemory(current);
  return current;
}

export function recordEditDiff(diff: {
  field: string;
  before: string;
  after: string;
}): RuyeMemoryData {
  const current = getRuyeMemory();
  current.editDiffs.push({
    field: diff.field,
    before: diff.before,
    after: diff.after,
  });
  if (current.editDiffs.length > 8) {
    current.editDiffs = current.editDiffs.slice(-8);
  }
  saveRuyeMemory(current);
  return current;
}

export function clearRuyeMemory(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

export function buildRuyeTasteSummary(): string {
  const memory = getRuyeMemory();
  const totalChoices =
    memory.choiceCounts.ruyeSuggestion + memory.choiceCounts.customInput;

  const lines: string[] = [];

  if (totalChoices > 0) {
    lines.push(
      `Tác giả đã chọn gợi ý của Ruye ${memory.choiceCounts.ruyeSuggestion} lần, tự nhập ý tưởng mới ${memory.choiceCounts.customInput} lần.`
    );
  } else {
    lines.push('Tác giả chưa chọn gợi ý nào.');
  }

  const categoryEntries = Object.entries(memory.categoryCounts).sort(
    ([, a], [, b]) => b - a
  );
  const lockSummary = categoryEntries
    .filter(([, count]) => count > 0)
    .map(([cat, count]) => {
      const nameMap: Record<string, string> = {
        character: 'Nhân vật',
        world: 'Thế giới',
        villain: 'Phản diện',
        chapters: 'Chương',
      };
      return `${nameMap[cat] || cat} (${count} lần)`;
    });

  if (lockSummary.length > 0) {
    lines.push(`Các mục thường chốt nhất: ${lockSummary.join(', ')}.`);
  }

  if (memory.editDiffs.length > 0) {
    const diffsText = memory.editDiffs
      .map(
        (d) =>
          `[${d.field}: "${d.before.slice(0, 30)}" -> "${d.after.slice(0, 30)}"]`
      )
      .join('; ');
    lines.push(`Các chỉnh sửa gần nhất sau khi chốt: ${diffsText}.`);
  }

  let summary = lines.join(' ');
  const words = summary.split(/\s+/).filter(Boolean);
  if (words.length > 140) {
    summary = words.slice(0, 140).join(' ') + '...';
  }

  return summary;
}
