import type { ReactNode } from 'react';
import { FlaskConical } from 'lucide-react';

/**
 * The Creator Dashboard is a demo that takes no real payment: Stripe stays
 * in test mode (the owner's decision, 2026-12-04; the server refuses a live
 * key). Every screen that leads to sign-up or checkout says so in this one
 * note, with what to enter there as `children`.
 */
export default function TestModeNotice({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="note"
      className={`flex items-start gap-3 rounded-control border border-border bg-subtle px-4 py-3 text-body-sm leading-snug text-foreground/80 ${className}`}
    >
      <FlaskConical aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={1.75} />
      <p>
        <strong className="font-semibold text-foreground">Test mode.</strong> Payments run in Stripe&apos;s test mode
        (livemode: false): no real money is charged. {children}
      </p>
    </div>
  );
}
