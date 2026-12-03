'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowUpRight, FolderKanban, Inbox, LogOut } from 'lucide-react';
import { adminLogout } from '@/lib/admin-client';

interface AdminNavProps {
  email: string;
  /** New planner inquiries, shown beside the link. */
  unreadInquiries?: number;
}

// On phones the links are text only, so the three fit on one row.
const ICON = 'hidden size-[1.125rem] shrink-0 md:block';

const LINKS = [
  {
    href: '/dashboard',
    label: 'Projects',
    icon: FolderKanban,
    match: (path: string) => path === '/dashboard' || path.startsWith('/dashboard/projects'),
  },
  { href: '/dashboard/inquiries', label: 'Inquiries', icon: Inbox, match: (path: string) => path.startsWith('/dashboard/inquiries') },
] as const;

// The Creator Dashboard sidebar's link: 44px tall, the icon aqua on the
// current page, a sunken fill behind it.
const LINK = 'flex min-h-11 items-center gap-2 rounded-control px-3 text-body-sm font-medium transition-colors duration-150 md:gap-3';

export default function AdminNav({ email, unreadInquiries = 0 }: AdminNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await adminLogout();
    } finally {
      // Redirect happens even if the logout call itself fails — a
      // failed network request shouldn't trap someone in a "logged
      // in but can't tell" state. router.refresh() busts the Router
      // Cache so a later /dashboard visit can't show a stale
      // authenticated view.
      router.push('/login');
      router.refresh();
    }
  }

  return (
    <nav aria-label="Admin" className="mt-3 flex flex-1 flex-col md:mt-8">
      <ul className="flex flex-wrap gap-1 md:flex-col">
        {LINKS.map((link) => {
          const isActive = link.match(pathname);
          const count = link.href === '/dashboard/inquiries' ? unreadInquiries : 0;
          const Icon = link.icon;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`${LINK} ${isActive ? 'bg-subtle text-foreground' : 'text-muted-foreground hover:bg-subtle/60 hover:text-foreground'}`}
              >
                <Icon aria-hidden="true" className={`${ICON} ${isActive ? 'text-primary' : ''}`} strokeWidth={1.75} />
                {link.label}
                {count > 0 && (
                  /* A count is information: outlined, like the status chips, never a filled button. */
                  <span className="ml-auto min-w-6 rounded-full border border-primary/45 px-1.5 text-center text-caption font-semibold tabular-nums text-primary">
                    {count}
                    <span className="sr-only"> new</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
        <li>
          <Link href="/" className={`${LINK} text-muted-foreground hover:bg-subtle/60 hover:text-foreground`}>
            <ArrowUpRight aria-hidden="true" className={ICON} strokeWidth={1.75} />
            View site
          </Link>
        </li>
      </ul>

      <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3 md:mt-auto md:px-3 md:pt-5">
        <p className="min-w-0 text-caption text-muted-foreground [overflow-wrap:anywhere]">
          {email}
        </p>
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="grid size-11 shrink-0 place-items-center rounded-control text-muted-foreground transition-colors duration-150 hover:bg-subtle hover:text-foreground disabled:opacity-45"
        >
          <LogOut aria-hidden="true" className="size-[1.125rem]" strokeWidth={1.75} />
          <span className="sr-only">{isLoggingOut ? 'Logging out…' : 'Log out'}</span>
        </button>
      </div>
    </nav>
  );
}
