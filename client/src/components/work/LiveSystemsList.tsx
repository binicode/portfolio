import StaticImage from '@/components/ui/StaticImage';
import Link from 'next/link';
import { ArrowRight, MessageSquareText } from 'lucide-react';
import { LIVE_SYSTEMS } from '@/lib/systems';
import OpenChatButton from '@/components/chat/OpenChatButton';
import { buttonClasses } from '@/components/ui/button-styles';

/**
 * The products running on this site, one row each: a screenshot of the
 * product, then what it does, what it runs on and the way in. The first
 * screenshot is the work page's largest image, so it loads first.
 */
export default function LiveSystemsList({ headingLevel: Heading = 'h3' }: { headingLevel?: 'h2' | 'h3' }) {
  return (
    <ol className="grid gap-5 lg:gap-6">
      {LIVE_SYSTEMS.map((system, i) => (
        <li key={system.name} className="glass grid grid-cols-1 overflow-hidden rounded-panel lg:grid-cols-12">
          <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-subtle lg:col-span-7 lg:aspect-auto lg:min-h-[22rem] lg:border-b-0 lg:border-r">
            <StaticImage
              src={system.image}
              alt={system.alt}
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              loading={i === 0 ? 'eager' : undefined}
              fetchPriority={i === 0 ? 'high' : undefined}
              className="object-cover object-left-top"
            />
          </div>

          <div className="flex flex-col p-5 sm:p-8 lg:col-span-5 lg:p-10">
            <Heading className="text-h3 font-semibold">
              <span aria-hidden="true" className="text-primary">
                0{i + 1}.{' '}
              </span>
              {system.name}
            </Heading>
            <p className="mt-4 max-w-[32rem] text-foreground/80">{system.detail}</p>

            <dl className="mt-6 text-body-sm">
              <dt className="eyebrow text-muted-foreground">Runs on</dt>
              <dd className="mt-2 text-foreground/85">{system.stack.join(', ')}</dd>
            </dl>

            {/* md's 20px side padding (not lg's 24px) keeps the label on one line in a 320px-wide card. */}
            <div className="mt-auto pt-8">
              {system.action.kind === 'chat' ? (
                <OpenChatButton mode="chat" className={buttonClasses('secondary', 'md', 'min-h-12 gap-3 sm:px-7')}>
                  {system.action.label}
                  <MessageSquareText aria-hidden="true" className="h-4 w-4 text-primary" strokeWidth={1.75} />
                </OpenChatButton>
              ) : (
                <Link href={system.action.href} className={buttonClasses('secondary', 'md', 'min-h-12 gap-3 sm:px-7')}>
                  {system.action.label}
                  <ArrowRight aria-hidden="true" className="h-4 w-4 text-primary" strokeWidth={1.75} />
                </Link>
              )}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
