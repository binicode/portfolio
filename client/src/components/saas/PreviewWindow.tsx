import type { ReactNode } from 'react';

/**
 * The app-window chrome around the sample-data dashboard: title bar with a
 * "Sample data" marker and the dashboard's (decorative) navigation, then the
 * page greeting. Shared by the demo on /saas and the locked dashboard.
 */
export default function PreviewWindow({ inert = false, children }: { inert?: boolean; children: ReactNode }) {
  return (
    <div
      inert={inert}
      className="overflow-hidden rounded-panel border border-[color-mix(in_srgb,var(--primary)_14%,var(--border))] bg-background shadow-pop"
    >
      {/* An app window: a title bar with the "Sample data" marker and
          the dashboard's (decorative) navigation, over the page colour. */}
      <div className="flex items-center justify-between gap-4 border-b border-border bg-surface px-4 py-3">
        <p className="text-caption font-semibold">Creator Dashboard</p>
        <div className="flex items-center gap-4 text-caption font-medium text-muted-foreground">
          <span className="rounded-full border border-primary/45 px-2.5 py-0.5 text-primary">Sample data</span>
          <span aria-hidden="true" className="hidden text-foreground sm:inline">
            Dashboard
          </span>
          <span aria-hidden="true" className="hidden sm:inline">
            Settings
          </span>
        </div>
      </div>
      <div className="p-3 sm:p-4">
        <p className="text-h3 font-semibold">Your reach</p>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">All 3 sources are live.</p>
        {children}
      </div>
    </div>
  );
}
