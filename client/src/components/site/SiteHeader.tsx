import Link from 'next/link';
import { site } from '@/lib/site';
import OpenChatButton from '@/components/chat/OpenChatButton';
import { buttonClasses } from '@/components/ui/button-styles';
import { DesktopNav, PhoneMenu } from './SiteNav';
import ThemeSwitch from './ThemeSwitch';

const [firstName, ...rest] = site.name.split(' ');
const lastName = rest.join(' ');

/**
 * The public header. From 768px: the name, then Work, About and Contact,
 * the theme switch and "Plan your project". Below 768px: the name,
 * "Plan your project" and Menu (both 44px tall); the menu holds the links
 * and the theme switch. Below 420px the name shortens to the first name
 * on screen (screen readers still hear the full name), and below 360px the
 * two buttons' labels drop to 14px, so the bar fits a 320px screen.
 */
export default function SiteHeader() {
  return (
    <header
      className="sticky top-0 z-40 border-b border-border bg-background"
      style={{ viewTransitionName: 'site-header' }}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-control focus:bg-primary focus:px-4 focus:py-2.5 focus:text-body-sm focus:font-bold focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <nav aria-label="Primary" className="container-page flex h-[var(--header-h)] items-center gap-2 md:gap-3">
        <Link href="/" className="mr-auto shrink-0 text-lg font-extrabold tracking-[-0.02em]">
          {firstName}
          <span className="max-[420px]:sr-only"> {lastName}</span>
        </Link>
        <DesktopNav />
        <div className="hidden md:ml-4 md:block">
          <ThemeSwitch />
        </div>
        <OpenChatButton mode="discovery" className={buttonClasses('primary', 'sm', 'max-md:h-11 max-md:px-3 max-[359px]:text-sm')}>
          Plan your project
        </OpenChatButton>
        <PhoneMenu />
      </nav>
    </header>
  );
}
