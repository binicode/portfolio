import Link from 'next/link';
import { site } from '@/lib/site';
import OpenChatButton from '@/components/chat/OpenChatButton';
import { buttonClasses } from '@/components/ui/button-styles';
import SiteNav from './SiteNav';
import ThemeSwitch from './ThemeSwitch';

export default function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-40 bg-background" style={{ viewTransitionName: 'site-header' }}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <nav aria-label="Primary" className="container-page flex h-[var(--header-h)] items-center gap-6 lg:gap-8">
        <Link href="/" className="shrink-0 text-body-sm font-semibold tracking-[-0.02em]">
          {site.name}
        </Link>
        <SiteNav />
        {/* Striped scroll meter: dim stripes, uncovered in orange as the page scrolls. */}
        <span aria-hidden="true" className="stripe-meter hidden lg:block">
          <span className="stripe-meter-cover" />
        </span>
        {/* The theme switch, then the one call to action on every page: plan
            a project with the assistant (it stays on the site; LinkedIn is in
            the footer and at the end of planning). Phones reach the planner
            through the menu. */}
        <div className="flex items-center gap-3 md:ml-auto lg:ml-0">
          <ThemeSwitch />
          {/* The wrapper carries the visibility: the button's own display
              utility would otherwise compete with `hidden`. */}
          <div className="hidden md:block">
            <OpenChatButton mode="discovery" className={buttonClasses('primary', 'sm')}>
              Plan your project
            </OpenChatButton>
          </div>
        </div>
      </nav>
      <span aria-hidden="true" className="scroll-meter" />
    </header>
  );
}
