# Rebuild Phase 5: quality standards and workflow

- **Date:** 2026-12-02
- **Basis:** `phase-5-research.md` (sources and dates), `CLAUDE.md` sections 1, 5 to 7 and 12, and the handover's section 5 ("What must not break").
- **Applies to:** every section of every page in Phase 5. A section is done only when every applicable standard below has been checked and its numbers recorded in `phase-5-progress.md`.

## The user's working instructions (2026-12-02)

These update the handover's section 8 where they differ:

- Claude researches and decides the design, the content presentation and the approach. The user is not asked to choose between designs; the user reviews and approves **completed** sections.
- Order: preparation and research (this gate), then the full audit with the proposed implementation sequence (next gate), then one section at a time starting with the hero, each shown complete and approved before the next. After an approval, the next section starts without further questions.
- Preserve the user's content, identity, positioning, working integrations and functionality unless a change is justified; a removal is stated as such in the section's report, with its reason.
- No code changes until the audit and sequence are approved.

## 1. Visual design and originality

| Standard | How it is checked |
| --- | --- |
| No item from the avoid-list (section 9) or the calibration list (`phase-5-research.md` 1.3) without a stated purpose | The **default check** before code (workflow step 2), and again on the screenshots |
| One idea per page; boldness spent in one place | Named in the section proposal; screenshot review |
| Every visual element answers "what does this do for a prospective client?" | Each element is listed with its job in the proposal; anything without one is cut |
| Every claim in `DESIGN-SYSTEM.md` is true in the rendered page (contrast, sizes, motion, states) | Checked by test or screenshot when the section lands. A stated rationale that isn't implemented is a defect ("Design Theater") |
| Tokens only: no raw colours outside `globals.css` (and the OG image), no one-off sizes (`text-[…]`) | `grep` over `client/src` in each section's verification |
| At most two type families and a named scale; body line length 45–80 characters | Computed from the rendered page at 375 and 1440 px |

## 2. UI, UX and navigation

| Standard | How it is checked |
| --- | --- |
| The home page's first screen states who, what, for whom and the main action, without scrolling | Screenshots at 375 × 667 and 1440 × 900 |
| Primary navigation is visible on desktop; on phones the main action stays visible beside the menu | Screenshots and the e2e navigation journeys |
| No scrolljacking; main text is never gated by a scroll animation | Code review; reading the page with motion on and off |
| At most one accent and one primary action per view | Screenshot review |
| "Plan your project" is reachable in one click from every public page, in the same place (WCAG 3.2.6), and a direct contact channel sits beside it | e2e |
| Pages work with zero, one and several published projects | e2e with the mock API's fixtures |
| Every state is designed: empty, loading, error, rate-limited | e2e and the mock API |

## 3. Accessibility (WCAG 2.2 AA, tested, not claimed)

| Standard | How it is checked |
| --- | --- |
| axe: no serious or critical violations on any page, desktop and phone; moderate and minor ones listed and fixed or justified | `client/e2e/a11y.spec.ts` |
| Contrast: text 4.5:1, large text and UI parts 3:1, computed for every token pair, including over gradients | A contrast script over the tokens; axe for solid fills |
| Keyboard: every journey works by keyboard alone with a visible focus indicator | e2e keyboard journey plus a manual tab-through per section |
| Focus is never hidden behind the sticky header or the launcher (2.4.11) | Tab-through with screenshots at 375 and 1440 px |
| Targets at least 24 × 24 CSS px (2.5.8); primary touch targets 44 px | Measured in the browser |
| Reflow: no horizontal scroll at 320 px or at 200% zoom (1.4.10) | Playwright at 320 px, and at 1280 px with 200% zoom |
| Reduced motion: nothing moves beyond opacity changes | Playwright with `reducedMotion: 'reduce'` |
| Status is never shown by colour alone; one `h1` per page; logical headings and landmarks | axe and a heading-outline check |
| Sign-in pages allow paste and password managers (3.3.8) | Manual check in the browser |

## 4. Mobile and responsive behaviour

| Standard | How it is checked |
| --- | --- |
| Designed for 375 px first, then 768 and 1440; no horizontal scroll at 320, 375, 768, 1024 or 1440 | Screenshots of each section at 375, 768 and 1440; e2e overflow check at all five widths |
| Text fields are 16 px on touch screens | Existing rule; e2e |
| No hover-only information or actions | Review on the phone project (Pixel 7 emulation) |

## 5. Performance and Core Web Vitals

| Standard | Bar |
| --- | --- |
| Lighthouse 13.6.0, setup in `phase-5-environment.md`, median of 3 runs, live site or HTTP/2 | Mobile Performance 95 or more on every public page; desktop 98 or more |
| Lab LCP (mobile) | 2.0 s or less (field bar: 2.5 s at p75) |
| Lab CLS | 0.02 or less (field bar: 0.1) |
| Lab TBT (mobile median) | 200 ms or less, as the lab proxy for INP; interactions measured in Playwright (event timing) stay under 200 ms |
| JavaScript per public route (gzip) | No increase over the audit's measured baseline without a stated reason; measured with `next analyze` and the build output |
| CSS (gzip) and fonts | Budgets set in the design-system step from the audit's measurements; no page regresses |
| Third-party scripts on public pages | None, unless approved (the Netlify badge script is an open decision) |
| Field data | Core Web Vitals "good" at p75 once real traffic exists (Search Console after launch) |

Every result records URL, date, device or emulation, network and runs.

## 6. SEO and discoverability

| Standard | How it is checked |
| --- | --- |
| Each page has a unique, accurate title (about 60 characters or fewer) and description (about 155 or fewer), one `h1`, canonical and Open Graph tags | e2e `pages.spec.ts` (extended per page) |
| Server-rendered content for every public page; descriptive internal links; no orphans; sitemap lists every public page | Build output, sitemap test, link check |
| Structured data is valid and true: `Person` and `WebSite` site-wide; `ProfilePage` on the about content; `CreativeWork` or `Article` per case study | JSON-LD parsed and checked against schema.org in a test |
| Lighthouse SEO 100 apart from `is-crawlable` until launch | Lighthouse runs above |
| No "AI SEO" tricks, no keyword stuffing, no invented claims | Review (Google: no special requirements for AI features) |

## 7. Content and conversion

| Standard | How it is checked |
| --- | --- |
| Only true, sourced statements; nothing invented. Missing content is requested from the user, never filled in | Each claim traced to the repository, the user or a public source |
| Copy passes the AI-writing check: no reflexive rule of three, no "not just X but Y", no inflated significance or AI vocabulary, plain "is/are", sentence case | `humanizer` pass and a manual read against `phase-5-research.md` section 1 |
| Every call to action says what happens on click; no "Learn more" or "Submit" | Review against `DESIGN-SYSTEM.md` |
| Case studies: three-line summary first, then context, problem, constraints, decisions with the alternatives rejected, result, lessons; live link and real screenshots where they exist | Review per case study |
| The author is clear: name, what they do, where they work from, how to reach them | Review |
| Conversion is measured by enquiries (admin counts), not by third-party analytics | Existing |

## 8. Code quality and maintainability

| Standard | How it is checked |
| --- | --- |
| CI green on every commit that touches code: lint, types, unit, e2e, audit | Local runs before each commit, as in `CLAUDE.md` section 14 |
| Server Components by default; a new client component needs a stated reason; public pages never import dashboard client code | Build output and review |
| No new dependency without a reason and the user's approval | Review |
| One token source; legacy tokens removed only after their consumers move; dead CSS removed with evidence (`grep` for consumers) | Review |
| Tests change with copy and are never deleted to pass | Review |
| `DESIGN-SYSTEM.md` rewritten for the new identity as sections land, with reasons | Review |
| `code-review` and `simplify` at milestones (after the shell and home page, and at the end); `security-review` when inputs, auth or dependencies change, and at the end of the phase | Skill runs, findings fixed |

## 9. Avoid-list

The handover's section 8.4 stays in force, sharpened by the research:

- **The calibration clusters** (`phase-5-research.md` 1.3), including the current site's own: cream field with terracotta accent, uppercase monospace labels, arrows appended to links.
- **Generic structure:** a centred hero with gradient headline and two pill buttons; logo strips; three icon cards; stat counters; testimonial carousels; "How it works" in three steps; a closing call-to-action band; filler FAQs; stock section headings ("About me", "What I do", "Why choose me") used as the only signpost.
- **Generic surfaces:** purple or blue-violet gradients; glass cards, glows, blobs, aurora, mesh, grain; decorative bento grids; floating 3D; emoji and sparkle icons; "AI" shimmer.
- **Generic motion:** fade-up on every block; scroll-gated text; pinned scroll scenes; typewriter headlines; marquees; cursor followers; anything over 400 ms that isn't a large movement.
- **Generic copy:** the patterns in `phase-5-research.md` section 1; slogans that could belong to anyone; claims without evidence; paragraphs that repeat the heading; one accented word in a headline.
- **This site's devices** (pinned orbit with brand logos, coordinate readout, viewport frame, word reveals, mono uppercase buttons, sample dashboard as marketing) stay only where the audit shows they carry meaning.

## 10. Workflow per section

1. **Proposal (short, in `phase-5-progress.md`):** purpose, audience task, content, what changes or goes, and the evidence for it.
2. **Default check (the friction step):** sketch the section, then ask what a generator would produce for the same brief. Anything that matches it, or the avoid-list, is changed or justified in writing.
3. **Implement** the smallest complete change, one section at a time, Server Components by default.
4. **Verify:** lint, types, unit tests, e2e and axe (copy assertions updated), production build; screenshots at 375, 768 and 1440 px; keyboard and reduced-motion checks; Lighthouse for public pages; JavaScript and CSS against the baseline; the copy check.
5. **Self-critique** on the screenshots, then remove one thing that isn't needed.
6. **Record** what changed, the evidence and the numbers; commit and push in small commits.
7. **Gate:** show the user the finished section (screenshots, plus a link where one exists) and the key numbers. After approval, the next section starts.

Milestones: a pull request is proposed (not opened) after the layout shell and the home page, to get a Netlify Deploy Preview, because production deploys cost credits (handover section 5).
