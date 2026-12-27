import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth';
import { ensureDefaultSeries } from '@/lib/defaultSeries';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const session = await getServerSession();
  if (!session || !session.userId) {
    redirect('/api/auth/login');
  }

  const series = await ensureDefaultSeries(session.userId);
  if (!series || !series.id) {
    redirect('/api/auth/login');
  }

  redirect('/series/' + series.id);
}
