import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { site } from '@/lib/site';
import OpenChatButton from '@/components/chat/OpenChatButton';
import { ASSISTANT_ENTRY_ID } from '@/components/chat/chat-events';
import LogoMark from './LogoMark';
import { DesktopNav, PhoneMenu } from './SiteNav';

const [firstName, ...rest] = site.name.split(' ');
const lastName = rest.join(' ');

/**
 * The public header. From 768px: the monogram and name, Work, About and
 * Contact centred, and "Talk to my AI", the site's main action, on the
 * right. Below 768px the links move into Menu, beside "Talk to my AI"
 * (both 44px tall). The name shortens to fit: the first name below 440px,
 * the monogram alone below 380px; screen readers always hear the full name.
 *
 * Translucent over the page, so the home hero's light runs up behind it.
 */
export default function SiteHeader() {
  return (
    <header
      className="sticky top-0 z-40 border-b border-foreground/[0.06] bg-background/75 backdrop-blur-md"
      style={{ viewTransitionName: 'site-header' }}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2.5 focus:text-body-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <nav
        aria-label="Primary"
        className="container-page flex h-[var(--header-h)] items-center gap-2 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-6"
      >
        <Link href="/" className="mr-auto flex shrink-0 items-center gap-3 md:mr-0 md:justify-self-start">
          <LogoMark className="h-6 w-6 text-foreground" />
          <span className="text-[0.8125rem] font-semibold uppercase tracking-[0.16em] max-[379px]:sr-only">
            {firstName}
            <span className="max-[439px]:sr-only"> {lastName}</span>
          </span>
        </Link>
        <DesktopNav />
        <div className="flex items-center gap-2 md:justify-self-end">
          <OpenChatButton
            id={ASSISTANT_ENTRY_ID}
            mode="chat"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-primary/70 px-3.5 text-[0.875rem] font-semibold transition-[background-color,border-color] duration-150 hover:border-primary hover:bg-primary/10 md:h-10 md:px-4"
          >
            <Sparkles aria-hidden="true" className="hidden h-4 w-4 text-primary md:block" strokeWidth={1.75} />
            Talk to my AI
          </OpenChatButton>
          <PhoneMenu />
        </div>
      </nav>
    </header>
  );
}
