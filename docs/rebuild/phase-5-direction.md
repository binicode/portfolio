# Rebuild Phase 5: visual identity and direction

- **Date:** 2026-12-02 (second version, same day)
- **Branch:** `rebuild/phase-5-redesign`
- **Brief:** the user's second message of 2026-12-02: take full ownership of the UI/UX direction; don't assume the dark theme, the orange accent, the existing layouts or the user's earlier preferences are right; research best-in-class portfolio, SaaS dashboard and product design; then set the strongest direction. Objectives: a distinctive identity, a hero that says who, what and the value, projects easy to find from the home page, every feature easy to find, a simple dashboard, one system across portfolio, dashboard and SaaS, with typography, spacing, hierarchy, usability, accessibility, responsiveness and performance first.
- **Replaces:** the first version of this file (commit `c6c5452`, dark default with orange actions, built from the user's reference image) and `phase-5-audit.md` sections 8 to 10. The audit's findings (sections 1 to 7) and its content needs (section 11) still stand.
- **Content:** the user supplied their background, a photo, a public email address and three case-study drafts on 2026-12-02 (section 12); the hero and About below use them.
- **Status:** proposed; no project code changes until the user approves it.
- **Specimen:** static pages with the real font, outside the repository, shown to the user as screenshots: the home page at 1440, 768 and 375 px in light and dark, and a system sheet (tokens, type, actions, form, dashboard, admin row, assistant) in both themes.

## 1. Who the site serves

| Visitor | What they came to do | What the design must make easy |
| --- | --- | --- |
| **Prospective client** (founder or small business with a product to build) | Decide in a minute whether to trust this person with it | Who he is, what he builds, proof they can try, how to start |
| **Creator Dashboard subscriber** | Check their numbers; manage the subscription | The numbers at a glance; the one thing to do next; settings and billing one click away |
| **Owner** (admin) | Publish projects, read enquiries | Dense, plain lists; one action per row |

## 2. Research

### 2.1 What the evidence says

| Question | Finding | Source |
| --- | --- | --- |
| How fast is a site judged, and on what? | Within 17 to 50 ms visitors judge appeal, mostly on visual complexity; prototypicality (looking like what they expect for the category) matters as much by 500 ms. **Low complexity and high prototypicality were rated most appealing.** Builds on Lindgaard et al. (2006): first impressions within 500 ms are consistent | Tuch et al. (2012), *IJHCS* 70(11), Google Research (paper and blog summary, read through search results; the hosts are not reachable from this environment) |
| What creates hierarchy? | Contrast, scale and grouping. No more than three type sizes per view; at most two large elements; about two primary and two secondary colours; don't rely on colour alone; check with a squint test | NN/g, "Visual Hierarchy in UX: Definition" (read in full) |
| What should a dashboard be? | A single-screen, at-a-glance view, not an exploration tool. Encode quantities by length and 2D position (bars, lines); avoid pies, donuts, gauges and 3D; colour only as a secondary cue for categories | NN/g, "Dashboards: Making Charts and Graphs Easier to Understand" (read in full) |
| Light or dark? | Light reads better for people with normal vision; NN/g recommends letting people choose, especially in frequently used apps | NN/g, dark mode (2020; already in `phase-5-research.md`) |
| Capitals for headings? | Fine for short glanceable labels; slower for headings and text | NN/g (already in `phase-5-research.md`) |
| Is there a best font? | No: across 16 fonts and 352 readers, each person's fastest and slowest font differed by about 35% in speed, with no single font best for all. Set a legible family well and respect the reader's settings | Wallace et al. (2022), *ACM TOCHI* (abstract and summaries) |
| How do leading product teams get there? | Linear's 2024 redesign aimed at **hierarchy, balance and density**: a display cut of its typeface for headings, themes generated in a perceptual colour space (LCH) so light and dark match, and fewer icons; its 2026 refresh aimed at a calmer, more consistent interface. Stripe rebuilt its palette in CIELAB so every hue reaches the same contrast | Linear blog and changelog; Stripe, "Designing accessible color systems" (through search results; hosts not reachable here) |
| What makes standout engineer portfolios? | They show the work itself (live demos), say who and what on the first screen, use writing as proof, stay restrained, and load fast; a speed test found showy sites slow on real phones | Portfolio roundups (Gleam Studio, Waida Studio, speed-tested review, 2026): opinion, not data |
| Homepage, trust, navigation, motion | Already researched: say who and what at a glance and show real samples (NN/g homepage); credibility from design quality, disclosure, current content, links out; visible navigation on desktop; motion only in answer to the visitor | `phase-5-research.md` sections 1.4 and 2 |

Tools used: `ui-ux-pro-max` for checklists only (its portfolio pattern: neutral background so the work leads, minimal accent; empty states that offer the next action; line charts for trends with at least four points and a data-table fallback). `frontend-design` for the default check (section 9).

### 2.2 What this means

1. **Familiar structure, distinctive detail.** Distinctiveness must not come from an unusual layout (it lowers prototypicality and appeal). It comes from the type, one signature device, the real products and the writing.
2. **One job per colour.** Ink for text and actions, one signal colour for one meaning, green and red only for status.
3. **Show, don't claim.** The two live products are the strongest proof; they belong on the first screen.
4. **The dashboard answers "how am I doing?" in one look**, then offers the next step.

## 3. The first proposal, re-examined

| First proposal | Decision | Why |
| --- | --- | --- |
| Dark by default | **Follow the device; light when it has no dark preference.** A switch overrides it | Light reads better (NN/g); professional-services sites are mostly light, so it is the prototypical choice for this audience (Tuch); near-black with one hot accent is a known generated look |
| Orange for buttons, links and headline words | **Ink is the action colour; orange marks only the path** (lines, diagram connections, chart lines, focus) | One colour, one meaning. Orange at that hue can't be text on a light page (2.9:1), and in a dashboard an orange button or text reads as a warning |
| All-caps 900 display | **Sentence case, 800** | Capitals slow headings (NN/g); sentence case reads calmer and more confident |
| Overpass plus Overpass Mono | **Overpass only** | Overpass has tabular figures (measured: 0000 and 1111 render at the same width with `tabular-nums`), so the mono is not needed; monospace data labels are a template tell |
| "From structures to software." | **"Full-stack engineer. Trained as a civil engineer."** | Says who and what in plain words; "From X to Y" is a stock formula |
| Orange line from headline to button | **Kept as the signature, as a beam and column** that frames the live products | Same idea, now leading to the proof rather than to a button |

## 4. The direction: show the structure

**The idea.** A civil engineer shows how a structure carries its load. This site shows how each product is built and lets you use it. The page stays quiet and conventional; the structure is drawn in one signal-orange line, and only the structure is.

### 4.1 Hero

- **Statement (h1):** "Full-stack and AI engineer. Trained as a civil engineer." (the user's own title: full-stack software developer and AI engineer). Two parallel lines, 104 px on wide screens, 40 px on phones, 800 weight, tight tracking.
- **Beam and column:** an orange line runs under the statement across the page (the beam) and turns down into the "Running on this site" column (the column). On phones it frames the live products as a corner (top and left).
- **Lead (who, what, value):** "I'm Biniyam Abera. I build SaaS platforms, AI applications and the integrations between them, and I plan each one like a structure: for the load it will carry and the places it could fail." Then: "Six years managing construction projects before software. Freelance, working remotely from Addis Ababa (UTC+3)."
- **Proof, on the first screen:** "Running on this site": Creator Dashboard ("Try it") and AI knowledge assistant ("Ask it"), each with one line, then "All work". On a 375 × 812 phone the first product is visible without scrolling.
- **The photo is not in the hero.** A variant with the portrait beside the statement was built and compared: the statement dropped to four lines, the live products were pushed down, the crop turned the softbox edges into stray black wedges, and the view had three large elements against NN/g's two. The portrait gets full strength in About instead.
- **One primary action:** "Plan your project" in the header (ink), at every width. The hero's own starting points are the products.

### 4.2 Typography

- **Overpass, one family.** Inspired by Highway Gothic, the US road-sign lettering designed for legibility at distance and speed; and an overpass is a bridge. Variable 400 to 800, Latin subset **27.6 KB**, self-hosted through `next/font/local` with fallback metrics and preload. Code (case studies only) uses the system monospace, so no second download.
- **Scale (at most three sizes per view):** display clamp(40 px, 7vw, 104 px) / 800 / −0.04em / 0.98; page title clamp(34, 4.4vw, 60) / 800; section heading clamp(28, 3vw, 40) / 800; group heading 22 / 700; lead 20; body 17 (phone) and 18 (desktop) / 1.6; small and labels 15 / 600 in sentence case. Measure under 70 characters. Figures in tables and stats use tabular numerals.

### 4.3 Colour

Contrast computed with the WCAG formula. Text needs 4.5:1; controls and meaningful lines need 3:1.

| Role | Light | Dark | Notes |
| --- | --- | --- | --- |
| `bg` | `#FFFFFF` paper | `#111214` asphalt | |
| `subtle` | `#F5F5F3` | `#1A1B1E` | Dashboard canvas, visitor messages, code |
| `line` | `#E3E3E0` | `#2B2D31` | Dividers only |
| `field` | `#85857F` (3.7:1) | `#6E7279` (3.9:1) | Control borders |
| `text` | `#141517` ink (18.3:1) | `#EDEDEA` (16.0:1) | |
| `muted` | `#5E5E59` (6.5:1) | `#A3A39E` (7.4:1) | |
| `action` / `on-action` | ink / white (18.3:1) | `#EDEDEA` / `#111214` (16.0:1) | Primary buttons |
| `signal` | `#EE5A12` (3.4:1; 3.2 on subtle) | `#EE5A12` (5.5:1) | **Lines only, never text or fills behind text:** the beam and column, load paths, chart lines, focus ring, current-page and link-hover underline |
| `error` | `#B42318` (6.6:1) | `#FF8A7A` (8.2:1) | Always with an icon and words |
| `success` | `#2E6B3A` (6.4:1) | `#7BD88F` (10.8:1) | Live status and positive changes, always with words |

One orange value serves both themes because it sits between 3:1 on white and 3:1 on asphalt. There is no warning colour: a problem is an error, anything else is said in words.

### 4.4 Theme

- On first visit the site follows the device setting (`prefers-color-scheme`); a switch in the header overrides it and is remembered on that device.
- An inline script in `<head>` applies a remembered choice before the first paint (the CSP allows inline scripts: `lib/security-headers.ts`); without JavaScript the device setting still applies through CSS.
- The switch is a small client component (`aria-pressed`, an accessible name); everything else stays a Server Component.

### 4.5 Layout, surfaces and motion

- Left-aligned, 12 columns on desktop, page gutters 16, 40 and 64 px, content up to 1440 px.
- Lists and rows separated by hairlines, not card grids. Panels only for objects (dashboard panels, the assistant). Radius 6 px on controls, 10 px on panels. One shadow, for layers that open (menu, assistant).
- Motion only in answer to the visitor: 150 and 200 ms, ease-out; nothing on load or tied to scrolling; none under reduced motion.
- Words: say what something is and does; a button says what happens; sentence case everywhere.

## 5. Finding projects and features

- **Header (desktop):** name; Work, About, Contact; theme switch; "Plan your project". **Phones:** name ("Biniyam" below 420 px), "Plan your project", Menu (44 px targets).
- **SaaS leaves the main navigation:** the Creator Dashboard is a project, reached from the hero (first screen), the Work list and the footer. Subscribers reach "Log in" from the Creator Dashboard page and the footer.
- **Home, in order:** hero with the live products → **Work** (every project as a row: name, one line, year and type, "Live on this site", "Try it" and "How it's built", and its **load path**: the real request route with the checks where they happen) → **About** (the black-and-white portrait beside the user's background: Adama Science and Technology University, six years of project management at Skyrise Construction PLC after site engineering at Bahet Construction PLC, the Meta and IBM certificates, what he builds now; GitHub activity folded in as the latest three items) → **Start a project** (the planner, plus direct contact).
- **Work index:** the same rows as the home Work section, so a project looks the same everywhere.

## 6. The dashboard

- **First screen, in this order:** the one next action for the account's state (subscribe, connect a source, fix a failed payment); three headline numbers with their weekly change in words; one trend as a line chart. Repositories, videos and mentions come below.
- Charts: lines and bars only, the signal colour for the main series, the latest value labelled, a data table available; no gauges or donuts (NN/g).
- Empty and paywall states say what is missing and offer the action.
- The canvas is `subtle` with plain `bg` panels, so the dashboard reads as a tool while using the same type, colours and controls as the portfolio.

## 7. Every area

| Area | What it becomes |
| --- | --- |
| Home | Sections 4 and 5. The pinned scene, orbit and home sample dashboard go (audit section 7) |
| Work index | Section 5 |
| Case study | Summary first; facts (year, role, stack, links); the load path; decisions, constraints and result in a reading column |
| `/saas` | The live demo leads; the engineering facts stay; stock copy goes; the heading outline is fixed |
| Sign-in pages | One form column with the name and one line of context; the teal marketing panel goes |
| Creator Dashboard and settings | Section 6 |
| Admin | Same tokens, denser tables (15 px), unique page titles |
| Assistant and planner | Panel on `bg` with the one shadow; the visitor's messages on `subtle`; sources as links with a signal underline; launcher as an ink pill with a signal ring. Behaviour unchanged |
| Privacy, terms, 404, errors | Reading layout; content unchanged |

## 8. Approving this direction approves

1. The theme follows the device, with a switch (new).
2. Overpass replacing Inter Tight and Geist Mono.
3. Ink as the action colour and orange as the signal line, replacing terracotta, sand and teal everywhere, including the dashboard, admin and assistant.
4. SaaS out of the main navigation (reached from the hero, Work and the footer).
5. GitHub activity folded into About.
6. The removals already listed in the audit (section 11): the pinned hero scene and stack orbit, the cursor readout, word reveals, the viewport frame, scroll meters, column guides and side labels, glazed surfaces, the home sample dashboard (it stays on `/saas`), and monospace capitals.

## 9. Default check

What a generator produces for "minimal developer portfolio, light": a centred "Hi, I'm … 👋", a gradient blob, Inter, a tech-logo wall, a grid of rounded project cards with screenshots, blue or purple accents, testimonials and a closing call-to-action band. This direction keeps none of these. What it shares with them is a light, calm page, deliberately, because that is what this audience expects (section 2.1). The remaining risk is looking plain; what carries recognition is the Overpass statement, the beam-and-column line and load paths, the live products on the first screen, and specific writing. Each section's own default check (`phase-5-standards.md` section 10) tests this again.

## 10. Design-system plan

Values are set in step 1 and recorded in `phase-5-design-system.md`; `client/DESIGN-SYSTEM.md` is rewritten as sections land.

1. **Roles** as in 4.3, defined on `:root` with `prefers-color-scheme` and on `[data-theme]`, exposed to Tailwind through `@theme`.
2. **Type scale** as in 4.2.
3. **Spacing:** 4 px base, named section and stack steps, the three gutters.
4. **Radii and surfaces:** 6 px controls, 10 px panels, flat fills, one elevation.
5. **Motion tokens:** 150 and 200 ms, one ease-out curve.
6. **Responsive:** 375 px first; breakpoints 640, 768, 1024, 1280; 16 px text fields; header action at every width; targets at least 24 px and 44 px for primary touch targets.
7. **Budgets per public page:** JavaScript no more than today's 141 KB gzip; CSS at most 12 KB gzip (from 17.1); fonts at most 35 KB (27.6 measured, from 36.2); home HTML at most 20 KB gzip (from 32.5); Lighthouse mobile 95+ on every public page, LCP 2.0 s or less, TBT 200 ms or less, CLS 0.02 or less.
8. **Components:** as in the audit (9.8), plus `ThemeSwitch` (client, small) and the pre-paint script, `LoadPath` (server-rendered, no JavaScript) and one `ProjectRow` used by the home page and the Work index.
9. **Migration:** new roles beside the old; old theme classes re-pointed in step 1 so every page changes together; legacy tokens and CSS deleted only after `grep` shows no consumers.

## 11. Sequence

One section at a time: proposed, built, verified against `phase-5-standards.md`, recorded in `phase-5-progress.md`, committed, pushed and shown to the user.

1. **Foundation and home hero:** tokens for both themes, the font, base styles site-wide, theme switch and pre-paint script; then the new hero. Removes the pinned scene, orbit, cursor readout, column guides and side labels.
2. **Header and navigation**, desktop and phone (SaaS out; frame and scroll meters removed).
3. **Home Work list** with load paths.
4. **Home About and Start a project, and the footer.** Then a pull request is proposed for a Netlify Deploy Preview.
5. **Work index.**
6. **Case study.**
7. **`/saas`.**
8. **Sign-in pages.**
9. **Creator Dashboard and settings.**
10. **Admin pages.**
11. **Privacy, terms, 404 and error pages.**
12. **Assistant panel and planner.**
13. **Close:** legacy CSS and tokens removed, `DESIGN-SYSTEM.md` rewritten, budgets and Lighthouse on every page, `code-review`, `simplify`, `security-review`.

## 12. Content from the user (2026-12-02)

| Content | Where it goes | Notes |
| --- | --- | --- |
| **Background** | About section; the hero's meta line; the assistant's knowledge base (`server/src/modules/ai-chat/knowledge-base.content.ts`) updated to the same facts in step 4 | Used in the user's words, lightly edited for the web; nothing added |
| **Photo** (black and white, profile, 1333 × 2000) | About, beside the background; a candidate for the Open Graph image (decided at the SEO pass) | No EXIF or location data (checked). Kept in `client/src/assets/` so it survives the container. Grayscale WebP at 800 × 1000 is 11 KB; served through `next/image` with fixed dimensions (no layout shift) and lazy loading below the fold |
| **Public email address** | Start a project, footer, privacy page | Shown on the site but kept out of the public repository: it is read from `NEXT_PUBLIC_CONTACT_EMAIL`, which the user sets once in Netlify (exact steps given at step 4). Until then the site keeps LinkedIn |
| **Case study: portfolio and SaaS platform** | Work, as this site's own case study | The shop was removed from the site in November 2026, so the case study describes the platform as it is now (portfolio, admin, Creator Dashboard, assistant) and mentions the shop as retired. Per the user: it does not claim that every production path is verified |
| **Case study: AI knowledge assistant** | Work, with its load path | Live on the site |
| **Case study: headless Shopify integration** | Work, marked as retired | No live demo; screenshots only if they can be produced from the repository's history |
| **The three linked images** | **Not used** | They are other people's work (a BI developer's portfolio image, another developer's GitHub project, a Dribbble shot by Rahat Kabir). Case studies use real screenshots of the user's own products, captured from the running site |

Case studies are content in the database, published through the admin. At the case-study step (11, step 6) they are drafted in the agreed structure (summary, context, constraints, decisions, result) for the user to review and publish.

**Still with the user:** turning off the Netlify badge if the Free plan allows, and the one Netlify setting for the email at step 4.
