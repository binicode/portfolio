import type { ReactNode } from 'react';

/**
 * A section's eyebrow, "01 / About me". The index is visual order only, so
 * screen readers hear just the name.
 */
export default function SectionEyebrow({ index, children }: { index?: string; children: ReactNode }) {
  return (
    <p className="eyebrow text-foreground/90">
      <span>
        {index && <span aria-hidden="true">{index} / </span>}
        {children}
      </span>
    </p>
  );
}
