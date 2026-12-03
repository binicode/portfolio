import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { requireSaasSession } from '@/lib/saas-server';
import SaasNav from '@/components/nav/SaasNav';
import DashboardSidebar from '@/components/nav/DashboardSidebar';
// The sidebar's rows (the body imports the same file for its own parts).
import '@/components/saas/dashboard.css';

export const metadata: Metadata = {
  // A plain string here would stop the root template from applying to child
  // pages, so this layout defines its own.
  title: { default: 'Creator Dashboard', template: '%s — Creator Dashboard' },
  robots: { index: false, follow: false },
};

export default async function SaasDashboardLayout({ children }: { children: ReactNode }) {
  // The pages check the session too: this redirect alone doesn't stop them
  // from rendering (lib/saas-server.ts).
  const session = await requireSaasSession();

  // Desktop: a sidebar beside the page. Below `lg` the sidebar is hidden and
  // a compact top bar carries the same pages and account.
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      {/* As on the public pages: past the sidebar's eight stops in one. */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2.5 focus:text-body-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <DashboardSidebar session={session} />
      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="ground-dark border-b border-border lg:hidden">
          <div className="container-page flex min-h-[var(--header-h)] flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3">
            <Link href="/saas/dashboard" className="text-body-sm font-semibold tracking-tight">
              Creator Dashboard
            </Link>
            <SaasNav email={session.email} subscriptionStatus={session.subscriptionStatus} />
          </div>
        </header>
        <main id="main" className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
