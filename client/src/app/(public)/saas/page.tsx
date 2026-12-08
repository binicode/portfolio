import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import ButtonLink from '@/components/ui/ButtonLink';
import OpenChatButton from '@/components/chat/OpenChatButton';
import TestModeNotice from '@/components/saas/TestModeNotice';
import DashboardPreview from '@/components/saas/DashboardPreview';
import { PLANNER_NOTE } from '@/lib/site';
import { pageOpenGraph } from '@/lib/open-graph';
// The "how it works" steps, and the demo's charts and cards.
import '@/components/saas/dashboard.css';

export const metadata: Metadata = {
  title: 'Creator Dashboard',
  description:
    'Creator Dashboard is a working subscription product: sign up, subscribe through Stripe Checkout, and see GitHub, YouTube and Hacker News numbers in one dashboard.',
  alternates: { canonical: '/saas' },
  openGraph: pageOpenGraph({ url: '/saas' }),
};

const STEPS = [
  { title: 'Sign up', body: 'Email and password.' },
  { title: 'Subscribe', body: 'Stripe Checkout, in test mode.' },
  { title: 'Connect', body: 'GitHub, YouTube, Hacker News.' },
  { title: 'Read', body: 'Your reach, side by side.' },
];

const ENGINEERING = [
  { title: 'Verified payments', body: 'Every Stripe webhook is signature-checked.' },
  { title: 'Server-side access', body: 'The API checks the subscription on every request.' },
  { title: 'Contained failures', body: 'One provider down, the rest keep working.' },
  { title: 'Script-proof sessions', body: 'httpOnly, Secure, SameSite cookies.' },
];

/**
 * The Creator Dashboard's page: what it is and the way in, the working demo
 * on sample data, the four steps from sign-up to numbers, how it is built,
 * then the two ways out: try it, or plan a product like it with the
 * assistant.
 */
export default function SaasPage() {
  return (
    <>
      <section
        aria-labelledby="saas-title"
        className="ground-hero under-header overflow-hidden border-b border-border"
      >
        <div className="container-page pb-section pt-12 md:pt-16">
          {/* The product's name stays part of the h1, as the eyebrow. */}
          <h1 id="saas-title">
            <span className="eyebrow text-foreground/90">
              <span>Creator Dashboard</span>
            </span>{' '}
            <span className="mt-6 block text-h1 font-light">
              <span className="block">Stars, subscribers, mentions.</span>{' '}
              <span className="block">One dashboard.</span>
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-lead text-foreground/80">GitHub, YouTube and Hacker News, side by side.</p>
          <div className="mt-9">
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/saas/signup" size="lg">
                Create an account
              </ButtonLink>
              <ButtonLink href="/saas/login" variant="secondary" size="lg">
                Log in
              </ButtonLink>
            </div>
            <p className="mt-4 text-body-sm text-foreground/70">Free to sign up. A working demo.</p>
            <TestModeNotice className="mt-4 max-w-xl">
              Subscribe with the test card 4242 4242 4242 4242, and use test or non-sensitive details, not a real card
              or sensitive personal data.
            </TestModeNotice>
          </div>

          <DashboardPreview className="mt-14 lg:mt-20" />
        </div>
      </section>

      <section aria-labelledby="steps-title" className="ground-dark">
        <div className="container-page py-section">
          <h2 id="steps-title" className="text-h2 font-light">
            How it works
          </h2>
          {/* A real sequence, so it is numbered: four nodes on one aqua path, down the page on phones and across from 1024px. */}
          <ol className="saas-steps mt-12 grid gap-9 lg:mt-16 lg:grid-cols-4 lg:gap-8">
            {STEPS.map((step, index) => (
              <li key={step.title} className="saas-step relative pl-10 lg:pl-0 lg:pt-12">
                <span aria-hidden="true" className="saas-step-node" />
                <span className="text-body-sm font-semibold tabular-nums text-primary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 text-h3 font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-body-sm text-foreground/70">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="engineering-title" className="ground-teal border-y border-border">
        <div className="container-page grid gap-10 py-section lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <h2 id="engineering-title" className="text-h2 font-light">
              Built the way yours should be.
            </h2>
          </div>
          <dl className="border-t border-border lg:col-span-7 lg:col-start-6">
            {ENGINEERING.map((item) => (
              <div key={item.title} className="grid gap-2 border-b border-border py-6 sm:grid-cols-[14rem_1fr] sm:gap-8">
                <dt className="font-semibold">{item.title}</dt>
                <dd className="text-foreground/75">{item.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Two audiences end here: people trying the product, and people who want one built. */}
      <section aria-label="Get started" className="ground-dark">
        <div className="container-page grid gap-5 py-section lg:grid-cols-2 lg:gap-6">
          <div className="glass flex flex-col rounded-panel p-6 sm:p-8 lg:p-10">
            <h2 className="text-title font-light">Try it with your accounts.</h2>
            <p className="mt-3 text-foreground/75">Free to sign up. Subscribe when you want the numbers.</p>
            <div className="mt-auto pt-8">
              <ButtonLink href="/saas/signup" size="lg">
                Create an account
              </ButtonLink>
            </div>
          </div>
          <div className="glass flex flex-col rounded-panel p-6 sm:p-8 lg:p-10">
            <h2 className="text-title font-light">Want a SaaS like this?</h2>
            <p className="mt-3 text-foreground/75">{PLANNER_NOTE}</p>
            <div className="mt-auto pt-8">
              <OpenChatButton mode="discovery" build="saas" className="cta-pill cta-pill-ai">
                Plan a similar product
                <span className="cta-disc">
                  <ArrowRight aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
                </span>
              </OpenChatButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
