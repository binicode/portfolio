import type { ReactNode } from 'react';

/**
 * The reading layout shared by the privacy and terms pages: the title on the
 * lit ground under the header, then one row per section, its heading on the
 * left from 1024px and the text on the right in the reading measure (the
 * same two columns as the engineering list on /saas).
 */
export default function LegalPage({ title, updated, intro, children }: { title: string; updated: string; intro: ReactNode; children: ReactNode }) {
  return (
    <article>
      <header className="ground-hero -mt-[var(--header-h)] border-b border-border pt-[var(--header-h)]">
        <div className="container-page pb-14 pt-12 md:pb-20 md:pt-16">
          <h1 className="text-h1 font-light">{title}</h1>
          <p className="mt-4 text-body-sm text-foreground/70">Last updated {updated}</p>
          <div className="mt-8 max-w-[40rem] text-lead text-foreground/85">{intro}</div>
        </div>
      </header>
      <div className="container-page pb-section">{children}</div>
    </article>
  );
}

// The section's id is its heading, so a part of the page can be linked to
// (/privacy#section-cookies-and-local-storage). The prefix keeps it clear of
// the page's own ids, such as the footer's #contact.
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** One part of a legal page. Text in muted ivory at a relaxed measure; list markers in aqua. */
export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  const id = `section-${slug(title)}`;
  return (
    <section aria-labelledby={id} className="grid gap-4 border-t border-border py-10 first:border-t-0 lg:grid-cols-12 lg:gap-x-8 lg:py-14">
      <h2 id={id} className="text-h3 font-semibold lg:col-span-4">
        {title}
      </h2>
      <div className="max-w-[38rem] space-y-4 leading-relaxed text-foreground/80 marker:text-primary lg:col-span-7 lg:col-start-6 [&_li+li]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}
