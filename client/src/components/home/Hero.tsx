import Link from 'next/link';
import OpenChatButton from '@/components/chat/OpenChatButton';

// One row per product running on this site: the whole row is the target.
// Name and action share the first line; the description runs under both.
// In the DOM the action comes last, so a screen reader hears what the
// product is before what the row does; the spaces between the parts keep
// the row's accessible name in separate words.
const ROW = 'group grid w-full grid-cols-[1fr_auto] gap-x-4 gap-y-1 py-4 text-left';
const ROW_NAME =
  'text-lead font-bold tracking-[-0.015em] decoration-path decoration-2 underline-offset-[0.18em] group-hover:underline';
const ROW_TEXT = 'col-span-2 text-muted-foreground';
const ROW_ACTION = 'col-start-2 row-start-1 self-baseline font-semibold underline underline-offset-[0.2em]';

/**
 * The home hero (docs/rebuild/phase-5-direction.md, 4.1): who, what and
 * the value in a statement and a lead, then the products running on this
 * site, so the first thing to do is try one. An orange beam runs under the
 * statement and turns down into the column that holds the products; on
 * phones it frames them as a corner. Server-rendered: the only script is
 * the assistant button's.
 */
export default function Hero() {
  return (
    <section aria-labelledby="hero-title" className="container-page pb-16 pt-10 sm:pt-16 lg:pb-24 lg:pt-24">
      <h1 id="hero-title" className="text-display font-extrabold">
        <span className="block">Full-stack and AI engineer.</span>{' '}
        <span className="block">Trained as a civil engineer.</span>
      </h1>

      <div className="mt-6 grid lg:mt-9 lg:grid-cols-12">
        <span aria-hidden="true" className="hidden border-t-[3px] border-path lg:col-span-12 lg:row-start-1 lg:block" />

        <div className="max-w-[34rem] lg:col-span-7 lg:row-start-2 lg:pr-10 lg:pt-7">
          <p className="text-lead">
            I’m Biniyam Abera. I build SaaS platforms, AI applications and the integrations between them, and I plan
            each one like a structure: for the load it will carry and the places it could fail.
          </p>
          <p className="mt-4 text-muted-foreground">
            Six years managing construction projects before software. Freelance, working remotely from Addis Ababa
            (UTC+3).
          </p>
        </div>

        <div className="mt-8 border-l-[3px] border-t-[3px] border-path pl-4 pt-4 sm:pl-5 lg:col-span-5 lg:row-start-2 lg:mt-0 lg:border-t-0 lg:pl-7 lg:pt-6">
          <h2 className="font-semibold text-muted-foreground">Running on this site</h2>
          <ul className="mt-1">
            <li className="border-b border-border">
              <Link href="/saas" className={ROW}>
                <span className={ROW_NAME}>Creator Dashboard</span>{' '}
                <span className={ROW_TEXT}>A subscription SaaS: sign-up, Stripe billing and a live data dashboard.</span>{' '}
                <span className={ROW_ACTION}>Try it</span>
              </Link>
            </li>
            <li className="border-b border-border">
              <OpenChatButton mode="chat" className={ROW}>
                <span className={ROW_NAME}>AI knowledge assistant</span>{' '}
                <span className={ROW_TEXT}>Answers questions about my work from my own notes, and shows its sources.</span>{' '}
                <span className={ROW_ACTION}>Ask it</span>
              </OpenChatButton>
            </li>
          </ul>
          <Link href="/projects" className="link mt-4 inline-block font-semibold">
            All work
          </Link>
        </div>
      </div>
    </section>
  );
}
