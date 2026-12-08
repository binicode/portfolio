import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { LegalSection } from '@/components/site/LegalPage';
import ContactLink from '@/components/site/ContactLink';
import { site } from '@/lib/site';
import { pageOpenGraph } from '@/lib/open-graph';

export const metadata: Metadata = {
  title: 'Terms',
  description: 'The terms for using the Creator Dashboard and its subscription.',
  alternates: { canonical: '/terms' },
  openGraph: pageOpenGraph({ url: '/terms' }),
};

// No real payment is taken: Stripe stays in test mode (the owner's decision,
// 2026-12-04; docs/deploy.md, "Launch"). Cancelling follows the billing
// setup: the customer portal cancels at the end of the period, and deleting
// an account deletes its Stripe customer, which cancels at once
// (server stripe.service.ts).
export default function TermsPage() {
  return (
    <LegalPage
      title="Terms"
      updated="8 December 2026"
      intro={
        <p>
          These terms cover the Creator Dashboard, a working demonstration of a subscription product, run by {site.name} in
          Addis Ababa, Ethiopia. By creating an account you agree to them.
        </p>
      }
    >
      <LegalSection title="The service">
        <p>
          The dashboard shows public numbers from GitHub, YouTube and Hacker News for the names you enter. Those services
          decide what they publish and when: their numbers can be late, change or be unavailable, and the dashboard shows
          what they return.
        </p>
      </LegalSection>

      <LegalSection title="Your account">
        <p>
          Use an email address you can receive mail at: confirmation, password resets and receipts go there. Keep your
          password to yourself, and don&apos;t enter sensitive personal data: the dashboard needs only your address and
          the public names you want to track. Don&apos;t use the dashboard to break the law or the terms of the services
          it reads from, or to overload or attack it.
        </p>
      </LegalSection>

      <LegalSection title="The subscription">
        <p>
          The subscription runs in Stripe&apos;s test mode (livemode: false): no real payment is taken, no real money is
          charged, and a real card is declined. To subscribe, use Stripe&apos;s test card 4242 4242 4242 4242 with any
          future expiry date and any CVC, never a real card. The subscription renews each period until you cancel it.
        </p>
      </LegalSection>

      <LegalSection title="Cancelling">
        <p>
          You can cancel at any time in Settings, under Manage billing: the subscription stops renewing, and you keep the
          dashboard until the end of the current period. Deleting your account also cancels the subscription, at once.
          Nothing is paid, so there is nothing to refund.
        </p>
      </LegalSection>

      <LegalSection title="Ending and changes">
        <p>
          You can delete your account at any time. An account whose address is never confirmed is deleted after 7 days,
          and one nobody signs in to for 6 months is deleted; the{' '}
          <Link href="/privacy" className="link text-foreground">privacy page</Link> says what that removes. I may suspend
          or close an account that breaks these terms, and I may change or close the dashboard; if I close it, I&apos;ll
          email account holders first. These terms may change; the date at the top shows when they last did.
        </p>
      </LegalSection>

      <LegalSection title="Liability">
        <p>
          The dashboard is free and provided as it is. I work to keep it running and its numbers right, but I can&apos;t
          promise it will always be available or free of errors, so don&apos;t rely on it alone for decisions that matter.
        </p>
        <p>
          As far as the law allows, I&apos;m not liable for losses from using it. Nothing in these terms limits a liability
          the law doesn&apos;t allow to be limited.
        </p>
      </LegalSection>

      <LegalSection title="Governing law">
        <p>
          These terms are governed by the law of Ethiopia, and the courts of Addis Ababa decide disputes. If you are a
          consumer, you also keep the protection of the mandatory law where you live, and you can bring a claim in your
          local courts. Before going to court, write to me and we&apos;ll try to settle it.
        </p>
      </LegalSection>

      <LegalSection title="Questions">
        <p>
          For anything about the dashboard or these terms, <ContactLink />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
