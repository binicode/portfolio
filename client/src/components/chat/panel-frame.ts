// Shared by the assistant panel and the shell ChatLauncher shows while the
// panel's code loads, so the two take the same place on screen. Kept out of
// ChatPanel.tsx: importing that file statically would load the panel up front.

// Phones: from just under the header to 12px above Netlify's badge
// (--badge-h), so the brief and its form have room. From 640px: a 26rem
// panel at the bottom right, 24px in from the edge and above the badge.
export const PANEL_FRAME =
  'fixed bottom-[calc(max(var(--badge-h),env(safe-area-inset-bottom))+0.75rem)] right-3 top-[calc(var(--header-h)+0.5rem)] z-40 ' +
  'flex w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-panel bg-surface text-foreground shadow-pop ' +
  'sm:bottom-[calc(var(--badge-h)+1.5rem)] sm:right-6 sm:top-auto sm:h-[min(36rem,calc(100dvh-var(--header-h)-var(--badge-h)-2.5rem))] sm:w-[26rem]';

/** The entrance, only without reduced motion. */
export const PANEL_ENTRANCE = 'motion-safe:animate-fade-in';

/** The 44px close button in the panel's title row. */
export const PANEL_CLOSE =
  '-mr-3 grid size-11 place-items-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-subtle hover:text-foreground active:bg-subtle active:text-foreground';

const FOCUSABLE = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Wraps Tab and Shift+Tab at the panel's first and last focusable elements. */
export function trapFocus(e: { shiftKey: boolean; preventDefault: () => void }, panel: HTMLElement | null) {
  if (!panel) return;
  const focusables = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  // Focus on a non-tabbable spot inside (the scrolling log) moves on naturally.
  const outside = !panel.contains(active);
  if (e.shiftKey && (active === first || outside)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (active === last || outside)) {
    e.preventDefault();
    first.focus();
  }
}
