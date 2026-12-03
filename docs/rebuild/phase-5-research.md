# Rebuild Phase 5: research

- **Date:** 2026-12-02
- **Branch:** `rebuild/phase-5-redesign`
- **Brief:** the user's Phase 0 and Phase 1 instructions of 2026-12-02 (tools, AI-generated patterns, standards, current practice), which cover handover steps 8.2 to 8.4.
- **Method:** primary sources first, fetched with `curl` and read as text. Industry blogs were used only to find the primary source or, where none exists, are marked as opinion. Each source carries its publication or last-updated date.

## 1. What makes a website look AI-generated

### Evidence

| Source | Date | Finding |
| --- | --- | --- |
| Shin et al., [Interrogating Design Homogenization in Web Vibe Coding](https://arxiv.org/abs/2603.13036), University of Washington | 2026-03-13 | Generative AI "reproduces dominant style conventions found in training data", and "the push for frictionless generation can exacerbate homogenization". Mitigation: **productive friction**, which means deliberate steps that challenge the default output |
| Imteyaz et al., [Design Theater](https://arxiv.org/abs/2607.22928) | 2026-07-24, revised 07-31 | 120 interfaces from five generative UI tools: over 25% of their stated design rationales were not implemented (34% for functional requirements), and the tools converged "in visual appearance and layout organization" |
| Boussioux et al., [One Tool, One Taste?](https://arxiv.org/abs/2609.38183) | 2026-08-05 | 73 sites built with one tool under an assignment that rewarded originality: 88% fell into six visual clusters. Makers' sense of control and quality showed no link to how distinct their sites were ("authored ignorance"). Recommends originality feedback and deliberate friction |
| NN/g, [Handmade Designs: The New Trust Signal](https://www.nngroup.com/articles/handmade-designs/) | 2026-04-10 | "When anyone can generate a sleek image in minutes, polish stops being a quality signal." Authorship and the human story behind the work carry the value. "UX writing that sounds like a real person gives the same impression as handmade visuals." Warmth that hides what the product really is undermines trust |
| NN/g, [State of UX 2026](https://www.nngroup.com/articles/state-of-ux-2026/) | 2026-01-16 | "Lazy AI features and AI slop are now ubiquitous… When everything gets an AI sparkle, it becomes noise." "Authentic, human details will set experiences apart" |
| Wikipedia, [Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) | edited 2026-11-27 | Writing patterns: undue emphasis on significance, vague attributions, superficial analysis, negative parallelisms ("not just X, but Y"), the reflexive rule of three, "AI vocabulary", avoidance of plain "is/are", outline-like conclusions. It warns against judging by single words: look for combinations |
| Anthropic `frontend-design` skill (enabled in this account) | current | Five current clusters of generated design, used as a calibration list (section 1.3) |
| Industry press and agency blogs ([Creative Bloq](https://www.creativebloq.com/ai/everything-looks-the-same-now-what), [Built In](https://builtin.com/articles/ai-design-slop-era), [Search Engine Journal](https://searchenginejournal.com/7-common-ai-website-mistakes-that-are-easy-to-avoid/574196/)) | 2026 | Opinion, no data: Inter everywhere, purple-to-blue gradients, identical rounded cards, bento grids, floating dashboard mockups, the same fade-in on every block, stock section headings ("How it works", "Why choose us"), vague copy |

### What the evidence says

1. **Sameness comes from defaults, not from AI as such.** The tells are the choices a generator (or a hurried designer) makes when nothing in the brief forces a different one. The fix is a process step, not a style: question every default before shipping it (productive friction).
2. **Self-assessment is unreliable.** Makers feel original when they aren't, and generators describe design reasoning they didn't implement. Each design claim must therefore be checked in the rendered page, and each section must be compared against an explicit list of defaults.
3. **Trust now comes from evidence of a person.** Real work, a real author, a real voice and specific facts. Polish alone no longer signals quality.

### 1.3 The current calibration list (as of 2026-12)

From the `frontend-design` skill, checked against the sources above. Each is legitimate for some briefs, but none may be used by default:

1. A warm cream background (around `#F4F1EA`), a high-contrast serif display and a terracotta or clay accent (around `#D97757`).
2. A near-black background with one acid-green or vermilion accent.
3. A broadsheet layout: hairline rules, zero radius, dense newspaper columns.
4. The SaaS card kit: content cut into identical rounded cards, one radius everywhere, the same soft grey shadow, gradient washes.
5. Template chrome: an all-caps tracked eyebrow above every heading, meta strings joined by middle dots, "WORD — fragment" labels, tinted near-black for black, a monospace face for small data labels, "→" appended to links and buttons.

**The current site matches two of these.** Its palette is a warm sand field (`#efe4d4`) with a Burnt Terracotta action colour (`#d96b52`), which is cluster 1, and its chrome uses uppercase monospace labels and arrows on links, which is cluster 5. Its readable type is Inter Tight, from the Inter family that the press calls the commonest default. Together with the Phase 2 audit, this explains why the site reads as generic even though each choice had a stated reason.

### 1.4 Usability evidence behind the avoid-list

| Source | Date | Finding |
| --- | --- | --- |
| NN/g, [Scroll-Triggered Text Animations Delay Users](https://www.nngroup.com/articles/scroll-animations/) | 2017, updated 2020 | Main text that animates in on scroll slowed users down. Use such effects only on secondary content, play them once, and avoid them on goal-focused (B2B) sites |
| NN/g, [Scrolljacking 101](https://www.nngroup.com/articles/scrolljacking-101/) | 2023, updated 2024 | Most participants were at least mildly disoriented; long scroll-bound sequences were taken for bugs, and phones made it worse. "Scrolljacking leads to more user pain than benefits" |
| NN/g, [Homepage Design: 5 Fundamental Principles](https://www.nngroup.com/articles/homepage-design-principles/) | 2024-03-15 | Say who you are and what you do at a glance; show real samples of the offering, not umbrella terms; one clear starting point; no motion just to draw attention; parallax, auto-forwarding carousels and scrolljacking can trigger vestibular disorders |
| NN/g, [Animation duration](https://www.nngroup.com/articles/animation-duration/) | 2020, updated 2021 | Most animations 100–400 ms; 500 ms "starts to feel like a real drag"; ease-out for entering elements |

## 2. Current practice for a freelance developer's site

### Audience and what they check

The audience is freelance clients (Phase 2 audit, "Answers (2026-11-23)", item 2). No rigorous survey of how small businesses hire freelance developers turned up; hiring guides from agencies agree on the following, which is opinion rather than data ([breakingac.com, 2026-04-07](https://breakingac.com/news/2026/apr/07/how-to-hire-a-freelance-web-developer-for-your-small-business-in-2026/), [judd.dev](https://judd.dev/hire-web-developer)):

- live, working examples rather than screenshots, and whether they still work;
- what the developer actually did on each project;
- projects similar to theirs;
- the reasoning behind decisions, including what they advised against;
- references and support after launch.

NN/g's research on portfolio reviewers points the same way ([5 Steps to a UX portfolio](https://www.nngroup.com/articles/ux-design-portfolios/); [What hiring managers look for](https://www.nngroup.com/videos/ux-portfolios-hiring/)): reviewers skim, want the problem, constraints and process rather than only the result, want measured outcomes, and are often not specialists.

### Trust

NN/g's four credibility factors have held since 1999 and were re-confirmed in its 2016 study ([Trustworthiness in Web Design](https://www.nngroup.com/articles/trustworthy-design/), updated 2020): **design quality, up-front disclosure, comprehensive and current content, and connection to the rest of the web.** Typos and broken links quickly damage credibility; links to independent sites signal confidence.

### Sections of the site

| Part | Current practice, with source | Consequence for this site |
| --- | --- | --- |
| First screen | Say who you are and what you do in a short, specific line; no cheerful welcome; one clear starting point ([NN/g homepage](https://www.nngroup.com/articles/homepage-design-principles/)) | The first screen must name the person, the work and the offer, and show real work or a way to it, without needing the visitor to scroll |
| Navigation | Hidden navigation nearly halves discoverability, worst on desktop; expose links on desktop; on phones combine visible and collapsed items ([NN/g, hamburger menus](https://www.nngroup.com/articles/hamburger-menus/); [desktop](https://www.nngroup.com/articles/find-navigation-desktop-not-hamburger/)) | Keep visible desktop links; on phones, keep the main action visible beside the menu |
| Work and case studies | 3–5 strong case studies; structure: summary, context, problem, constraints, decisions with alternatives rejected, result, lessons; scannable, with a summary first (NN/g portfolios; engineering case-study guides, opinion) | Each case study opens with a three-line summary (what, for whom, outcome) and shows the real system: live link, screenshots, architecture |
| About | Summaries with specific facts build trust; avoid hollow words ([NN/g, About Us summaries](https://www.nngroup.com/articles/about-us-summaries/)). Authorship matters more now (NN/g handmade designs) | About should be about the person and how they work, in their own voice, with a real photo if the user supplies one; certificates are supporting detail |
| Contact and conversion | Offer a direct email (and phone where relevant) beside any form or chat, never only automated tools; ask only what's needed (3–5 fields at most) ([NN/g, Contact Us pages](https://www.nngroup.com/articles/contact-us-pages/), 2019; [form usability](https://www.nngroup.com/articles/web-form-design/)) | The planner stays the main path. A plain direct channel must sit beside it. Today that is LinkedIn only: the site shows no email address (`mailto:` appears only in the admin) |
| Motion | Motion that explains something or answers an action; no gating of main text; one orchestrated moment at most (NN/g; `frontend-design`) | Today's 300vh pinned hero and the word-by-word reveal of the home statement contradict this evidence |

## 3. Technical standards checked

### Core Web Vitals ([web.dev, Web Vitals](https://web.dev/articles/vitals), updated 2024-10-31; [INP](https://web.dev/articles/inp), updated 2025-09-02)

LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, at the 75th percentile of page loads, mobile and desktop separately. A page passes only if all three do.

### Accessibility ([WCAG 2.2](https://www.w3.org/TR/WCAG22/), W3C Recommendation, 12 December 2024 edition; [What's new in 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/))

New at AA: 2.4.11 Focus Not Obscured (Minimum), 2.5.7 Dragging Movements, 2.5.8 Target Size (Minimum: 24 × 24 CSS px, with exceptions), 3.3.8 Accessible Authentication (Minimum). New at A: 3.2.6 Consistent Help, 3.3.7 Redundant Entry. 4.1.1 Parsing is obsolete. Relevant here: the sticky header and the assistant launcher must never cover a focused element (2.4.11), the sign-in pages must allow paste and password managers (3.3.8), and help (the planner, contact) must sit in the same place on every page (3.2.6).

### Search ([Creating helpful, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content), updated 2026-10-05; [AI features](https://developers.google.com/search/docs/appearance/ai-features), updated 2025-12-10; [ProfilePage](https://developers.google.com/search/docs/appearance/structured-data/profile-page), updated 2026-09-08)

- Content should show first-hand expertise and say who made it, how and why.
- AI Overviews and AI Mode have "no additional requirements" and need "no special schema.org structured data". Ordinary SEO is the whole job; `llms.txt` is not a Google feature (harmless, not relied on).
- `ProfilePage` with a `Person` as `mainEntity` is valid for a creator's profile. Google documents it mainly for community sites, so its effect on a personal site is uncertain; it is low-cost and correct markup.

### Browser support for features the redesign may use

From the `web-features` 3.48.0 package (W3C WebDX Community Group, published 2026-12-01), which is the data behind Baseline:

| Feature | Baseline | Use |
| --- | --- | --- |
| Container queries, `:has()`, nesting, `color-mix()`, OKLab/OKLCH, `text-wrap: balance`, `light-dark()`, subgrid, `lh` units, `prefers-reduced-motion` | Widely available | Free to use |
| Same-document view transitions, `view-transition-class` | Newly available (2025-10-14) | Fine; non-supporting browsers swap instantly |
| Scroll-driven animations | Newly available (2026-10-27, Firefox 159) | Possible, but the usability evidence above argues against scroll-bound content |
| `@starting-style`, `transition-behavior`, popover, `field-sizing`, relative colour, `content-visibility`, `fetchpriority` | Newly available | Fine, with a fallback where it matters |
| Cross-document view transitions, `text-wrap: pretty`, anchor positioning, `text-box`, speculation rules, `interpolate-size` | Not Baseline | Progressive enhancement only; never required for layout or function |

### Framework (bundled docs, Next.js 16.4.6)

- `<ViewTransition>` is stable in React 19.3 and in Next's bundled React; the Next guide covers shared elements and reduced motion (`01-app/02-guides/view-transitions.md`).
- `next analyze` (16.1+) is the built-in Turbopack bundle analyzer, used to measure JavaScript per route (`01-app/02-guides/package-bundling.md`).
- The bundled docs recommend `next-devtools-mcp` and some agent Skills; section 4 explains why they are not installed now.

## 4. Tools

### Already available

| Tool | Use |
| --- | --- |
| Playwright 1.64.1, Chromium, `@axe-core/playwright` (project) | Screenshots, journeys, axe in both viewports, visual review |
| Lighthouse 13.6.0 (run with `npx`, pinned; no project dependency) | Lab performance, accessibility, best practices and SEO under the setup in `phase-5-environment.md` |
| `web-features` 3.48.0 (fetched on demand) | Baseline status before using a CSS or web feature |
| `next analyze` (built in) | JavaScript per route |
| Skills: `frontend-design`, `humanizer`, `ui-ux-pro-max` (project; checklists only), `run`, `code-review`, `security-review`, `simplify` | Direction, copy review, UX checklists, browser runs, reviews |
| Artifact pages | Showing specimens and screenshots |
| Web search (standard and extended) and `curl` through the proxy | Research; primary sources |

### Added in this step

- **Network:** `www.nngroup.com`, `arxiv.org`, `www.w3.org` and `en.wikipedia.org` added to the `portfolio` environment (approved by the user in the prompt on 2026-12-02), so research can cite primary sources. They were blocked before.

### Considered and not installed

| Candidate | Publisher | Why not |
| --- | --- | --- |
| **Design** plugin (design critique, UX copy, accessibility review, design-system skills) | Anthropic | **Recommended; needs the user's click** (plugin installs go through an install card). It adds an independent, structured critique pass, which helps against the self-assessment problem in section 1. It also bundles connectors (Figma, Slack, Asana and others) that stay unused unless connected |
| UI Design Review | UXKIN (community, published 2026-11-10) | Overlaps with the Design plugin and with Playwright screenshots; its comparison with "real products" pulls toward imitation, and its server would need a new host and possibly an account |
| Axe Accessibility (Axe MCP Server) | Deque | Uses the same axe-core engine the e2e suite already runs; needs a Deque account and API key (a free plan exists since 2026-11-16) and Docker |
| A11y Enforcer, SEO Audit, AEOTester | Community | Duplicate axe and Lighthouse. AEOTester writes "AI SEO" changes, which `CLAUDE.md` section 7 and Google's guidance above rule out |
| Playwright MCP | Microsoft | Duplicates the project's own Playwright (decided in Phase 1) |
| `next-devtools-mcp`, Next.js agent Skills | Vercel | Official, but the production build takes about 14 s and, with the e2e suite, already surfaces compile errors and broken pages. A project `.mcp.json` would also prompt on the user's own machine. Revisit if the edit-verify loop becomes slow |
| Perplexity | — | No research connector exists in the registry (only "Perplexity Computer", which is unrelated), and its API is paid. Web search with primary sources covers the need |
| Figma | Figma | No Figma files exist; designs are shown as Artifact pages and screenshots |
| `21st` skill | 21st.dev | Present in the account but ruled out: it generates UI from a component catalogue (`CLAUDE.md` section 15) |

## 5. What this changes in the plan

1. The visual identity can't keep its palette or chrome: they match the current generated-design clusters (section 1.3). The direction (handover 8.6) starts from the person and the work, not from a reference.
2. Motion moves from scroll-bound spectacle to motion that answers an action. The pinned hero and the word reveal are audited against the NN/g evidence, and changing them is a stated proposal.
3. Every section gets a friction step before code (the default check) and a verification step after it (each design claim checked in the rendered page). Both are in `phase-5-standards.md`.
4. Content needs evidence of a person: real projects, the user's own voice, a direct contact channel beside the planner. Gaps go to the user as specific requests at the audit gate.
5. Technical bars stay as they are (Core Web Vitals, WCAG 2.2 AA, no third-party scripts), with three WCAG 2.2 criteria to test explicitly: 2.4.11, 2.5.8 and 3.2.6.
