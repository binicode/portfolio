import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdminSession } from '@/lib/admin-session';
import { getInquiryStats } from '@/lib/inquiries-admin-server';
import AdminNav from '@/components/nav/AdminNav';
import LogoMark from '@/components/site/LogoMark';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s — Admin' },
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  // The pages' data functions check the session too: this redirect alone
  // doesn't stop them from rendering (lib/admin-session.ts).
  const session = await requireAdminSession();
  // The count is a nicety: if it fails, the nav shows none.
  const inquiries = await getInquiryStats().catch(() => null);

  // The Creator Dashboard's frame: a rail on the dark ground beside the
  // work. On phones the rail is a bar above it.
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2.5 focus:text-body-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <aside className="ground-dark flex flex-col border-b border-border px-[var(--gutter)] py-4 md:sticky md:top-0 md:h-dvh md:overflow-y-auto md:border-b-0 md:border-r md:px-3 md:py-5">
        <Link href="/dashboard" className="flex min-h-11 items-center gap-3 self-start md:px-3">
          <LogoMark className="h-6 w-6 shrink-0 text-foreground" />
          <span className="text-body-sm font-semibold">Portfolio admin</span>
        </Link>
        <AdminNav email={session.email} unreadInquiries={inquiries?.unread ?? 0} />
      </aside>
      <main id="main" className="min-w-0 px-[var(--gutter)] py-8 md:px-10 md:py-12">
        {children}
      </main>
    </div>
  );
}
