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

// Cancelling and refunds follow the billing setup: the Stripe customer
// portal cancels at the end of the period (docs/deploy.md), and deleting
// an account deletes its Stripe customer, which cancels at once
// (server stripe.service.ts). Refunds are issued by hand in Stripe.
export default function TermsPage() {
  return (
    <LegalPage
      title="Terms"
      updated="4 December 2026"
      intro={
        <p>
          These terms cover the Creator Dashboard, a subscription run by {site.name} in Addis Ababa, Ethiopia. By creating
          an account you agree to them.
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
          password to yourself. Don&apos;t use the dashboard to break the law or the terms of the services it reads from,
          or to overload or attack it.
        </p>
      </LegalSection>

      <LegalSection title="Subscription and payment">
        <p>
          The price and billing period are shown at checkout, before you pay. Stripe takes the payment, and the
          subscription renews each period until you cancel it.
        </p>
      </LegalSection>

      <LegalSection title="Cancelling and refunds">
        <p>
          You can cancel at any time in Settings, under Manage billing. The subscription stops renewing, and you keep the
          dashboard until the end of the period you have paid for.
        </p>
        <p>
          If the dashboard isn&apos;t right for you, ask for a refund within 14 days of your first payment and you get all
          of it back; the subscription ends then. After that, a period you have started isn&apos;t refunded, but a payment
          taken by mistake, such as a double charge or one after you cancelled, is refunded in full. To ask, <ContactLink />
          .
        </p>
        <p>
          Refunds go back to the card you paid with, and banks can take 5 to 10 business days to show them. Deleting your
          account also cancels the subscription, at once; the rest of the period isn&apos;t refunded, apart from the 14-day
          refund. None of this limits the rights consumer law gives you where you live.
        </p>
      </LegalSection>

      <LegalSection title="Ending and changes">
        <p>
          You can delete your account at any time; the <Link href="/privacy" className="link text-foreground">privacy page</Link>{' '}
          says what that removes. I may suspend or close an account that breaks these terms. If I close the dashboard,
          I&apos;ll email subscribers at least 30 days before and refund any part of a period paid for but not provided.
        </p>
        <p>
          These terms may change; the date at the top shows when they last did. If a change affects what you pay or what
          you get, I&apos;ll email you before it applies, and you can cancel.
        </p>
      </LegalSection>

      <LegalSection title="Liability">
        <p>
          I work to keep the dashboard running and its numbers right, but it is provided as it is: I can&apos;t promise it
          will always be available or free of errors. Don&apos;t rely on it alone for decisions that matter.
        </p>
        <p>
          As far as the law allows, I&apos;m not liable for indirect losses, such as lost profit, and my total liability to
          you is limited to what you paid in the 12 months before the claim. Nothing in these terms limits a liability the
          law doesn&apos;t allow to be limited.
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
