import type { ReactNode } from 'react';

/** Status chips are information: outlined, never filled, so the aqua one doesn't read as a button. */
export type BadgeVariant = 'primary' | 'muted' | 'success';

interface BadgeProps {
  variant?: BadgeVariant;
  /** Leading status dot, so state never rests on colour alone. */
  dot?: boolean;
  children: ReactNode;
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  primary: 'border-primary/45 text-primary',
  muted: 'border-border text-muted-foreground',
  success: 'border-success/40 text-success',
};

export default function Badge({ variant = 'muted', dot = false, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-caption font-semibold ${VARIANT_STYLES[variant]}`}
    >
      {dot && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />}
      {children}
    </span>
  );
}
