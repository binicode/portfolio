# Rebuild Phase 5: progress

One entry per step of `phase-5-direction.md` section 11, in the order of `phase-5-standards.md` section 10: proposal, default check, what changed, verification, open points.

## Step 1: foundation and home hero (2026-12-02)

**Status:** built and verified locally; waiting for the user's review.
**Commits:** `9c4c360` (code, branch `rebuild/phase-5-redesign`), then the follow-up commit with the phone fixes and this record.

### Proposal

- **Purpose:** the visual base every later step builds on (colour roles in two themes, the typeface, flat surfaces, motion rules, buttons), and a home hero that says who, what and the value and leads straight to the products running on the site.
- **Audience task:** a prospective client knows within one screen who Biniyam is, what he builds and where to try it.
- **Content:** the direction's approved hero copy (section 4.1), built from the user's own background (section 12). No new claims.

### Default check

A generator given "full-stack developer portfolio hero" produces a centred headline with one accented word, a gradient or dark background with a glowing accent, two pill buttons and a stat row. This hero is left-aligned, has no accented word, no gradient, no stats and no buttons: its starting points are the two products, as rows. The one bold element is the orange beam and column, which is the direction's idea (show the structure), not decoration. Labels are sentence case at 15px; there are no uppercase or monospace labels and no arrows on links.

### What changed

| Area | Change |
| --- | --- |
| Colour | New roles for light (paper, ink) and dark (asphalt); the site follows the device; orange (`path`) for lines only. Old role names re-pointed, so every page changed at once. Values and contrast in `phase-5-design-system.md` |
| Theme | `ThemeSwitch` in the header (toggle, "Dark theme", `aria-pressed`); inline pre-paint script; `suppressHydrationWarning` on `<html>`; viewport colours for both schemes |
| Type | Overpass 400–800, 27.1 KB, one file; Inter Tight and Geist Mono removed; code uses the system monospace; new display, heading and lead sizes; body 17/18px; labels sentence case |
| Surfaces | Glass cards, glazed buttons, field lighting, the teal section themes, the header's glass blur and the **viewport frame** removed. The frame was planned for step 2; it went in step 1 because it was drawn in the old palette |
| Buttons | Overpass bold, sentence case, 6px corners, flat ink fill; no scale or lift on press or hover. The header's "Plan your project" is the shared small primary button |
| Motion | Nothing animates on load or with scrolling: section reveals, word reveals and the header rule's scroll fade removed. The header's scroll meters stay until step 2 |
| Home hero | New server-rendered `Hero`: statement, lead, meta line, "Running on this site" (Creator Dashboard, AI knowledge assistant, All work). Removed: the pinned scene, stack orbit and its four illustrated cards, cursor readout, column guides, side labels, their CSS (about 13 KB raw) and the keyframe generator |
| Launcher, assistant panel | Frame offsets removed; the launcher is an ink control with the one shadow, sentence case |
| Tests | Home tests rewritten for the new hero; the planner journey starts from the header (desktop) or the menu (phone); new `theme.spec.ts` (device light and dark, override, persistence across reloads, clearing back to the device, rejecting an unknown stored value); axe now runs every page in light and dark; a test pins each hero row's spoken name |
| Docs | `phase-5-design-system.md` (new); `client/DESIGN-SYSTEM.md` marked out of date until step 13 |

**Removed from the home page, with the reason:** the hero's own "Plan your project" button (the header carries it on every page at every width from 768px, and the phone menu below that; the hero's starting points are the products), and "See the work" (replaced by "All work" and the product rows).

### Verification

Local production build (`next build`, `next start`) against the mock API, 2026-12-02, Chromium from Playwright 1.64.1.

| Check | Result |
| --- | --- |
| Lint, `tsc --noEmit` | Clean |
| Unit tests | 41 of 41 pass |
| e2e, full suite, desktop and Pixel 7 | 106 passed, 10 skipped (the desktop-only and phone-only splits) |
| e2e after the phone fixes: home, theme, pages, screens, axe | All pass (57 of 57 run, 7 skipped by design; then 62 of 62 for home and axe) |
| axe, 12 pages × light and dark × desktop and phone | No serious or critical violations |
| Contrast, every token pair | All pass (table in `phase-5-design-system.md`) |
| Horizontal overflow at 320, 375, 768, 1024, 1440px, light and dark | None |
| First screen, 375 × 812 | Statement, lead, meta and the first product row fully visible |
| Keyboard | Order: skip link, name, Work, SaaS, About, theme switch, Plan your project, the two product rows, All work. Focus ring orange, 2px, never under the sticky header |
| Reduced motion | Nothing moves; the only transitions left are colour changes |
| Theme | No flash and no hydration error after a stored override (`theme.spec.ts` reloads and checks for console errors) |

**Lighthouse 13.6.0**, `http://localhost:3100/` (HTTP/1.1, local, so indicative only; the Deploy Preview after step 4 gives the real numbers), 3 runs each:

| Form factor | Performance | LCP | TBT | CLS | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mobile (median) | 100 | 0.9 s | 80 ms | 0 | 100 | 100 | 66 |
| Desktop (median) | 100 | 0.2 s | 10 ms | 0 | 100 | 100 | 66 |

SEO 66 is only `is-crawlable`: the deliberate pre-launch `noindex`.

**Bytes per page** (gzip, measured from the loaded page):

| Page | HTML | JavaScript | CSS | Fonts |
| --- | --- | --- | --- | --- |
| Home | 23.9 KB (audit 32.5; budget 20) | 140.1 KB (budget 141) | 13.2 KB (audit 16.9; budget 12) | 27.1 KB (audit 36.2; budget 35) |
| `/projects` | 13.5 KB | 140.1 KB | 13.2 KB | 27.1 KB |
| `/saas` | 20.5 KB | 150.4 KB | 13.2 KB | 27.1 KB |
| `/saas/login` | 5.3 KB | 153.9 KB | 13.2 KB | 27.1 KB |

Two budgets are not met yet, both for known reasons that later steps remove: the home HTML still carries the sample dashboard in "Try before you hire" (step 3 replaces that section with the Work rows), and the stylesheet still holds the header meters (step 2) and the dashboard styles (step 9).

### Self-critique

- Removed after the first screenshots: the 52px gap between the statement and the lead on phones (left over from the hidden beam), and the narrow description column in each product row (descriptions now run under the action too).
- Kept: "All work" in the column although the header also links to Work; it ends the list of products where the eye is, and it is the only way to the work index from the first screen on phones without opening the menu.

### Open points

- **Launcher placement:** the "Ask AI" launcher sits bottom right, over the hero's second row on a 375px phone and where Netlify's locked "Powered by Netlify" badge appears on the live site. It moves in step 12 (assistant), keeping the bottom-right corner clear.
- **Browser bar colour:** follows the device setting, not a visitor's override (`phase-5-design-system.md` section 2).
- **Open Graph image** still shows the previous headline and palette; it is redone in the SEO pass of step 13.
- Pages not yet rebuilt use the new roles through the legacy aliases; their layout and type are unchanged until their own step.

## Step 2: header and navigation (2026-12-02)

**Status:** committed as `50d2dae`; its look was then replaced by the reference redesign below (the structure stayed).

- Header: name, Work, About, Contact and the main action; phones get the name, the main action and Menu, each 44px tall, and the bar fits a 320px screen (test).
- SaaS left the main navigation; the Creator Dashboard is reached as a project.
- Contact jumps to the closing block at the foot of every page.
- Same-page links (`#contact`) are plain anchors: a router `Link` to `#contact` started a prefetch of the 404 page that never finished, which kept `networkidle` from settling (three e2e failures).
- The scroll meters were removed; the phone menu dims only the page under the header.

## Reference redesign: header, home and footer (2026-12-02)

**Status:** built and verified locally on `rebuild/phase-5-handover`.
**Brief:** the user's request of 2026-12-02 with a reference screenshot: recreate its visual direction closely (obsidian and deep teal, aqua, warm ivory, glass, atmospheric light, sculptural 3D architecture, light oversized headlines); navigation, hero, About, Selected projects, Capabilities, Contact, Footer; **the AI assistant is the main action**; the commerce project removed from the featured projects and not replaced; accurate content only.
**Replaces:** step 1's identity (light and dark themes, Overpass, flat surfaces, orange lines). The system is in `phase-5-design-system.md`.

### What changed

| Area | Change |
| --- | --- |
| Identity | Dark only: obsidian, deep teal grounds, aqua for the action, warm ivory text; Plus Jakarta Sans 300–700 (23.9 KB) replaces Overpass (27.1 KB); light display headlines; pill buttons; glass panels without backdrop blur |
| Theme switch | Removed with its pre-paint script and `theme.spec.ts`. It existed only on this branch (step 1), never on `main` |
| Visuals | Three original 3D architectural renders (hero sculpture, About building, contact roof), made with three.js in a scratch folder (not a site dependency), saved as WebP. Real screenshots of the two products for the project cards |
| Header | Monogram ("B", inline SVG) and name; Work, About, Contact centred; **"Talk to my AI"** on the right on every page; translucent, with the hero's light running up behind it |
| Home | Hero ("Ideas into intelligent digital products.", lead from the user's own background, **"Talk to my AI assistant"** as the most prominent action, "Explore my work", location, scroll cue); 01 About (civil to software engineering; "Ask my AI about my background"); 02 Selected projects (Creator Dashboard, AI knowledge assistant; "View all projects"); 03 Capabilities (full-stack development, AI engineering, cloud architecture, system design, each a tile that opens the assistant with a question about it) |
| Footer | 04 "Let’s connect" on every page ("Plan your project with my AI", LinkedIn), then name, LinkedIn, GitHub, Email (only when `NEXT_PUBLIC_CONTACT_EMAIL` is set, validated as a plain address), copyright, Privacy, Terms, Admin |
| Assistant | The floating launcher button is removed: the header's button is always on screen. `ChatLauncher` still hosts the lazily loaded panel; focus returns to the opener, or to the header's button if the opener is gone. Every entry preloads the panel on hover or focus. The panel now sits in the bottom corner (it no longer clears a launcher) and never reaches under the header |
| Removed from the home page | "Try before you hire" (sample dashboard), the GitHub activity list and the old selected-work rows: not in the requested structure. Their data sources stay (`lib/github-activity.ts` is unused for now) |
| Commerce | No commerce or Shopify project anywhere on the home page (a test checks it). The work index lists whatever case studies the API publishes |
| SEO | Title "Biniyam Abera \| Freelance full-stack and AI engineer"; Person JSON-LD with location, wider `knowsAbout` and the two certificates; new Open Graph image in the new look; `llms.txt` updated. Indexing stays off until launch |
| Tests | `home.spec.ts` rewritten (h1, section order, the hero's main action on the first screen, each project and capability, no commerce project); journeys use "Talk to my AI" and the contact planner, and check focus return; axe runs once per page (one theme); QA journeys updated; new `config.test.ts` for the contact address |

### Verification

Local production build (`next build`, `next start`) against the mock API, 2026-12-02, Chromium from Playwright 1.64.1.

| Check | Result |
| --- | --- |
| Lint, `tsc --noEmit` | Clean |
| Unit tests | 44 of 44 pass (3 new for the contact address) |
| e2e, full suite, desktop and Pixel 7 | 110 passed, 12 skipped (the desktop-only and phone-only splits). After the last fixes: home, journeys, axe and pages 103 passed, 5 skipped; then home, pages and journeys 77 passed |
| axe, 12 pages, desktop and phone | No serious or critical violations |
| Horizontal overflow at 320, 375, 768, 1024, 1440px | None; no console errors |
| Screenshots reviewed at each width | Fixed after review: the contact pill clipped at 320px (the label now wraps inside it), "AI / engineer" splitting in the hero label, the second project title wrapping (the arrow moved beside the description), the capability tiles cramped at 1024px (2 × 2 until 1280px), the About link centred and wrapped at 768px (text column widened), the footer bar squeezed at 768px (row from 1024px) |
| Keyboard | Skip link, name, Work, About, Contact, "Talk to my AI", then the page; the assistant keeps focus inside while open and returns it to the opener (tests) |
| Contrast | Every pair passes (table in `phase-5-design-system.md`) |

**Lighthouse 13.6.0**, `http://localhost:3100/`, 3 runs each (local HTTP/1.1, so indicative only):

| Form factor | Performance | FCP | LCP | TBT | CLS | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mobile, simulated throttling (median) | 95 | 0.9 s | 2.9 s | 80 ms | 0 | 100 | 100 | 69 |
| Mobile, applied (devtools) throttling, 2 runs | 96, 98 | 1.7 to 1.8 s | 1.8 s | 130 to 170 ms | 0 | | | |
| Desktop (median) | 100 | 0.3 s | 0.6 s | 0 ms | 0 | 100 | 100 | 69 |
| `/projects`, `/saas`, mobile | 100 | 0.9 s | 0.9 s | 50 to 70 ms | 0 | 100 | 100 | 66 |

SEO is only `is-crawlable`: the deliberate pre-launch `noindex`. The hero image is now the mobile LCP element (in step 1 it was text). Lighthouse's simulation puts it at 2.9 s because it models every request sharing a slow HTTP/1.1 link with the page's JavaScript; with the same throttling applied for real, the image paints at 1.8 s. Preloading it (Next.js `preload`) did not move the simulated figure. The real number comes from the Deploy Preview (HTTP/2) and then field data.

**Bytes per page** (gzip, measured from the loaded page):

| Page | HTML | JavaScript | CSS | Fonts |
| --- | --- | --- | --- | --- |
| Home | 14.2 KB (step 1: 23.9) | 143.7 KB (step 1: 140.1; budget 141) | 14.7 KB (budget 14) | 23.9 KB (step 1: 27.1) |
| `/projects` | 14.6 KB | 143.7 KB | 14.7 KB | 23.9 KB |
| `/saas` | 21.4 KB | 154.8 KB | 14.7 KB | 23.9 KB |
| `/saas/login` | 6.0 KB | 158.3 KB | 14.7 KB | 23.9 KB |

- **JavaScript:** the first measurement was 155.6 KB: the header (a Server Component) imported a constant from the module holding the panel's dynamic import, which made the whole assistant panel load on every page. Fixed by moving the constant to `chat-events.ts`. The remaining +3.6 KB over step 1 is next/image's client component, now on every page through the contact image. Over the budget by 2.7 KB.
- **CSS** is 0.7 KB over: the step 1 utilities for pages not yet rebuilt are still in the stylesheet.

### Open points

- **`NEXT_PUBLIC_CONTACT_EMAIL`:** the footer's Email link appears only once the user sets it in Netlify (the address must not go in the public repository).
- **Removed from the home page** by the requested structure: the GitHub activity list and "Try before you hire". `lib/github-activity.ts` and the sample dashboard remain for other pages or a return.
- Pages not yet rebuilt (work index, case study, SaaS, auth, legal) use the new colours and font through the legacy aliases; their layouts follow in their own steps.
- `client/DESIGN-SYSTEM.md` still describes the earlier identity; `phase-5-design-system.md` wins.


## Step 5: work index, `/projects` (2026-12-02)

**Status:** built and verified locally on `rebuild/phase-5-handover`.
**Brief:** the next page in the order of `phase-5-handover.md` 8.7, in the identity of the approved home redesign; the AI assistant stays the main action; no commerce project added.

### What changed

| Area | Change |
| --- | --- |
| Structure | Page header ("Work", one-line lead, **"Ask my AI about my work"** as the main action), then **Live on this site** (always), then **Case studies** (only when the API publishes some, or says it is unavailable), then the footer's contact |
| Live products | The two products that run on the site, one wide row each: the real screenshot, what it does, "Runs on" with its stack, and the way in ("Explore the dashboard" to `/saas`, "Try the assistant" opens the assistant). Before, the work page showed them only while no case study existed, so "View all projects" on the home page could lead to a page without them |
| Shared data | `lib/systems.ts` (`LIVE_SYSTEMS`) now feeds both the home page's Selected projects and this list, so the two can't drift |
| Case studies | Glass cards in the new look, numbered with their year (`01 / 2026`); the title link covers the card, "Live site" and "Source" stay separate links. With one or two case studies every card is wide; from three, the newest is wide and the rest go two or three to a row, chosen so that no card stands alone in a row. The architecture map (`StackMap`) and the view transitions to the case study are kept |
| Removed | The "Case studies are coming" placeholder: the live products now fill the page whether or not case studies exist |
| Commerce | Nothing added. The case studies are whatever the user publishes through the admin; the e2e fixtures ("Fixture Storefront", "Fixture Dashboard") are test data only |
| SEO | Title "Work", a description naming both products, canonical `/projects`, Open Graph; one h1, then h2 per section, h3 per item |
| Tests | New `e2e/work.spec.ts` (7 tests × 2 devices): h1 and section order, the header action opens the assistant from the first screen, both products with loaded screenshots, alt text and stack, each product's action, case studies in order and numbered, a card opens its case study while its external links stay separate (`target`, `rel`) |

### Verification

Local production build against the mock API, 2026-12-02, Chromium from Playwright 1.64.1.

| Check | Result |
| --- | --- |
| Lint, `tsc --noEmit` | Clean |
| Unit tests | 44 of 44 pass |
| e2e, full suite, desktop and Pixel 7 | 124 passed, 12 skipped (the desktop-only and phone-only splits); 14 of them new for this page |
| axe (`/projects` in the suite) | No serious or critical violations |
| Horizontal overflow at 320, 375, 768, 1024, 1440px | None; no console errors |
| Screenshots reviewed at each width | Fixed after review: a lone case-study card a third wide on desktop (now every card is wide when there are one or two) |
| Keyboard | Skip link, header, "Ask my AI about my work", "Explore the dashboard", "Try the assistant", each case study and its external links, then the footer; every stop has a 2px ring (the card titles draw theirs around the whole card) |

**Lighthouse 13.6.0**, `http://localhost:3100/projects` (local HTTP/1.1, indicative only):

| Form factor | Performance | FCP | LCP | TBT | CLS | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mobile, simulated throttling | 96 | 0.9 s | 2.8 s | 90 ms | 0 | 100 | 100 | 69 |
| Mobile, applied (devtools) throttling | 97 | 1.9 s | 1.9 s | 110 ms | 0 | | | |
| Desktop | 100 | 0.3 s | 0.6 s | 0 ms | 0 | 100 | 100 | 69 |

SEO is only `is-crawlable` (the pre-launch `noindex`). The first product screenshot is now the mobile LCP element and is preloaded; as on the home page, the simulated 2.8 s models a slow HTTP/1.1 link, while the applied throttling paints it at 1.9 s.

**Bytes** (gzip): HTML 17.2 KB, JavaScript 144.3 KB (home 143.7; budget 141, see the home entry), CSS 14.7 KB, fonts 23.9 KB.

### Open points

- The case-study cards were checked with the two fixtures only; the real list depends on what the user publishes.

## Step 6: case study, `/projects/[slug]` (2026-12-02)

**Status:** built and verified locally on `rebuild/phase-5-handover`.
**Brief:** the next page in the order of `phase-5-handover.md` 8.7, in the approved identity. No case study is published yet, so the page was built and checked with the e2e fixtures and, for the reading layout, a longer sample write-up in a scratch copy of the mock API (never in the repository).

### What changed

| Area | Change |
| --- | --- |
| Header | Runs under the translucent site header on the lit ground, like the work index: "All work", the eyebrow "Case study / year", the title (light h1), the summary, **"Ask my AI how it was built"** as the main action (it places the question in the message box), "Live site" and "Source code", and the architecture map on the right from 1024px |
| Write-up | 18–20px reading text in ivory at 85%, the first paragraph larger and full ivory, section heads semibold at 1.35 times the reading size, aqua list markers, a measure under 70 characters; a write-up that opens with a heading starts at the top of the column |
| Planner | "Need something like this?" is one glass panel with **"Plan a similar project"** (the planner opens with the type chosen from the project's stack). It comes after the write-up, and from 1280px sits sticky on the left. It used to be rendered twice (one copy hidden per width); now once. "Ask how it was built" moved to the header, so the panel has one action |
| Removed | The Year, Built with and Links list beside the write-up: the year is in the eyebrow, the stack in the map (which has a text description for screen readers) and the links in the header |
| Next case study | A glass card with the next title and an arrow pointing on, not out (it is an internal link) |
| SEO | Unchanged: per-page title, description, canonical, `article` Open Graph, `CreativeWork` JSON-LD |
| Tests | New `e2e/case-study.spec.ts` (6 tests × 2 devices): title, eyebrow, write-up headings and list, the map; "All work"; the AI action fills the message box; external links open safely in a new tab; "Plan a similar project" opens the planner with the type chosen; "Next case study" moves on |

### Verification

Local production build against the mock API, 2026-12-02, Chromium from Playwright 1.64.1.

| Check | Result |
| --- | --- |
| Lint, `tsc --noEmit` | Clean |
| Unit tests | 44 of 44 pass |
| e2e, full suite, desktop and Pixel 7 | 136 passed, 12 skipped (the desktop-only and phone-only splits); 12 of them new for this page. After the last spacing fix: case study, axe, pages and screens specs 77 passed, 7 skipped |
| axe (both fixtures' pages in the suite) | No serious or critical violations |
| Horizontal overflow at 320, 375, 768, 1024, 1440px | None; no console errors |
| Screenshots reviewed at each width | Fixed after review: the sticky planner panel too narrow at 1024 to 1440px (its button label wrapped; the panel now sits beside the write-up only from 1280px, four columns wide), and a gap above a write-up that opens with a heading |
| Keyboard | Skip link, header, "All work", "Ask my AI how it was built", "Live site", "Source code", "Plan a similar project", "Next case study", then the footer; every stop has a 2px ring |

**Lighthouse 13.6.0**, `http://localhost:3100/projects/fixture-storefront` (local HTTP/1.1, indicative only):

| Form factor | Performance | FCP | LCP | TBT | CLS | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mobile, simulated throttling | 99 | 0.9 s | 0.9 s | 100 ms | 0 | 100 | 100 | 66 |
| Desktop | 100 | 0.2 s | 0.2 s | 0 ms | 0 | 100 | 100 | 66 |

SEO is only `is-crawlable` (the pre-launch `noindex`). The page has no image, so the LCP element is text.

**Bytes** (gzip): HTML 13.1 KB, JavaScript 143.7 KB (budget 141, see the home entry), CSS 14.7 KB, fonts 23.9 KB.

### Open points

- The reading layout was judged with sample text; the first real case study published through the admin is the real check.

## Step 7: Creator Dashboard page, `/saas` (2026-12-02)

**Status:** built and verified locally on `rebuild/phase-5-handover`.
**Brief:** the next page in the order of `phase-5-handover.md` 8.7, in the approved identity. The copy, the demo, the steps, the engineering list and both closing actions are kept; the dashboard itself (inside the demo) is restyled with the dashboard in step 9.

### What changed

| Area | Change |
| --- | --- |
| Hero | Runs under the translucent header on the lit ground. The h1 keeps the product's name (now as the eyebrow) and sets "Stars, subscribers, mentions. / One dashboard." light and full width, on two lines from 1024px (in seven columns it broke into three). Lead, then **"Create an account"** (aqua) and "Log in", then the note on price. On this page the product's own sign-up is the main action; the assistant stays in the header and closes the page |
| Demo | The working dashboard on sample data in an app window: 14px radius, an aqua-tinted edge, a surface title bar with an aqua "Sample data" pill. `PreviewWindow` is shared with the locked dashboard, which gets the same window |
| How it works | A real sequence, so numbered: four aqua nodes on one path, down the page on phones and across from 1024px (`.saas-step`, `globals.css`) |
| Built the way yours should be | On the deep teal ground; the same four facts |
| Closing | Two glass panels: "Try it with your accounts." with "Create an account", and "Want a SaaS like this?" with **"Plan a similar product"** as the assistant pill (the planner opens with a SaaS chosen) |
| Comments | `PreviewWindow` and `DashboardPreview` no longer mention the home page poster: since the reference redesign the home page shows a screenshot, and `DashboardPoster` has no consumer (left in place; see open points) |
| Tests | New `e2e/saas.spec.ts` (4 tests; the keyboard one desktop only): the h1 with the product name, the page's section and step order, "Create an account" and "Log in", the demo on sample data with a chart read out by keyboard, the planner opening with a SaaS chosen |

### Verification

Local production build against the mock API, 2026-12-02, Chromium from Playwright 1.64.1.

| Check | Result |
| --- | --- |
| Lint, `tsc --noEmit` | Clean |
| Unit tests | 44 of 44 pass |
| e2e, full suite, desktop and Pixel 7 | 143 passed, 13 skipped (the desktop-only and phone-only splits); 7 of them new for this page |
| axe (`/saas` in the suite) | No serious or critical violations |
| Horizontal overflow at 320, 375, 768, 1024, 1440px | None; no console errors |
| Screenshots reviewed at each width | Fixed after review: the headline breaking into three lines beside the actions (now full width, actions below it) |
| Keyboard | Skip link, header, "Create an account", "Log in", the two demo charts (arrow keys read each value), the demo's own link, the closing "Create an account" and "Plan a similar product", then the footer; every stop has a 2px ring |

**Lighthouse 13.6.0**, `http://localhost:3100/saas` (local HTTP/1.1, indicative only):

| Form factor | Performance | FCP | LCP | TBT | CLS | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mobile, simulated throttling | 100 | 0.9 s | 0.9 s | 70 ms | 0 | 100 | 100 | 66 |
| Desktop | 100 | 0.2 s | 0.2 s | 0 ms | 0 | 100 | 100 | 66 |

SEO is only `is-crawlable` (the pre-launch `noindex`). The LCP element is the headline.

**Bytes** (gzip): HTML 21.4 KB, JavaScript 154.8 KB (unchanged by this step: the demo's charts and the dashboard's client parts; budget 141), CSS 14.8 KB, fonts 23.9 KB.

### Open points

- `client/src/components/saas/DashboardPoster.tsx` is no longer rendered anywhere (the home page moved to a screenshot in the reference redesign). It is left for the dashboard step to remove or reuse, with the user's agreement.
- The demo's dashboard keeps its current styling until step 9.
- `/saas` JavaScript is 13.8 KB over the 141 KB budget, as before this step; the dashboard step is where it can come down.

## Step 8: Creator Dashboard sign-in pages (2026-12-02)

**Status:** built and verified locally on `rebuild/phase-5-handover`.
**Brief:** the next pages in the order of `phase-5-handover.md` 8.7: `/saas/signup`, `/saas/login`, `/saas/forgot-password`, `/saas/reset-password`, `/saas/verify-email` and `/saas/account-deleted`, in the approved identity. Forms, copy, validation and the sign-in flows are unchanged.

### What changed

| Area | Change |
| --- | --- |
| Frame (`AuthShell`) | The header has the monogram and name (as on the site; the monogram alone below 380px) and the way back with an aqua arrow, 44px tall. On phones the form starts near the top, so the keyboard does not cover it; from 1024px it is centred |
| Product panel | From 1024px, beside the form, on the lit ground: the eyebrow "Creator Dashboard", "Your reach, in one dashboard." (light), the three sources with aqua nodes, and the dashboard's screenshot (sample data) running off the corner and fading out. The screenshot is decorative here (`alt=""`): the list above it says what it shows |
| Headings | Each screen's h1 is light, at the title size (24–40px), balanced, so "Create an account" stays on one line beside the form |
| Fields and alerts | `field-styles.ts` and `Alert`: the 8px control radius and the sunken `subtle` surface; the info alert in aqua. These primitives are shared, so the settings and admin forms get the same fields now; their pages follow in steps 9 and 10 |
| Admin sign-in | It uses the same `AuthShell` (without the panel), so its frame changes with this step; its form is step 10 |
| Tests | New `e2e/auth-frame.spec.ts`: on three screens, "Product overview" returns to `/saas` and the monogram to the home page; the product panel shows from 1024px with its three sources and is hidden on phones, where the h1 is on the first screen. The flows themselves stay covered by `journeys.spec.ts` |

### Verification

Local production build against the mock API, 2026-12-02, Chromium from Playwright 1.64.1.

| Check | Result |
| --- | --- |
| Lint, `tsc --noEmit` | Clean |
| Unit tests | 44 of 44 pass |
| e2e, full suite, desktop and Pixel 7 | 151 passed, 13 skipped (the desktop-only and phone-only splits); 8 of them new for these screens |
| axe (all six screens in the suite) | No serious or critical violations |
| Horizontal overflow at 320, 375, 768, 1024, 1440px (log in, sign up, reset) and at 375 and 1440px (all six) | None; no console errors |
| Screenshots reviewed | Fixed after review: "Create an account" and "Choose a new password" breaking beside the form at the h2 size (now the title size, balanced) |
| Keyboard | Monogram, "Product overview", the fields, "Forgot your password?", the submit button, the link to the other screen. Fields show focus by an aqua edge and a soft aqua ring; links and buttons by the 2px ring |

**Lighthouse 13.6.0**, `http://localhost:3100/saas/signup` (local HTTP/1.1, indicative only):

| Form factor | Performance | FCP | LCP | TBT | CLS | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mobile, simulated throttling | 99 | 0.9 s | 0.9 s | 120 ms | 0 | 100 | 100 | 63 |
| Desktop | 100 | 0.3 s | 0.6 s | 10 ms | 0 | 100 | 100 | 66 |

SEO is only `is-crawlable`: these screens are `noindex` by design, not only before launch. On desktop the LCP element is the panel's screenshot.

**Bytes** (gzip): `/saas/login` HTML 6.8 KB, JavaScript 162.4 KB (158.3 before this step; the screenshot brings next/image's client component, which the other pages already load through the footer), CSS 15.0 KB, fonts 23.9 KB. `/saas/signup`: JavaScript 159.2 KB.

### Open points

- The sign-in screens are over the 141 KB JavaScript budget, as before: most of it is the forms' client code and the framework. They are not indexed pages, but they are where a visitor signs up, so the dashboard step looks at the shared client code.

## Step 9: Creator Dashboard and settings

**Brief:** the next pages in the order of `phase-5-handover.md` 8.7: `/saas/dashboard` (before subscribing, after checkout, and subscribed) and `/saas/dashboard/settings`, in the approved identity. The data, the API calls, the subscription check and the account actions are unchanged.

### What changed

| Area | Change |
| --- | --- |
| Colour roles | Every dashboard component (`StatRail`, `FeatureTrends`, the two charts, `RepoShowcase`, `AccountCard`, `ActivityFeed`, `DeltaPill`, `RefreshControl`, `DashboardHeader`, `DashboardSkeleton`, the nav links and sidebar) moved off the legacy aliases (`signal`, `accent`, `card`, `muted`, `dim`) onto the token roles: aqua `primary`, `surface`, `subtle`, `muted-foreground`. Numbers lose the mono face; panels take the 14px radius; h1 and h2 are light, h3 semibold |
| Frame | The sidebar and the phone bar sit on the dark ground; the product mark takes the 8px radius. A "Skip to content" link, as on the public pages, passes the sidebar's eight stops in one |
| Cards | Flat `surface` panels with a border, not glass: a screen of a dozen cards reads calmer, and glass stays for the one panel that asks for an action |
| Before subscribing | "Unlock your dashboard" and "Continue to checkout" in one glass panel, the sample dashboard below. The sample's account card now says "Choose what to track" and opens Settings; it said "Try it with your accounts" and opened the sign-up form, to a reader who is already signed in |
| After checkout | "Payment received" in the same glass panel |
| Settings | Three named panels on the surface: Sources (the form; new h2, so the page reads Sources, Billing, Delete account), Billing (only with a billing account), Delete account, edged in the error colour as the one irreversible action |
| Status chips (`Badge`) | Outlined pills at 13px semibold, never filled, so the aqua "Pro" does not read as a button. The larger 15px chip cut the product name to "Creator Dashbo…" beside "Free"; with the smaller chip and the brand row's gaps 2px tighter, the name has 135px for the 132 it needs. The admin lists use the same primitive; their pages are step 10 |
| Charts | A tooltip is capped at half the chart (`min(15rem, 50vw − 1.5rem)`). On a subscribed dashboard at 375px the wider tips made the page scroll sideways by 46px; this was there before the step and showed once the scratch mock returned a subscribed account |
| Tests | `journeys.spec.ts`: before subscribing, the first Tab on the dashboard is "Skip to content" (desktop), the sample's link opens Settings and is not a sign-up link, and Settings shows Sources and Delete account (no Billing without a billing account). `a11y.spec.ts`: axe on the signed-in dashboard and Settings, desktop and phone |

### Verification

Local production build against the mock API, 2026-12-02, Chromium from Playwright 1.64.1. The suite's mock gives an account before subscribing; the subscribed dashboard was checked against a scratch copy of the mock that answers "active" with sample numbers (not committed).

| Check | Result |
| --- | --- |
| Lint, `tsc --noEmit` | Clean |
| Unit tests | 44 of 44 pass |
| e2e, full suite, desktop and Pixel 7 | 155 passed, 13 skipped (the desktop-only and phone-only splits); 4 of them new for these screens. After the last change (the sidebar's brand row spacing), `journeys.spec.ts` and `a11y.spec.ts` again: 55 passed, 5 skipped |
| axe | No serious or critical violations on the dashboard before subscribing and on Settings (in the suite), and on the subscribed dashboard (scratch mock, same test) |
| Horizontal overflow at 320, 375, 768, 1024, 1440px | None on the subscribed dashboard, Settings and the dashboard before subscribing (46px at 375px on the subscribed dashboard before the chart fix) |
| Screenshots reviewed | Fixed after review: the sidebar's product name cut off beside "Free"; the unnamed first panel on Settings; the sample's sign-up link for signed-in readers |
| Keyboard (subscribed, 1440px) | Skip link, product name, Dashboard, Settings, the three sources, Portfolio, Log out, Refresh, the two charts (arrow-key readouts), "All 42 on GitHub", the repositories, "Manage sources", the activity links; every stop shows the 2px ring |

**Lighthouse 13.6.0**, signed in (subscribed, scratch mock), local HTTP/1.1, indicative only:

| Page, form factor | Performance | FCP | LCP | TBT | CLS | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/saas/dashboard`, mobile (simulated throttling) | 100 | 0.8 s | 0.8 s | 60 ms | 0 | 100 | 100 | 63 |
| `/saas/dashboard`, desktop | 100 | 0.2 s | 0.2 s | 0 ms | 0 | 100 | 100 | 63 |
| `/saas/dashboard/settings`, mobile | 99 | 0.6 s | 0.6 s | 110 ms | 0 | 100 | 100 | 63 |
| `/saas/dashboard/settings`, desktop | 100 | 0.2 s | 0.2 s | 20 ms | 0 | 100 | 100 | 63 |

SEO is only `is-crawlable`: the dashboard is private and `noindex` by design.

**Bytes** (gzip, signed in): `/saas/dashboard` HTML 22.3 KB, JavaScript 152.8 KB, CSS 14.9 KB, fonts 23.9 KB. `/saas/dashboard/settings`: HTML 9.1 KB, JavaScript 152.5 KB.

**Shared client code** (the open point from steps 7 and 8): about 135 KB of the dashboard's JavaScript is the framework (React, the App Router runtime, `next/link`, redirects, error boundaries), loaded on every route. The dashboard's own client code is about 8 KB (the chart frames, Refresh, checkout, Log out, the API client). The assistant panel is not loaded on these pages. No shared module loads where it is not used, so there is nothing to cut here without dropping framework features.

### Open points

- The JavaScript budget (141 KB) is not met on the dashboard, the sign-in screens or `/saas` (152.8, about 160, 154.8 KB); see "Shared client code" above. On these routes the budget is above what the framework itself costs, so meeting it would mean dropping framework features.
- The figure caption under the sample dashboard says "Hover the charts", which does not fit touch screens; the charts also answer taps and arrow keys. It is shared with `/saas` (step 7) and left as approved.
- `client/src/components/saas/DashboardPoster.tsx` still renders nowhere (nothing imports it). It and the poster-only option in `FeatureTrends` (`splitAt="poster"`) can be removed in a separate change.

## Step 10: portfolio admin

**Brief:** the next pages in the order of `phase-5-handover.md` 8.7: the admin sign-in (`/login`), the project list (`/dashboard`), new and edit project, and the planner's inquiries (`/dashboard/inquiries`), in the approved identity. The API calls, the session check (`requireAdminSession` in the layout and every data function) and the admin cookie are unchanged.

### What changed

| Area | Change |
| --- | --- |
| Frame | The Creator Dashboard's: a rail on the dark ground (sticky from 768px) with a skip link, the monogram and "Portfolio admin", icon links 44px tall (the icon aqua on the current page, a sunken fill behind it; text only on phones, so the three links fit on one row at 375px), and the email with an icon "Log out" at the foot. The legacy `theme-deep` and `theme-sand` classes are gone from the admin |
| New inquiries | The count beside "Inquiries" is an outlined aqua pill, like the status chips; it was a filled block in the action colour |
| Projects | One flat `surface` panel, a row per project with its path, the Published or Draft chip and "Edit"; each Edit link names its project for screen readers ("Edit Fixture Storefront") |
| Inquiries | Light h1; the three counts (Total, New, Last 30 days) in a panel with dividers, at the title size; the list in a panel. "Brief and answers" shows an aqua chevron that turns when open (the native marker was hidden by `inline-flex`). "Mark read" and "Delete" also read out the sender, so a list of buttons tells the rows apart |
| New and edit project | Light h1; the form in a `surface` panel; the Published checkbox 20px in aqua with a 44px row. Deleting a project moves from beside the heading into its own section below the form, "Delete project", edged in the error colour, as in the Creator Dashboard's settings. The confirmation prompt is unchanged |
| Admin sign-in | The h1 at the title size, light, like the other sign-in screens (the frame changed in step 8) |
| e2e mock API | It now serves the admin, which had no browser tests: a fixture account (`admin@example.com` / `fixture-admin-password`, test-only) with its own `admin_token` cookie (HttpOnly, SameSite=Strict, like the real API), the session, all projects (the two published fixtures and a draft), and two inquiries (`e2e/fixtures/inquiries.json`) that can be marked read or unread and deleted, with the real API's status codes. Project writes stay out of its scope |
| Tests | New `e2e/admin.spec.ts`: signed out, `/dashboard` sends you to sign in and a wrong password is refused; the project list shows the three projects with their state, "Edit Fixture Storefront" opens its form, and "Delete project" is its own section; the inquiries count, the mailto link, the brief opening, the named buttons, and marking read then unread (desktop only, since it writes to the shared mock, and restores it); log out closes the admin; axe on sign-in and the four signed-in pages |

### Verification

Local production build against the mock API, 2026-12-03, Chromium from Playwright 1.64.1.

| Check | Result |
| --- | --- |
| Lint, `tsc --noEmit` | Clean |
| Unit tests | 44 of 44 pass |
| e2e, full suite, desktop and Pixel 7 | 164 passed, 14 skipped (the desktop-only and phone-only splits), with the admin spec new. After the last change (the named inquiry buttons), `admin.spec.ts` and `auth-frame.spec.ts` again: 17 passed, 1 skipped |
| axe | No serious or critical violations on `/login`, `/dashboard`, `/dashboard/inquiries`, new and edit project, desktop and phone |
| Horizontal overflow at 320, 375, 768, 1024, 1440px | None on the four signed-in pages; no console errors |
| Screenshots reviewed | Fixed after review: the phone bar was 250px tall (links wrapped with their icons); the brief disclosure had no visible sign it opens. At 320px "View site" wraps to a second row, which is acceptable |
| Keyboard (1440px, inquiries) | Skip link, "Portfolio admin", Projects, Inquiries, View site, Log out, then per inquiry the contact link, Mark read or unread, Delete, "Brief and answers"; every stop shows the 2px ring |

**Lighthouse 13.6.0**, local HTTP/1.1, indicative only (signed in through the fixture admin where it applies):

| Page, form factor | Performance | FCP | LCP | TBT | CLS | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/login`, mobile (simulated throttling) | 99 | 0.9 s | 0.9 s | 140 ms | 0 | 100 | 100 | 63 |
| `/dashboard`, mobile | 100 | 0.9 s | 0.9 s | 60 ms | 0 | 100 | 100 | 63 |
| `/dashboard/inquiries`, mobile | 98 | 0.6 s | 0.6 s | 150 ms | 0 | 100 | 100 | 63 |
| `/login`, `/dashboard`, `/dashboard/inquiries`, desktop | 100 each | 0.2 s | 0.2 s | 0 ms | 0 | 100 | 100 | 63 |

SEO is only `is-crawlable`: the admin is `noindex` by design.

**Bytes** (gzip): `/dashboard` HTML 7.2 KB, JavaScript 153.8 KB, CSS 15.1 KB, fonts 23.9 KB; `/dashboard/inquiries` HTML 8.8 KB, JavaScript 155.0 KB; `/login` JavaScript 154.3 KB.

### Open points

- JavaScript is over the 141 KB budget here too, for the reason recorded in step 9: about 135 KB is the framework on every route.
- The stylesheet is 15.1 KB (budget 14): it holds every page's styles, and still the legacy aliases and section themes that the last steps remove with their consumers (the public layout's `theme-sand`, the chat's `bg-signal`).
- Deleting an inquiry or a project still asks through the browser's own confirmation dialog, as before. It works and is keyboard-accessible; it is not styled.

## Step 11: privacy, terms and not-found

**Brief:** the next pages in the order of `phase-5-handover.md` 8.7: `/privacy`, `/terms` and the not-found page, with the error screens that share its layout, in the approved identity. The wording of the privacy and terms pages is unchanged.

### What changed

| Area | Change |
| --- | --- |
| Legal header (`LegalPage`) | The title on the lit ground under the header, as on the case study: light h1, "Last updated" in plain small text (it was a label in the legacy dim colour), the intro in ivory at 85% |
| Legal sections (`LegalSection`) | Each section is a row, its heading (20px, semibold) on the left from 1024px and the text on the right in the reading measure, the two columns of the engineering list on `/saas`; rows divided by hairlines; text in ivory at 80%, list markers in aqua. The pages pass each section's title to `LegalSection` instead of writing `<section><h2>`. Each section is a named region with an id from its heading, so a part of the page can be linked to (`/privacy#cookies-and-local-storage`); the heading lands clear of the sticky header |
| Not-found and error screens (`StatusMessage`) | The status code is the page's eyebrow ("404" with its rule); the h1 is light and balanced; the text in ivory at 80%. The admin and dashboard error screens share it |
| Root error page (`global-error.tsx`) | Light h1, and its button a pill in aqua with the hover step, like `Button` (it stands alone, without the root layout) |
| Legacy styles | The public layout no longer sets `theme-sand`; the `theme-deep`, `theme-patina`, `theme-ember` and `theme-sand` rules and the `dim` colour alias are removed (no consumers left). `theme-ink` stays for the assistant panel (step 12) |
| Tests | New `e2e/legal.spec.ts`: the privacy and terms sections in order, a section's text, the deep link landing below the header, the terms page's link to privacy, and the not-found page's two ways out. The existing checks stay (`pages.spec.ts` h1s, the 404 status in `journeys.spec.ts`, axe on all three) |

### Verification

Local production build against the mock API, 2026-12-03, Chromium from Playwright 1.64.1.

| Check | Result |
| --- | --- |
| Lint, `tsc --noEmit` | Clean |
| Unit tests | 44 of 44 pass |
| e2e, full suite, desktop and Pixel 7 | First run: 166 passed, 4 failed, 14 skipped; the 4 were the new legal tests, which counted the footer's contact h2 with the page's own. Scoped to the article, the full re-run: **170 passed, 14 skipped, 0 failed** |
| axe (in the suite) | No serious or critical violations on `/privacy`, `/terms` and the not-found page |
| Horizontal overflow at 320, 375, 768, 1024, 1440px | None on the three pages. The only console message on the not-found page is its own 404 response, which is intended |
| Screenshots reviewed | Fixed after review: a second hairline under the last section, above the footer's border (the dividers now sit between sections only) |
| Keyboard | Unchanged from the shared header and footer; the only links in the text are "message me on LinkedIn" and "privacy page", each with the 2px ring |

**Lighthouse 13.6.0**, local HTTP/1.1, indicative only:

| Page, form factor | Performance | FCP | LCP | TBT | CLS | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/privacy`, mobile (simulated throttling) | 100 | 0.9 s | 0.9 s | 80 ms | 0 | 100 | 100 | 66 |
| `/terms`, mobile | 99 | 0.9 s | 0.9 s | 110 ms | 0 | 100 | 100 | 66 |
| `/privacy`, desktop | 100 | 0.2 s | 0.2 s | 30 ms | 0 | 100 | 100 | 66 |
| `/terms`, desktop | 100 | 0.2 s | 0.2 s | 10 ms | 0 | 100 | 100 | 66 |

SEO is only `is-crawlable`, the pre-launch `noindex`. Lighthouse does not score the not-found page: it stops at the 404 status (`ERRORED_DOCUMENT_REQUEST`), which is the status the page should return.

**Bytes** (gzip): `/privacy` HTML 9.2 KB, JavaScript 143.7 KB (the public pages' shared code, as on home), CSS 15.0 KB (15.1 before the legacy rules went), fonts 23.9 KB. The not-found page: HTML 6.8 KB, JavaScript 143.7 KB.

### Open points

- The public pages' JavaScript (143.7 KB) is 2.7 KB over the 141 KB budget, as recorded since step 2 (next/image's client component through the footer image).
- CSS is 15.0 KB against the 14 KB budget; the remaining legacy aliases (`signal`, `accent`, `card`, `muted`, `theme-ink`) belong to the assistant panel, which is step 12.

## Step 12: the assistant panel

**Brief:** the last section in the order of `phase-5-handover.md` 8.7: the assistant panel's look, with its behaviour unchanged. It opens from every "Talk to my AI" and planner button (`requestOpenChat`), so it is the site's main action. Its copy, the planner's questions, the enquiry form's two fields and privacy line, the focus handling and the ARIA are unchanged.

### What changed

| Area | Change |
| --- | --- |
| The layer | A layer that opens, as the design system defines it: `surface` fill, the one shadow (`shadow-pop`), the panel radius (it had the page colour through the legacy `theme-ink`, its own shadow and a 2px to 12px mix of radii). On phones it runs from just under the header to the bottom edge (it was a 34rem box with the hero showing above); from 640px it is 26rem wide (was 24rem) and up to 36rem tall at the bottom right |
| Header | The title carries the sparkle of the header's "Talk to my AI", so the panel reads as what that button opened. The two modes ("Ask a question", "Plan a project") are marked as the header marks the current page, with a 2px aqua line, instead of a segmented control. The close button is 44px (it was 36px) |
| Chat | The visitor's words sit in a sunken bubble on the right; the assistant's answers are plain text at 15px across the panel, easier to read and to copy (both were bubbles, the visitor's filled with aqua). Sources and the bar after an answer are 13px (they were 11px, the chart-tick size). Suggestions are outlined pills, 40px tall (44px on touch screens). "Planning a project?" is a glass panel with the aqua disc of the site's calls to action. The send button is that disc |
| Planner | The assistant's lines are plain text; the question being asked is the one line in full ivory, 16px. The visitor's answers are the chat's sunken bubbles (still buttons that reopen the question). Recommendations keep their rule, now aqua. Options are 8px controls on the sunken surface, aqua when picked, in one column when the panel is under 18rem (the 320px phone) so no option wraps to four lines; "Other" and "Not sure" are dashed pills. Back, Skip and Start over are quiet pills; the progress line is aqua on the divider colour |
| Brief and sending | The brief is the planner's one glass panel, with a light 20px heading. "Write my brief", "Continue", "Send brief" and the fallback "Copy brief and message me" are the site's pill buttons; the name and reply fields use the shared field styles (14px labels, 8px fields, 13px errors). "Brief sent" has its tick in the success colour |
| Motion | The panel's and each question's entrance fade runs only without reduced motion (it ran always) |
| Legacy colour names | Removed, now that the panel no longer uses them: `card`, `raised`, `muted`, `secondary`, `chart-muted`, `accent*`, `signal*`, `success-foreground` and `.theme-ink`, from `globals.css`, and the `accent` button variant (no consumers). Their few other users moved to the role names with the same values: `StackMap`, `StatRail` and the two dashboard charts, the repository tiles' CSS, `Skeleton` and `Card` |
| Tests | The assistant's axe test now also checks an answer, a planner question and the brief with its form (it covered the empty chat only). The planner's answer loop is shared in `e2e/support.ts` (`answerUntilBrief`) |

### Verification

Local production build against the mock API, 2026-12-03, Chromium from Playwright 1.64.1.

| Check | Result |
| --- | --- |
| Lint, `tsc --noEmit` | Clean |
| Unit tests | 44 of 44 pass |
| e2e, full suite, desktop and Pixel 7 | **170 passed, 14 skipped, 0 failed** (after both commits). Before the colour-name commit, the specs that open the assistant (journeys, axe, home, work, case study, `/saas`): 108 passed, 6 skipped |
| axe (in the suite) | No serious or critical violations in the panel's four states: empty chat, an answer, a planner question, the brief with its form |
| Screenshots reviewed, 320, 375, 768, 1024, 1440px, every state (empty chat, an answer, a planner question, a multiple-choice question with picks, the brief, its form, "Brief sent") | No horizontal overflow; no console errors. Fixed after review: at 320px the two-column options wrapped to four lines (one column under an 18rem panel now) and "Have a project in mind? / Plan it in 2 minutes" wrapped on both sides (the prompt is hidden below 360px; the button says it alone) |
| Phones and the safe area | The panel is anchored between the header and the bottom edge (top and bottom), not sized by a height, so an iPhone's bottom inset can't push it under the header |
| Keyboard | Opening puts focus in the message box; Tab runs Close, the two modes, the suggestions, "Planning a project?", the message box and Send, and stays inside (test); choosing "Plan a project" focuses the first option. Every stop has the 2px aqua ring (checked on screenshots) |
| Reduced motion | Computed `animation-name` on the panel and the current question: `none` with reduced motion, `fade-in` (200ms) without |
| Colour names retired | Full-page screenshots of `/`, `/projects`, a case study, `/saas` and the signed-in dashboard at 1440 and 375px before and after: pixel-identical, apart from the run's own test email in the dashboard sidebar |
| The panel's code | Its lazily loaded chunk is 11.8 KB gzip (11.6 KB before; raw 35.3 KB, down from 35.7 KB). It still loads only when a visitor reaches for the assistant, never with the page |

**Lighthouse 13.6.0**, local HTTP/1.1, indicative only. Lighthouse loads pages without opening the panel; these confirm the stylesheet change cost nothing:

| Page, form factor | Performance | FCP | LCP | TBT | CLS | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/`, mobile (simulated throttling, median of 3) | 95 | 0.9 s | 2.8 s | 100 ms | 0 | 100 | 100 | 69 |
| `/`, desktop | 100 | 0.3 s | 0.7 s | 10 ms | 0 | 100 | 100 | 69 |
| `/projects`, mobile | 96 | 0.9 s | 2.7 s | 80 ms | 0 | 100 | 100 | 69 |

The same as step 2's baseline (home mobile 95, LCP 2.9 s): the hero image under Lighthouse's slow HTTP/1.1 model. SEO is only `is-crawlable`, the pre-launch `noindex`.

**Bytes** (gzip, home): HTML 14.2 KB, JavaScript 143.7 KB (unchanged), CSS 14.6 KB (15.0 KB before this step), fonts 23.9 KB.

**Dependency advisories:** `npm audit --omit=dev` finds 0 in both packages. GitHub shows 2 critical Dependabot alerts on `main` for `cross-spawn` 7.0.6, a development dependency of eslint (command injection on Windows when spawning batch files). This branch's lockfiles already have 7.1.2, so the alerts close when it merges.

### Open points

- Sections 1 to 12 of handover 8.7 are done. Next is 8.8, closing Phase 5: the SEO, accessibility and performance passes, `security-review`, `code-review` and `simplify` over the phase, the rewrite of `client/DESIGN-SYSTEM.md` (still marked out of date) and the launch checklist.
- CSS is 14.6 KB against the 14 KB budget, and the public pages' JavaScript 143.7 KB against 141 KB (recorded since step 2). Both are for the 8.8 performance pass.
- `Card`, `RevealWords` and `DashboardPoster` have no importers (they ship nothing); with `FeatureTrends`' unused `splitAt="poster"`, they are for the `simplify` pass.
- Not tested here: the panel with a real on-screen keyboard. Emulation has none, so how iOS and Android resize the view while typing needs a check on a phone (the Deploy Preview).

## Closing Phase 5, 8.8.1: the SEO pass

**Brief:** handover 8.8, step 1: titles, descriptions, canonical URLs, structured data, the sitemap and Open Graph images. Checked on a build set up as it will be at launch (`SITE_INDEXING=on`, `NEXT_PUBLIC_SITE_URL=https://www.biniyam.com`), and on the pre-launch build that runs until then.

### What was checked

A crawl of 29 URLs and 8 files, reading the raw HTML as a crawler that runs no scripts does: status, title, description, robots, canonical, Open Graph and X tags, icons, JSON-LD and headings. The URLs: every route, trailing-slash and upper-case variants, the draft and an unknown project, and the old site's paths. The files: `robots.txt`, the sitemap, `llms.txt`, the preview image and the icons.

Already right, unchanged:

- One title per page on the template "… | Biniyam Abera"; descriptions of 63 to 162 characters; one `h1` per page.
- A canonical URL and `og:url` on every public page, on `www.biniyam.com`; none on 404s and sign-in pages.
- `noindex` where it belongs: the SaaS sign-in pages `noindex, follow`, the admin sign-in `noindex, nofollow`, every 404 `noindex`.
- Trailing slashes 308 to the address without one; both dashboards 307 to their sign-in.
- The sitemap lists the five public pages and the published case studies, not the draft.
- JSON-LD: `Person` and `WebSite` on the home page, `CreativeWork` on each case study; valid JSON.
- The preview image (1200 × 630 PNG, with alt text) on every public page.

The old site (`www.biniyam.com`, on Vercel until launch): only its home page and `/favicon.svg` answer. `/resume.pdf`, which it links to, and every other path are already 404, and it has no `robots.txt` or sitemap. So the launch needs no redirects: the one page the old site has keeps its address.

### What changed

| Finding | Change |
| --- | --- |
| Every page's X card (`twitter:title`, `twitter:description`) was the home page's: the root layout set them | The layout sets only the card type. Next.js fills the X title, description and image from each page's own Open Graph fields |
| The browser tab, bookmarks and search results showed the Vercel triangle (the starter's `favicon.ico`); there was no SVG or Apple touch icon | The monogram, ivory on the obsidian ground: `app/icon.svg` (the `LogoMark` path), and rendered from it `favicon.ico` (16, 32 and 48px) and `apple-icon.png` (180px, square for iOS to round) |
| Before launch, `robots.txt` blocked every crawler. Google: a page blocked in `robots.txt` is never fetched, so its `noindex` is never seen, and its address can still be listed when another site links to it ([Block indexing with noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing)) | Crawlers may come in (the dashboards stay disallowed). Until launch every response, files included, sends `X-Robots-Tag: noindex, nofollow` (`next.config.ts`), and pages keep their `noindex` meta tag; `robots.txt` lists the sitemap only from launch. `SITE_INDEXING=on` turns all three over, as before. `docs/deploy.md` updated, with a check after the switch |
| The `/projects` description was 174 characters, more than a search result shows | 155: it ends at "…answers with its sources." (", plus case studies" dropped) |
| Tests | Each public page's X card matches its Open Graph title and description; the three icons are linked and served with their types; before launch, `robots.txt` allows crawling without a sitemap line and pages and files send `X-Robots-Tag`; without JavaScript, both kinds of 404 answer 404 with the "Page not found" title and `noindex` |

Considered and left as they are:

- **An unknown project address** (`/projects/<slug>` with no such project) answers 404 with the right title and `noindex`, but its HTML body is empty until JavaScript draws the not-found page. Next.js 16.4.6 renders a page's `notFound()` through its error shell (`<html id="__next_error__">`): a bare test page that only calls `notFound()` does the same, in the route group or outside it. Moving the lookup out of `generateMetadata` changed nothing and was reverted. `dynamicParams = false` would make it a static 404, but a case study published in the admin would then not appear until the next build. Search engines need only the status and `noindex`, which are in the HTML. The cost is a blank page for a reader without JavaScript on a mistyped case-study address.
- **`BreadcrumbList`** on case studies: the page has a back link, not a breadcrumb trail, and structured data should describe what the page shows.
- **`SoftwareApplication`** on `/saas`: Google's rich result for it needs ratings or reviews, which the product does not have.
- **`llms.txt`** keeps its relative links: they resolve against the file's own address, and absolute ones would point at the old site until launch.

### Verification

Local production builds against the mock API, 2026-12-03.

| Check | Result |
| --- | --- |
| Lint, `tsc --noEmit` | Clean |
| Unit tests | 44 of 44 pass |
| e2e, full suite, desktop and Pixel 7 (pre-launch build) | **178 passed, 14 skipped, 0 failed** |
| Launch-mode crawl | `robots.txt` ends with `Sitemap: https://www.biniyam.com/sitemap.xml`; no `X-Robots-Tag`; `twitter:title` equals `og:title` on `/`, `/projects`, a case study, `/saas`, `/privacy` and `/terms`; three icon links on each |
| Pre-launch build | `robots.txt` has `Allow: /` and no sitemap line; `X-Robots-Tag: noindex, nofollow` on `/`, `/projects`, `/llms.txt` and `/opengraph-image` (in the suite) |

**Lighthouse 13.6.0**, launch-mode build, mobile, one run each, local HTTP/1.1 (indicative only):

| Page | Performance | LCP | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- |
| `/` | 95 | 2.9 s | 100 | 100 | 100 |
| `/projects` | 98 | 2.1 s | 100 | 100 | 100 |
| A case study | 99 | 0.9 s | 100 | 100 | 100 |
| `/saas` | 100 | 0.9 s | 100 | 100 | 100 |
| `/privacy` | 99 | 0.9 s | 100 | 100 | 100 |
| `/terms` | 100 | 0.9 s | 100 | 100 | 100 |

SEO is 100 on each page. Earlier records show 69 only because the pre-launch build says `noindex`.

Not checked here: Google's Rich Results Test and Search Console, which need the live site. Adding the site to Search Console and submitting the sitemap are launch steps (`docs/deploy.md`).

### Open points

- Next: 8.8.2, the accessibility pass.
- The unknown-project page needs JavaScript to show its content (above). Revisit if a Next.js release renders `notFound()` from a page on the server.

## Closing Phase 5, 8.8.2: the accessibility pass

**Brief:** handover 8.8, step 2: WCAG 2.2 AA, tested in the browser, and no claim beyond what was tested.

### How it was tested

Local production build against the mock API, Chromium (Playwright 1.64.1), 2026-12-03.

**Views:** four of them.
- Desktop, 1440 × 900.
- 200% browser zoom (1280 × 900 at 200%, a 640 × 450 CSS-pixel viewport).
- A Pixel 7.
- 320 × 640, the narrowest phone (also what 1280px at 400% gives).

**Screens:** every public page and the 404, the seven sign-in pages, the SaaS dashboard and settings (signed in), the four admin pages (signed in), and the assistant (chat, an answer, the planner). 93 runs of a page in a view.

**Checks on each run:**
- axe-core: all WCAG 2.0–2.2 A and AA rules, every impact.
- A keyboard walk, Tab and Shift+Tab through every stop. Each stop needs a visible ring that no ancestor clips and that is not under the sticky header or another layer (sampled with `elementFromPoint`).
- The heading outline and the landmarks.
- Target sizes, and the size of the gaps between targets.
- `autocomplete` on form fields, and paste in password fields.
- Sideways scrolling.
- The text-spacing values of 1.4.12, then a 200% root font size. After each, any box that hides its overflow must still hold its text.
- Motion with reduced motion on, and anything still moving 6 s after load without it.

**Contrast:** axe cannot judge text over gradients, glows and images. For those (506 text nodes), the letters' own pixels are compared with the background under them, taken from two screenshots, one with the text and one without.

Fixes were checked with the same scripts, in screenshots at 320, 375 and 1440px, and with an audit of every button's height (63 buttons, unchanged at normal text settings).

### Results by criterion

| Criterion | Result | How it was checked |
| --- | --- | --- |
| 1.1.1 Non-text content | Pass | axe; images have alt text that says what they show; icons beside text are hidden from assistive tech; icon-only buttons have names |
| 1.3.1 Info and relationships | Pass after a fix | axe; one `h1` per page, no skipped heading levels. Fixed: admin inquiries |
| 1.3.2 Meaningful sequence, 2.4.3 Focus order | Pass | The keyboard walk follows the reading order on every screen |
| 1.3.4 Orientation | Pass | Nothing locks the orientation |
| 1.3.5 Identify input purpose | Pass | `autocomplete` on every field that asks for the visitor's own data (name, email, password) |
| 1.4.1 Use of colour | Pass | axe (`link-in-text-block`); change pills carry a triangle and words, not colour alone |
| 1.4.3 Contrast (minimum) | Pass after a fix | axe, and the pixel measurement: all 506 nodes at or above 4.5:1 (3:1 for large text) at the 2nd percentile of letter pixels. Fixed: the footer line at 320px |
| 1.4.4 Resize text | Pass after fixes | 200% browser zoom loses nothing. A 200% root font size (what a browser's text-size setting does) cut the `/projects` cards' buttons at desktop width and the tech chips' descenders; fixed |
| 1.4.5 Images of text | Pass | No text set as an image apart from the logo and the product screenshots |
| 1.4.10 Reflow | Pass after a fix | No sideways scrolling at 320 CSS px or at 200% zoom. Fixed: the `/projects` card at 320px |
| 1.4.11 Non-text contrast | Pass | Field borders 3.19–3.62:1; the aqua focus ring; the checkbox (seen in a screenshot); chart bars use the field-border colour. The 1.5:1 dividers only separate content, so the criterion does not cover them |
| 1.4.12 Text spacing | Pass after fixes | The criterion's values on every screen; now an e2e test (below) |
| 1.4.13 Content on hover or focus | Pass after a fix | The dashboard charts' readouts (below). The change pills' comparison is a browser `title` tooltip, which the criterion leaves to the browser, and is also in the screen-reader text |
| 2.1.1 Keyboard, 2.1.2 No keyboard trap | Pass | The walk reaches every control. The assistant panel closes with Escape and returns focus to its button (e2e). The charts read out by arrow keys |
| 2.2.2 Pause, stop, hide; 2.3.1 Three flashes | Pass | Nothing moves on its own 6 s after load; with reduced motion on, only fades run; nothing flashes |
| 2.4.1 Bypass blocks | Pass | "Skip to content" on every page; every page has a `main` landmark |
| 2.4.2 Page titled | Pass | One title per page (the SEO pass) |
| 2.4.4 Link purpose | Pass | No two links share a name but go to different places |
| 2.4.6 Headings and labels | Pass | Headings name their sections; every field has a visible label |
| 2.4.7 Focus visible | Pass after a fix | Fixed: the home page's project cards |
| 2.4.11 Focus not obscured (minimum) | Pass after a fix | Fixed: the sticky header and the assistant's scroll areas. The admin's long text areas are taller than the screen, so part of them is always off screen; their ring shows where they are |
| 2.5.3 Label in name | Pass | Reviewed: hidden text is added after a visible label, never in its place ("Delete the inquiry from …", "Edit …") |
| 2.5.7 Dragging movements | Pass | Nothing needs dragging |
| 2.5.8 Target size (minimum) | Pass | Every target is 24px or more, or has the spacing the exception asks for. The smaller ones are links inside sentences (exempt) and the admin's 20px checkbox, with clear space around it |
| 3.1.1 Language of page | Pass | `lang="en"` on every page |
| 3.2.3 Consistent navigation, 3.2.4 Consistent identification | Pass | The same header and footer, in the same order, on every public page |
| 3.2.6 Consistent help | Pass | "Talk to my AI" and the footer's contact links come in the same order on every public page |
| 3.3.1 Error identification, 3.3.3 Error suggestion | Pass | Errors are in words, say what to fix, and are announced (`role="alert"`) |
| 3.3.2 Labels or instructions | Pass | axe, and a visible label on every field |
| 3.3.7 Redundant entry | Pass | The planner keeps every answer and lets you change it; the brief form asks only for a name and a way to reply, which nothing asks for earlier |
| 3.3.8 Accessible authentication (minimum) | Pass | Paste works in every password field; `autocomplete` lets password managers fill them; no puzzle or CAPTCHA |
| 4.1.2 Name, role, value | Pass | axe; the dialog, tabs and charts carry names and roles |
| 4.1.3 Status messages | Pass | The assistant's log and the charts' readouts are live regions; form errors are alerts |

### What changed

| Finding | Change |
| --- | --- |
| Home project cards: the keyboard ring was drawn outside the card, and the card clips what is outside it, so no ring showed (2.4.7) | The ring is drawn just inside the card's edge |
| The sticky header could cover a focused element; in the planner and chat, the ring of a focused option at the bottom of the scroll area was cut (2.4.11) | Scrolling to a focused element leaves it clear of the header and its ring clear of the bottom edge (`scroll-padding` on the page and the assistant's scroll areas) |
| Admin inquiries: the sender was not a heading, and the brief's headings were `h4` straight under the page's `h1` (1.3.1) | The sender is an `h2`, the brief's headings are `h3` under it; the planner keeps `h4` |
| The footer's "Let’s turn your vision into reality." fell just under 4.5:1 over the glow at 320px (1.4.3) | 90% ivory instead of 80% |
| `/projects` at 320px: the card's grid column grew to the button's width, so the card cut off the button and its ring (1.4.10) | One column that cannot outgrow the card, phone padding of 20px, and the button's side padding from the `md` size |
| Text cut off under the 1.4.12 spacing, or at a 200% text size (1.4.4): <br>• the dashboard demo's repository names and descriptions, activity rows and stat details; <br>• email addresses in the dashboard, its sidebar and the admin; <br>• the account name; <br>• the inquiry sender's name; <br>• the admin's project titles and addresses; <br>• the sidebar's "Creator Dashboard"; <br>• the tech chips; <br>• buttons in narrow cards | Text wraps instead of being cut. A row is still cut to one line where it links to the full item, which W3C allows. Buttons keep their height while the label fits on one line; with wide spacing or large text, the label wraps and the button grows (`buttonClasses`) |
| A chart readout could run past the chart's edge (cut by the demo's frame under wide text spacing) | Its width is capped at half the plot, measured from the chart itself (container units), not from the screen |
| Chart readouts on hover: they cover the chart's heading, yet the pointer could not move onto one without it closing, and nothing closed one without moving the pointer (1.4.13) | A shown readout holds the pointer, with a bridge over the gap to its point. Escape hides it without moving the pointer, and it shows again on the next point. Hidden readouts no longer catch the pointer (`visibility`, not only opacity) |
| Tests | e2e: <br>• the 1.4.12 spacing on ten screens, at 320 and 1440px, with no text cut and no sideways scrolling; <br>• the inquiry heading levels; <br>• a hovered chart readout that stays under the pointer and closes with Escape. <br>The spacing and hover tests fail on the code before these fixes |

### Verification

| Check | Result |
| --- | --- |
| Lint, `tsc --noEmit` | Clean |
| Unit tests | 44 of 44 pass |
| e2e, full suite, desktop and Pixel 7 | **180 passed, 16 skipped, 0 failed** (the skips are tests that apply to one browser only) |
| Audit after the fixes | axe: 0 violations of any impact on 93 runs. No sideways scrolling. No text cut under the spacing or at 200% text size, except the wordmark's surname, which is hidden on purpose below 380px and stays in the logo link's name. Contrast: 506 of 506 nodes pass |

### Not tested

- **Screen readers.** No screen reader was used (VoiceOver, NVDA or TalkBack). Names, roles and live regions were checked in the DOM and with axe, not listened to.
- **Real devices.** No real phone or tablet. Touch was Chromium's Pixel 7 emulation; how an on-screen keyboard resizes the assistant was not seen.
- **Other browsers and modes.** Chromium only: no Safari or Firefox, and no Firefox text-only zoom (the 200% root font size stands in for it). Windows high-contrast mode (forced colours) was not tested.
- **The subscribed dashboard.** It can't be reached with the mock API (accounts are never subscribed). It uses the same components as the demo, which was tested.
- **Scope of the claim.** This is an audit by tools and scripted browser checks, not by people who use assistive technology. It shows these criteria passed these tests; it is not a claim that the site conforms to WCAG 2.2 AA.

### Open points

- Next: 8.8.3, performance.
- Before launch, a short pass with VoiceOver on an iPhone and NVDA on Windows would cover what the scripts can't.

## Closing Phase 5, 8.8.3: the performance pass

**Brief:** handover 8.8, step 3: mobile and desktop Lighthouse 95+ under a recorded setup, and Core Web Vitals within their "good" thresholds.

### How it was measured

2026-12-03, on a local production build set up for launch (`SITE_INDEXING=on`, `NEXT_PUBLIC_SITE_URL=https://www.biniyam.com`), against the mock API.

- **Why local:** this branch has no deploy. A Netlify Deploy Preview needs a pull request, and the staging address still runs `main`. The build sits behind a local HTTP/2 front (Node's `http2`, a self-signed certificate) because Netlify serves HTTP/2. Over HTTP/1.1, Lighthouse's simulation queues the hero image behind the scripts, which is the 2.9 s in the SEO pass.
- **Lighthouse:** 13.6.0 in Chrome for Testing 158, with the setup in `phase-5-environment.md`. Mobile uses the defaults (simulated 150 ms RTT, 1.6 Mbit/s, CPU slowed 4×); desktop uses `--preset=desktop`. Three runs per page and form factor, reporting the median. The image optimiser's cache was warmed first: it resizes on the first request, and a cold first run scored 94.
- **Pages:** the five public pages, a case study, and the two sign-in pages. The sign-in pages are not indexed, so their SEO score is the deliberate `noindex`.
- **Interaction latency** (what INP is made of): Event Timing in Chromium (Playwright) for 12 interactions: the menu; opening the assistant, typing, sending, switching to the planner, answering, closing; "Try the assistant"; a chart's arrow keys; typing in the login form; the footer's button on a case study. Run on a Pixel 7 profile with the CPU slowed 4×, and on desktop.
- **Bytes:** gzip size of each page's HTML, scripts, render-blocking stylesheets and fonts, loaded in Chromium.
- **Two machines.** The session's container was replaced partway through. The baseline ran on the first machine and the result on the second. Their benchmark indexes overlap (1,384–2,195 and 867–1,803), but the second has a slower main thread: the same old build scored lower there. So the before-and-after comparison below comes from the second machine only: the old build and this pass's build were served side by side, with runs alternating between them.

### What changed

| Finding | Change |
| --- | --- |
| `next/image` is a client component, so every page shipped it and hydrated it just to show still images (the step 1 note: +3.6 KB, which put the public pages over the 141 KB budget) | `StaticImage` (`components/ui/StaticImage.tsx`) renders `getImageProps` on the server: the same `srcset`, sizes and formats, and no client code. All seven users moved to it. The hero and the first `/projects` screenshot use `loading="eager"` and `fetchPriority="high"` (the Next.js docs prefer these to `preload`); React still adds the preload `<link>` to the head |
| The dashboard's charts, cards, sidebar and repository tiles, and the `/saas` steps, were in the global stylesheet that every page loads | `components/saas/dashboard.css`, imported by the dashboard's components and routes and by `/saas` |
| The project maps, the case-study cards and a case study's long-form text were in the global stylesheet | `components/work/work.css`, imported by `StackMap`, `ProjectShowcase` and the case-study page |
| `/projects` and the case studies regenerate on the server (every minute) and read `SITE_INDEXING` again. A server without the setting would turn them back to `noindex` a minute after launch. Found because a local server started without it served `/projects` with `noindex` (SEO 69) | `docs/deploy.md`: set it in all scopes (Netlify's default; the Free plan can't narrow scopes), and after the launch switch, reload `/projects` a minute later and check for `noindex`. The comment in `lib/indexing.ts` says the same |

On client-side navigation, Next.js loads a route's stylesheet before showing the route. A link prefetch preloads it. The styles were checked after going from the home page to `/projects`, and on `/saas`, the dashboard and settings (signed in).

### Results

**Bytes per page** (gzip; budgets in `phase-5-design-system.md` section 9):

| Page | HTML | JavaScript (budget 141 KB) | CSS (budget 14 KB) | Fonts (budget 35 KB) |
| --- | --- | --- | --- | --- |
| Home | 14.3 → 13.9 KB | 143.7 → **138.5** KB | 14.7 → **13.4** KB | 23.9 KB |
| `/projects` | 17.2 → 17.0 KB | 144.5 → **139.3** KB | 14.7 → 14.3 KB (13.4 + 0.9) | 23.9 KB |
| A case study | 13.2 → 13.0 KB | 143.7 → **138.5** KB | 14.7 → 14.3 KB (13.4 + 0.9) | 23.9 KB |
| `/saas` | 21.4 KB | 159.4 → 149.4 KB | 14.7 → 14.3 KB (13.4 + 0.9) | 23.9 KB |
| `/saas/login` | 7.0 → 6.8 KB | 162.5 → 152.5 KB | 14.7 → **13.4** KB | 23.9 KB |
| `/privacy`, `/terms` | 9.3, 8.2 → 9.1, 8.0 KB | 143.7 → **138.5** KB | 14.7 → **13.4** KB | 23.9 KB |

- **JavaScript:** every public page is now under its budget.
- **CSS:** under budget on the home page, the legal pages and the sign-in pages. `/projects`, the case studies and `/saas` are 0.3 KB over, because each loads a 0.9 KB stylesheet of its own. Most of the rest of the global stylesheet is Tailwind's one utility sheet for the whole site (9.2 KB): splitting it per area would mean separate Tailwind builds, which is not worth the risk for 0.3 KB.
- **Not counted:** a prefetched link also preloads its route's stylesheet, at low priority after the page has loaded.
- **Over budget, as recorded in steps 7 to 9:** `/saas` and the sign-in pages (the forms' and the dashboard's client code).

**Lighthouse, same machine, old build against this pass** (mobile, alternating runs, median of 3):

| Page | Performance | TBT | LCP |
| --- | --- | --- | --- |
| Home | 95 (98, 94, 95) → 93 (93, 94, 93) | 230 → 280 ms | 2.0 → 2.1 s |
| `/projects` | 94 (97, 91, 94) → 96 (96, 97, 95) | 260 → 200 ms | 2.1 → 2.0 s |
| A case study | 98 (98, 95, 98) → 99 (99, 99, 97) | 180 → 130 ms | 0.9 s |
| `/saas` | 96 (92, 97, 96) → 96 (99, 96, 93) | 230 → 230 ms | 0.9 s |
| `/privacy` | 95 (95, 95, 97) → 99 (100, 99, 99) | 250 → 130 ms | 0.9 s |

**This pass's build, all pages** (second machine, median of 3):

| Page | Mobile performance | LCP | TBT | CLS | Desktop performance |
| --- | --- | --- | --- | --- | --- |
| Home | 94 (90, 94, 97) | 2.1 s | 250 ms | 0 | 100 |
| `/projects` | 93 (95, 92, 93) | 2.2 s | 280 ms | 0 | 100 |
| A case study | 97 (97, 97, 99) | 0.9 s | 200 ms | 0 | 100 |
| `/saas` | 95 (97, 95, 88) | 0.9 s | 250 ms | 0 | 100 |
| `/saas/login` | 97 (96, 97, 99) | 0.9 s | 190 ms | 0 | 100 |
| `/saas/signup` | 99 (100, 98, 99) | 0.9 s | 120 ms | 0 | 100 |
| `/privacy` | 99 | 0.9 s | 120 ms | 0 | 100 |
| `/terms` | 97 (97, 97, 99) | 0.9 s | 180 ms | 0 | 100 |

Accessibility and best practices are 100 on every run. SEO is 100 on the public pages; the sign-in pages show 63 or 66 because of their deliberate `noindex`.

On the first machine, the old build scored 96–100 on mobile on every page (home 99, `/projects` 98, case study 97, `/saas` 98). Desktop was 100 on every page, on both machines, in every run.

**What sets the mobile score.** At these values, total blocking time is the only metric that costs points: FCP is 0.9–1.0 s and CLS is 0. LCP at 2.0–2.2 s costs about one point.

- Almost all of the blocking time is one start-up task. In the trace it is 65–80 ms of real CPU: the Turbopack runtime evaluating every module of React, the Next.js router and the page's client components in one go. Next.js then starts hydration in a transition, which React splits into short slices.
- That task is the same size on `/privacy` (131 elements) as on the home page (227). It is the framework's fixed cost, not the page's.
- Lighthouse multiplies it by 4. At 65–80 ms, that gives a TBT of 200–300 ms, and a mobile score of 93 to 99 depending on the run and the machine.

Measured directly in Chromium at 4× CPU over four home-page loads, this pass's build runs less script than the old one: 470 ms against 575 ms of script time, and 216 ms against 279 ms of blocking time.

Lighthouse's simulation scores the home page slightly lower even so. In the new build the large framework chunk arrives last, so its work joins the start-up task. In the old build, part of that work ran in a task of its own.

**Interaction latency** (worst interaction, Event Timing):

| | Mobile, CPU 4× | Desktop |
| --- | --- | --- |
| Old build, first machine | 72 ms (opening the menu) | 48 ms |
| This pass, second machine | 96 ms (opening the assistant from a case study's footer: 77 ms of it waiting for the main thread) | 48 ms |

Every interaction is well under INP's 200 ms "good" threshold.

**Core Web Vitals, in the lab:**

- LCP 0.9–2.2 s against a "good" threshold of 2.5 s.
- CLS 0 on every page, against 0.1.
- Interaction latency 96 ms at worst, against 200 ms for INP.

These are lab values. Field values (real visitors at the 75th percentile) only exist once the site has traffic.

### Verification

| Check | Result |
| --- | --- |
| Lint, `tsc --noEmit` | Clean |
| Unit tests | 44 of 44 pass |
| e2e, full suite, desktop and Pixel 7 | **180 passed, 16 skipped, 0 failed**, including the chart readout's hover and Escape test, which depends on the moved styles |
| Moved styles | Computed styles checked in Chromium on `/saas` (steps, charts, repository tiles), `/saas/dashboard` and settings (signed in; sidebar, cards), `/projects` and a case study at 1440 and 375px, and after client-side navigation from home to `/projects`; screenshots compared |
| Rendered images | The hero `<img>` has `loading="eager"`, `fetchpriority="high"`, the same `srcset` and `sizes`, and a preload `<link>` in the head |

### Not measured

- **The live CDN.** Netlify's network, compression and caching were not part of this; a local front stood in. Lighthouse simulates the network, so the scores should carry over, but they need checking on a Deploy Preview or after launch.
- **Netlify's badge script.** `/.netlify/scripts/hud` cost about 130 ms of main thread at 4× CPU on the staging site (`phase-5-environment.md`), which would add to blocking time. It is handover section 7, item 5, for the user.
- **Field data.** There is none before launch. After launch, Search Console's Core Web Vitals report and PageSpeed Insights' field section show it once there are enough visits.
- **Lighthouse on this container.** Results vary with the machine: the same build scored 93 to 99 on home on two machines here. Compare medians of alternating runs, as above, not single runs.

### Open points

- **Mobile 95+ is not met on every run.** On the second machine, home (93–94) and `/projects` (93 in the batch, 96 in the alternating runs) fall below it. The cause is the framework's start-up task (above), which no page-level change removes; dropping it would mean leaving Next.js and React, which the gain does not justify. Re-measure on the deployed site.
- Next: 8.8.4, the reviews.

## Closing Phase 5, 8.8.4: the reviews

**Brief:** handover 8.8, step 4: run `security-review`, `code-review` and `simplify` over Phase 5 and fix what they find; rewrite `client/DESIGN-SYSTEM.md`; remove the unused `Card`, `RevealWords` and `DashboardPoster`.

**Scope:** `origin/main...rebuild/phase-5-handover` (151 files), 2026-12-03.

### Security review

No findings. Checked: the new and changed client code for injection and unsafe HTML (only `JsonLd` uses `dangerouslySetInnerHTML`, with its input escaped), links opened in new tabs (`noopener noreferrer`), the assistant and planner inputs (rendered as text; the brief as parsed elements, never HTML), the session cookies (`saas_token` SameSite=Lax, `admin_token` Strict, both HttpOnly, unchanged), the server-side session checks in the dashboard and admin layouts (unchanged), the security headers and CSP (unchanged; `X-Robots-Tag` added before launch), and that no secret or private value reaches client code or the repository.

- **Remaining risk, older than Phase 5:** the CSP allows `'unsafe-inline'` scripts and styles (Next.js's inline runtime). A nonce-based CSP would make every page dynamic; that trade-off is left for after launch.
- **Dependencies:** `npm audit` finds 0 vulnerabilities in `client/` and `server/` (all and production only). GitHub reports two critical alerts on `main` for `cross-spawn` 7.0.6 (command injection on Windows, a build-time dependency). This branch already has 7.1.2 in both lockfiles, so they close when it merges.

### Code review

Four findings, all minor; all fixed:

| Finding | Fix |
| --- | --- |
| Comments still described the home page's dashboard poster, which nothing renders | `DashboardPoster` removed; the charts' poster-only options and comments with it |
| `Badge`'s aqua variant was still named `signal`, a retired colour role | Renamed `primary`; three callers |
| The home cards numbered with the string `0` + index (a tenth would read `010`) | `padStart`, as the work cards do; the work page's list too |
| Legal section ids came from the heading alone, so a heading such as "Contact" would take the footer's `#contact` | Prefixed: `/privacy#section-cookies-and-local-storage`. The site is not launched, so no published link changes |

### Simplify

Four reviews (reuse, simplification, efficiency, altitude). Applied, with no change on screen:

- **Removed:** `Card`, `RevealWords`, `DashboardPoster`; the drawing classes (`.plate`, `.d-*`) and `emph` left by the removed illustrations; the unused `ivory`, `deep` (as a utility; the grounds still use `--deep`), card-shadow, in-out easing and two radius tokens; `PreviewWindow`'s `inert` prop; a QA selector for a radius the chat no longer uses.
- **One instead of several:** one skip link in the root layout (it was copied into three layouts, and the sign-in screens and 404 had none); one `slugify` (`lib/slug.ts`); one `under-header` utility for the five page headers drawn under the sticky header; field controls without an outer margin, so the planner no longer strips it with a string replace; the theme's `ease-out`, `wrap-anywhere`, `max-w-lg` and `size-4.5` instead of bracketed values that spelled the same thing.
- **Props with one value became constants:** the charts' `Frame` (they import `ChartFrame`) and height, the work cards' heading level.
- **Efficiency:** a chart listens for Escape only while the pointer is over it (it listened on every key press on the page, once per chart). The capabilities strip asks for the hero sculpture with the hero's `sizes`, so the browser reuses the hero's file: one request at 1440 and 1024px, checked in Chromium.
- `TechLogo` moved to `components/work`, beside its only users.

**Skipped, with the reason:**

| Suggestion | Why not |
| --- | --- |
| Drop the header's backdrop blur | It is the design (the hero's light runs behind the header); one 64px bar, and the measured interaction latency is at most 96 ms |
| Bake the footer image's opacity, saturation and fade into the file | Changes an asset for a static, one-off layer; no measured cost |
| A shared wordmark component, the header pill as `buttonClasses`, `text-sm` for `text-[0.875rem]` | Each copy differs (the header shortens the name; the pill's sizes differ from the button sizes), and `text-sm` brings its own line height: not the same values |
| The planner's `Field` as `Input`, its buttons as `Button`, the chat box on the shared field styles | The planner moves focus and announces errors in its own way; changing its parts needs its own tested change |
| `SectionEyebrow` for three unnumbered eyebrows; an arrow-link helper | Two or three short copies of a utility class; a shared component would sit in `components/home` and be imported by the SaaS screens |

### Design system document

`client/DESIGN-SYSTEM.md` is rewritten for this identity: the colour roles and why there is one accent, the type scale, space and grounds, glass and when not to blur, actions with the assistant first, motion, imagery, components, the accessibility rules every component keeps, the case-study format, and the performance rules and budgets. It is the maintained reference; `phase-5-design-system.md` stays as the Phase 5 record.

### Verification

- `npm run lint`, `npx tsc --noEmit`: clean. Unit tests: 44 passed. `next build`: passes; the built CSS has the new utilities and none of the deleted rules.
- e2e (Playwright, desktop and phone projects): **180 passed, 16 skipped, 0 failed**, including axe on every page, the skip link, the WCAG 1.4.12 text-spacing check, the chart readouts (keyboard and Escape) and the legal deep link.

## Closing Phase 5, 8.8.5: the launch handover

**Brief:** handover 8.8, step 5: give the user the launch checklist from `docs/deploy.md` and the leftovers from handover section 7. The launch is the user's decision.

**State on 2026-12-03:** `rebuild/phase-5-handover` contains `main` and is 63 commits ahead; no pull request is open. `new.biniyam.com` still serves `main` (the Phase 4 design) and the API answers `"database":"connected"`.

### New finding: Netlify's badge covers the assistant's send button

On `new.biniyam.com`, Netlify injects its "Powered by Netlify" badge as a 201×64px frame fixed to the bottom right, at `z-index` 2147483645 (measured in Chromium at 1440×900 and on an iPhone 13 profile). The redesigned assistant panel opens in that corner: from 640px it is 26rem wide, 24px from the right and bottom edges, and on phones it runs to 12px above the bottom. The badge would sit over the panel's message box and send button, and over the footer's Terms and Admin links at the end of a page. The badge script also costs about 130 ms of main thread at 4× CPU (`phase-5-environment.md`). Turning the badge off is a Netlify setting only the user can change; if the Free plan locks it on, the panel and footer move clear of it before launch. Added to `docs/deploy.md`, step 4.7.

### Launch checklist

In order. Each step says who does it.

1. **Netlify badge.** Done: the setting is locked on, so the site now keeps the corner clear (below, "The badge is locked").
2. **Merge (user, with Claude).** The user asks for the pull request from `rebuild/phase-5-handover` to `main`; CI runs every check; the user reviews and merges. Netlify deploys the new site to `new.biniyam.com`; Render redeploys (the server's lockfile changed: `cross-spawn` 7.1.2).
3. **Check the deployed site before the domain moves.**
   - Claude: Lighthouse mobile and desktop on the real host (the local runs needed an HTTP/2 proxy; the host has HTTP/2), headers (`X-Robots-Tag`, CSP), `robots.txt` without a sitemap line, the badge covering nothing (panel open, page ends), the rate-limit count (`docs/deploy.md` step 7.3).
   - User, on a phone: open the assistant, type a question and send it (the on-screen keyboard was not testable in emulation); plan a project to the brief. In a browser with an inbox: sign up, confirm the email, log in, Stripe test checkout, Manage billing, cancel, delete the account; password reset. Optional and recommended: a short pass with VoiceOver (iPhone) or NVDA (Windows).
4. **Before live payments (user).** Finish the terms and privacy drafts: refunds, governing law, and where privacy requests go (an email address instead of LinkedIn). Then `docs/deploy.md`, "Launch":
   - 0. Move the domain: `CLIENT_ORIGIN` to `https://www.biniyam.com` on Render; `www.biniyam.com` as Netlify's primary domain; Namecheap `ALIAS @` to `apex-loadbalancer.netlify.com` and `CNAME www` to `portfolio-dser.netlify.app`; remove `biniyam.com` from Vercel; afterwards remove `new.biniyam.com`.
   - 1. Stripe live keys, live price, webhook and portal settings. *(Superseded 2026-12-04: Stripe stays in test mode, no real payments; see the last section.)*
   - 2. `SITE_INDEXING=on` in Netlify (all scopes), redeploy; `robots.txt` ends with the `Sitemap:` line, pages send no `X-Robots-Tag`, and `/projects` reloaded a minute later still has no `noindex`.
   - 3. Search Console: add the site and submit the sitemap.
   - 4. and 5. Paid options (always-on API, backups): the user's choice, not needed to launch.

### Leftovers (handover section 7)

| # | Item | Status | Who |
| --- | --- | --- | --- |
| 1 | `GITHUB_API_TOKEN` on Render | Open. Without it the dashboard's GitHub numbers share GitHub's 60 requests an hour | User: a GitHub token with no scopes, in Render's Environment |
| 2 | Admin password reset | Not built; the proposal is in the handover (finding 29). Recovery today: a new bcrypt hash in Render's `ADMIN_PASSWORD_HASH` | User decision: build it or not. Not needed to launch |
| 3 | No published projects | The site works without them: the work page shows the live products and hides the case-study section; case studies were checked with fixtures | User: publish in the admin when ready |
| 4 | Privacy and terms | Finished 2026-12-04 (last section) for a dashboard that takes no real payment: test mode, cancelling, liability, governing law and the privacy contact. The contact address comes from `NEXT_PUBLIC_CONTACT_EMAIL` | User: set `NEXT_PUBLIC_CONTACT_EMAIL` in Netlify; a lawyer's review is advised |
| 5 | Netlify badge | Locked on; the site keeps the corner clear (below) | Done |
| 6 | Knowledge-base wording | Optional re-seed (`npm run seed:kb` from `server/`, `docs/deploy.md` step 7.2) | User |
| 7 | Gemini model order | Provisional order kept (Flash-Lite first) | User, optional: a Gemini key through the session's secure form |
| 8 | Fallback model health warning | Watch; did not recur | Nobody unless it recurs |
| 9 | QA suite `e2e/qa/saas.qa.ts` assumes sign-up signs in | Still open; the suite is not part of CI and needs a database | Claude, when the QA suite next runs |
| 10 | Launch | The checklist above | User |
| 11 | `cross-spawn` alerts | Fixed on this branch (7.1.2 in both lockfiles); the alerts close when it merges | Done |
| 12 | `YOUTUBE_API_KEY` on Render | Open. Not set on the live API, so a dashboard that adds a YouTube channel shows "YouTube didn't respond" (seen 2026-12-04 with a demo account) | User: a YouTube Data API v3 key, in Render's Environment (`docs/deploy.md`, "Launch", step 1) |
| 13 | Stripe product name | The sandbox's product is "Brand Monitor Pro sandbox" with a "Pro Plan" price and a description of features the dashboard doesn't have; Checkout and the customer portal show them | User, in the Stripe sandbox (`docs/deploy.md`, "Launch", step 1) |
| 14 | Test-mode subscribers at the switch to live keys | Moot: Stripe stays in test mode (owner's decision, 2026-12-04) | Nobody |

**From Phase 5:** the footer's Email link appears once `NEXT_PUBLIC_CONTACT_EMAIL` is set in Netlify (optional); an unknown project's 404 page needs JavaScript to show its content (Next.js behaviour, revisit on a later release); the CSP allows inline scripts (older than Phase 5, for after launch); the JavaScript budget is not met on `/saas`, the sign-in screens and the dashboard (the framework's own share), and mobile Lighthouse 95+ is not met on every run for the home page and `/projects` (re-measured on the host in step 3).

### The badge is locked

**Brief (user, 2026-12-03):** the badge setting is locked on the Free plan; move the assistant panel and the footer clear of it.

**Measured again on `new.biniyam.com`:** the frame `#nl-badge-frame` is 201×64px at `right: 0; bottom: 0`, `position: fixed`, `z-index` 2147483645, and takes the pointer over its whole box (also where it looks empty around the pill). It doesn't grow on hover. Same box at 390, 768 and 1440px.

**First, a test that finds what it covers.** `client/e2e/badge.spec.ts` adds a stand-in of the same size and place, then at 320×640, 390×664, 768×1024 and 1440×900 scrolls 14 screens to their end (public pages, 404, sign-in, the Creator Dashboard and settings, the admin) and opens the assistant (chat, an answer, the planner's brief), and lists every control or visible text under it. Before the change it found more than the footer:

| Where | Covered |
| --- | --- |
| Footer, every public page and the 404 (320, 390, 1440px) | Privacy, Terms, Admin |
| Assistant panel (all four widths) | the message box and send button; the brief's "Start over" |
| Creator Dashboard, locked, on phones | the demo's last line |
| Settings, on phones | "Delete my account" |
| Admin projects and inquiries, on phones | a project's Edit link; "Brief and answers" |

**The change: one token, `--badge-h` (64px), and each frame keeps its own spacing above it** rather than below it, so nothing changes shape and `--badge-h: 0` returns everything to how it was.

- **Assistant panel:** phones, from under the header to 12px above the badge (it was 12px above the screen's edge); from 640px, 24px above the badge, as it is 24px from the right edge, and its height drops by the same 64px (still up to 36rem; 576px at 1440×900).
- **Footer bar:** its 32px bottom padding now sits above the badge, so the bar is 64px taller and the badge sits in it.
- **Creator Dashboard frame** (all its pages, the live dashboard too, which the fixture API can't show), **admin** and **sign-in pages** (below 1024px; from 1024px the form is centred, away from the corner): the same.
- **Not changed:** the phone menu is a native popover in the top layer, above the badge, so it isn't covered. Putting the panel in the top layer too would cover the badge instead, which the plan keeps on, so the panel moves.

**Checked:** after the change the badge test passes at all four widths (8 tests). Lint, types, 44 unit tests, build, and the full e2e suite on both projects: 188 passed, 24 skipped (tests that set their own sizes run on the desktop project only). Compiled CSS checked for the new `calc()` values. Screenshots at 390 and 1440px with a stand-in badge: the panel's message box and the footer's legal line sit clear above it.

## After Phase 5: the 2026-12-04 audit and fixes

**Brief (user, 2026-12-04):** remove development footprints; add show/hide toggles to every password field; fix the About and Contact links' marking and make the navigation consistent; fix calls to action and touch on tablets; find and fix any other significant usability, responsiveness, accessibility, security or performance issue. No redesign, no architecture change.

### Findings and fixes

| Area | Found | Fix |
| --- | --- | --- |
| Footprints | The public footer linked to the admin sign-in on every page. A case study without a write-up said "Full write-up coming soon." The redesign brief sat at the repository root. | Footer link removed (`/login` unchanged, noindex). The case study shows its summary and the planner. Brief moved to `docs/rebuild/phase-5-handover.md`; references updated. No Claude or AI-tool reference is served by the site. At the user's request, `CLAUDE.md`, `client/CLAUDE.md`, `client/AGENTS.md` and `.claude/` (settings and the `ui-ux-pro-max` skill) were then removed from the repository and are ignored by git; they remain in its history. |
| Passwords | Six password fields, none could be shown. | `PasswordInput` (`components/ui`): an eye toggle (48px, `aria-pressed`, `aria-controls`, named "Show password"); spell check, autocorrect and capitalisation off while shown; hidden again on submit. Used by sign-up, log-in, email confirmation, new password, account deletion and the admin sign-in. |
| Navigation | Only page links were ever marked: About and Contact point to sections, so they never were, and Work kept its line on `/projects` while the contact section was on screen. | One link marked at a time: the section in view (`aria-current="location"`), or else the page (`aria-current="page"`). A section counts while it spans a line 35% down the window; at the page's end the last section showing counts. Same in the phone menu. |
| Tablets | No overlay blocked any control (hit-tested every control on five tablet profiles). Three causes made taps feel dead: no press state anywhere (`hover:` needs a hovering pointer, so touch showed no change); the pill's and links' raw `:hover` CSS stayed lit after a tap; the assistant's code loaded only on the tap and Suspense held the reveal, 0.4 to 0.9 s of nothing on a throttled tablet. Chart readouts needed a hover. | `:active` steps on buttons, the pill, links, the header's AI button and cards; raw `:hover` only under `(hover: hover)`. The assistant opens at once: the panel if its code is in (now also fetched on press), else a shell in its frame ("Opening the assistant…", focus inside, close works), replaced by the panel without a second entrance; a failed load says so and offers "Try again", and the next opening retries. A tap on a chart point shows its readout. The `/saas` caption says "Hover or tap the charts." |

### Measured

- Throttled tablets (150 ms latency, 200 KB/s, 4× CPU; iPad Mini portrait and landscape, iPad Pro 11, Galaxy Tab S4 portrait and landscape): every opening button shows a dialog 150 to 330 ms after the tap; the panel is ready, message box focused, at about 450 ms. Every CTA and nav link on `/`, `/projects` and `/saas` does what it says.
- Sideways scrolling and controls under 24px: none on 11 pages at 320, 375, 600, 768, 820, 1024, 1180, 1366 and 1440px (the skip link is 1px until focused, by design).
- JavaScript (gzip, all scripts before interaction, same local build method for both): home 138.8 → 140.7 KB, `/projects` 139.6 → 141.5, a case study 138.8 → 140.7, `/saas` 149.7 → 153.0. The shell and the section marking cost about 1.9 KB; `/projects` is 0.5 KB over the 141 KB budget. lucide's icon component is a client module (`"use client"` in lucide-react 1.31), so server-rendered icons bring 0.4 KB of it to every page; not worth a change.
- `npm audit --omit=dev`: 0 in both packages.

### Verification

Lint, types, 44 unit tests, build; full e2e on both projects on the final build: 217 passed, 33 skipped (tests with their own sizes run on the desktop project only). New specs: `password.spec.ts` (each public field, by touch on the phone, hidden on submit, keyboard), `nav.spec.ts` (marking on scroll and across pages, desktop and phone), `tablet.spec.ts` (iPad Mini and Galaxy Tab S4: dialog within a second, focus inside, no stuck hover, cards, chart tap) and a load-failure test in `home.spec.ts`; the account-deletion journey toggles its field. axe (WCAG 2.2 AA) on the failure shell and the log-in form: no violations. Screenshots at 1440px, iPad Mini and Pixel 7 checked by eye.

**Not tested:** real iOS Safari and Android Chrome on hardware (emulated Chromium profiles only; WebKit is not installed). iOS applies `:active` only when a touch listener is on the element or an ancestor; React's root listener covers it, unverified on a device.

## After the merge: launch checks on the live site (2026-12-04)

**Brief (user):** after the merge, run the launch checks on the live site. These are the checks the launch checklist gives Claude (step 3 above), run once `new.biniyam.com` served the merged build (pull request 39, merge commit `d8c7463`), plus a live pass over the 2026-12-04 fixes. Everything ran from this container against `new.biniyam.com` and `api.biniyam.com`; nothing was submitted, and no account or data was changed.

### Passed

- **API:** `/health` answers `{"status":"ok","database":"connected"}`.
- **Rate limit, not too high:** requests with a forged `X-Forwarded-For` (a new `198.18.0.N` each time) keep counting down `RateLimit-Remaining`, so a visitor cannot reset their count with the header (`TRUST_PROXY=3` holds).
- **Status codes:** 200 on `/`, `/projects`, `/saas`, `/login`; 404 on an unmatched URL and an unknown project; `/saas/dashboard` signed out answers 307 to `/saas/login`.
- **Headers** on pages, the 404, `robots.txt`, the sitemap and the Open Graph image: the CSP, HSTS (`max-age=31536000; includeSubDomains`), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `X-Robots-Tag: noindex, nofollow`. Pages also carry the `noindex, nofollow` robots tag. `robots.txt` allows crawling, keeps out `/dashboard` and `/saas/dashboard`, and has no `Sitemap:` line.
- **Netlify's badge** (201×64px, fixed bottom right) covers nothing at the end of eight pages at 390, 768 and 1440px, and nothing in the assistant (chat and planner) at 768 and 1440px.
- **Lighthouse 13.6.0** on the host (HTTP/2, Netlify's CDN), the setup and method of the performance pass: three runs per page and form factor, medians, benchmark index 1349 to 1690.

  | Page | Mobile perf (runs) | LCP | TBT | CLS | Desktop perf | A11y | Best practices |
  | --- | --- | --- | --- | --- | --- | --- | --- |
  | `/` | 96 (92, 97, 96) | 2.1 s | 194 ms | 0.003 | 100 | 100 | 100 |
  | `/projects` | 98 (96, 98, 99) | 2.0 s | 111 ms | 0.003 | 100 | 100 | 100 |
  | `/saas` | 99 (98, 99, 99) | 1.0 s | 146 ms | 0.003 | 100 | 100 | 100 |
  | `/saas/signup` | 98 (98, 97, 99) | 1.0 s | 154 ms | 0.003 | 100 | 100 | 100 |

  Every median meets the 95+ mobile target; one home run scored 92 (LCP and TBT, the run-to-run spread noted in the performance pass). SEO scores 63 to 69 because the only failing audit is "Page is blocked from indexing": the pre-launch `noindex`, as intended. It reaches 100 once `SITE_INDEXING=on`.
- **The 2026-12-04 fixes, live:**
  - Tablets (iPad Mini portrait and landscape, iPad Pro 11, Galaxy Tab S4 portrait and landscape): every call to action, card and header link on `/`, `/projects` and `/saas` does what it says by touch; each assistant button shows a dialog 67 to 102 ms after the tap. On the Tab S4 in portrait (712px, the phone menu), Work, About and Contact go to their places and the menu closes.
  - Throttled (150 ms latency, 200 KB/s, 4× CPU), first opening with nothing cached: the dialog shows 209 to 316 ms after the tap, and the panel is ready, focus inside, at 610 to 690 ms.
  - A tapped call to action does not stay lit; a tap on a chart point shows its readout and a tap elsewhere hides it; the `/saas` caption says "Hover or tap the charts."
  - Navigation marking: About while its section is in view, Contact at the foot, Work as the page on `/projects`, nothing on `/privacy`, at 1440px, on an iPad Mini in landscape and in the phone menu (Pixel 7).
  - Password toggles on `/saas/login`, `/saas/signup` and `/login`, desktop and Pixel 7: the field switches to text, `aria-pressed` is true, the typed value stays, the button is 48×46px.

### Found

| Finding | Risk | Action |
| --- | --- | --- |
| `X-Robots-Tag` does not reach public files (`llms.txt`), `/_next/static` or `/_next/image` on Netlify: Next.js header rules apply to pages and the app's route files only. The comment in `next.config.ts` and `docs/deploy.md` said "every response, files included". | Low, and only until launch: none of them is linked as a page, and `SITE_INDEXING=on` ends the noindex. | Comment and `docs/deploy.md` corrected. No behaviour change. |
| On a 390×664px screen (iPhone 13 size) the badge sits over the end of the hero's location line ("Addis Ababa, Ethiopia · Working globally") at first load, and over the page behind the assistant panel there. | None to act on: the badge is fixed, so it always sits over whatever is at the bottom of the window. The line already runs past the fold on that screen and scrolls clear. Page ends, controls and the panel stay clear. Pixel 7 and iPhone SE are clear at load. | No change. |
| `/projects` loads 0.5 KB of JavaScript over the 141 KB budget (recorded above). | Low: its mobile median is 98. | No change. |

### Left for the user

- **Rate limit, not too low:** from two networks (a phone on mobile data and a computer), check each gets its own count (`docs/deploy.md` step 7.3). Requests from this container leave through several addresses, so it could not show this.
- **On a phone:** the assistant with the on-screen keyboard (type and send a question; plan a project to the brief); a short pass with VoiceOver or TalkBack.
- **In a browser with an inbox:** sign up, confirm the email, log in, Stripe test checkout, Manage billing, cancel, delete the account; password reset.
- **Launch:** `docs/deploy.md`, "Launch" (domain move, `SITE_INDEXING=on`, Search Console). Stripe stays in test mode (last section).

## After the merge: the terms and privacy drafts finished (2026-12-04)

**Brief (user):** finish the terms and privacy drafts. Open since Phase 4: refunds, governing law, and where privacy requests go. Then, from the owner: **the app will not take real payments from users.** Stripe stays in test mode. The pages describe a free, working demonstration, and the launch steps no longer switch to live keys.

### What the site now says

- **Terms** (`/terms`, updated 4 December 2026):
  - The dashboard is a working demonstration of a subscription product.
  - **The subscription** (was "Subscription and payment"): it runs in Stripe's test mode. No real payment is taken and a real card is declined. Subscribe with Stripe's test card 4242 4242 4242 4242, any future expiry date and any CVC.
  - **Cancelling:** cancel any time in Manage billing and keep the dashboard to the end of the current period. Deleting the account cancels at once. Nothing is paid, so nothing is refunded.
  - **Ending and changes:** an account that breaks the terms can be suspended or closed, and the dashboard can change or close. Account holders get an email before it closes.
  - **Liability** (new): the dashboard is free and provided as it is, with no liability for losses from using it, as far as the law allows.
  - **Governing law** (new): the law of Ethiopia and the courts of Addis Ababa. Consumers keep the mandatory law where they live and can sue locally. They are asked to write first, to settle it.
  - **Questions:** the contact address.
- **Privacy** (`/privacy`, updated 4 December 2026):
  - The intro names who is responsible for the data: Biniyam Abera, Addis Ababa.
  - Checkout is Stripe's, in test mode.
  - **Your rights** (was "Your choices"):
    - a copy of the data, correction, deletion and objection, answered within 30 days;
    - a complaint to the data protection authority where the person lives, or in Ethiopia to the Ethiopian Communications Authority.
- **The app:**
  - `/saas` says the subscription runs in Stripe's test mode with no real payment.
  - The dashboard's subscribe screen gives the test card.
  - The assistant's notes on the Creator Dashboard say the same (`knowledge-base.content.ts`; live after a re-seed).
- **Contact:** `ContactLink` (`components/site`) shows "email <address>" when `NEXT_PUBLIC_CONTACT_EMAIL` is set, and "message me on LinkedIn" when it is not. The address stays out of the repository.
- **`docs/deploy.md`:**
  - Launch step 1 now keeps Stripe in test mode. It covers the sandbox product's name, the portal's end-of-period cancellation, the contact address, the YouTube key and the knowledge-base re-seed.
  - The sandbox setup (step 5) now sets the portal to cancel at the end of the period, with no prorations.

### Why these choices

- **Say "test mode" plainly.** Visitors who reach Stripe Checkout without a test card would try a real card and be declined.
- **Accept "test mode" on the subscribe screen.** Stripe's sandbox stays honest about what the product is, and the whole flow still works end to end.
- **Pages that promise refunds or payment terms for money never taken would be inaccurate.** A free service still needs:
  - what an account may and may not do;
  - a limit on liability;
  - the governing law;
  - a contact.
- **Cancelling at the end of the period matches Stripe's customer portal.** Its `at_period_end` mode applies no prorations ([Stripe API: portal configuration](https://docs.stripe.com/api/customer_portal/configurations/create)).
- **Governing law:** the operator lives and works in Addis Ababa, as the site says.
- **The consumer clause** keeps the terms within EU and similar consumer rules, which a choice of law cannot override for consumers.
- **Contact by email:** a privacy request should not need a LinkedIn account.

### Verification

- Lint, types, 44 client unit tests and the server tests pass.
- The build succeeds.
- The e2e specs for legal, pages, axe, SaaS and journeys pass on both projects: 110 passed, 8 skipped. On the first version, the badge spec passed too.
- `legal.spec.ts` checks:
  - the sections;
  - the test-mode line;
  - that requests link to an email address or LinkedIn.
- A build with a sample address (`hello@example.com`) renders "email hello@example.com" as a `mailto:` link on both pages, at 1440px and on a Pixel 7.

### Left for the user

- **Contact address:** set `NEXT_PUBLIC_CONTACT_EMAIL` in Netlify and redeploy.
- **Stripe sandbox:** rename the product to Creator Dashboard, with an accurate description. Set the portal to cancel at the end of the period.
- **Assistant's notes:** re-seed the knowledge base (`npm run seed:kb` from `server/`).
- **Ethiopian data protection law:**
  - Personal Data Protection Proclamation No. 1321/2024 has been in force since 24 July 2024.
  - Law-firm summaries say controllers established in Ethiopia must register with the Ethiopian Communications Authority before processing personal data. Some also describe limits on keeping data outside Ethiopia.
  - This site's data sits with US providers: Render, MongoDB Atlas, Netlify, Google, Voyage AI, Resend and Stripe.
  - The proclamation's text could not be read from this container.
  - Check registration and transfers with the Authority or a lawyer.
- **Review:** these are plain-language drafts, not legal advice. A lawyer's read is advised.

## After the merge: test mode, data and privacy notices (2026-12-08)

**Brief (user):** label the test flows clearly (Stripe test mode, livemode: false, no real money, use test or non-sensitive details); collect and keep less; publish a short plain-language privacy and data notice; warn visitors not to put sensitive or confidential data into the AI chat. Then merge and make the final deploy.

### What changed

- **No real payment, enforced.** The API refuses a live Stripe key (`sk_live_`, `rk_live_`): billing answers 503 and logs why. A live-mode webhook event never grants access (`stripe-events.ts`, `stripe.service.ts`).
- **Checkout says it is a test.** The Checkout Session carries `custom_text.submit`: Stripe test mode (livemode: false), no real money, the test card, no real card or sensitive details.
- **One "Test mode" note** (`components/saas/TestModeNotice.tsx`), with what to enter on each screen:
  - `/saas`, under the hero's buttons;
  - sign-up, which now also links the terms and the privacy notice (the terms say "by creating an account you agree", and the form never linked them);
  - the dashboard's subscribe screen;
  - Settings > Billing.
- **The chat.** Under the message box: don't share sensitive personal data or confidential client details; chats are kept 30 days and sent to AI providers; a link to how chats are handled. The box points at the note (`aria-describedby`), so screen readers hear it too. The planner's opening line asks for general details, without confidential client information.
- **Keeping less, for less time.** The API deletes Creator Dashboard accounts on its own, at start and every 6 hours (`account-retention.ts`):
  - an unconfirmed account 7 days after its last sign-up (its link lasts 24 hours);
  - a confirmed account after 6 months without a sign-in, with its Stripe test customer. Accounts confirmed before sign-ins were recorded start counting at the first sweep.
  - Sign-ins are recorded (`lastSignInAt`) on log-in, email confirmation and password reset. A session lasts at most 7 days, so an account in use signs in again long before.
  - An account Stripe can't remove stays, and the next sweep tries again. Only counts are logged.
  - Account deletion in Settings and the sweep share one function (`removeAccount`).
- **What is collected was already minimal:** sign-up asks for an email and a password; the planner for a name and an email or LinkedIn profile; the chat for nothing. Nothing was removed.
- **Privacy page** (updated 8 December 2026):
  - A new first section, **In short**: what is collected, why, how it is protected, how long it is kept, what not to share, and how to ask for a copy, a correction or deletion.
  - **The assistant:** depending on the plan in use, Google and Voyage AI may keep what they receive and use it to improve their services, which can include people reviewing it; so don't type sensitive or confidential details.
  - **Creator Dashboard accounts:** the last sign-in is listed; test mode (livemode: false); the 7-day and 6-month deletions.
- **Terms** (updated 8 December 2026): livemode: false and no real money in The subscription; no sensitive personal data in Your account; the automatic deletions in Ending and changes.
- **My demo account** from the 2026-12-04 recordings was deleted through the live API's own Delete account (it had an active test subscription; its Stripe test customer went with it). Its local credentials were removed.
- **`docs/deploy.md`:** step 5.4 describes the live-key refusal and the Checkout note. Launch step 1 lists where the note appears, and adds test-data cleanup and the AI providers' data use.

### Why these choices

- **A refusal in code, not only a rule in the docs.** A live key pasted by mistake would otherwise charge real cards, which the owner ruled out.
- **The note at each step where data or a card is entered,** because visitors reach the sign-up and Checkout from different places.
- **Checkout's own text,** because the payment page is Stripe's and the site's notes don't show there.
- **The Gemini wording says "depending on the plan".** Google's terms say content sent to the unpaid Gemini API can be used to improve its products and read by human reviewers, and ask that no sensitive, confidential or personal information be sent there. Which tier the key uses is the owner's to check.
- **6 months for unused accounts** balances a demo people come back to with not keeping accounts forever. **7 days for unconfirmed ones,** since they can't be used once their 24-hour link has passed.
- **A sweep in the API, not a TTL index:** an account also has a Stripe customer and links to delete, and MongoDB's TTL can't skip confirmed accounts.

### Verification

- Lint and types pass in both packages. 44 client unit tests and 153 server tests pass, including the new `account-retention.db.test.ts`:
  - an unconfirmed account goes after 7 days with its link, and a recent one stays;
  - log-in and email confirmation record the sign-in;
  - a confirmed account goes after 6 months without a sign-in, and one confirmed before sign-ins were recorded starts counting now;
  - an account Stripe can't remove stays.
- `stripe-events.test.ts` checks the live-key test and that live-mode events grant nothing. `billing.db.test.ts` checks that Checkout is created with the test-mode note.
- The build succeeds. E2E for axe, home, journeys, legal, pages, the sign-in frame and SaaS, on both projects: 142 passed, 8 skipped. New checks:
  - the "Test mode" note on `/saas`, sign-up and the subscribe screen;
  - sign-up's links to the terms and the privacy notice;
  - the chat box's description and its link;
  - the privacy summary's six points.
- Screenshots of the notes at 1280px and on a Pixel 7 were checked by eye.
- On the live API, my demo account's log-in answered 200, the delete 200, and a log-in afterwards 401.

### Left for the user

- **Test data:** delete any test briefs in the admin's Inquiries, and any other test accounts in Settings > Delete account.
- **AI providers:** check whether the Gemini key is on the paid tier; turn off training on your data in Voyage AI if it is offered.
- The items from 2026-12-04 still apply: the contact address, the Stripe product name and portal setting, the knowledge-base re-seed, and the Ethiopian data-protection check.

## Launch: the domain moves to the new site (2026-12-08)

**Brief (user):** make the launch. The owner changed the domain settings in Netlify and the DNS at Namecheap. Then: update the API origin, clean up the old Vercel domains, verify redirects and indexing, update the repository and docs, and prepare the final merge.

### Done

- **API origins.** Before the DNS switch, `www` was added to `CLIENT_ORIGIN` next to `new.biniyam.com`, so the switch had no gap. After it, the value became `https://www.biniyam.com,https://biniyam.com`, set through Render's API, redeployed, and now in `render.yaml` too.
  - The bare domain is in the list because Netlify serves the site there. Without it, the site's calls to the API (the assistant, sign-in) were refused for a few minutes after the switch.
  - Checked with a CORS preflight: both addresses are allowed, `new.biniyam.com` and any other origin are not.
- **A crash in the assistant, found on the live site.**
  - **What broke:** a question sent before the earlier thread had loaded crashed the whole page as soon as its answer started.
  - **Why:** the thread loads when the panel opens (`GET /api/ai-chat/chat/:id`); arriving late, it replaced the new question and the answer's placeholder, and the first token of the answer then updated a message that no longer existed. On the live site the API answers slowly enough for this to happen to anyone who asks right away.
  - **The fix:** a late thread no longer replaces a conversation the visitor has started (the API still has it as context), and updates go only to the assistant's answer in progress.
  - **The test:** a new e2e test holds the thread until the question is sent. It fails on the old code (the answer never shows) and passes on the new.
- **Docs:** `docs/deploy.md` records the state after the switch and what is left (Launch, step 0).

### Checked on the live site

- `https://biniyam.com` and `https://www.biniyam.com` are served by Netlify over HTTPS. `http://` redirects to `https://`, keeping the path and query.
- At first `www` redirected to the bare domain (Netlify's primary was `biniyam.com`). The owner then made `www.biniyam.com` the primary, the site's canonical address: `https://biniyam.com/projects?x=1` now redirects (301) to `https://www.biniyam.com/projects?x=1`.
- Some DNS resolvers still returned the old Vercel records about 15 minutes after the switch (the old `www` record had a 30-minute TTL), so a few requests still reached the old site.
- `new.biniyam.com` no longer answers, and its `CNAME` is gone from DNS (the owner deleted it).
- Before the owner set `SITE_INDEXING=on`, responses carried `X-Robots-Tag: noindex, nofollow` and `robots.txt` had no `Sitemap:` line.
- **After it (checked 12:05 UTC, as Googlebot):**
  - `robots.txt` allows crawling, keeps the dashboards out, and ends with `Sitemap: https://www.biniyam.com/sitemap.xml`.
  - `sitemap.xml` (from `app/sitemap.ts`) is valid XML with 5 URLs: home, `/projects`, `/saas`, `/privacy`, `/terms`. No case study is published (the API's `/api/projects` returns `[]`), so none is listed.
  - Each listed page answers 200 with no `X-Robots-Tag`, no robots meta tag, and a canonical link to its own `www` address. `/projects`, regenerated on the server after the deploy, stays indexable.
  - `robots.txt`, the sitemap, `llms.txt`, the Open Graph image and the icon carry no `X-Robots-Tag`.
  - Sign-in, sign-up, the dashboards, the admin and the 404 page stay `noindex`.
  - `https://biniyam.com/sitemap.xml` and `http://www.biniyam.com/sitemap.xml` redirect (301) to `https://www.biniyam.com/sitemap.xml`.
- The API allows `www` and the bare domain (CORS preflight). `/health` reports the database connected. Render didn't redeploy for the merge: its root directory is `server/`, and nothing there changed.
- The assistant on `https://www.biniyam.com` answers a question sent straight after opening it (the crash fixed above), with both API calls at 200 and no page errors.
- Vercel's old project keeps only its `vercel.app` address.

### Done by the owner

`www.biniyam.com` as Netlify's primary domain, `SITE_INDEXING=on` in all scopes, the `new` record deleted, the domains removed from Vercel, and a Search Console domain property for `biniyam.com` (DNS `TXT` verification). The sitemap to submit there is `https://www.biniyam.com/sitemap.xml`.

## Launch complete (2026-12-08)

**Brief (user):** record the launch completion in the docs.

The new site is live on `https://www.biniyam.com` and open to search engines. The launch's pull requests: 43 (API origins, docs, the assistant crash fix), 44 (launch docs) and 45 (`minimatch` 11.0.10, which closed the two low Dependabot alerts, GHSA-3924-r96c-gp9w; a lint-only dependency).

### After the launch, from the owner

The owner listed three steps as remaining and then reported them done:

- **Test data:** test accounts deleted (Settings > Delete account) and test briefs deleted in the admin's Inquiries. Not checkable from here (no database access).
- **Voyage AI:** training on the site's data switched off in Voyage's dashboard (Organization > Terms of Service). Not checkable from here.
- **Case studies:** two published in the admin, "Creator Dashboard SaaS" and "AI-Powered Portfolio Assistant".

### Checked on the live site

- `/api/projects` returns both case studies, and `/projects` lists them.
- `/projects/creator-dashboard-saas` and `/projects/ai-powered-portfolio-assistant` answer 200, with no robots meta tag and a canonical link to their own `www` address. Their live and repository links answer 200.
- `sitemap.xml` regenerated by itself and now lists 7 URLs: the five pages and both case studies, with their last-changed dates.
- The footer shows the Email link, so `NEXT_PUBLIC_CONTACT_EMAIL` is set.

### Still open (not on the owner's final list, not checked from here)

| Item | Where |
| --- | --- |
| Stripe sandbox product name and description, and the portal's end-of-period cancellation | `docs/deploy.md`, Launch step 1 |
| `YOUTUBE_API_KEY` and `GITHUB_API_TOKEN` on Render | Launch step 1; Leftovers 1 and 12 above |
| Knowledge-base re-seed (`npm run seed:kb`), so the assistant says checkout is in test mode | Launch step 1 |
| Gemini paid tier (unpaid quota may be used to improve Google's products) | Launch step 1, AI providers |
| Ethiopia's personal data protection law: whether registering as a data controller is needed | Owner |
| Optional: Search Console **Request indexing** for the two case studies; Render Starter and Atlas backups | Launch steps 3 to 5 |
