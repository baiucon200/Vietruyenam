import { prisma } from '@/lib/prisma';

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  current: number;
  target: number;
  unlocked: boolean;
}

// Hàm helper tính streak cao nhất hoặc hiện tại giống như logic trong /api/stats/daily
export async function calculateUserStreak(userId: string): Promise<number> {
  const stats30Days = await prisma.dailyWritingStat.findMany({
    where: { userId },
    orderBy: { date: 'desc' },
    take: 30,
  });

  if (stats30Days.length === 0) return 0;

  const getVietnamDateStr = (): string => {
    try {
      const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Ho_Chi_Minh',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      return formatter.format(new Date());
    } catch {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  };

  const addDaysToDateStr = (dateStr: string, days: number): string => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    dateObj.setDate(dateObj.getDate() + days);
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayDateStr = getVietnamDateStr();
  const statMap = new Map<string, typeof stats30Days[0]>();
  stats30Days.forEach(s => statMap.set(s.date, s));

  let checkDateStr = todayDateStr;
  const hasActivity = (rec?: typeof stats30Days[0]) => {
    if (!rec) return false;
    return rec.activeMinutes > 0 || rec.wordsWritten > 0 || rec.uploadCount > 0;
  };

  let startCheckingToday = true;
  if (!hasActivity(statMap.get(todayDateStr))) {
    const yesterdayStr = addDaysToDateStr(todayDateStr, -1);
    if (hasActivity(statMap.get(yesterdayStr))) {
      checkDateStr = yesterdayStr;
      startCheckingToday = false;
    } else {
      return 0;
    }
  }

  let streak = 0;
  if (startCheckingToday || statMap.get(checkDateStr)) {
    let cur = checkDateStr;
    while (true) {
      const rec = statMap.get(cur);
      if (hasActivity(rec)) {
        streak++;
        cur = addDaysToDateStr(cur, -1);
      } else {
        break;
      }
    }
  }

  return streak;
}

export async function getUserAchievements(userId: string): Promise<AchievementItem[]> {
  // 1. Lấy streak hiện tại
  const streak = await calculateUserStreak(userId);

  // 2. Lấy tất cả series IDs của user để query đếm on-the-fly từ DB
  const userSeries = await prisma.series.findMany({
    where: { userId },
    select: { id: true },
  });
  const seriesIds = userSeries.map(s => s.id);

  let resolvedPlotThreadsCount = 0;
  let codexTimelineNotesCount = 0;
  let readerNotesCount = 0;

  if (seriesIds.length > 0) {
    // Số PlotThread đã giải quyết (status === 'RESOLVED') thuộc các series của user
    resolvedPlotThreadsCount = await prisma.plotThread.count({
      where: {
        seriesId: { in: seriesIds },
        status: 'RESOLVED',
      },
    });

    // Số CodexTimelineNote thuộc các mục Codex trong series của user
    const codexEntries = await prisma.codexEntry.findMany({
      where: { seriesId: { in: seriesIds } },
      select: { id: true },
    });
    const codexIds = codexEntries.map(c => c.id);

    if (codexIds.length > 0) {
      codexTimelineNotesCount = await prisma.codexTimelineNote.count({
        where: {
          codexEntryId: { in: codexIds },
        },
      });
    }

    // Số ReaderNote (Hòm thư Đòi Chương) đã nhận được trên các series của user
    readerNotesCount = await prisma.readerNote.count({
      where: {
        seriesId: { in: seriesIds },
      },
    });
  }

  // Tổng số chữ đã viết từ DailyWritingStat của user
  const totalWordsStat = await prisma.dailyWritingStat.aggregate({
    where: { userId },
    _sum: {
      wordsWritten: true,
    },
  });
  const totalWordsWritten = totalWordsStat._sum.wordsWritten || 0;

  // Danh sách 5 huy hiệu yêu cầu
  const achievements: AchievementItem[] = [
    {
      id: 'streak-7',
      title: 'Kiên trì 7 ngày',
      description: 'Duy trì chuỗi viết lách hoặc hoạt động liên tục trong 7 ngày.',
      icon: '🔥',
      current: streak,
      target: 7,
      unlocked: streak >= 7,
    },
    {
      id: 'streak-30',
      title: 'Kiên trì 30 ngày',
      description: 'Duy trì ngọn lửa sáng tác bền bỉ suốt 30 ngày liên tục.',
      icon: '🌟',
      current: streak,
      target: 30,
      unlocked: streak >= 30,
    },
    {
      id: 'resolved-threads-5',
      title: 'Người giữ lời hứa',
      description: 'Giải quyết thành công 5 tình tiết (Plot Threads) trong sổ nợ.',
      icon: '🪡',
      current: resolvedPlotThreadsCount,
      target: 5,
      unlocked: resolvedPlotThreadsCount >= 5,
    },
    {
      id: 'codex-notes-10',
      title: 'Kiến trúc sư thế giới',
      description: 'Ghi chép 10 mốc biến cố (Timeline Notes) vào tủ nhớ nhân vật/thế giới.',
      icon: '🏛️',
      current: codexTimelineNotesCount,
      target: 10,
      unlocked: codexTimelineNotesCount >= 10,
    },
    {
      id: 'words-written-10000',
      title: 'Bút lực thâm hậu',
      description: 'Tích lũy viết tổng cộng 10.000 chữ trên hệ thống.',
      icon: '✍️',
      current: totalWordsWritten,
      target: 10000,
      unlocked: totalWordsWritten >= 10000,
    },
  ];

  return achievements;
}
