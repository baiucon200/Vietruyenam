import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth';
import { ensureDefaultSeries } from '@/lib/defaultSeries';

export default async function SeriesIndexPage() {
  const session = await getServerSession();
  if (!session) {
    redirect('/api/auth/login');
  }

  const series = await ensureDefaultSeries(session.userId);
  redirect(`/series/${series.id}`);
}