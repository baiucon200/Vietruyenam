'use client';

import { usePathname } from 'next/navigation';
import ClientHeader from '@/components/ClientHeader';

export default function ClientLayoutWrapper({
  user,
  version,
  children,
}: {
  user: any;
  version: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // Hide layout header only when matching /series/<id> (e.g. /series/123), but not /series or /series/
  const isWorkspace = /^\/series\/[^\/]+/.test(pathname || '');

  return (
    <>
      {!isWorkspace && <ClientHeader user={user} version={version} />}
      <main className="flex-1 flex flex-col">{children}</main>
    </>
  );
}
