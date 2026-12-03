# Design system

The rules of the site's visual language and the reasons behind them. The
values live in code: `src/app/globals.css` (tokens, utilities, section
grounds), `src/components/saas/dashboard.css` and
`src/components/work/work.css` (styles only the dashboard and the project
pages use, imported where those render), `src/components/ui/button-styles.ts`
(buttons) and `src/app/layout.tsx` (font, viewport). When this file and the
code disagree, fix one of them in the same change.

How the system was chosen, with the measurements of each step, is recorded in
`docs/rebuild/phase-5-design-system.md` and `docs/rebuild/phase-5-progress.md`.

## Concept

A dark, architectural site for a full-stack and AI engineer trained as a civil
engineer: obsidian and deep teal grounds, warm ivory type, one aqua accent,
subtle glass, and sculptural 3D architecture rendered for this site. The
direction follows the reference the owner chose (December 2026).

**The AI assistant is the main action.** Every page offers it first, and aqua
marks actions, so the eye finds the way in. Everything else stays quiet:
nothing moves on load or with scrolling, panels are flat or lightly glazed,
and the bold moment is the hero's headline and sculpture.

## Colour

The site is **dark only** (`color-scheme: dark`, `themeColor` `#050b0c`): one
theme means one set of contrast checks and no switch to hydrate.

Components use **only these role names** (Tailwind `bg-…`, `text-…`,
`border-…`). Raw hex values appear only in `globals.css` and the Open Graph
image.

| Role | Value | Use |
| --- | --- | --- |
| `background` | `#050B0C` obsidian | The page |
| `--deep` | `#0A2326` deep teal | Section grounds only (through `.ground-teal` and `.ground-hero`), not a utility |
| `surface` | `#0C1C1E` | Panels: cards, tiles, the assistant, dashboard panels |
| `subtle` | `#0B1618` | Sunken areas: dashboard canvas, the visitor's messages, hover fills |
| `foreground` | `#F1EEE6` warm ivory | Text |
| `muted-foreground` | `#9FB0AD` | Secondary text |
| `border` | `#1D3436` | Dividers and panel edges only |
| `input` | `#4F6F6E` | Control borders; the quiet series in charts |
| `primary` / `primary-foreground` | `#4FD1C1` aqua / `#04191A` | Actions, the icons of links, the hero's accent line |
| `primary-hover` | `#80E2D5` | Button hover; a chart's latest point |
| `path` | = `primary` | Lines: the current page's underline, link underlines on hover, the stack maps' request path |
| `ring` | = `path` | Focus outline |
| `destructive` | `#FF8A7A` | Errors and irreversible actions, always with words |
| `success` | `#7BD88F` | Live status and positive change, always with words |

**Why one accent.** Aqua means "you can act here". Status chips and counts are
information, so they are outlined, never filled, and never look like buttons.
State is never colour alone: a dot, an icon or words go with it.

**Contrast.** Every text pair passes 4.5:1 and every control edge 3:1 on every
ground (the computed table is in `phase-5-design-system.md`). The lowest text
opacity in use is ivory at 65%. axe runs on every page in the e2e suite, and
WCAG 1.4.12 text spacing is tested at 320 and 1440px.

## Type

- **Plus Jakarta Sans**, one variable file (300 to 700, Latin, 23.9 KB),
  self-hosted through `next/font/local` with fallback metrics and preload, so
  text never shifts when it loads. Regenerate the subset with
  `npm run fonts:subset`. A second family or range needs a measured reason.
- Headlines are **light (300)** and large; labels and buttons 500 to 600.
- Sizes mix `rem` and `vw`, so they grow with browser zoom. Measure stays under
  70 characters.

| Token | Size | Use |
| --- | --- | --- |
| `text-display` | 44 to 96px | The home headline only |
| `text-h1` | 36 to 64px | Page titles |
| `text-h2` | 32 to 48px | Sections |
| `text-title` | 24 to 40px | Large figures, sign-in titles, project titles |
| `text-h3` | 20px | Groups and panel headings |
| `text-lead` | 17 to 19px | Lead paragraphs |
| body | 16px, 17px from 1024px | Running text |
| `text-body-lg` / `text-body-sm` | 17 / 15px | Card titles / small text |
| `text-caption` | 13px | Chips, timestamps, helper text |
| `text-micro` | 11px | Chart ticks only |
| `eyebrow` | 12px, 500, uppercase, 0.16em | A section's label with its index ("01 / About me") |
| `label` | 15px, 600 | Short metadata labels |

**Writing.** Fewer words, each doing a job. Headlines are a claim of about six
words; one supporting line at most. States say what happened and what to do
in one line, without apologies. Buttons say what happens ("Plan a similar
project", "Send brief"). No numbered markers on content that is not a
sequence: the home sections are numbered because they are read in order.

## Space, layout and surfaces

- **Spacing:** Tailwind's 4px base. **Gutters** (`--gutter`): 16px, 40px from
  768px, 64px from 1280px. `container-page` is up to 1440px wide including the
  gutters. **Section rhythm** (`py-section`): 64 to 96px.
- **Header** (`--header-h`, 64px): sticky, the page colour at 75% with a 12px
  blur, so the hero's light runs up behind it. A page's first band starts
  under it with the `under-header` utility (the home hero, the work, case
  study, `/saas` and legal page headers).
- **The bottom right corner** (`--badge-h`, 64px): Netlify's Free plan puts a
  "Powered by Netlify" badge there on every hosted page, a 201×64px frame
  above everything that can't be turned off. Nothing a visitor needs goes
  under it: the assistant panel sits 12px above it on phones and 24px from
  640px; the footer bar, the dashboard, the admin and the sign-in pages add
  it under their own bottom spacing. `e2e/badge.spec.ts` checks every page's
  end and the open panel at 320 to 1440px with a stand-in. If the badge goes,
  set `--badge-h` to 0 and everything returns to its own spacing.
- **Radii:** buttons are pills; `rounded-control` 8px for fields and planner
  options; `rounded-panel` 14px for cards, tiles, images and the assistant.
- **Grounds:** `.ground-hero` (obsidian lit with deep teal from the top right),
  `.ground-teal` (deep teal light from the left), `.ground-dark` (obsidian with
  a faint haze). Sections alternate grounds instead of drawing boxes around
  themselves. The footer bar is `#020909`.
- **Glass** (`glass`): a translucent teal gradient with a hairline edge and a
  lit top edge, for panels that carry an action or a story (project cards, the
  case study's call to action, the locked dashboard). **No backdrop blur on
  panels:** they sit on solid grounds, so a blur would cost paint time and show
  nothing. Working screens (dashboard, settings, admin) use flat `surface`
  panels with a border.
- **Elevation:** one shadow, `shadow-pop`, for layers that open (the phone
  menu, the assistant).
- **Image fades:** `.fade-left` and `.fade-bottom` mask a render into its
  ground, so the 3D visuals have no hard edge.
- **Responsive:** every layout is designed at 320px first. Phone navigation is
  a menu; the dashboard's sidebar becomes a top bar below 1024px; the admin's
  rail a bar below 768px. Grids inside panels answer their own width
  (container queries), so the same dashboard works beside the sidebar and in
  the demo window.

## Actions

| Pattern | Look | Use |
| --- | --- | --- |
| `.cta-pill-ai` (with `.cta-pill`, `.cta-disc`) | Pill with a soft aqua fill and glow, an aqua disc holding an icon | **The main action:** "Talk to my AI assistant" (hero), "Ask my AI about my work" |
| `.cta-pill` + `.cta-disc` | The same without the fill | A strong secondary action: "Plan your project with my AI", "Plan a similar project" |
| Header "Talk to my AI" | Outlined pill, sparkle icon from 768px | Every public page; the assistant's permanent entry |
| `buttonClasses` / `Button` | `primary` aqua fill, `secondary` aqua outline, `ghost`, `danger` outline; pills, semibold, 40/44/48px | Forms, the SaaS and admin screens, "View all projects" |
| Text link with an arrow | Semibold, the arrow in aqua | "Explore my work", "Ask my AI about my background" |

- **One way into the assistant:** `OpenChatButton` (`requestOpenChat`), with a
  mode and optionally a project type or a question for the message box.
  `ChatLauncher` hosts the panel, loads it on the first hover, focus or open
  (`load-panel.ts`, imported only by Client Components), and returns focus to
  the opener, or to the header's button when the opener is gone.
- Labels wrap and the button grows under large text or wide spacing, so no
  label is cut (WCAG 1.4.12). Touch targets are 44px for main actions.
- Hover is a colour step (150ms), never movement of the button itself.

## Motion

- Motion answers the visitor only: 150ms for hover and press, 200ms for
  something that opens, one curve (`--ease-out`). Card images scale 3% and
  arrows nudge 2px on hover (`motion-safe` only).
- Nothing animates on load or on scroll. With reduced motion only colour
  changes remain; the assistant's entrance fade is skipped.
- Animate `transform` and `opacity` only.

## Imagery

- The 3D visuals (`src/assets/visuals/`: hero sculpture, About building,
  contact roof) are original renders made for this site, saved as WebP. They
  are decorative (`alt=""`). The product cards show real screenshots with
  descriptive alt text.
- Still images go through `StaticImage`: next/image's sizes, srcset and formats
  rendered on the server, with no client code. Give every image real `sizes`.
- The largest image above the fold (the hero sculpture; the first product
  screenshot on `/projects`) loads with `loading="eager"` and
  `fetchPriority="high"`; everything else loads lazily.

## Components

| Component | Notes |
| --- | --- |
| `SiteHeader`, `SiteNav` | Monogram and name (shortened below 440px, monogram alone below 380px), Work, About, Contact, "Talk to my AI"; a menu below 768px. Contact jumps to the footer's `#contact`, which every public page has |
| `SiteFooter` | "Let’s connect" with the planner action, then the bar: LinkedIn, GitHub, Email (when `NEXT_PUBLIC_CONTACT_EMAIL` is set), Privacy, Terms, Admin |
| `Hero`, `AboutSection`, `ProjectsSection`, `CapabilitiesSection` | The home page, 01 to 03, all static Server Components. Each capability tile opens the assistant with a question about it |
| `SectionEyebrow` | The numbered eyebrow; the index is hidden from screen readers |
| `LiveSystemsList` | The products running on the site (`lib/systems.ts`, shared with the home page) |
| `ProjectShowcase`, `StackMap` | Case-study cards: the whole card opens the case study through its title link; each project drawn as its stack on four layers (Interface, API, Data, Services), with view transitions to the case study |
| Case study (`projects/[slug]`) | Header with "Ask my AI how it was built", the write-up (`.case-study`), `ProjectCta` (sticky from 1280px), the next case study |
| `PreviewWindow`, `DashboardPreview`, `DashboardBody` | The Creator Dashboard: the live product and its sample-data demo share one body |
| `ChartFrame` | Makes the server-rendered charts keyboard-readable (arrow keys, Home, End, Escape) and lets Escape hide a hovered readout |
| `AuthShell` | Sign-in screens: header with the way back, the form, and from 1024px a product panel |
| `LegalPage`, `LegalSection` | Privacy and terms; each section is a named region with an id from its heading (`#section-…`) |
| `StatusMessage` | Not-found and error screens |
| `ChatPanel`, `DiscoveryFlow` | The assistant, loaded on intent: chat with sources, and the project planner (fixed questions from `lib/discovery/flow.ts`, AI recommendations and brief with built-in fallbacks) |
| `Badge` | Status chips: outlined, 13px, `primary`, `muted` or `success`, with an optional dot |
| `Button`, `Input`, `Textarea`, `Alert`, `Skeleton` | Form and feedback primitives; fields share `field-styles.ts` |

**Accessibility rules every component keeps:** visible focus (the ring is drawn
inside a card that clips its edge), focus never hidden under the sticky
header, a skip link on every frame (public pages, dashboard, admin), headings
in order, each region named, and text that wraps instead of being cut unless it
links to the full item.

## Case-study format

The CMS stores plain text. `src/lib/case-study.ts` renders one paragraph per
line, `## Heading`, `### Subheading` and `- list item`. No HTML is
interpreted.

## Performance rules

- Server Components by default. Client Components are the header's menu, the
  assistant (`ChatLauncher`, `OpenChatButton`, the lazily loaded panel), the
  forms, the dashboard's charts, refresh, checkout and navigation links, and
  the admin's navigation and actions.
- No animation, 3D or UI libraries; `lucide-react` icons only.
- `src/lib/config.ts` stays dependency-free: browser code imports it.
- Styles used by one area live with it (`dashboard.css`, `work.css`) and are
  imported by its components, so other pages don't download them.
- `experimental.inlineCss` was measured and rejected (it embedded the
  stylesheet several times per page). Re-measure before enabling it.
- Measure over HTTP/2 (a proxy in front of `next start`), as production hosts
  serve it.

| Budget per public page | Limit |
| --- | --- |
| JavaScript (gzip) | 141 KB or less |
| CSS (gzip) | 14 KB or less |
| Fonts | 35 KB or less |
| Home HTML (gzip) | 20 KB or less |
| Lighthouse, mobile | Performance 95+, LCP 2.0 s or less, TBT 200 ms or less, CLS 0.02 or less |

The measured values and the cases that miss a target are in
`docs/rebuild/phase-5-progress.md`.
