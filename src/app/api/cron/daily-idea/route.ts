import { NextResponse } from 'next/server';
import { ensureDailyIdeaSeed } from '@/lib/dailyIdeaSeed';

export async function POST(request: Request) {
  try {
    const cronSecret = process.env.CRON_SECRET;
    const headerSecret = request.headers.get('x-cron-secret');

    if (!cronSecret || headerSecret !== cronSecret) {
      return NextResponse.json({ error: 'Forbidden: Invalid or missing x-cron-secret' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    let dateKey: string | undefined = body?.dateKey;

    if (dateKey) {
      if (typeof dateKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
        return NextResponse.json({ error: 'Invalid dateKey format. Expected YYYY-MM-DD.' }, { status: 400 });
      }
    }

    const result = await ensureDailyIdeaSeed(dateKey);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in daily-idea cron route:', error);
    return NextResponse.json({ error: 'Lỗi khi sinh hạt giống ý tưởng hằng ngày' }, { status: 500 });
  }
}
