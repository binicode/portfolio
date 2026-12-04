import DashboardBody from './DashboardBody';
import PreviewWindow from './PreviewWindow';
import { SAMPLE_ACCOUNT, SAMPLE_STATS } from './sample-stats';

/**
 * The live demo on `/saas` and the locked dashboard: the real Creator
 * Dashboard on sample data, rendered by the same DashboardBody subscribers
 * get, so it can never drift from the product. HTML rather than a
 * screenshot: sharp at every size, and it actually works (chart readouts,
 * sorting).
 */
export default function DashboardPreview({
  className = '',
  cta,
}: {
  className?: string;
  /** Replaces the demo's sign-up link, for readers who already have an account. */
  cta?: { href: string; label: string };
}) {
  return (
    <figure id="demo" className={className}>
      <PreviewWindow>
        <DashboardBody stats={SAMPLE_STATS} account={SAMPLE_ACCOUNT} variant="demo" demoCta={cta} />
      </PreviewWindow>
      <figcaption className="mt-3 text-caption text-muted-foreground">
        Live demo, sample data. Hover or tap the charts.
      </figcaption>
    </figure>
  );
}
