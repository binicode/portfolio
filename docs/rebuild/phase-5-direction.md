# Rebuild Phase 5: visual identity and direction

- **Date:** 2026-12-02
- **Branch:** `rebuild/phase-5-redesign`
- **Brief:** the user's message of 2026-12-02 with a reference image: reconsider the identity from the reference without copying it; a hero with its impact and simplicity that says who Biniyam is, what he builds and why to look at the work; one coherent system across every page and feature; an exceptionally simple experience with projects reachable from the first screen and a dashboard focused on essentials.
- **Replaces:** `phase-5-audit.md` sections 8 (direction), 9 (design-system plan) and 10 (sequence). The audit's findings (sections 1 to 7) and its content needs (section 11) still stand.
- **Status:** proposed; no project code changes until the user approves it.
- **Specimen:** built outside the repository (static HTML with the real fonts) and shown to the user as screenshots: the hero at 1440, 768 and 375 px in both themes, and a system sheet (tokens, type, actions, form, case-study facts and request path, dashboard, admin row, assistant) in both themes.

## 1. The reference, read

What makes it work, and is worth carrying over:

1. **One statement at an extreme scale.** Heavy, tightly set capitals fill the width; everything else is small. The scale contrast is what gives the impact.
2. **Few elements, each sure of its job.** A name, a short navigation, one statement, one action.
3. **A dark field with one hot colour that marks what matters.**
4. **A theme switch** in the header.

What is not carried over: the "NOT A TEMPLATE" sticker (a claim the page should prove, not make), a second accent colour (lime), the decorative background arcs, the slogan copy, and monospace capitals for labels.

**The honest risk.** A near-black page with one vermilion or orange accent and small monospace labels is itself one of the clusters that marks generated design (`phase-5-research.md` 1.3, clusters 2 and 5). Following the reference's look alone would trade one generated look (today's cream and terracotta) for another. What keeps this direction specific is that every choice below is taken from the subject (civil engineering and its infrastructure), the content is this person's own, and decoration is cut wherever it doesn't carry information. Each section's default check (`phase-5-standards.md` section 10) tests this again.

## 2. Research behind the choices

| Question | Finding | Source |
| --- | --- | --- |
| Dark or light by default? | Light mode reads better for people with normal vision, and the gap grows as text gets smaller. NN/g doesn't recommend dark as the only mode, but strongly recommends letting people switch, above all in frequently used apps. | NN/g, "Dark Mode vs. Light Mode: Which Is Better?" (2020) |
| Where can capitals be used? | All caps suit short, glanceable labels; they slow reading of headings and paragraphs (about 10%). | NN/g, on glanceable fonts and all-caps text |
| What should a dashboard show first? | The few numbers a person checks most, readable at a glance on one screen; detail on demand. | NN/g, dashboards (at-a-glance, single-screen view) |
| Which colour says "work in progress" in the built environment? | Orange diamond signs mark roadworks in the countries that follow the US MUTCD convention; fluorescent yellow-green is reserved for pedestrian and bicycle signs. Roadwork signs carry black legends on orange. | Wikipedia, "Roadworks"; MUTCD sign colours |
| Which lettering belongs to civil infrastructure? | Highway Gothic, the FHWA road-sign alphabet, was designed for legibility at distance and speed. Overpass is "inspired by Highway Gothic" (Delve Fonts; OFL). | Wikipedia, "Highway Gothic"; Overpass README |
| How should the fonts load? | Self-hosted woff2, preload the font used by the largest contentful paint, choose `font-display` with layout shift in mind. | web.dev, font best practices |

## 3. The identity

### 3.1 What the site says

Unchanged from the audit: Biniyam Abera is a freelance full-stack engineer in Addis Ababa who builds web products end to end. He trained as a civil engineer, and works out how a system carries its load, and where it can fail, before he builds it. Two products he built run on this site, and a visitor can use both.

### 3.2 The idea: the load path, drawn in work-zone orange

In a structure, the load path is the route a force takes to the ground. In a web product, a request travels from the screen through the API to the data and out to the services. The site's one bold device is **an orange line that carries the eye along that path**:

- **Hero:** the line leaves the end of the statement, runs to the edge and drops to the one action ("See the work"). It is the page's only decoration and it leads somewhere.
- **Case studies and products:** the real request path of each project, drawn from its stack data, with the checks marked where they happen ("validated", "signed").
- **Dashboard charts:** the trend line is the same orange.

Orange always means the same two things: **the path, and the action**. Never a background wash, never a decorative fill, never one accented word in a headline.

### 3.3 Typography: one family, two cuts

- **Overpass** (Highway Gothic lineage, OFL) for everything a person reads:
  - **Display: weight 900, capitals, tracking −0.045em, line height 0.86.** Only for the hero statement and one-word section titles ("Work", "About"): short, glanceable, per the NN/g caps evidence.
  - **Headings: 800 and 700 in sentence case.** Body 400 at 17 px on phones, 18 px on desktop, line height 1.6, measure under 70 characters.
  - Navigation and buttons 600 to 700, sentence case.
- **Overpass Mono** only where the content is data: dates, figures in tables, request-path annotations, the location and time zone line. Never for buttons, navigation or section labels.
- **Why one family:** the reference's force comes from a single typographic voice; Overpass carries display, headings and long text; and it saves the serif's 31.6 KB. The earlier plan's Source Serif 4 is dropped (it was never shipped).
- **Measured subsets (Latin):** Overpass 400 to 900, 27.6 KB; Overpass Mono 400 to 500, ASCII, 12.2 KB; total 39.8 KB (today 36.2 KB). Self-hosted through `next/font/local`, which preloads and generates the fallback metrics; only Overpass is preloaded.

### 3.4 Colour

Two themes from one set of roles. Contrast computed with the WCAG formula; text pairs need 4.5:1, controls and chart lines 3:1.

**Dark (default): asphalt, road-marking white, concrete grey, work-zone orange**

| Role | Value | Contrast on `bg` |
| --- | --- | --- |
| `bg` (asphalt) | `#101113` | |
| `surface` | `#17191C` | |
| `raised` | `#1F2226` | |
| `line` (dividers only) | `#2B2F34` | |
| `field` (control borders) | `#6B7178` | 3.8:1 (3.6 on surface) |
| `text` (road-marking white) | `#EEECE6` | 16.0:1 |
| `muted` (concrete) | `#A2A09A` | 7.2:1 (6.1 on raised) |
| `accent` (work-zone orange) | `#FF6B1F` | 6.6:1, also usable as text |
| `accent-hover` | `#FF8547` | |
| `on-accent` (black legend) | `#101113` | 6.6:1 on orange, 7.8:1 on hover |
| `error` | `#FF8A7A` | 8.3:1 |
| `success` | `#7BD88F` | 10.9:1 |

White on orange is 2.9:1 and fails, which matches the roadworks convention anyway: black on orange.

**Light (the switch): paper, ink, the same orange**

| Role | Value | Contrast on `bg` |
| --- | --- | --- |
| `bg` (paper) | `#F3F2EE` | |
| `surface` | `#FFFFFF` | |
| `raised` | `#EAE8E2` | |
| `line` | `#D9D7D0` | |
| `field` | `#8A8A84` | 3.1:1 (3.5 on surface) |
| `text` (ink) | `#141517` | 16.3:1 |
| `muted` | `#5C5B56` | 6.1:1 |
| `accent` (fills only) | `#FF6B1F` | 2.5:1: never text or a chart line on paper |
| `accent-text` (orange as text and lines) | `#B8430A` | 4.9:1 (5.5 on surface; 4.5 on raised, so not used there) |
| `on-accent` | `#141517` | 6.4:1 on orange |
| `error` | `#B42318` | 5.9:1 |
| `success` | `#2E6B3A` | 5.7:1 |

Rules: green only for live and success states; error and success always with a word or icon, never colour alone; the orange button on paper is identified by its 6.4:1 label (the fill itself is 2.5:1 against paper, which WCAG 1.4.11 allows when the label identifies the control).

### 3.5 Theme switch

- **Dark is the default**: it is the identity the user chose. The header has a switch to light, and the choice is remembered on that device.
- An inline script in `<head>` sets the theme before the first paint so there is no flash (the CSP already allows inline scripts, `lib/security-headers.ts`); without JavaScript the page stays dark.
- The switch is a small client component (a button with `aria-pressed` and a visible label for screen readers); everything else stays a Server Component.
- The browser theme colour and the Open Graph image follow the dark theme.

### 3.6 Layout

- Left-aligned on a 12-column grid at desktop; page gutters 16, 40 and 64 px (phone, tablet, wide).
- Rows and lists, separated by hairlines, instead of card grids. Cards only for objects (a dashboard panel, the assistant).
- Radius 6 px on controls, 10 px on objects; no shadows except for layers that open (menu, assistant panel).
- Phones are designed, not shrunk: the hero statement wraps to four lines, the action is full width, the orange line becomes the bar beside the introduction, and the selected-work links sit within the first two screens.

### 3.7 Motion and words

Unchanged from the audit: motion only in answer to the visitor (150 and 200 ms, ease-out; nothing on load, nothing tied to scrolling; none under reduced motion). Words say what something is and does, name the person, and a call to action says what happens.

## 4. Simplification

The visitor's three questions (who, what, why look) are answered on the first screen, and every project is one click from it.

- **Navigation:** Work, About, Contact, the theme switch and "Plan your project" (desktop); the name, "Plan your project" and Menu (phone). **SaaS leaves the main navigation**: the Creator Dashboard is a project, so it is reached from Work and the home work list, and from the footer.
- **Home, in order:**
  1. **Hero:** location and role; the statement "From structures to software."; one sentence naming the person and what he builds; "See the work"; links straight to each project.
  2. **Work:** one list of every project, live products first (each says "Live on this site"), case studies after. This merges the two renderings of the live products (audit 5.2).
  3. **About:** the person and the background, short; GitHub activity folded in as the latest three items instead of its own section.
  4. **Contact:** the planner and the direct contact (email when the user provides one; LinkedIn until then).
- **Creator Dashboard:** the three headline numbers and one trend on the first screen, with the single next action for the state (subscribe, connect a source); repositories and activity below. Settings unchanged in function.
- **Admin:** the same tokens, denser tables (15 px), unique page titles.
- **Assistant:** panel on `surface`, the visitor's messages on `raised`, answers as plain text with their sources linked in orange; the launcher is an inverse pill (white on asphalt) so it doesn't compete with the page's one orange action.

## 5. How each area adapts

| Area | What it becomes |
| --- | --- |
| Home | As in section 4. Today's pinned scene, orbit and sample dashboard go (audit section 7). |
| Work index | The same list as the home work section, with year, role and stack per row. |
| Case study | Summary first; facts column (year, role, stack, links); the request path drawn in orange; decisions, constraints and the result in the reading column. |
| `/saas` | The dashboard demo stays and leads; the engineering facts stay; stock copy goes; the outline is fixed. |
| Sign-in pages | One centred form column with the name and a single line of context; the teal marketing panel goes. |
| Creator Dashboard | As in section 4; stat figures in Overpass 800 with tabular numerals; changes in `success` with the word ("this week"). |
| Admin | As in section 4. |
| Privacy, terms, 404, errors | Reading layout, same tokens; content unchanged. |
| Assistant and planner | As in section 4; behaviour unchanged. |

## 6. Removals and changes to approve

Approving this direction approves:

1. The dark default with a light switch (new: a theme switch did not exist).
2. Overpass and Overpass Mono replacing Inter Tight and Geist Mono; Source Serif 4 and the teal palette from the earlier plan dropped.
3. The orange accent replacing terracotta, teal and sand everywhere, including the dashboard, admin and assistant.
4. SaaS out of the main navigation (still reached from Work, the home work list and the footer).
5. GitHub activity folded into About (latest three items) instead of its own home section.
6. Everything already listed in the audit (section 11, "Removals in this plan"): the pinned hero scene and stack orbit, the cursor readout, word reveals, the viewport frame, scroll meters, column guides and side labels, glazed surfaces, the home sample dashboard (it stays on `/saas`), and monospace capitals.

## 7. Design-system plan

Values are set and verified in step 1 and recorded in `phase-5-design-system.md`; `client/DESIGN-SYSTEM.md` is rewritten as sections land.

1. **Colour roles** as in section 3.4, defined once for each theme on `[data-theme]`, exposed to Tailwind through `@theme`. Chart series: `accent` (dark) or `accent-text` (light) plus `muted` for comparison, both 3:1 or more.
2. **Type scale:** display (clamp 46 to 140 px), h1, h2, h3, lead (20 px), body (17/18 px), small (15 px), data (Overpass Mono 13 px). Ratio near 1.25 below display.
3. **Spacing:** 4 px base, named section and stack steps, the three gutters.
4. **Radii and surfaces:** 6 px controls, 10 px objects; flat fills; one elevation for open layers.
5. **Motion tokens:** 150 and 200 ms, one ease-out curve.
6. **Responsive rules:** 375 px first; breakpoints 640, 768, 1024, 1280 px; 16 px text fields on touch; the header action visible at every width; targets at least 24 px, and 44 px for primary touch targets (header action, Menu, form buttons; the specimen's 40 px header buttons grow on touch).
7. **Budgets per public page:** JavaScript no more than today's 141 KB gzip; CSS at most 12 KB gzip (from 17.1); fonts at most 45 KB (39.8 measured); home HTML at most 20 KB gzip (from 32.5); Lighthouse mobile 95+ on every public page, LCP 2.0 s or less, TBT 200 ms or less, CLS 0.02 or less.
8. **Components:** as in the audit (9.8), plus `ThemeSwitch` (client, small) and the pre-paint theme script; `LoadPath` (server-rendered, no JavaScript) and one `ProjectList` replacing both live-product renderings.
9. **Migration:** new roles beside the old; the old theme classes re-pointed to the new palette in step 1 so every page changes together and nothing is half-styled; legacy tokens and CSS deleted only after `grep` shows no consumers.

## 8. Sequence

One section at a time, each proposed, built, verified against `phase-5-standards.md`, recorded in `phase-5-progress.md`, committed, pushed and shown to the user (standards section 10).

1. **Foundation and home hero:** tokens for both themes, fonts, base styles site-wide, the theme switch and pre-paint script; then the new hero. Removes the pinned scene, orbit, cursor readout, column guides and side labels.
2. **Header and navigation**, desktop and phone (SaaS out, Menu, frame and scroll meters removed).
3. **Home work list** (one list, live products first, request paths).
4. **Home about and contact, and the footer** (GitHub activity folded in; direct contact). Then a pull request is proposed for a Netlify Deploy Preview.
5. **Work index.**
6. **Case study.**
7. **`/saas`.**
8. **Sign-in pages.**
9. **Creator Dashboard and settings.**
10. **Admin pages.**
11. **Privacy, terms, 404 and error pages.**
12. **Assistant panel and planner look.**
13. **Close:** legacy CSS and tokens removed, `DESIGN-SYSTEM.md` rewritten, budgets and Lighthouse on every page, `code-review`, `simplify`, `security-review`.

## 9. Needs the user

Unchanged from the audit, section 11: a public email address, a photo (optional, recommended), the background in a few sentences, at least two real case studies, and turning off the Netlify badge if the Free plan allows.
