import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { site } from '@/lib/site';
import LogoMark from './LogoMark';

interface AuthShellProps {
  children: ReactNode;
  backHref: string;
  backLabel: string;
  /** Optional context panel shown beside the form on large screens. */
  aside?: ReactNode;
}

/**
 * The frame of the sign-in screens (the Creator Dashboard's and the
 * admin's): a slim header with the monogram and the way back, the form,
 * and, from 1024px, an optional panel about the product on the lit ground.
 */
export default function AuthShell({ children, backHref, backLabel, aside }: AuthShellProps) {
  return (
    <div className={`grid min-h-dvh ${aside ? 'lg:grid-cols-2' : ''}`}>
      <div className="flex flex-col">
        <header className="container-page flex h-[var(--header-h)] items-center justify-between gap-6 border-b border-border lg:max-w-none">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <LogoMark className="h-6 w-6 text-foreground" />
            <span className="text-[0.8125rem] font-semibold uppercase tracking-[0.16em] max-[379px]:sr-only">
              {site.name}
            </span>
          </Link>
          <Link
            href={backHref}
            className="group inline-flex min-h-11 items-center gap-2 whitespace-nowrap text-body-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
          >
            <ArrowLeft
              aria-hidden="true"
              className="h-4 w-4 text-primary transition-transform duration-200 ease-out group-hover:-translate-x-0.5"
              strokeWidth={1.75}
            />
            {backLabel}
          </Link>
        </header>
        {/* Phones: the form starts near the top, so the keyboard does not cover
            it, and ends 64px above Netlify's badge (--badge-h); from 1024px it
            is centred, away from the badge. */}
        <main id="main" className="flex flex-1 justify-center px-[var(--gutter)] pb-[calc(4rem+var(--badge-h))] pt-12 sm:pt-20 lg:items-center lg:py-16">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
      {aside && (
        <aside className="ground-hero relative hidden overflow-hidden border-l border-border lg:flex lg:flex-col">{aside}</aside>
      )}
    </div>
  );
}
