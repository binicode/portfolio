# Rebuild Phase 5: design system

- **Date:** 2026-12-02 (second version: the user's reference redesign).
- **Brief:** the user's redesign request of 2026-12-02 with an attached reference screenshot: follow the reference closely (obsidian and deep teal, aqua accents, warm architectural ivory, subtle glass, atmospheric light, sculptural 3D architecture, oversized elegant sans headlines), with the AI assistant as the site's main action.
- **Replaces:** the first version of this file (step 1: light and dark themes, Overpass, flat surfaces and an orange line colour). That identity was shipped only on this branch, never on `main`.
- **Source of truth in code:** `client/src/app/globals.css` (tokens, utilities, section grounds; the component styles that only the dashboard and the project pages use are in `components/saas/dashboard.css` and `components/work/work.css`, imported where those render), `client/src/components/ui/button-styles.ts` (buttons), `client/src/app/layout.tsx` (font, viewport).
- **Maintained reference:** `client/DESIGN-SYSTEM.md`, rewritten for this identity in step 8.8.4. This file is the Phase 5 record (with the full contrast table); where the two disagree, `client/DESIGN-SYSTEM.md` wins.

## 1. Colour roles

The site is **dark only**. Components use only the role names (Tailwind `bg-…`, `text-…`, `border-…`). Raw hex values exist only in `globals.css` (roles, the section grounds and the footer bar) and the Open Graph image.

| Role (Tailwind name) | Value | Use |
| --- | --- | --- |
| `background` | `#050B0C` obsidian | The page |
| `deep` | `#0A2326` deep teal | Section grounds (through `.ground-teal`) |
| `surface` | `#0C1C1E` | Glass panels: project cards, capability tiles, the phone menu |
| `subtle` | `#0B1618` | Sunken areas: dashboard canvas, visitor messages, code |
| `foreground` | `#F1EEE6` warm ivory | Text |
| `ivory` | `#E6D9BF` architectural ivory | Small warm details |
| `muted-foreground` | `#9FB0AD` | Secondary text |
| `border` | `#1D3436` | Dividers and panel edges only |
| `input` | `#4F6F6E` | Control borders |
| `primary` / `primary-foreground` | `#4FD1C1` aqua / `#04191A` | The action, links' icons, the accent word of the hero |
| `primary-hover` | `#80E2D5` | Button hover |
| `path` | = `primary` | Lines: the current page's underline, hovered link, chart lines |
| `destructive` | `#FF8A7A` | Errors, always with words |
| `success` | `#7BD88F` | Live status and positive changes, always with words |
| `ring` | = `path` | Focus outline |

**Contrast** (WCAG 2 formula, computed for every pair on 2026-12-02; needs 4.5 for text, 3 for control edges):

| Pair | on background | on deep | on surface | on subtle | on footer bar `#020909` |
| --- | --- | --- | --- | --- | --- |
| foreground | 17.1 | 14.1 | 15.1 | 15.9 | 17.3 |
| foreground at 65% (the lowest used for text) | 7.4 | 6.7 | | | 7.4 |
| ivory | 14.2 | 11.7 | 12.5 | 13.2 | 14.4 |
| muted-foreground | 8.8 | 7.2 | 7.7 | 8.1 | 8.9 |
| primary (as text or icon) | 10.6 | 8.8 | 9.3 | 9.8 | 10.7 |
| destructive | 8.7 | 7.2 | 7.6 | 8.0 | 8.8 |
| success | 11.4 | 9.4 | 10.0 | 10.6 | 11.5 |
| input (control edge) | 3.6 | 3.0 | 3.2 | 3.4 | 3.7 |
| primary-foreground on primary / primary-hover | 9.7 / 11.9 | | | | |

Text over the photographs (hero, contact) sits on a gradient of the page colour, and axe checks every page.

**Legacy aliases:** none left. Step 12 removed the last ones (`card`, `muted`, `raised`, `secondary`, `chart-muted`, `accent*`, `signal*` and `.theme-ink`) with the assistant panel, their last real consumer. The few other users (`StackMap`, the dashboard charts, `Skeleton`, `Card`, the repository tiles) now use the role names the aliases pointed at (`surface`, `subtle`, `input`, `path`), with no change on screen. The rule from here: a component uses only the roles above.

## 2. Theme

- One theme: `:root` sets `color-scheme: dark`; `viewport` sets `themeColor` `#050b0c` and `colorScheme` `dark`.
- The step 1 theme switch, its pre-paint script and `theme.spec.ts` are removed (they were never on `main`).

## 3. Typography

- **Plus Jakarta Sans**, one family, variable 300 to 700, Google's Latin range. Self-hosted through `next/font/local` with Arial fallback metrics and preload. File: `client/src/app/fonts/plus-jakarta-sans-latin-wght300-700.woff2`, **23.9 KB**; licence `OFL-PlusJakartaSans.txt`. Regenerate with `npm run fonts:subset`. Overpass is removed.
- Headlines are **light (300)** and large, as in the reference; labels and buttons are 500 to 600.

| Token | Size | Line height | Tracking | Use |
| --- | --- | --- | --- | --- |
| `text-display` | clamp(44px, 0.9rem + 5vw, 96px) | 1 | −0.035em | The home headline only |
| `text-h1` | clamp(36px, 1.2rem + 3.4vw, 64px) | 1.04 | −0.03em | Page titles |
| `text-h2` | clamp(32px, 1.25rem + 2vw, 48px) | 1.08 | −0.028em | Sections |
| `text-h3` | 20px | 1.25 | −0.012em | Groups |
| `text-lead` | 17 to 19px | 1.55 | | Lead paragraphs |
| body | 16px, 17px from 1024px | 1.6 | | Running text |
| `text-body-lg`, `text-body-sm` | 17px, 15px | 1.5 | | Card titles; small text |
| `eyebrow` | 12px, 500, uppercase, 0.16em | 1.2 | | Section labels with their index ("01 / About me") and a 48px rule after, as in the reference |

- Sizes mix `rem` and `vw`, so they grow with browser zoom.
- Measure under 70 characters (`max-w-[32rem]` for the hero lead).

## 4. Space, layout and surfaces

- **Spacing:** Tailwind's 4px base.
- **Gutters:** 16px, 40px from 768px, 64px from 1280px (`--gutter`). `container-page` is up to 1440px wide including the gutters.
- **Section rhythm:** `--section` clamp(64px, 2.5rem + 3.5vw, 96px).
- **Header:** 64px (`--header-h`), sticky, the page colour at 75% with a 12px backdrop blur, so the hero's light runs up behind it. The home hero starts under it (`-mt-[var(--header-h)]`).
- **Radii:** buttons are pills (`rounded-full`); `rounded-control` 8px (fields); `rounded-panel` 14px (cards, tiles, images, the assistant).
- **Section grounds** (`globals.css`): `.ground-hero` (obsidian, lit with deep teal from the top right), `.ground-teal` (deep teal light from the left), `.ground-dark` (obsidian with a faint teal haze). The footer bar is `#020909`.
- **Glass** (`glass` utility): a translucent teal gradient, a hairline edge with a hint of aqua and a faint lit top edge. **No backdrop blur** on panels: they sit on solid grounds, so a blur would cost paint time and show nothing.
- **Image fades:** `.fade-left` and `.fade-bottom` mask an image into the ground, so the 3D visuals have no hard edge.
- **Elevation:** one shadow, `shadow-pop`, for layers that open (the phone menu, the assistant panel). The main action has an aqua glow (below).

## 5. Actions

| Class | Look | Where |
| --- | --- | --- |
| `.cta-pill` + `.cta-disc` | A pill with an aqua edge, the label, and an aqua disc holding an icon. Hover brightens the edge and adds an aqua glow; the icon nudges along. The label wraps inside the pill on the narrowest phones | "Plan your project with my AI" (contact) |
| `.cta-pill-ai` | The same, filled with a soft aqua light and a glow: **the main action** | "Talk to my AI assistant" (hero) |
| Header "Talk to my AI" | Outlined pill with a sparkle icon (from 768px), 44px tall on phones, 40px from 768px | Every public page; the assistant's permanent entry |
| `buttonClasses` | `primary` aqua fill; `secondary` aqua outline (55%), brighter on hover; `ghost`; `danger`. Pills, semibold | "View all projects", the SaaS and admin screens |
| Text links with an arrow | Semibold, the arrow in aqua | "Explore my work", "Ask my AI about my background", "Or message me on LinkedIn" |

**The assistant is the main action.** Every way into it is an `OpenChatButton` (`requestOpenChat`): the header, the hero, the About link, the AI project card, the four capability tiles (each places a question in the message box) and the contact planner. The floating launcher button is removed: the header's button is always on screen. `ChatLauncher` still hosts the lazily loaded panel, and returns focus to the button that opened it, or to the header's button when that one is gone. Hover or focus on any of these buttons starts loading the panel. `load-panel.ts` (the panel's dynamic import) may only be imported by Client Components: when the server-rendered header imported a constant from it, the panel's chunk became a client reference of every page and loaded up front (+11.9 KB); shared constants live in `chat-events.ts`.

## 6. Motion

- Motion answers the visitor only: 150ms for hover and press, 200ms for something that opens, one curve (`--ease-out`). Card images scale 3% on hover (`motion-safe` only); arrows nudge 2px.
- Nothing animates on load or with scrolling. Reduced motion: only colour changes remain.

## 7. Imagery

- The 3D architectural visuals (`client/src/assets/visuals/`: hero sculpture, About building, contact roof) are original renders made for this site with three.js in a scratch folder (the library is not a site dependency), saved as WebP. They are decorative (`alt=""`).
- The project cards show real screenshots of the two products running on the site, with descriptive alt text.
- The hero image is the LCP element at every width, so it loads eagerly at high priority (`loading="eager"`, `fetchPriority="high"`; React adds the preload `<link>` to the head); the rest load lazily. On the work page the first product screenshot is the LCP element and loads the same way. Still images go through `StaticImage`, next/image's optimisation rendered on the server with no client code.

## 8. Components

| Component | Kind | Notes |
| --- | --- | --- |
| `SiteHeader` | Server Component | Monogram and name (shortened below 440px, monogram alone below 380px; the full name always for screen readers), Work, About, Contact centred from 768px, "Talk to my AI" on the right, Menu below 768px |
| `LogoMark` | Server Component | A geometric "B", inline SVG, `aria-hidden` |
| `Hero` | Server Component | Eyebrow, light display headline (one aqua line, as in the reference), lead, the main action, "Explore my work", location line, scroll cue to About (from 768px); the sculpture runs full height on the right from 768px and as a band under the text on phones |
| `AboutSection`, `ProjectsSection`, `CapabilitiesSection` | Server Components | 01, 02 and 03 |
| `SiteFooter` | Server Component | 04 "Let’s connect" (the header's Contact jumps here on every page; its index shows only on the home page, `.home-index`), then the bar: name, LinkedIn, GitHub, Email (only when `NEXT_PUBLIC_CONTACT_EMAIL` is set), copyright, Privacy, Terms, Admin |
| `SectionEyebrow` | Server Component | The numbered eyebrow |
| `LiveSystemsList` | Server Component | The work page's products running on the site (data in `lib/systems.ts`, shared with the home page): screenshot, what it does, "Runs on", the way in |
| Case study page | Server Component | Header on the lit ground (eyebrow, light h1, summary, "Ask my AI how it was built", links, `StackMap`); the write-up (`.case-study`: 18–20px, ivory at 85%, semibold section heads, aqua markers); `ProjectCta`, a glass panel with "Plan a similar project", after the write-up and sticky on the left from 1280px; a glass "Next case study" card |
| `/saas` page | Server Component | Hero on the lit ground (product name as the eyebrow inside the h1, two-line light headline, "Create an account" and "Log in"); the demo in `PreviewWindow` (app window, surface title bar, aqua "Sample data" pill); "How it works" as four aqua nodes on one path (`.saas-step`); engineering facts on the teal ground; two glass closing panels, the second with the assistant pill |
| `AuthShell` and the sign-in screens | Server Component (the forms are Client Components) | Header with the monogram and the way back; the form (light h1 at the title size, 8px fields on the sunken surface, aqua primary button); from 1024px a product panel on the lit ground with the dashboard's screenshot fading off the corner |
| Creator Dashboard and Settings | Server Components (charts, Refresh, checkout, Log out and the forms are Client Components) | Sidebar and phone bar on the dark ground with a skip link; flat `surface` panels with a border (glass only for the panel that asks for an action: unlock, payment received); aqua for the charts' latest value and the primary action; status chips (`Badge`) outlined at 13px; Settings as named panels, the delete panel edged in the error colour |
| Portfolio admin | Server Components (the nav, forms and inquiry actions are Client Components) | The Creator Dashboard's frame: rail on the dark ground with a skip link and icon links (text only on phones), an outlined count of new inquiries; flat `surface` panels for the project list, the inquiry counts and list, and the project forms; deleting a project in its own section edged in the error colour |
| `LegalPage`, `LegalSection` | Server Components | Privacy and terms: the title on the lit ground; one row per section, the heading on the left from 1024px and the text on the right in the reading measure, hairlines between; each section linkable by an id from its heading |
| `StatusMessage` | Server Component | Not-found and error screens: the status code as the eyebrow, a light h1, the way out as buttons |
| `ChatPanel`, `DiscoveryFlow` (the assistant) | Client Components, loaded on intent | A layer that opens: `surface`, `shadow-pop`, the panel radius; from under the header to the bottom edge on phones, 26rem wide at the bottom right from 640px. The title carries the header button's sparkle; the two modes are marked with the aqua current-page line. The visitor's words sit in a sunken bubble, the assistant's are plain 15px text, and recommendations have an aqua rule. Aqua is for actions only: the send disc, the glass "Planning a project?" link with its disc, picked options. Planner options are 8px controls (one column under an 18rem panel); "Other" and "Not sure" are dashed pills. The brief is a glass panel with a light heading, its form uses the shared field styles and a pill button, and "Brief sent" is in the success colour. The entrance fade runs only without reduced motion |
| `ProjectShowcase` | Server Component | Case-study glass cards, numbered with their year; all wide when there are one or two, otherwise the newest wide and the rest two or three to a row so none stands alone; `StackMap` and the view transitions to the case study |
| `OpenChatButton` | Client Component | Opens the assistant in a mode, optionally with a project type or a question; preloads the panel on hover or focus |

## 9. Budgets per public page

Measured values are in `phase-5-progress.md`.

| Budget | Limit |
| --- | --- |
| JavaScript (gzip) | No more than the audit's 141 KB |
| CSS (gzip) | 14 KB or less |
| Fonts | 35 KB or less |
| Home HTML (gzip) | 20 KB or less |
| Lighthouse mobile | Performance 95+, LCP 2.0 s or less, TBT 200 ms or less, CLS 0.02 or less |
