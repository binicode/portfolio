'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { primaryNav } from '@/lib/site';

function isPage(pathname: string, href: string): boolean {
  if (href.includes('#')) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The section a link points to: "about" for "/#about" on the home page, "contact" for "#contact". */
function sectionOf(pathname: string, href: string): string | null {
  const [path, hash] = href.split('#');
  if (!hash || (path && path !== pathname)) return null;
  return hash;
}

const SECTION_IDS = primaryNav.flatMap((item) => (item.href.includes('#') ? [item.href.split('#')[1]] : []));

/**
 * The section of the page in view, among those the links point to (About on
 * the home page, Contact at the foot of every page), or null. A section is
 * in view while it spans a line a third of the way down the window; at the
 * bottom of the page the last one showing counts, as the footer can be
 * shorter than the rest of the window.
 */
function useSectionInView(pathname: string): string | null {
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const height = window.innerHeight;
      const line = height * 0.35;
      const atBottom = window.scrollY + height >= document.documentElement.scrollHeight - 2;
      const rects = SECTION_IDS.flatMap((id) => {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        return rect ? [{ id, top: rect.top, bottom: rect.bottom }] : [];
      });
      const spanning = rects.find((r) => r.top <= line && r.bottom > line);
      const lastShowing = atBottom ? rects.filter((r) => r.top < height).sort((a, b) => b.top - a.top)[0] : undefined;
      setSection(spanning?.id ?? lastShowing?.id ?? null);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return section;
}

/**
 * Which link is marked, and how. A page link (Work) is the current page
 * (aria-current="page"); a section link (About, Contact) is the current
 * location while its section is in view (aria-current="location"). Only one
 * link carries the line at a time: the section in view, or else the page.
 */
function useCurrent() {
  const pathname = usePathname();
  const section = useSectionInView(pathname);
  return (href: string) => {
    const inView = section !== null && sectionOf(pathname, href) === section;
    const page = isPage(pathname, href);
    return {
      ariaCurrent: inView ? ('location' as const) : page ? ('page' as const) : undefined,
      marked: inView || (page && section === null),
    };
  };
}

// A link to a place on the same page ("#contact") is a plain anchor: the
// browser scrolls to it, and the router does not prefetch the current page
// (which on the 404 page left a request open for good).
type NavLinkProps = {
  href: string;
  className: string;
  'aria-current'?: 'page' | 'location';
  onClick?: () => void;
  children: ReactNode;
};

function NavLink({ href, ...rest }: NavLinkProps) {
  return href.startsWith('#') ? <a href={href} {...rest} /> : <Link href={href} {...rest} />;
}

// The current page, or the section in view, is marked by an aqua line under
// it; any other link brightens on hover.
const CURRENT = 'text-foreground underline decoration-path decoration-2';
const HOVER = 'text-foreground/80 hover:text-foreground active:text-foreground';

/**
 * The header's links from 768px up, centred. A Client Component only to
 * mark the current page or section.
 */
export function DesktopNav() {
  const current = useCurrent();

  return (
    <ul className="hidden items-center gap-9 md:flex">
      {primaryNav.map((item) => {
        const { ariaCurrent, marked } = current(item.href);
        return (
          <li key={item.href}>
            <NavLink
              href={item.href}
              aria-current={ariaCurrent}
              className={`py-2 text-[0.875rem] font-medium underline-offset-[0.5em] transition-colors duration-150 ${marked ? CURRENT : HOVER}`}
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
 * links; "Talk to my AI" stays in the header, beside the button.
 */
export function PhoneMenu() {
  const current = useCurrent();
  const menuRef = useRef<HTMLDivElement>(null);
  const closeMenu = () => menuRef.current?.hidePopover();

  return (
    <>
      <button
        type="button"
        popoverTarget="site-menu"
        className="site-menu-button inline-flex h-11 items-center rounded-full border border-input px-4 text-[0.875rem] font-semibold md:hidden"
      >
        Menu
      </button>

      <div
        ref={menuRef}
        id="site-menu"
        popover="auto"
        aria-label="Site menu"
        className="site-menu m-0 w-auto max-w-none border-0 border-b border-border bg-surface p-0 text-foreground shadow-pop md:hidden"
      >
        <div className="container-page pb-6 pt-2">
          <ul className="divide-y divide-border">
            {primaryNav.map((item) => {
              const { ariaCurrent, marked } = current(item.href);
              return (
                <li key={item.href}>
                  <NavLink
                    href={item.href}
                    onClick={closeMenu}
                    aria-current={ariaCurrent}
                    className={`flex min-h-14 items-center text-h3 font-light underline-offset-[0.3em] ${marked ? CURRENT : ''}`}
                  >
                    {item.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </>
  );
}
