import StaticImage from '@/components/ui/StaticImage';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import OpenChatButton from '@/components/chat/OpenChatButton';
import { clientEnv } from '@/lib/config';
import { contactHref, PLANNER_NOTE, site, socials } from '@/lib/site';
import roof from '@/assets/visuals/contact-roof.webp';
import LogoMark from './LogoMark';

const linkClass =
  'inline-flex min-h-11 items-center gap-1.5 text-body-sm text-foreground/85 transition-colors hover:text-foreground';

/**
 * Every page ends here: the invitation to work together (the header's
 * "Contact" jumps to it), then the name, the social links and the legal
 * line. On the home page the invitation is section 04; the index shows
 * only there (.home-index in globals.css).
 */
export default function SiteFooter() {
  const year = new Date().getFullYear();
  const email = clientEnv.NEXT_PUBLIC_CONTACT_EMAIL;

  return (
    <footer>
      <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden border-t border-border bg-background">
        <div aria-hidden="true" className="fade-left pointer-events-none absolute inset-y-0 right-0 w-full md:w-[70%]">
          <StaticImage src={roof} alt="" fill sizes="(min-width: 768px) 70vw, 100vw" className="object-cover object-[75%_center] opacity-75 saturate-[0.85]" />
        </div>
        {/* Keeps the words legible where the image runs under them on phones. */}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/10 md:via-background/40 md:to-transparent" />

        <div className="container-page relative py-section">
          <p className="eyebrow text-foreground/90">
            <span>
              <span aria-hidden="true" className="home-index">
                04 /{' '}
              </span>
              Let’s connect
            </span>
          </p>
          <h2 id="contact-title" className="mt-6 max-w-[16ch] text-h2 font-light">
            Have an idea worth building?
          </h2>
          <p className="mt-4 text-lead text-foreground/90">Let’s turn your vision into reality.</p>

          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
            <OpenChatButton mode="discovery" className="cta-pill">
              Plan your project with my AI
              <span className="cta-disc">
                <ArrowRight aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
              </span>
            </OpenChatButton>
            <a href={contactHref} target="_blank" rel="noopener noreferrer" className={linkClass}>
              Or message me on LinkedIn
              <ArrowUpRight aria-hidden="true" className="h-4 w-4 text-primary" strokeWidth={1.75} />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
          <p className="mt-4 text-body-sm text-foreground/70">{PLANNER_NOTE}</p>
        </div>
      </section>

      {/* The last line stays 32px above Netlify's badge (--badge-h). */}
      <div className="border-t border-border bg-[#020909]">
        <div className="container-page flex flex-col gap-6 pb-[calc(2rem+var(--badge-h))] pt-8 lg:flex-row lg:items-center lg:justify-between">
          <Link href="/" className="flex items-center gap-3 self-start lg:self-auto">
            <LogoMark className="h-6 w-6 text-foreground" />
            <span className="text-[0.8125rem] font-semibold uppercase tracking-[0.16em]">{site.name}</span>
          </Link>

          <ul className="flex flex-wrap gap-x-8">
            {socials.map((social) => (
              <li key={social.href}>
                <a href={social.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  {social.label}
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
            {email && (
              <li>
                <a href={`mailto:${email}`} className={linkClass}>
                  Email
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              </li>
            )}
          </ul>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-caption text-foreground/65">
            <p>
              © {year} {site.name}. All rights reserved.
            </p>
            <Link href="/privacy" className="inline-flex min-h-11 items-center transition-colors hover:text-foreground">
              Privacy
            </Link>
            <Link href="/terms" className="inline-flex min-h-11 items-center transition-colors hover:text-foreground">
              Terms
            </Link>
            <Link href="/login" className="inline-flex min-h-11 items-center transition-colors hover:text-foreground" rel="nofollow">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
