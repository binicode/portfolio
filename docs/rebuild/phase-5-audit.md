# Rebuild Phase 5: audit, direction and sequence

- **Date:** 2026-12-02
- **Branch:** `rebuild/phase-5-redesign`
- **Brief:** `PORTFOLIO-REDESIGN-HANDOVER.md` step 8.5, with the user's instructions of 2026-12-02 (`phase-5-standards.md`, first section): Claude decides the direction; the user approves completed work.
- **Measured against:** `phase-5-standards.md` (bars) and `phase-5-research.md` (evidence). No code was changed for this audit.

## 1. Summary

The site works and is accessible: axe found nothing on any of the 22 page states checked (21 routes, the dashboard with and without a subscription), desktop or phone; no page scrolls sideways at 320 to 1440 px; every page has one `h1`, a title and a canonical where it should. Phase 4 left a sound product.

What fails is what the user asked to fix: **the site looks generated and says little about the person.**

1. **It matches two of the five clusters that mark generated design** (`phase-5-research.md` 1.3): a cream field with a terracotta action colour, and template chrome (uppercase monospace labels and buttons, arrows on links). The action colour `#d96b52` is 0 to 12 points per channel from `#D97757`, the accent most strongly associated with Claude's own interface.
2. **The home page spends its first half on decoration.** The pinned hero is 300vh, 45% of the home page's height at 1440 × 900 (2,700 of 5,972 px), and its content (four stack layers with brand logos) needs scrolling to read. NN/g's studies of scroll-triggered content and scrolljacking say this delays and disorients people (`phase-5-research.md` 1.4, 2).
3. **The home page is the only page below the performance bar.** Lighthouse mobile median 89 (runs 87, 93, 89), blocking time 440 ms; every other public page is 97 to 99. The home page does 3 to 4 times the style and layout work of `/projects` (267 to 352 ms against 87) and has a longer main script task (388 to 449 ms against 176); the hero scene's DOM and animations are the difference between the two pages.
4. **The person is missing.** The first screen sells a service with a slogan ("Your product, built to hold up."); the About section is certificates; the civil-engineering background appears as one line in the footer. There is no email address anywhere public, so the only direct contact is LinkedIn.
5. **The copy uses the patterns of generated writing:** slogans that fit anyone ("Try before you hire.", "One engineer. The whole stack.", "Built the way yours should be."), one accented phrase per headline, rules of three ("Stars, subscribers, mentions."), and "How it works" steps.

Everything that carries meaning stays: the planner and assistant, the live products, case studies with architecture maps, the dashboard demo on `/saas`, the enquiry flow, security and billing behaviour, and the accessibility discipline.

## 2. Test conditions

| | |
| --- | --- |
| **Live site** | `https://new.biniyam.com` (Netlify, HTTP/2), API `https://api.biniyam.com`, 2026-12-02, 14:00 to 14:25 UTC. No published projects (`/api/projects` returns `[]`) |
| **Local stack** (pages that need data or a session) | Real Express API from this branch with test-only settings (`client/e2e/qa/start-api.mjs`, no provider keys), in-memory MongoDB 8.2.6 on 127.0.0.1:27018, the two fixture case studies (`seed-local.mjs`), production client build (`next build`, `next start` on port 3200). Test accounts: a SaaS user without a subscription, one with an active subscription, and the QA admin. Nothing touched production data |
| **Lighthouse** | 13.6.0, Chrome for Testing 158, setup in `phase-5-environment.md`: mobile defaults (simulated, 150 ms RTT, 1.6 Mbit/s, 4× CPU), desktop preset, 3 runs each, median reported. Benchmark index 1,068 to 2,088 |
| **Browser audit** | Playwright 1.64.1, Chromium 156 headless; viewports 375 × 667 (touch), 768 × 1024, 1440 × 900, scale 1; axe-core with WCAG 2.0 to 2.2 A and AA tags; overflow at 320, 375, 768, 1024 and 1440 px while scrolling the whole page; a Tab walk of up to 60 stops per page; reduced-motion emulation; transferred bytes from Resource Timing (`encodedBodySize`) |
| **Code** | `client/src` at `dd1332e`; built CSS and chunks measured from `.next/static` (raw and `gzip -9`) |

Scripts and raw results stay in the session scratchpad, not in git (QA media rule).

## 3. Measurements

### 3.1 Lighthouse, live site (median of 3)

| Route | Mobile perf (runs) | Mobile LCP | Mobile TBT (runs) | Desktop perf | CLS | A11y | Best pr. | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | **89** (87, 93, 89) | 1.1 s | **440 ms** (500, 310, 440) | 100 | 0.003 | 100 | 100 | 66 |
| `/projects` | 99 (97, 99, 99) | 0.9 s | 130 ms | 100 | 0.003 | 100 | 100 | 66 |
| `/saas` | 98 (98, 98, 99) | 0.9 s | 160 ms | 100 | 0.003 | 100 | 100 | 66 |
| `/saas/login` | 99 | 0.9 s | 130 ms | 100 | 0.003 | 100 | 100 | 63 |
| `/saas/signup` | 98 | 0.9 s | 180 ms | 100 | 0.003 | 100 | 100 | 63 |
| `/saas/forgot-password` | 99 | 0.9 s | 120 ms | 100 | 0.003 | 100 | 100 | 63 |
| `/privacy` | 97 | 1.0 s | 160 ms | 100 | 0.003 | 100 | 100 | 66 |
| `/terms` | 99 | 0.9 s | 120 ms | 100 | 0.003 | 100 | 100 | 66 |
| `/login` (admin) | 99 | 1.0 s | 110 ms | 100 | 0.003 | 100 | 100 | 63 |

- SEO below 100 is only `is-crawlable`: indexing is off until launch, by design. `/no-such-page` can't be measured: Lighthouse refuses a 404 response.
- The earlier home run (`phase-5-environment.md`) had a median of 96 with TBT 240 ms; across six runs today the home page ranges 78 to 98 on mobile. It is the only page whose median falls below 95, and it varies most.
- Where the home page's time goes (mobile run 1): script evaluation 823 ms, other 532 ms, style and layout 267 ms; the longest task is a framework script (449 ms). Netlify's badge script (`/.netlify/scripts/hud`, 10.7 KB) loads on every page and costs 51 to 417 ms of main-thread time at 4× CPU (usually 60 to 150 ms), sometimes as a long task of up to 148 ms.

### 3.2 Bytes per page (transferred, compressed)

| Page | JS | CSS | HTML | Fonts |
| --- | --- | --- | --- | --- |
| Home (live, no projects) | 146 KB, of which Netlify badge 10.7 | 15.6 KB | 26.3 KB | 36.2 KB |
| Home (local, 2 projects) | 141 KB | 16.9 KB | 32.5 KB | 36.2 KB |
| Other public pages | 141 KB | 16.9 KB | 5 to 21 KB | 36.2 KB |
| SaaS sign-in pages | 145 to 156 KB | 16.9 KB | 5 KB | 36.2 KB |
| Dashboard, settings, admin | 149 to 156 KB | 16.9 KB | 6 to 20 KB | 36.2 KB |

- **JavaScript** is the framework floor on every page: two Next.js and React chunks of 71.6 and 44.2 KB, then small client islands. Public pages already load no dashboard code. Baseline for the standard "no growth": **141 KB** on public pages.
- **CSS** is one stylesheet for the whole site, 95 KB raw, 17.1 KB gzip, loaded on every page. Of its source, the hero scene and orbit are 12.7 KB raw plus 13.1 KB of generated keyframes (3.9 + 0.9 KB gzip), the dashboard styles 8.4 KB raw (2.7 KB gzip, also shipped to public pages), the frame, field lighting and meters about 4.4 KB raw.
- **HTML**: the home page is the heaviest (32.5 KB gzip locally): it carries the orbit's four illustrated cards and the sample dashboard.

### 3.3 Accessibility

| Check | Result |
| --- | --- |
| axe, WCAG 2.2 AA tags, 22 page states × desktop and phone | **0 violations** |
| Reflow: overflow at 320, 375, 768, 1024, 1440 px | **None** on any page |
| Targets (2.5.8, with the spacing exception) | **No failures.** Footer and side links are 16 to 23 px tall but spaced enough |
| Primary touch targets 44 px | Buttons are 36 to 48 px; the `sm` button (36 px) is used for case-study actions on phones |
| Focus visible | Every stop has a visible indicator (project cards draw it on an overlay, which is fine) |
| Focus not obscured (2.4.11) | No element is entirely hidden. On short pages the fixed assistant launcher partly covers the footer's "Plan your project" button at some scroll positions (allowed at AA, fails 2.4.12 AAA) |
| Reduced motion | Two scroll-linked animations still run: the header rule (opacity, acceptable) and the phone scroll meter (`scaleX`). `DESIGN-SYSTEM.md` says "All motion is disabled under `prefers-reduced-motion: reduce`", so the document claims something the page doesn't do |
| Headings | One `h1` per page. On `/saas` the live demo's headings ("Audience", "Repositories", "octocat", "Recent activity") sit in the page outline between the `h1` and "How it works" |
| Contrast | Computed per token pair in `DESIGN-SYSTEM.md`; axe confirms solid fills |

### 3.4 SEO

| Check | Result |
| --- | --- |
| Titles and descriptions | Unique on public pages, 20 to 50 characters. `/saas` description is 162 characters (bar: about 155). Admin pages share "Admin \| Biniyam Abera"; separators vary ("Settings — Creator Dashboard", "Inquiries — Admin") |
| Canonical, robots | Canonical on every indexable page; sign-in, dashboard, admin and 404 are `noindex` regardless of launch |
| Structured data | `Person` and `WebSite` on the home page only; `CreativeWork` per case study. No `ProfilePage` (Google's recommended type for a page about a person), no `ItemList` on `/projects` |
| Content depth | Home 355 words live, `/projects` 110: little indexable text about the person, the work or the decisions |
| Internal links | Header, footer and in-page links reach every public page; the sitemap lists them |

## 4. Per page

Verdicts: **KEEP** sound, **FIX** a local defect, **REFACTOR** restructure, **REDESIGN** replace with reason (`CLAUDE.md` section 3).

| Page | Purpose and audience | Findings | Verdict |
| --- | --- | --- | --- |
| **Home** | Freelance clients deciding whether to trust Biniyam with their product; start the planner | First screen: slogan, a three-item service list, two centred buttons (the generic hero pattern), and a second "Plan your project" in the header. On phones the first screen also shows "X 0000 Y 0000" (the cursor readout never updates on touch) and the Netlify badge over the assistant button. Then 2,700 px of pinned scene; the stack cards say "Billing, commerce and AI" although the shop is gone. "Try before you hire." shows a full sample dashboard of invented numbers (1.5 phone screens). About: certificates and "Trained to build things that must not fail." revealed word by word on scroll. Performance below the bar (3.1) | **REDESIGN** |
| **Work** (`/projects`) | Clients checking real work | With no projects it lists the two live products (good fallback). With projects: cards with architecture maps, no screenshots or outcomes. "What I built, how, and why." is a rule of three | **REDESIGN** (look), KEEP the zero-project fallback |
| **Case study** | Clients judging how he thinks | Good bones: facts column (year, stack, links), a reading column, a sticky call to action on desktop, next project. Missing the agreed structure (summary first; context, constraints, decisions with rejected alternatives, result) because the CMS body is free text; no images | **REFACTOR** (structure and look) |
| **`/saas`** | Two audiences: people trying the dashboard, people who want a SaaS built | Content is strong where it is specific (the four engineering facts). Headline is a tricolon with an accented phrase; "How it works" and "Built the way yours should be." are stock. The demo is the right thing here, but its headings pollute the outline | **REDESIGN** (look and copy), KEEP the demo and facts |
| **SaaS sign-in pages** (log in, sign up, forgot, reset, verify, deleted) | Account access | Work, accessible, allow paste. Split layout with a teal marketing panel that repeats `/saas` (generic SaaS auth pattern) | **REDESIGN** (look only) |
| **Creator Dashboard and settings** | Subscribers reading their numbers | Works in all states seen (paywall with sample preview, active with no sources, settings). Glass cards, gloss buttons; mono uppercase labels | **REFACTOR** (to the new tokens; layout is sound) |
| **Admin** (projects, enquiries, project editor) | The owner | Plain and functional. Titles not unique | **KEEP** layout, FIX titles, restyle with tokens |
| **Privacy, terms** | Visitors and subscribers | Clear, specific drafts. Privacy requests go to LinkedIn (no email); open legal points stay with the user (handover section 7 item 4) | **KEEP** content, restyle |
| **404 and error pages** | Lost visitors | Useful, two ways out | **KEEP**, restyle |

## 5. System-wide

### 5.1 The design system as built

- **One token source** (`globals.css` `@theme` and semantic roles): KEEP the principle. The palette, surfaces and type are REDESIGN (section 1).
- **Size:** `globals.css` 1,798 lines plus 707 generated in `orbit-keyframes.css`. Every class selector in `globals.css` has a consumer in `src` (grep, counting the dynamically built `stack-lanes` and `stack-flow`) except `.bg-raised` (line 1116): **dead CSS**. Five theme classes (`theme-deep`, `-patina`, `-ink`, `-ember`, `-sand`) re-point the roles per section, 17 uses.
- **Tokens only:** no raw colours outside `globals.css`, the Open Graph image and the viewport `themeColor`; five distinct one-off `tracking-[…]` values in components.
- **Glazed surfaces** (gloss bands, lit rims, warm studio shadows, glass on teal, one 18 px backdrop blur): decorative, and the "glass card" look is on the avoid-list. REDESIGN.
- **`DESIGN-SYSTEM.md`** is careful and explains its reasons (KEEP the habit). One claim is false (reduced motion, 3.3), and its concept depends on "the reference the owner chose", which is the borrowed identity the Phase 2 audit flagged.

### 5.2 Duplicates

| Duplicate | Where | Proposal |
| --- | --- | --- |
| The live products rendered twice with different markup | `Systems` in `app/(public)/page.tsx` and `components/work/LiveSystemsList.tsx`, both from `LIVE_SYSTEMS` | One component |
| Two dashboard previews | `DashboardPoster` (static, home) and `DashboardPreview` (interactive, `/saas`) | Justified while both exist; the poster goes with the home redesign |
| "Plan your project" twice in one view | Header and hero on the desktop first screen | One primary action per view |

### 5.3 Client components (islands)

28 files start with `'use client'`: forms and their buttons (13, needed), error boundaries (4, required by Next.js), the assistant (4, panel lazy-loaded), navigation (4), dashboard controls (2) and `CursorReadout`. Only `CursorReadout` has no job a visitor needs. Server Components remain the default.

### 5.4 CSS budget (proposed in 9.7)

17.1 KB gzip on every page today, of which about 4.8 KB is the hero scene and orbit and 2.7 KB is dashboard-only. Splitting the dashboard styles out of public pages needs a route-level stylesheet (checked when the dashboard section lands; Next.js bundles global CSS per layout).

## 6. Copy

Checked against `phase-5-research.md` section 1 (patterns of generated writing) and `DESIGN-SYSTEM.md` "Writing".

| Copy | Pattern | Proposal |
| --- | --- | --- |
| "Your product, built to hold up." (emphasis on *hold up*) | Slogan that fits anyone; one accented phrase | Say who, what, for whom, plainly, in the first screen |
| "SaaS, AI features and online stores. Two run live on this site." | Rule of three, but true and useful | Keep the substance (the services and the proof) |
| "One engineer. The whole stack." / "Try before you hire." / "Built the way yours should be." | Slogans | Replace with what the section shows |
| "Trained to build things that must not fail." (word reveal, accented) | Slogan, scroll-gated | Replace with the actual background: a B.Sc. in civil engineering, now building software (source: the assistant's notes, `knowledge-base.content.ts`) |
| "Stars, subscribers, mentions. One dashboard." | Tricolon plus fragment, accented | Say what the product does |
| "What I built, how, and why." | Rule of three | Plain page intro |
| "How it works" (4 numbered steps) | Stock heading; the numbers are justified (it is a sequence) | Keep the steps, plain heading |
| "Billing, commerce and AI, with fallbacks." | Stale: the shop was removed | "Billing and AI" |
| "Free. 2 minutes. You keep the brief." | Fragments, but specific and true | Keep (`PLANNER_NOTE`) |
| The four `/saas` engineering facts | Specific and verifiable | Keep |
| Buttons in uppercase monospace | Template chrome | Sentence case in the text face |

## 7. Features and their purpose

The question for each: what does it do for a prospective client?

| Feature | What it does | Evidence | Proposal |
| --- | --- | --- | --- |
| **Pinned hero scene** (300vh, intro fades, frame zooms, cards orbit in 3D) | Shows the four layers of the stack | 45% of the home scroll; content gated by scrolling; the home page's performance failure; brand logos as decoration; flagged in Phase 2 | **Remove.** The content (the four layers and what each does) moves into a static drawing of the live products (8.2) |
| **Stack orbit cards and illustrations** | Drawings of each layer | Decorative; the illustrations repeat the layer names | **Remove** with the scene |
| **`CursorReadout`** (X/Y coordinates) | None for a visitor | Never updates on touch, so phones show "X 0000 Y 0000"; client JavaScript; collides with the badge | **Remove** |
| **`RevealWords`** | Brightens words as you scroll | Scroll-gated reading (NN/g) | **Remove** |
| **Viewport frame** (`.site-frame`) | Frames the page | Decorative; takes width on phones; its fixed edges show in every screenshot | **Remove** |
| **Header scroll meters** (striped on desktop, hairline on phones) | Reading progress | Decorative on short pages; moves under reduced motion | **Remove** |
| **Column guides, "Structures" / "Software" side labels** | Mood | Decorative | **Remove** |
| **Sample dashboard on the home page** (`DashboardPoster`) | Shows the SaaS | Invented numbers on the main marketing page; 1.5 phone screens; "sample data" in a caption | **Move:** the demo stays on `/saas` (labelled); the home page links to it |
| **Live products** (`LIVE_SYSTEMS`) | Real, working proof | The site's strongest evidence | **Keep**, one component, shown with their real request paths |
| **Architecture maps** (`StackMap`) | Shows how each project is built | Specific to each project, from CMS data | **Keep the idea**, redraw in the new system |
| **GitHub activity** | Shows ongoing work | Real, renders only with data | **Keep**, low on the page |
| **Assistant and planner** | Questions, then a project brief that becomes an enquiry | The main conversion | **Keep** behaviour; restyle last |
| **Route view transitions** | Continuity between the work list and a case study | Answers a click, short | **Keep**, simplified |
| **Netlify badge** | Netlify's | Covers the assistant button on every page; 51 to 417 ms of main thread on phones | **The user turns it off** if the Free plan allows (handover section 7 item 5) |

## 8. Direction (superseded)

> **Superseded on 2026-12-02** by `phase-5-direction.md`, after the user supplied a reference image and asked for a new identity. Sections 8, 9 and 10 below are kept as the record of the earlier proposal; the findings (sections 1 to 7) and the needs (section 11) still apply.

### 8.1 What the site says

Biniyam Abera is a freelance full-stack engineer in Addis Ababa who builds web products end to end: interface, API, database and the services around them. He trained as a civil engineer (B.Sc.), and it shows in how he works: he works out how a system carries its load, and where it can fail, before he builds it. Two products he built run on this site, and a visitor can use both.

### 8.2 The idea: the load path

In a structure, the load path is the route a force takes down to the ground; a civil engineer designs it first. In a web product, a request travels the same way: from the screen through the API to the data and out to the services. The site shows each product as its **load path**: the real route, drawn plainly from the project's own stack data, with the points where it is checked (validation, access, signatures, fallbacks). It makes the engineering visible to a client who doesn't read code, and it is the one thing on the site that only this person would draw.

This is the page's single bold element. Everything else is plain, specific writing on a quiet page.

### 8.3 Principles

- **Type: two families, clearly distinct.**
  - **Overpass** for headings, navigation, buttons and figures. It is inspired by Highway Gothic, the US Federal Highway Administration's road-sign lettering, designed to be legible at a distance and at speed (Overpass README; Wikipedia, "Highway Gothic"). Lettering from civil infrastructure suits a civil engineer's site, its open shapes stay legible on small screens, and it is not one of the families generators reach for.
  - **Source Serif 4** for running text: about, case studies, legal pages. A text face made for long reading, so the written decisions read as writing.
  - Both OFL, self-hosted and subset. Measured: Overpass Latin, weights 400 to 700, 25.5 KB; Source Serif 4 Latin, weights 400 to 600, 31.6 KB (the optical-size version is 74.3 KB, so it is not used). Sentence case throughout. No monospace except real code and data.
- **Colour: paper, ink and one teal.** The teal continues the identity the user chose; the cream field and terracotta go (calibration cluster 1, and the Claude-accent match). Proposed values, computed contrast on paper:
  - paper `#F6F7F5` (cool near-white, not cream) and surface `#FFFFFF`;
  - ink `#0F2324`, a teal-black for text (15.2:1);
  - muted text `#4B5E5D` (6.4:1);
  - **teal `#0B5C59`, the one action colour**, for links and primary buttons (7.3:1 on paper; white on teal 7.8:1);
  - hairlines `#D3DBD9` for dividers only; field and control borders get a darker value that reaches 3:1;
  - error `#B42318` (6.1:1) and success `#2E6B3A` (6.0:1), always with an icon or word.
  - One dark surface, the same ink, for the footer and the assistant panel (text 14.0:1).
- **Layout:** left-aligned on a 12-column grid at desktop; a reading column of about 66 characters with a narrow facts column beside it (year, stack, links, status), as the case study already does. Phones: one column, the name, Menu and "Plan your project" always in the header. Rows and lists instead of card grids; cards only for things that are objects (a project, a product). Radius 6 px on controls only; no shadows except for layers that open (menu, assistant).
- **Motion: only in answer to the visitor.** Menu, panel, hover and focus changes of 150 to 200 ms with ease-out; route transitions as a short crossfade. Nothing tied to scrolling; nothing on load. Reduced motion: no movement at all.
- **Words:** say what something is and does; name the person; no slogans; a call to action says what happens.

### 8.4 Default check

What a generator produces for "civil engineer turned web developer, portfolio": a blueprint grid, monospace labels, drafting crosses and coordinates (much of today's site), or a dark page with a gradient, a centred "Hi, I'm …" hero, a tech-logo wall and a closing call-to-action band. This direction keeps none of those. The risk it carries is the opposite: a plain light page can look like any corporate template. The type pairing, the left-aligned reading layout and the load-path drawings are what keep it specific, and each section's default check (`phase-5-standards.md` section 10) tests that again.

## 9. Design-system plan

Detailed values are set and verified in the tokens step (first implementation section) and recorded in `phase-5-design-system.md`; `client/DESIGN-SYSTEM.md` is rewritten as sections land.

1. **Colour roles:** `paper`, `surface`, `ink`, `muted`, `rule`, `field-border`, `accent` (teal), `accent-hover`, `on-accent`, `focus`, `error`, `success`, and a `dark` set (`dark`, `on-dark`, `on-dark-muted`, `accent-on-dark`). Chart series: teal plus a neutral for comparison, 3:1 against their background. Every pair computed and listed.
2. **Type scale:** named steps (display, h1, h2, h3, lead, body, small, caption) on a ratio near 1.25 from a 17 px phone and 18 px desktop body, line-height 1.5 to 1.6 for the serif and 1.1 to 1.2 for headings, measure 45 to 75 characters.
3. **Spacing:** a 4 px base with named section and stack steps; one page gutter per breakpoint.
4. **Radii and surfaces:** 6 px controls, 10 px objects, none on text blocks; flat fills; one elevation for open layers.
5. **Motion tokens:** 150 and 200 ms, one ease-out curve.
6. **Responsive rules:** 375 px first; Tailwind's default breakpoints (640, 768, 1024, 1280 px); 16 px text fields on touch; the header's action visible at every width.
7. **Budgets (per public page):** JavaScript no more than today's 141 KB gzip (the framework floor); CSS at most 12 KB gzip (from 17.1), dashboard styles kept off public pages where Next.js allows; fonts at most 60 KB (57 KB measured) with only the heading face preloaded; home HTML at most 20 KB gzip (from 32.5); Lighthouse mobile 95+ on every public page, LCP 2.0 s or less, TBT 200 ms or less, CLS 0.02 or less.
8. **Components:**
   - **Keep, restyle:** `Button`, `ButtonLink`, `Input`, `Textarea`, `Alert`, `Badge`, `Skeleton`, `StatusMessage`, `AuthShell` (simplified), `LegalPage`, `ProjectShowcase`, `ProjectCta`, `StackMap` (redrawn as the load path), the dashboard components, `ChatLauncher`, `ChatPanel`, `DiscoveryFlow`, `OpenChatButton`, `SiteNav`, `SiteHeader`, `SiteFooter`.
   - **New:** `LoadPath` (the drawing, server-rendered SVG and HTML, no JavaScript), one `LiveProducts` list.
   - **Remove:** `HeroSystem`, `TechnologyStackOrbit`, `StackCard`, the four layer illustrations and `ArtSheet`, `CursorReadout`, `RevealWords`, `DashboardPoster`, `LiveSystemsList` (merged), `orbit-keyframes.css` and its generator script.
9. **Migration:** the new roles are added beside the old ones; the old theme classes are re-pointed to the new palette in the first step, so every page changes colour and type together and nothing is half-styled; legacy tokens and CSS are deleted only after `grep` shows no consumers.

## 10. Implementation sequence

One section at a time; each is proposed, built, verified against `phase-5-standards.md`, recorded in `phase-5-progress.md`, committed, pushed and shown for approval (standards section 10).

1. **Foundation and home hero.** Tokens, fonts and base styles for the whole site (old theme classes re-pointed so every page stays coherent); then the new home hero. Removes the pinned scene, orbit, `CursorReadout`, column guides and side labels.
2. **Header and navigation**, desktop and phone (action visible beside Menu). Removes the frame and scroll meters.
3. **Footer and contact.** Direct contact beside the planner; the closing slogan band goes.
4. **Home: live products** with their load paths (replaces "Try before you hire" and the home sample dashboard).
5. **Home: selected work** (zero, one and several projects).
6. **Home: about** (the person and the background) and GitHub activity. Then a pull request is proposed for a Netlify Deploy Preview (shell and home page done).
7. **Work index.**
8. **Case study** (summary first, decisions, load path).
9. **`/saas`** (demo kept, outline fixed, copy).
10. **SaaS sign-in pages.**
11. **Creator Dashboard and settings.**
12. **Admin pages** (titles fixed).
13. **Privacy, terms, 404 and error pages.**
14. **Assistant panel and planner look** (behaviour unchanged).
15. **Close:** legacy CSS and tokens removed, `DESIGN-SYSTEM.md` rewritten, budgets and Lighthouse on every page, `code-review`, `simplify`, `security-review`; launch steps stay with the user (handover 8.8).

## 11. Needs the user

**Content** (only the user can supply it; sections that need it use the true content already on the site until it arrives):

1. **A public email address** for clients and for privacy requests (today only LinkedIn).
2. **A photo of yourself** for the About section (optional, recommended: people hiring a freelancer look for the person).
3. **Your background in a few sentences, in your words:** where you studied civil engineering, any engineering work, and why you moved to software. The assistant's notes say B.Sc. in Civil Engineering; nothing more is used without you.
4. **Case studies:** at least two real projects published through the admin, with a live link or screenshots. Until then the live products fill the work section.

**Action:** turn off the "Powered by Netlify" badge if the Free plan allows (Netlify: Project configuration, General). Until it is settled, nothing important goes in the bottom corners.

**Removals in this plan** (approving the audit approves these): the pinned hero scene and stack orbit, the cursor readout, word reveals, viewport frame, scroll meters, column guides and side labels, glazed surfaces, the sample dashboard on the home page (it stays on `/saas`), monospace uppercase styling, Inter Tight and Geist Mono, and the terracotta and sand palette.
