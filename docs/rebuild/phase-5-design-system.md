# Rebuild Phase 5: design system

- **Date:** 2026-12-02 (step 1)
- **Direction:** `phase-5-direction.md` section 4, "show the structure".
- **Source of truth in code:** `client/src/app/globals.css` (tokens, base styles), `client/src/components/ui/button-styles.ts` (buttons), `client/src/lib/theme.ts` and `client/src/components/site/ThemeSwitch.tsx` (theme).
- `client/DESIGN-SYSTEM.md` still describes the previous identity in most sections; it is rewritten in step 13. Where the two disagree, this file wins.

## 1. Colour roles

Components use only the role names (Tailwind `bg-…`, `text-…`, `border-…`). Raw hex values exist only in `globals.css` and the Open Graph image.

| Role (Tailwind name) | Light | Dark | Use |
| --- | --- | --- | --- |
| `background` | `#FFFFFF` paper | `#111214` asphalt | The page |
| `subtle` | `#F5F5F3` | `#1A1B1E` | Sunken areas: dashboard canvas, visitor messages, code, button hover |
| `foreground` | `#141517` ink | `#EDEDEA` | Text |
| `muted-foreground` | `#5E5E59` | `#A3A39E` | Secondary text |
| `border` | `#E3E3E0` | `#2B2D31` | Dividers only (not control edges) |
| `input` | `#85857F` | `#6E7279` | Control borders |
| `primary` / `primary-foreground` | ink / white | `#EDEDEA` / `#111214` | The action (buttons) |
| `primary-hover` | `#3A3C40` | `#FFFFFF` | Button hover |
| `path` | `#EE5A12` | `#EE5A12` | **Lines only**: the hero's beam and column, load paths, chart lines, the focus ring, the current page, a hovered link's underline. Never text, never a fill behind text |
| `destructive` | `#B42318` | `#FF8A7A` | Errors, always with words (and an icon where there is room) |
| `success` | `#2E6B3A` | `#7BD88F` | Live status and positive changes, always with words |
| `ring` | = `path` | = `path` | Focus outline, 2px, offset 3px |

There is no warning colour: a problem is an error; anything else is said in words.

**Contrast** (WCAG 2 formula, computed for every pair on 2026-12-02):

| Pair | Light | Dark | Needs |
| --- | --- | --- | --- |
| foreground on background / subtle | 18.3 / 16.7 | 16.0 / 14.7 | 4.5 |
| muted-foreground on background / subtle | 6.5 / 6.0 | 7.4 / 6.8 | 4.5 |
| primary-foreground on primary / primary-hover | 18.3 / 11.1 | 16.0 / 18.7 | 4.5 |
| destructive on background / subtle | 6.6 / 6.0 | 8.2 / 7.5 | 4.5 |
| success on background / subtle | 6.4 / 5.9 | 10.8 / 9.9 | 4.5 |
| input (control edge) on background / subtle | 3.7 / 3.4 | 3.9 / 3.6 | 3 |
| path (meaningful line) on background / subtle | 3.4 / 3.2 | 5.5 / 5.0 | 3 |
| foreground on the selection tint (path 24% into the page) | 13.6 | 11.9 | 4.5 |

**Legacy aliases.** The old role names still have consumers; each now points at a new role, so every page changed together in step 1. They are deleted as their last consumers are rebuilt (steps 2 to 12), then checked with `grep` in step 13.

| Old name | Now |
| --- | --- |
| `card` | `background` |
| `raised`, `muted`, `secondary` | `subtle` |
| `dim` | `muted-foreground` |
| `chart-muted` | `input` |
| `accent`, `accent-bright`, `accent-foreground` | `primary`, `primary-hover`, `primary-foreground` |
| `signal`, `signal-bright` | `foreground` (they were used for text, which orange cannot be) |
| `signal-foreground`, `success-foreground` | `background` |
| `.theme-sand`, `.theme-deep`, `.theme-patina`, `.theme-ink`, `.theme-ember` | Paint the page colour; no longer invert a section |

## 2. Theme

- **Default:** the device's setting, through `@media (prefers-color-scheme: dark)` on `:root:not([data-theme="light"])`. Works without JavaScript.
- **Override:** the header switch (`ThemeSwitch`, a client component) is one toggle named "Dark theme" with `aria-pressed`. Choosing the device's own setting clears the stored value, so the page follows the device again; choosing the other stores `theme` = `light` or `dark` in `localStorage`. Another open tab follows the change (`storage` event).
- **Before the first paint:** `THEME_SCRIPT` (`lib/theme.ts`) runs inline in `<head>` and sets `<html data-theme>` from storage, accepting only the two known values; `<html>` has `suppressHydrationWarning` for that attribute. Pattern: the Next.js 16 guide "How to prevent flash before hydration" (bundled at `client/node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md`). The CSP already allows inline scripts (`script-src 'self' 'unsafe-inline'`); no header changed.
- The dark roles are written twice (device and override). `light-dark()` would avoid the repeat but needs Safari 17.5 or later.
- `viewport.themeColor` gives the browser bar paper or asphalt by device setting; `colorScheme` is `light dark`, and each theme block sets `color-scheme` so form controls and scrollbars match. Known gap: a visitor who overrides the device setting keeps the device's colour in the mobile browser bar.
- The switch is rendered only once the page is interactive (its 40 × 40 px box is reserved, so nothing moves). Without JavaScript there is no dead control; the device setting applies.

## 3. Typography

- **Overpass**, one family, variable 400 to 800, Google's Latin range, every OpenType feature kept (tabular figures included). Self-hosted through `next/font/local` with Arial fallback metrics and preload. File: `client/src/app/fonts/overpass-latin-wght400-800.woff2`, **27.1 KB**; licence `OFL-Overpass.txt` (no Reserved Font Name). Regenerate with `npm run fonts:subset`.
- **Code** uses the system monospace (`font-mono`): no second download. Inter Tight and Geist Mono are removed.

| Token | Size | Line height | Tracking | Weight (set where used) | Use |
| --- | --- | --- | --- | --- | --- |
| `text-display` | clamp(40px, 1rem + 5.6vw, 104px) | 0.98 | −0.04em | 800 | The home statement only |
| `text-h1` | clamp(34px, 1.1rem + 3.2vw, 60px) | 1.02 | −0.035em | 800 | Page titles |
| `text-h2` | clamp(28px, 1.1rem + 1.6vw, 40px) | 1.08 | −0.03em | 800 | Sections |
| `text-h3` | 22px | 1.2 | −0.015em | 700 | Groups |
| `text-lead` | 18 to 20px | 1.5 | | 400; 700 for row names | Lead paragraphs, product names in rows |
| body | 17px, 18px from 1024px | 1.6 | | 400 | Running text |
| `text-body-sm`, `label` | 15px | 1.4 to 1.5 | | 600 for labels | Small text and labels, sentence case |
| `text-caption`, `text-micro` | 13px, 11px | | | | Legacy; chart ticks only, to be reviewed in step 9 |

- Sizes mix `rem` and `vw`, so they grow with browser zoom (a `vw`-only size shrinks when zoomed).
- At most three sizes in one view; measure under 70 characters (`max-w-[34rem]` for the hero lead).
- Labels are sentence case at 15px semibold. No uppercase, no letter-spaced labels, no monospace labels.

## 4. Space, layout and surfaces

- **Spacing:** Tailwind's 4px base.
- **Gutters:** 16px, 40px from 768px, 64px from 1280px (`--gutter`). `container-page` is up to 1440px wide including the gutters.
- **Section rhythm:** `--section` clamp(72px, 3rem + 5vw, 128px).
- **Breakpoints:** Tailwind's 640, 768, 1024, 1280; designed at 375 first.
- **Radii:** `rounded-control` 6px (buttons, fields), `rounded-panel` 10px (panels such as the assistant). The older steps (`rounded-xs` … `rounded-2xl`) stay until their consumers are rebuilt.
- **Surfaces:** flat. No glass, gradients, glows or lighting. `.bg-card` and `.bg-raised` no longer carry an image or shadow; `.btn-glaze` and the viewport frame (`.site-frame`) are removed.
- **Elevation:** one shadow, `shadow-pop`, for layers that open or float (menu, assistant panel, the launcher), with a 1px `border` ring so it also reads on asphalt. `shadow-card` is `none`.
- **Header:** solid page colour with a 1px rule; the desktop glass blur is removed.

## 5. Motion

- Motion answers the visitor only: 150ms for hover and press, 200ms for something that opens, one curve (`--ease-out`).
- Nothing animates on load or with scrolling. Removed in step 1: the pinned hero scene and orbit, the cursor readout, the scroll-linked section reveal (`.reveal`), the word reveal (`.reveal-word`; `RevealWords` now renders static text until its section is rebuilt), and the header rule's scroll fade. The header's scroll meters remain until step 2 removes them.
- Buttons no longer scale on press or lift on hover.
- Reduced motion: the remaining transitions are colour changes; view transitions already drop to 0s.

## 6. Components (step 1)

| Component | Kind | Notes |
| --- | --- | --- |
| `buttonClasses` (`ui/button-styles.ts`) | shared classes | Overpass bold, sentence case, 6px corners, flat. `primary` (and the legacy `accent`) ink fill; `secondary` outline in `input`; `ghost`; `danger` outline in `destructive`. Heights 40 / 44 / 48px |
| `Hero` (`home/Hero.tsx`) | Server Component | Statement, lead, meta line, and "Running on this site" with two whole-row targets (Creator Dashboard link, AI knowledge assistant button) and "All work". The beam is a 3px `border-path` row across 12 columns on desktop; the column is the products' left border; on phones the products get a top and left border instead (a corner) |
| `ThemeSwitch` (`site/ThemeSwitch.tsx`) | Client Component | Reason: reads and writes `localStorage` and `matchMedia`. About 1 KB of source; `useSyncExternalStore`, no dependency |
| `THEME_SCRIPT` (`lib/theme.ts`) | inline script | See section 2 |

## 7. Budgets per public page

From `phase-5-direction.md` 10.7; measured values are in `phase-5-progress.md` for each step.

| Budget | Limit |
| --- | --- |
| JavaScript (gzip) | No more than the audit's 141 KB |
| CSS (gzip) | 12 KB or less (audit: 17.1 KB) |
| Fonts | 35 KB or less |
| Home HTML (gzip) | 20 KB or less (audit: 32.5 KB) |
| Lighthouse mobile | Performance 95+, LCP 2.0 s or less, TBT 200 ms or less, CLS 0.02 or less |
