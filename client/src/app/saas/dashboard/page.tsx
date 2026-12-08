import { Suspense } from 'react';
import { requireSaasSession, getAggregatorStats } from '@/lib/saas-server';
import SubscribeButton from './subscribe-button';
import DashboardPreview from '@/components/saas/DashboardPreview';
import TestModeNotice from '@/components/saas/TestModeNotice';
import DashboardBody from '@/components/saas/DashboardBody';
import DashboardHeader, { displayName } from '@/components/saas/DashboardHeader';
import DashboardSkeleton from '@/components/saas/DashboardSkeleton';
import RefreshControl from '@/components/saas/RefreshControl';
import { sourceSummary } from '@/components/saas/insights';
import type { SaasMeResponse } from '@/types/saas';

export default async function SaasDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const me = await requireSaasSession();

  if (me.subscriptionStatus !== 'active') {
    // Back from Stripe Checkout before its webhook has unlocked the account:
    // say so instead of offering checkout again (a second subscription).
    if ((await searchParams).checkout === 'success') {
      return (
        <div className="container-page py-[clamp(3rem,8vw,6rem)]">
          <div className="glass rounded-panel p-6 sm:p-10 lg:p-12">
            <h1 className="text-h2 font-light">Payment received</h1>
            <p className="mt-5 max-w-[36rem] text-lead text-foreground/80">
              Your dashboard unlocks when Stripe confirms the subscription, usually within a minute.
            </p>
            <a href="/saas/dashboard" className="link mt-6 inline-block text-body-sm font-medium">
              Refresh
            </a>
          </div>
        </div>
      );
    }

    return (
      <div className="container-page py-[clamp(3rem,8vw,6rem)]">
        <div className="glass grid gap-10 rounded-panel p-6 sm:p-10 lg:grid-cols-12 lg:items-end lg:gap-8 lg:p-12">
          <div className="lg:col-span-8">
            <h1 className="text-h2 font-light">Unlock your dashboard</h1>
            <p className="mt-5 max-w-[36rem] text-lead text-foreground/80">Subscribe to see your reach.</p>
            <TestModeNotice className="mt-5 max-w-[36rem]">
              At checkout, pay with the test card 4242 4242 4242 4242, any future date and any CVC. Don&apos;t enter a
              real card or other sensitive details.
            </TestModeNotice>
          </div>
          <div className="lg:col-span-4 lg:justify-self-end">
            <SubscribeButton />
          </div>
        </div>
        {/* Signed in already, so the demo's way in is setting up what to track, not signing up. */}
        <DashboardPreview
          className="mt-12 lg:mt-16"
          cta={{ href: '/saas/dashboard/settings', label: 'Choose what to track' }}
        />
      </div>
    );
  }

  // The heading renders at once and the numbers (live provider calls, often
  // the slowest part of the request) stream in behind a skeleton. The
  // boundary sits here rather than in a route-level loading.tsx so the
  // subscription check runs first (locked users never see a dashboard
  // skeleton) and Settings doesn't inherit this page's skeleton.
  return (
    <div className="container-page py-6 sm:py-8 lg:py-10">
      <Suspense fallback={<DashboardSkeleton />}>
        <LiveDashboard session={me} />
      </Suspense>
    </div>
  );
}

async function LiveDashboard({ session }: { session: SaasMeResponse }) {
  const stats = await getAggregatorStats();
  const name = displayName(session);

  return (
    <>
      <DashboardHeader summary={sourceSummary(stats.sources).text}>
        <RefreshControl fetchedAt={stats.fetchedAt} />
      </DashboardHeader>
      <div className="mt-6 lg:mt-8">
        <DashboardBody stats={stats} variant="live" account={{ name, email: session.email, plan: 'pro' }} />
      </div>
    </>
  );
}
