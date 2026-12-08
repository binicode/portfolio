import type { Metadata } from 'next';
import LegalPage, { LegalSection } from '@/components/site/LegalPage';
import ContactLink from '@/components/site/ContactLink';
import { site } from '@/lib/site';
import { pageOpenGraph } from '@/lib/open-graph';

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What this site collects, why, where it goes and how long it is kept.',
  alternates: { canonical: '/privacy' },
  openGraph: pageOpenGraph({ url: '/privacy' }),
};

// Every statement here is checked against the code: retention periods are
// the TTL indexes (chat 30 days, briefs 365 days) and the account sweep
// (server account-retention.ts: unconfirmed 7 days, unused 182 days), and
// the API's request log has no IPs, bodies or query strings (server
// http-hygiene.ts). Chat and planner text is never written to the logs.
export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy"
      updated="8 December 2026"
      intro={
        <p>
          This site is run by {site.name} in Addis Ababa, Ethiopia, who is responsible for the personal data it handles. It
          collects only what its features need, uses no analytics or advertising, and sets no tracking cookies.
        </p>
      }
    >
      <LegalSection title="In short">
        <ul>
          <li>
            <strong className="font-semibold text-foreground">What is collected:</strong> what you type to the assistant
            and the planner, a brief with your name and contact if you send one, and for a Creator Dashboard account its
            email address, its password as a one-way hash and the public names it tracks. No analytics, advertising or
            tracking cookies.
          </li>
          <li>
            <strong className="font-semibold text-foreground">Why:</strong> to answer your questions, to reply to your
            brief and to run the dashboard demo. Nothing is sold or used for advertising.
          </li>
          <li>
            <strong className="font-semibold text-foreground">How it is protected:</strong> encrypted connections
            (HTTPS), passwords kept only as one-way hashes, sign-in in a cookie scripts can&apos;t read, no IP addresses
            in logs, and only I have access to what is stored.
          </li>
          <li>
            <strong className="font-semibold text-foreground">How long:</strong> conversations 30 days, briefs 12
            months. A dashboard account until you delete it, or 7 days if its address is never confirmed, or 6 months
            after its last sign-in.
          </li>
          <li>
            <strong className="font-semibold text-foreground">Please don&apos;t share</strong> sensitive personal data
            (health, finances, identity numbers) or confidential client information with the assistant or the planner.
            The dashboard&apos;s payments are Stripe test payments: use a test card, never a real one.
          </li>
          <li>
            <strong className="font-semibold text-foreground">Your say:</strong> to get a copy, or have something
            corrected or deleted, <ContactLink />.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="The assistant">
        <p>
          What you type to the assistant and its answers are stored with a random conversation id, which your browser keeps
          in local storage so the conversation is there when you come back. They are deleted 30 days after the last
          message.
        </p>
        <p>
          To answer, your message is sent to Google (Gemini). To find the right notes about my work, your question is also
          sent to Voyage AI. Depending on the plan in use, these providers may keep what they receive for a time and use
          it to improve their services, which can include people reviewing it. So please don&apos;t type sensitive
          personal data or confidential client information into the chat.
        </p>
      </LegalSection>

      <LegalSection title="The project planner">
        <p>
          Your answers stay in your browser until you send a brief. The planner sends them to Google (Gemini) to write its
          notes and the brief, so the same care applies: describe the project in general terms, without confidential
          client details.
        </p>
        <p>
          When you send a brief, I receive your name, the email address or LinkedIn profile you give, the brief and your
          answers. They are stored for 12 months, then deleted, and emailed to me. No IP address or browser details are
          stored with them.
        </p>
      </LegalSection>

      <LegalSection title="Creator Dashboard accounts">
        <ul>
          <li>Your email address, and whether you confirmed it.</li>
          <li>Your password, stored only as a one-way hash that can&apos;t be turned back into the password.</li>
          <li>Your subscription&apos;s state and your Stripe customer id.</li>
          <li>When you last signed in, so that unused accounts can be deleted.</li>
          <li>The GitHub, YouTube and Hacker News names you enter, so the dashboard can fetch their public numbers.</li>
        </ul>
        <p>
          Checkout is handled by Stripe in test mode (livemode: false): no real money is charged, and a real card is
          declined. Use Stripe&apos;s test card; card details never reach this site. Confirmation and password-reset
          emails are sent through Resend.
        </p>
        <p>
          All of this is kept until you delete your account (Settings, then Delete account), and no longer than it is
          used: an account whose address is never confirmed is deleted 7 days after sign-up, and one nobody signs in to
          for 6 months is deleted with everything in it. Deleting an account cancels any test subscription at once.
          Stripe keeps its own records of the test subscription.
        </p>
      </LegalSection>

      <LegalSection title="Cookies and local storage">
        <p>
          Signing in sets one cookie, which keeps you signed in for up to 7 days. Your browser&apos;s local storage holds the
          assistant&apos;s conversation id and the planner&apos;s progress. Nothing else is stored on your device.
        </p>
      </LegalSection>

      <LegalSection title="Logs and hosting">
        <p>
          The site&apos;s server logs each request&apos;s method, page, status and duration, without IP addresses or what was
          sent. The site runs on Netlify, its server on Render and its database on MongoDB Atlas; these providers, and those
          above, may process data in the United States and keep their own logs.
        </p>
      </LegalSection>

      <LegalSection title="Your rights">
        <p>
          You can delete a dashboard account yourself at any time. You can also ask for a copy of what I hold about you,
          have it corrected or deleted (a brief or a conversation sooner than its date), or object to a use of it. To ask,{' '}
          <ContactLink />; I&apos;ll answer within 30 days.
        </p>
        <p>
          If you think your data has been mishandled, you can complain to the data protection authority where you live, or
          in Ethiopia to the Ethiopian Communications Authority. If this page changes, the date at the top shows when.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
