'use client';

import { useRef, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { primaryNav } from '@/lib/site';
import ThemeSwitch from './ThemeSwitch';

function isActive(pathname: string, href: string): boolean {
  if (href.includes('#')) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

// A link to a place on the same page ("#contact") is a plain anchor: the
// browser scrolls to it, and the router does not prefetch the current page
// (which on the 404 page left a request open for good).
type NavLinkProps = {
  href: string;
  className: string;
  'aria-current'?: 'page';
  onClick?: () => void;
  children: ReactNode;
};

function NavLink({ href, ...rest }: NavLinkProps) {
  return href.startsWith('#') ? <a href={href} {...rest} /> : <Link href={href} {...rest} />;
}

// The current page is marked by the path line under it; any other link
// gets the same line on hover.
const CURRENT = 'underline decoration-path decoration-2';
const HOVER = 'hover:underline hover:decoration-path hover:decoration-2';

/**
 * The header's links from 768px up. A Client Component only to mark the
 * current page (`usePathname`).
 */
export function DesktopNav() {
  const pathname = usePathname();

  return (
    <ul className="hidden items-center gap-7 md:flex">
      {primaryNav.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <NavLink
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`py-2 text-body-sm font-semibold underline-offset-[0.45em] ${active ? CURRENT : HOVER}`}
            >
              {item.label}
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The phone menu, below 768px: a "Menu" button and a native popover under
 * the header, so opening, light dismiss, Escape and focus return come from
 * the browser (and work before the page is interactive). It holds the
 * links and the theme switch; "Plan your project" stays in the header,
 * beside the button.
 */
export function PhoneMenu() {
  const pathname = usePathname();
  const menuRef = useRef<HTMLDivElement>(null);
  const closeMenu = () => menuRef.current?.hidePopover();

  return (
    <>
      <button
        type="button"
        popoverTarget="site-menu"
        className="site-menu-button inline-flex h-11 items-center rounded-control border border-input px-3 text-body-sm font-semibold max-[359px]:text-sm md:hidden"
      >
        Menu
      </button>

      <div
        ref={menuRef}
        id="site-menu"
        popover="auto"
        aria-label="Site menu"
        className="site-menu m-0 w-auto max-w-none border-0 border-b border-border bg-background p-0 text-foreground shadow-pop md:hidden"
      >
        <div className="container-page pb-6 pt-2">
          <ul className="divide-y divide-border border-b border-border">
            {primaryNav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <NavLink
                    href={item.href}
                    onClick={closeMenu}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-14 items-center text-h3 font-bold underline-offset-[0.3em] ${active ? CURRENT : ''}`}
                  >
                    {item.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
          <div className="pt-1">
            <ThemeSwitch variant="row" />
          </div>
        </div>
      </div>
    </>
  );
}
