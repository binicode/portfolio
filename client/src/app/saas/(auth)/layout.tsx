import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import StaticImage from '@/components/ui/StaticImage';
import AuthShell from '@/components/site/AuthShell';
import dashboardShot from '@/assets/visuals/project-dashboard.webp';

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

const POINTS = [
  'GitHub stars and followers',
  'YouTube subscribers and views',
  'Hacker News mentions',
];

/**
 * The Creator Dashboard's sign-in screens. From 1024px the product sits
 * beside the form: what it reads, and the dashboard itself (a screenshot on
 * sample data, decorative here: the points above it say what it shows).
 */
export default function SaasAuthLayout({ children }: { children: ReactNode }) {
  return (
    <AuthShell
      backHref="/saas"
      backLabel="Product overview"
      aside={
        <>
          <div className="p-12 xl:p-16">
            <p className="eyebrow text-foreground/90">
              <span>Creator Dashboard</span>
            </p>
            <p className="mt-6 max-w-[18ch] text-title font-light">Your reach, in one dashboard.</p>
            <ul className="mt-8 space-y-3 text-body-sm text-foreground/80">
              {POINTS.map((point) => (
                <li key={point} className="flex items-center gap-3">
                  <span aria-hidden="true" className="size-2 shrink-0 rounded-full border-2 border-primary" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div className="fade-bottom relative ml-12 mt-auto aspect-[16/10] overflow-hidden rounded-tl-panel border-l border-t border-border xl:ml-16">
            <StaticImage
              src={dashboardShot}
              alt=""
              fill
              sizes="45vw"
              className="object-cover object-left-top"
            />
          </div>
        </>
      }
    >
      {children}
    </AuthShell>
  );
}
