import type { ReactNode } from 'react';

interface StatusMessageProps {
  code?: string;
  title: string;
  children: ReactNode;
  actions: ReactNode;
}

/** Shared layout for not-found and error states. */
export default function StatusMessage({ code, title, children, actions }: StatusMessageProps) {
  return (
    <section className="container-page py-[clamp(4rem,12vw,9rem)]">
      <div className="max-w-2xl">
        {/* The status code is the page's label, in the site's eyebrow. */}
        {code && (
          <p className="eyebrow mb-6 tabular-nums text-foreground/90">
            <span>{code}</span>
          </p>
        )}
        <h1 className="text-balance text-h1 font-light">{title}</h1>
        <div className="mt-6 max-w-[34rem] text-lead text-foreground/80">{children}</div>
        <div className="mt-10 flex flex-wrap gap-3">{actions}</div>
      </div>
    </section>
  );
}
