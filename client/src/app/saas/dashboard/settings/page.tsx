import type { Metadata } from 'next';
import { requireSaasSession } from '@/lib/saas-server';
import SettingsForm from './settings-form';
import BillingPortalButton from './billing-portal-button';
import DeleteAccountForm from './delete-account-form';
import TestModeNotice from '@/components/saas/TestModeNotice';

export const metadata: Metadata = {
  title: 'Settings',
};

export default async function SettingsPage() {
  const me = await requireSaasSession();

  return (
    <div className="container-page py-[clamp(2.5rem,6vw,4.5rem)]">
      <div className="max-w-xl">
        <h1 className="text-h2 font-light">Settings</h1>
        <p className="mt-3 text-foreground/80">Choose what to track.</p>
        {/* Each panel is named, like the sidebar's groups, so the page reads as Sources, Billing, Delete account. */}
        <section aria-labelledby="sources-heading" className="mt-8 rounded-panel border border-border bg-surface p-5 sm:p-7">
          <h2 id="sources-heading" className="mb-5 text-h3 font-semibold">
            Sources
          </h2>
          <SettingsForm
            initialGithubUsername={me.githubUsername ?? ''}
            initialYoutubeChannelId={me.youtubeChannelId ?? ''}
            initialBrandSearchQuery={me.brandSearchQuery ?? ''}
          />
        </section>

        {me.hasBillingAccount && (
          <section aria-labelledby="billing-heading" className="mt-6 rounded-panel border border-border bg-surface p-5 sm:p-7">
            <h2 id="billing-heading" className="text-h3 font-semibold">
              Billing
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">Cancel, change the test card or see invoices, on Stripe.</p>
            <TestModeNotice className="mt-4 mb-5">Use only test cards here, never a real one.</TestModeNotice>
            <BillingPortalButton />
          </section>
        )}

        {/* The one irreversible action, set apart by its edge in the error colour. */}
        <section aria-labelledby="delete-heading" className="mt-6 rounded-panel border border-destructive/35 bg-surface p-5 sm:p-7">
          <h2 id="delete-heading" className="text-h3 font-semibold">
            Delete account
          </h2>
          <DeleteAccountForm hasSubscription={me.subscriptionStatus === 'active' || me.subscriptionStatus === 'past_due'} />
        </section>
      </div>
    </div>
  );
}
