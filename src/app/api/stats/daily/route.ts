import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

function getVietnamDateStr(): string {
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
}

function addDaysToDateStr(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  dateObj.setDate(dateObj.getDate() + days);
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { activeMinutesDelta, wordsAdded, uploadCountDelta, aiUsageDelta } = body;

    const parseDelta = (val: any, max: number): number => {
      if (val === undefined || val === null) return 0;
      const num = Number(val);
      if (!Number.isInteger(num) || num < 0) return 0;
      return Math.min(num, max);
    };

    const validActiveMinutes = parseDelta(activeMinutesDelta, 5);
    const validWordsAdded = parseDelta(wordsAdded, 5000);
    const validUploadCount = parseDelta(uploadCountDelta, 10);
    const validAiUsage = parseDelta(aiUsageDelta, 20);

    const todayDateStr = getVietnamDateStr();

    const updatedStat = await prisma.dailyWritingStat.upsert({
      where: {
        userId_date: {
          userId: session.userId,
          date: todayDateStr,
        },
      },
      update: {
        activeMinutes: { increment: validActiveMinutes },
        wordsWritten: { increment: validWordsAdded },
        uploadCount: { increment: validUploadCount },
        aiUsageCount: { increment: validAiUsage },
      },
      create: {
        userId: session.userId,
        date: todayDateStr,
        activeMinutes: validActiveMinutes,
        wordsWritten: validWordsAdded,
        uploadCount: validUploadCount,
        aiUsageCount: validAiUsage,
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedStat,
    });
  } catch (error) {
    console.error('Error in POST /api/stats/daily:', error);
    return NextResponse.json({ error: 'Lỗi khi cập nhật thống kê ngày' }, { status: 500 });
  }
}


export async function GET(request: Request) {
  try {
    const session = await getServerSession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const stats30Days = await prisma.dailyWritingStat.findMany({
      where: { userId: session.userId },
      orderBy: { date: 'desc' },
      take: 30,
    });

    const todayDateStr = getVietnamDateStr();
    const statMap = new Map<string, typeof stats30Days[0]>();
    stats30Days.forEach(s => statMap.set(s.date, s));

    const todayRecord = statMap.get(todayDateStr);
    const today = {
      date: todayDateStr,
      activeMinutes: todayRecord ? todayRecord.activeMinutes : 0,
      wordsWritten: todayRecord ? todayRecord.wordsWritten : 0,
      uploadCount: todayRecord ? todayRecord.uploadCount : 0,
      aiUsageCount: todayRecord ? todayRecord.aiUsageCount : 0,
    };

    let last7ActiveMinutes = 0;
    let last7WordsWritten = 0;
    let last7UploadCount = 0;
    let last7AiUsageCount = 0;

    for (let i = 0; i < 7; i++) {
      const dStr = addDaysToDateStr(todayDateStr, -i);
      const rec = statMap.get(dStr);
      if (rec) {
        last7ActiveMinutes += rec.activeMinutes;
        last7WordsWritten += rec.wordsWritten;
        last7UploadCount += rec.uploadCount;
        last7AiUsageCount += rec.aiUsageCount;
      }
    }
    const avgWordsPerDay = Math.round(last7WordsWritten / 7);

    const last7Days = {
      activeMinutes: last7ActiveMinutes,
      wordsWritten: last7WordsWritten,
      uploadCount: last7UploadCount,
      aiUsageCount: last7AiUsageCount,
      avgWordsPerDay,
    };

    let streak = 0;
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
        streak = 0;
        startCheckingToday = false;
      }
    }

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

    let authorStyle = 'BALANCED';
    if (last7WordsWritten === 0 && last7UploadCount === 0) {
      authorStyle = 'NEWBIE';
    } else if (last7UploadCount >= 2 && last7WordsWritten < 300) {
      authorStyle = 'UPLOADER';
    } else if (last7WordsWritten >= 300 && last7UploadCount === 0) {
      authorStyle = 'WRITER';
    } else {
      authorStyle = 'BALANCED';
    }

    return NextResponse.json({
      today,
      last7Days,
      streak,
      authorStyle,
    });
  } catch (error) {
    console.error('Error in GET /api/stats/daily:', error);
    return NextResponse.json({ error: 'Lỗi khi lấy thống kê ngày' }, { status: 500 });
  }
}
