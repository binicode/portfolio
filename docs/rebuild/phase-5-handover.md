# Portfolio redesign handover

- **Written:** 2026-12-02, at the end of the session that finished Phase 4 (the MVP).
- **For:** a new Claude Code session that runs Phase 5, the UI/UX redesign.
- **Branch:** `rebuild/phase-5-handover`, from `main` at `9565978` (the merge of PR #36).

This document stands on its own. Together with `CLAUDE.md` and the records in `docs/`, it holds everything the new session needs. Nothing here depends on the earlier conversation.

---

## 0. How to use this document

1. Read this whole file before doing anything.
2. Then read:
   - `CLAUDE.md` (the project operating guide);
   - `client/DESIGN-SYSTEM.md` (the current visual language);
   - `client/AGENTS.md`, which says to read the bundled Next.js docs before using any Next.js API.
3. Work through section 8 in order. Each step ends at a gate, where you stop and wait for the user's approval before starting the next one.
4. **If this file and `CLAUDE.md` disagree,** `CLAUDE.md` wins on rules and this file wins on status, because it is newer. One known stale line: `CLAUDE.md` section 11 still says Phase 4 is "in progress (step 4.6…)". Correct it in step 8.1.
5. **In chat, show only what the user must decide, approve or do** (`CLAUDE.md` section 13). Keep findings and details in `docs/`.

---

## 1. Status at handover

| Phase | State | Record |
| --- | --- | --- |
| 1. Claude Code environment | Done | `docs/rebuild/phase-1-environment.md` |
| 2. Audit (read-only) | Done; the user answered its questions on 2026-11-23 | `docs/rebuild/phase-2-audit.md` |
| 3. Architecture and plan | Approved 2026-11-23 | `docs/rebuild/phase-3-plan.md` |
| 4. MVP | Functionally complete and verified live on the staging address. Leftovers are in section 7 | `docs/rebuild/phase-4-mvp.md`, `docs/deploy.md` |
| 5. UI/UX | **Not started.** This document is its brief | (to be created: `docs/rebuild/phase-5-*.md`) |

Every Phase 4 pull request has been merged into `main` (the last is [binicode/portfolio#36](https://github.com/binicode/portfolio/pull/36)). No application code has changed since.

---

## 2. The user's requirements and working preferences (confirmed)

These were stated by the user, in `CLAUDE.md` or in conversation. Treat them as rules.

### Non-negotiables (`CLAUDE.md` section 1)

1. **Security first.** Validate at every boundary. Enforce authorization on the server. Use least privilege, secure cookies and headers, and keep dependencies clean. Review for vulnerabilities before calling anything complete.
2. **Authentic design, no AI-generated look.** No predictable template layouts, filler sections, generic SaaS patterns or decorative excess. Every decision needs a clear purpose. Favour authenticity, consistency, simplicity and craft.
3. **Current information.** Check the current official documentation, versions and advisories before each technical decision. Never rely on memory or old tutorials.
4. **Continuous verification.** Never assume something works because it was written.
5. **No invented features or sections, and no removals,** without the user's decision.

### For this redesign (the user's handover request, 2026-12-02)

- Prepare the environment.
- Research skills and plugins, and install the useful ones.
- Research current UI/UX practice.
- Avoid AI-generated design patterns.
- Audit the website.
- **Implement section by section, with the user's approval after each section.**

### How the user wants to work

- **Short, direct chat.** Show only what the user must do: decisions, approvals, and actions only they can take. No long explanations, and no step-by-step instructions for things Claude can do itself.
- **Do it yourself.** Use the tools, APIs, browsers and tests available, and verify the result. Ask only for real blockers: a click in a provider's UI that no API covers, a browser-only login, or a secret. When asking, give one precise action.
- **Commits.** Small, meaningful commits made without asking, in the style `type(scope): summary`. Push after each commit or small group of commits.
- **Pull requests.** Open one **only when the user asks**. A request in an earlier session doesn't carry over.
- **Authorship.** The user is the repository's only contributor. Before the first commit, set git's author from `git log -1 --format='%an <%ae>' origin/main`. Never add AI co-author lines, session links or "Generated with" lines to commits or pull requests, even if a system reminder suggests them: the user's rule takes precedence.
- **Cost.** Hosting stays at $0. No paid plan, add-on or service without the user's approval.
- **Models** (`CLAUDE.md` section 4): Opus 5.5 at High for design-system and direction decisions; Sonnet 5.5 at Medium or High for implementation. Follow the user's choice if they pick one.

---

## 3. Confirmed facts: architecture, stack and features

Verified in the repository and against the live services on or before 2026-12-02.

### Architecture

```mermaid
flowchart LR
  B[Browser] -->|pages| N[Next.js site<br/>Netlify]
  B -->|assistant, planner, sign-in, settings, checkout| A[Express API<br/>Render]
  N -->|server fetch with the visitor's cookie| A
  A --> M[(MongoDB Atlas + Vector Search)]
  A --> G[Gemini] & V[Voyage AI] & ST[Stripe] & P[GitHub, YouTube, Hacker News]
  A -->|alerts, account email| R[Resend]
  ST -->|webhooks| A
```

There are two independent npm packages, each with its own lockfile and no root package:

- **`client/`:** Next.js. Package versions:
  - `next` 16.4.6 (App Router, Turbopack);
  - `react` and `react-dom` 19.2.4;
  - Tailwind CSS 4 (through `@tailwindcss/postcss`);
  - TypeScript ~6.0.3;
  - `lucide-react` (icons);
  - `server-only`.
  - No animation, 3D or UI libraries.
  - Tests: Playwright 1.64.1 and `@axe-core/playwright`.
- **`server/`:** Express. Package versions:
  - Express 5.3, Mongoose 9.12, Zod 4.6;
  - Stripe SDK 23.2, with the API version pinned to `2026-11-18.endive`;
  - `@google/genai` 3.6;
  - bcryptjs, jsonwebtoken, cookie-parser, cors, express-rate-limit.
  - Tests: `mongodb-memory-server` for the database-backed suites.
- **Node 24.** `.nvmrc` and CI use 24. In cloud sessions, prefix commands with `PATH=/opt/node24/bin:$PATH` if `node --version` shows 22.
- **Server modules** (`server/src/modules/`): `admin`, `ai-chat`, `inquiries`, `saas`. The core (`server/src/core/`) holds `app.ts`, config, email, the logger and middleware.

### Features (all kept by the user's scope decision of 2026-11-23; the shop was removed)

| Feature | Where | What it does |
| --- | --- | --- |
| Portfolio pages | `client/src/app/(public)/`: `/`, `/projects`, `/projects/[slug]`, `/privacy`, `/terms`, not-found | Home (sections listed below), work index, case studies, legal pages |
| CMS admin | `/login`, `/dashboard`, `/dashboard/projects/new`, `/dashboard/projects/[id]/edit`, `/dashboard/inquiries` | The owner drafts and publishes case studies and reads enquiries. One admin, credentials in Render's environment |
| AI assistant: Ask | Lazy-loaded chat panel on public pages; `server/src/modules/ai-chat` | RAG over a seeded knowledge base: Voyage `voyage-4-lite` at 512 dimensions, Atlas index `knowledge_vector_index`. Gemini `gemini-3.5-flash-lite` answers first, with `gemini-4-hydrogen` as fallback. Daily cost cap. Answers show their sources |
| AI assistant: Plan a project | Same panel, "discovery" mode | Fixed multiple-choice flow (`client/src/lib/discovery/flow.ts`). The AI adds short advice and writes a brief. "Send brief" posts to `POST /api/inquiries`, which stores the enquiry for 12 months and emails the owner |
| Creator Dashboard (SaaS) | `/saas` landing; `/saas/login`, `/signup`, `/verify-email`, `/forgot-password`, `/reset-password`, `/account-deleted`; `/saas/dashboard`, `/saas/dashboard/settings` | Customer accounts with email confirmation and password reset. Stripe subscription (Pro, $49.99 a month, priced in Stripe; test mode), customer portal and account deletion. Shows GitHub, YouTube and Hacker News numbers. A demo version (sample data) appears on `/saas` |
| SEO plumbing | `client/src/app/sitemap.ts`, `robots.ts`, `opengraph-image`, JSON-LD (`components/site/JsonLd`), `client/public/llms.txt` | Search engines stay blocked until launch (section 5) |

**Home page sections,** in order (`client/src/app/(public)/page.tsx`):

1. The pinned hero (`HeroSystem` with the tech-stack orbit).
2. Selected work (`ProjectShowcase`; falls back to `LIVE_SYSTEMS` while no project is published).
3. Live systems, with `DashboardPoster`.
4. About.
5. GitHub activity.

The header and footer carry "Plan your project" and LinkedIn.

### Hosting and DNS (all free tiers)

| Part | Where | Address |
| --- | --- | --- |
| Site | Netlify Free, project `portfolio-dser`, Next.js adapter `@netlify/plugin-nextjs` | Staging `https://new.biniyam.com` (public); `portfolio-dser.netlify.app` |
| API | Render Free web service `biniyam-api` (Blueprint `render.yaml`), Virginia | `https://api.biniyam.com`, `biniyam-api.onrender.com` |
| Database | MongoDB Atlas M0, `us-east-1` | — |
| Email | Resend Free, sending domain `mail.biniyam.com` (verified; DMARC `p=none`) | — |
| Payments | Stripe sandbox (test mode). Webhook destination `vibrant-glow`, at `https://biniyam-api.onrender.com/api/saas/billing/webhook`. Its events are exactly `checkout.session.completed` and `customer.subscription.created`, `.updated` and `.deleted` | — |
| DNS | Namecheap BasicDNS | `new` CNAME to Netlify; `api` CNAME to Render; Resend records. **`@` and `www` still point at the old site on Vercel**, kept there until launch by the user's decision |

**Production configuration** (variable names only; values live in each host's settings):

- **Render:**
  - `CLIENT_ORIGIN=https://new.biniyam.com` (it becomes `https://www.biniyam.com` at launch);
  - `COOKIE_DOMAIN=biniyam.com`;
  - `TRUST_PROXY=3` (measured: Cloudflare plus Render's load balancers);
  - `NODE_ENV=production`;
  - every required secret is set (checked by name only).
- **Netlify:** the public build values in `netlify.toml` `[build.environment]`. `SITE_INDEXING` is unset.

### Verified live, on `new.biniyam.com` (details and dates in `docs/rebuild/phase-4-mvp.md`)

- Every public page answers 200. The dashboards redirect (307) to their log-in pages without a session. Security headers and the content security policy are sent. CORS allows only the staging origin. Rate limits count each visitor separately.
- **Accounts:** sign-up with an emailed confirmation link; log-in and log-out; password reset; account deletion, which also deletes the Stripe customer.
- **Billing:**
  - Stripe test checkout, unlocked through the webhook.
  - Cancellation is applied by the webhook.
  - The customer portal works.
  - A customer coming back from Stripe stays signed in. This needs `SameSite=Lax`; see finding 33.
- **Admin:** log-in, enquiries (list, mark read, delete), and project create, edit and delete.
- **Assistant:** answers with knowledge-base sources. Enquiries are stored and emailed.
- **Keep-awake:** the Netlify scheduled function `client/netlify/functions/keep-api-awake.mjs` keeps the free API from sleeping.

### Tests (counts from the Phase 4 record)

| Suite | Count |
| --- | --- |
| Server | 146 tests, 45 of them against a real in-memory MongoDB |
| Client unit | 38 tests |
| Client e2e (`client/e2e/`) | 80 passed and 10 skipped by design. Specs: `home`, `pages`, `journeys`, `screens`, `a11y`; mock API in `client/e2e/mock-api/` |
| Manual QA (`client/e2e/qa/`) | Runs against a local API and database |

CI (`.github/workflows/ci.yml`) runs lint, types, unit, database and e2e tests, plus `npm audit --omit=dev --audit-level=high`, in both packages.

---

## 4. The current design identity (what exists today)

Source: `client/DESIGN-SYSTEM.md` (573 lines, the reasoning) and `client/src/app/globals.css` (1,798 lines, the tokens). A summary only; read the original.

### Concept and colour

- **Concept:** "a precise interface for a civil engineer who builds software". Structures serve as the metaphor for the stack.
- **Palette:**
  - Deep Teal bodies (`#084c4c` family) on a Soft Sand field (`#efe4d4` family), about two thirds sand to one third teal;
  - **Burnt Terracotta `#d96b52` is the one action colour**;
  - Sea glass `#9fdfd2` is the `signal` colour on teal.
- **Tokens:** semantic names only (`background`, `foreground`, `card`, `primary`, `accent`, `signal`, `emph`, `ring` and so on), with theme classes `theme-deep`, `theme-patina`, `theme-ink`, `theme-ember` and `theme-sand`. Contrast ratios are computed for every pair.
- **Surfaces:** glazed lighting, with gradients, rims, a gloss band and warm studio shadows.

### Type, layout and motion

- **Type:**
  - Inter Tight for all readable text, self-hosted and subset (27 KB, preloaded);
  - Geist Mono for micro-labels only, through the `label` utility (9 KB);
  - a named type scale in `@theme`, with no one-off sizes;
  - subsets are produced by `npm run fonts:subset`.
- **Layout:**
  - a fixed frame around the viewport (`.site-frame`);
  - `container-page` (max 84rem) on a 12-column grid at `lg`;
  - ledgers rather than card grids;
  - small radii.
- **Motion:**
  - a 300vh pinned hero: the headline clears, a frame zooms in, and four stack layers orbit in CSS 3D, scroll-driven with no JavaScript;
  - `RevealWords` scroll reveals;
  - `CursorReadout` (X/Y coordinates);
  - view transitions between routes;
  - everything off under reduced motion.
- **Components and copy:**
  - drafting-style inline SVG drawings;
  - `StackMap` architecture diagrams per project;
  - mono uppercase button text;
  - a striped reading-progress meter in the header.
- **Writing rules:** short claim headlines, verb-first calls to action, and no "Learn more". The planner note `PLANNER_NOTE` in `client/src/lib/site.ts` reads "Free. 2 minutes. You keep the brief."

### The Phase 2 verdict, which the user accepted

`docs/rebuild/phase-2-audit.md` section 8 rates the **design method KEEP** and the **visual identity, home page and content REDESIGN**.

What to keep: the written system with reasons, one token source, the computed contrast, the accessibility discipline, motion limited to transform and opacity, and zero layout shift.

Why it reads as generic:

- **A borrowed identity.** The palette and typography come from "the reference the owner chose (an Awwwards product site with a pinned, scroll-driven hero)". The site wears someone else's look.
- **Familiar devices:**
  - the pinned 3D orbit of tech-stack cards carrying brand logos;
  - the cursor coordinate readout;
  - word-by-word scroll reveals;
  - registration crosses and blueprint drawings;
  - mono uppercase text on every button;
  - the viewport frame;
  - the sample-data dashboard on marketing pages;
  - a closing call-to-action band.
- **Template slogans:** "Your product, built to hold up.", "One engineer. The whole stack.", "Try before you hire."
- **It sells the offer, not the person.** The first screen sells a service, the About section is mostly certificates, and the engineering judgement is invisible to a visitor.
- **A large visual system for the site's size,** much of it decorative motion: 2,505 lines of CSS, still the case at handover (`globals.css` 1,798 lines, plus 707 lines of generated orbit keyframes in `orbit-keyframes.css`).

**Audience** (the user's answer): freelance clients. **Main conversion:** "Plan your project", which opens the planner and ends in an enquiry. `CLAUDE.md` section 2 also allows v0 components "as reusable references, not mandatory designs", but none were found in the repository at handover.

---

## 5. What must not break

The redesign changes presentation, so these must keep working exactly as now. Each is covered by tests or by the live checks above. When copy or headings change, update the tests that assert them in the same commit; never delete the coverage.

### Security and sessions

- **Cookies:**
  - `admin_token` is `SameSite=Strict`; `saas_token` is `SameSite=Lax`.
  - Both are httpOnly and Secure, on `COOKIE_DOMAIN`, for 7 days.
  - The settings live in `server/src/core/config/session-cookie.ts`.
  - **Lax is required**, so customers stay signed in when they come back from Stripe (finding 33).
- **Tokens:** JWT HS256 only, with separate audiences for admin and customer, and a token version that revokes old sessions.
- **The API:** CORS allows the one exact `CLIENT_ORIGIN`, with credentials. Bodies are JSON only. No GET route changes state.
- **Headers and policy:**
  - the content security policy and security headers, `client/src/lib/security-headers.ts` (tested);
  - server-side HTTP hygiene, `server/src/core/middleware/http-hygiene.ts`.
  - A new font, image, script or embed host needs a deliberate CSP change.
- **Server-side enforcement:** route guards in the client are user experience only. Authorization stays on the server.

### Billing

- **Webhook:**
  - the route is `/api/saas/billing/webhook`, with its raw body read before `express.json()`;
  - signatures are verified, processing is idempotent, and only the four events listed in section 3 are handled;
  - each event logs one line, with outcome `applied`, `skipped`, `ignored` or `duplicate`.
- **Checkout:** customers are created idempotently. The success URL is `/saas/dashboard?checkout=success`. Checkout needs a confirmed email address.
- **Customer-facing UI:** the dashboard's subscription gate, the portal button, and account deletion (password confirmation; it also cancels at Stripe).

### Assistant and enquiries

- **Loading:**
  - the assistant panel loads lazily, on intent (about 10 KB gzip);
  - `requestOpenChat(mode, { build, question })` in `client/src/components/chat/chat-events.ts` is the one way to open it;
  - buttons that open it carry `aria-haspopup="dialog"`, and focus returns to them when it closes.
- **The enquiry form:**
  - two fields: "Your name", and "Email or LinkedIn profile";
  - the privacy line "Only I see this, and only to reply to you. Deleted after 12 months.";
  - the fallbacks for failures and 429s ("Copy brief and message me").
- **AI fallbacks:** if the AI doesn't answer in time, `fallbackInsight` and `fallbackBrief` keep the planner working.

### Performance rules (`DESIGN-SYSTEM.md`)

- **Component boundaries:**
  - Server Components by default, with small client islands;
  - public pages must not import dashboard client components, because Next ships every imported client chunk (the home page once grew 3.6 KB gzip that way);
  - `client/src/lib/config.ts` stays dependency-free, because it is imported by browser code.
- **Assets:**
  - images go through `next/image` with real `sizes`;
  - fonts are self-hosted subsets, and a new family or weight needs a measured reason.
- **Measuring:** measure over HTTP/2, so use the live Netlify site or an HTTP/2 proxy. `next start` serves HTTP/1.1.

### Accessibility

- axe suites with no serious issues, in both viewports.
- No horizontal scroll at 375, 768 or 1440 px.
- Every animation has a reduced-motion fallback.
- Focus is trapped in the assistant dialog.
- Status is never shown by colour alone.
- Text fields are 16px on touch screens, because iOS zooms into smaller ones.

### SEO, launch and deployment

- **Indexing stays off until launch:**
  - `SITE_INDEXING` is unset, so `robots.txt` disallows everything and pages say `noindex`;
  - canonical and `og:url` point at `https://www.biniyam.com`;
  - every public page keeps the shared Open Graph base (an e2e test checks this).
- **Deployment configuration:**
  - `netlify.toml`: `base = "client"`, `publish = ".next"`, the adapter plugin and the public build values;
  - `render.yaml`: `TRUST_PROXY "3"` and `CLIENT_ORIGIN`;
  - Render's Blueprint applies `render.yaml` changes when they reach `main`.
  - **Change neither file casually.**
- **Netlify credits:**
  - each production deploy costs 15 of 300 monthly credits, and when they run out **every** site on the account pauses until next month;
  - production builds only from `main`, and only when `client/` changes;
  - so merge to `main` in batches, not once per section;
  - Deploy Previews of pull requests cost nothing and are private.
- **The old site** on Vercel at `biniyam.com` and `www` stays until launch. Don't touch those DNS records.
- **CI stays green on every commit** that touches code.

### Data

- **No destructive database operations,** and no changes to production data, without explicit approval.
- **The knowledge base and its vector index:**
  - chunks record their embedding model, and search filters on it;
  - re-seeding (`npm run seed:kb`, run from the user's machine with the production `MONGODB_URI`) is the user's action.

---

## 6. Assumptions (believed, not verified)

1. The redesign needs no API changes. If a section seems to need one, stop and propose it as a separate change.
2. The current e2e selectors (headings, button and label names) will change with the copy. The tests then need updating, not removing.
3. The `portfolio` cloud environment still allows the hosts listed in `CLAUDE.md` section 14, plus:
   - `new.biniyam.com`, `www.biniyam.com`, `biniyam.com` and `portfolio-dser.netlify.app`;
   - `api.biniyam.com` and `biniyam-api.onrender.com`;
   - `api.stripe.com`, `api.resend.com` and `cloudflare-dns.com`.

   Check with `get_environment`. `w3.org` (WCAG) may not be on the list; propose adding it only if it is needed.
4. Free-tier limits and prices (Netlify, Render, Atlas, Resend) are as recorded on 2026-11-23 and 2026-11-24 in `docs/deploy.md`. Recheck before relying on them.
5. Browsers other than Chromium have not been tested. Real-user (field) performance has not been measured, because the site has no real traffic yet.

---

## 7. Unresolved issues and open decisions

### Phase 4 leftovers (`docs/rebuild/phase-4-mvp.md`, "Needs the user" and findings)

| # | Item | Who | Notes |
| --- | --- | --- | --- |
| 1 | `GITHUB_API_TOKEN` on Render | User | A token with no scopes. Without it, GitHub's shared 60 requests an hour per IP address cut off the dashboard's numbers (finding 30) |
| 2 | Admin password reset | User decision | Proposal (finding 29): an emailed link to `ADMIN_EMAIL` with a single-use hashed 30-minute token; a database-stored hash that overrides the environment's bootstrap hash; sign-out everywhere; a change-notification email; and a command-line fallback `npm run admin:set-password`. Not implemented. Security-critical: Opus at High, then `security-review` |
| 3 | No published projects | User | Case studies are added in the admin. Until then, the work section shows `LIVE_SYSTEMS` from `client/src/lib/systems.ts`. **The redesign must work with zero, one and several projects** |
| 4 | Privacy and terms | User | Drafts are at `/privacy` and `/terms`. Open: refunds, governing law, and whether privacy requests go to an email address instead of LinkedIn |
| 5 | "Powered by Netlify" badge | User | Try turning it off in Netlify (Project configuration > General). If the Free plan locks it on, decide whether to keep it. The redesign should not put anything important in the bottom corners until this is settled |
| 6 | Knowledge-base wording | Optional | `server/src/modules/ai-chat/knowledge-base.content.ts` was updated for SameSite. Re-seeding is the user's action |
| 7 | Gemini model order | User | Needs a Gemini key for `npm run measure:models`. Until then the provisional order stays: Flash-Lite first |
| 8 | Fallback model health warning | Watch | `gemini-4-hydrogen` once missed a health check right after a restart (finding 31). No action unless it recurs |
| 9 | QA suite `client/e2e/qa/saas.qa.ts` | Claude, when next run | It still assumes that sign-up signs in (finding 16) |
| 10 | Launch | End of Phase 5, user approval | Steps in `docs/deploy.md`, "Launch": move `@` and `www` to Netlify, `CLIENT_ORIGIN` to `www`, live Stripe keys, price, webhook and portal, `SITE_INDEXING=on`, Search Console |
| 11 | Two critical Dependabot alerts (found 2026-12-02) | Claude, first thing in 8.1 | The advisory is `cross-spawn` GHSA-ghv9-86vm-4v8m: command injection on Windows when spawning batch files.<br>• **Affected:** 7.0.6, a development dependency in both packages, through ESLint 9.39.5. The fix is 7.1.0.<br>• **Exposure:** `npm audit --omit=dev` is clean, so nothing ships to production. It still matters, because the user develops on Windows.<br>• **Fix:** update the lockfiles inside the existing ranges, then run every check. Don't use `npm audit fix --omit=dev`: in Phase 4 it removed development packages from `node_modules`, and `npm ci` was needed to restore them |

### Open for Phase 5 (ask at the gates in section 8, not before)

- **Visual direction.** Audit question 12.7 was never answered: what the user wants the site to say about them, and sites they like or dislike. The audit promised that "Phase 5 will not start from a reference to imitate."
- **Content.** Real projects, an About section about the person, and proof of engineering judgement. What the user can supply (text, photos, case studies) is unknown.
- **What to keep of today's devices.** The hero orbit, the viewport frame, `CursorReadout`, `RevealWords`, the drawings, and the demo dashboard on marketing pages. Nothing is removed without the user's decision (`CLAUDE.md` section 1).

---

## 8. Phase 5 instructions, step by step

**Rule for every step:** do the work, verify it, record it in `docs/rebuild/`, commit and push, then **stop at the gate**. Send the user a short message with what they need to decide, and links or screenshots where useful. Do not start the next step until they approve.

### 8.1 Prepare the environment

1. **Branch.** Make sure you are on `rebuild/phase-5-handover`:

   ```bash
   git fetch origin && git switch rebuild/phase-5-handover
   ```

   Then create the working branch from it:

   ```bash
   git switch -c rebuild/phase-5-redesign
   ```

2. **Git author.** Set it as in section 2, from `git log -1 --format='%an <%ae>' origin/main`.
3. **Toolchain.** Check that `node --version` shows 24. Then, in both `client/` and `server/`, run `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm test` and `npm run build`, and in `client/` also `npm run test:e2e` (with the placeholder public values from `ci.yml`). Record the baseline: counts, time, failures.
4. **Advisories.** Run `npm audit --omit=dev` in each package, and fix the two `cross-spawn` alerts (section 7, item 11) in their own commit, `fix(deps): …`. Check `npm outdated` for Next.js, React, Tailwind and Playwright, and read the release notes before any upgrade. Upgrades are proposals, not automatic.
5. **Network.** Check reachability with `curl -sI`:
   - `https://new.biniyam.com` and `https://api.biniyam.com/health`;
   - two documentation hosts, for example `web.dev` and `tailwindcss.com`.

   If a needed host is blocked, follow the session's environment tools (`get_environment`, then `update_environment`).
6. **Browser tooling.** Confirm that Playwright and Chromium work: take one screenshot of `new.biniyam.com` at 375 and 1440 px. Confirm a repeatable Lighthouse run, mobile and desktop, against the live site (HTTP/2).
7. **Housekeeping.** Correct the stale Phase 4 status line in `CLAUDE.md` section 11: Phase 4 is done, with its leftovers tracked in the Phase 4 record. Mark Phase 5 as in progress.
8. **Record and gate.** Write `docs/rebuild/phase-5-environment.md` (short). **Gate:** report blockers only.

### 8.2 Research skills and plugins; install only with approval

1. **What exists:**
   - project skill `ui-ux-pro-max` (`.claude/skills/`): use it for checklists only, never to pick styles, palettes or fonts;
   - `frontend-design` (visual direction);
   - `run`;
   - `code-review`, `security-review` and `simplify`;
   - the Artifact tool, for showing designs as pages.
2. **Search** with `SearchPlugins` and `SuggestSkills`, using keywords such as accessibility, Lighthouse, web performance, design review, visual regression and typography.
3. **Judge each candidate:**
   - What does it add that the existing tools don't?
   - Who publishes it, and what does it run?
   - What does it cost?
4. **Never use** UI-generation plugins or component catalogues, such as 21st.dev. A `21st` skill is present in the account; don't use it. Avoid anything that writes design for you (`CLAUDE.md` section 15).
5. **Gate:** a short table of candidates (name, purpose, risk, recommendation). Install only what the user approves, then record it in `docs/rebuild/phase-5-environment.md`.

### 8.3 Research current UI/UX practice (official sources first)

Use `curl` through the proxy, because the page-fetch tool can't reach these hosts. For Next.js, read `client/node_modules/next/dist/docs/` first.

1. **Topics:**
   - **Measurement:**
     - Core Web Vitals and the current INP guidance (web.dev, developers.google.com);
     - Baseline status for the features you plan to use: scroll-driven animations, view transitions, container queries, `@starting-style`, `text-wrap`, anchor positioning (web.dev Baseline, MDN).
   - **Accessibility:** WCAG 2.2 (target size, focus not obscured, dragging alternatives), from MDN or w3.org if reachable.
   - **Framework guidance:**
     - Next.js 16.4: fonts, images, metadata, `ViewTransition`, caching and partial prerendering, server and client boundaries;
     - Tailwind CSS 4: `@theme`, container queries, dark mode if it is ever wanted.
   - **Sources:** Google's Search Central guidance on helpful content and structured data (Person, WebSite, ProfilePage, CreativeWork).
2. **What "AI-generated look" means in late 2026:** search the web, read critically, and use the findings only to sharpen the avoid-list in 8.4.
3. **Record and gate:** write `docs/rebuild/phase-5-research.md`, with each claim linked to its source and dated. **Gate:** a five-line summary of what changes the plan.

### 8.4 Avoid AI-generated design patterns (apply from now on)

**Do not use these unless a stated purpose, approved by the user, demands it:**

- **Generic page structure:**
  - a centred hero with a gradient headline, a subtitle and two pill buttons;
  - "Trusted by" logo strips;
  - three feature cards with icons;
  - stat counters;
  - testimonial carousels;
  - "How it works" in three numbered steps;
  - a closing call-to-action band;
  - FAQ accordions added for filler.
- **Generic surface effects:**
  - purple or blue-to-violet gradients;
  - glassmorphism cards, glows, blobs, aurora and mesh backgrounds, noise and grain;
  - bento grids used as decoration;
  - floating 3D shapes;
  - emoji or sparkle icons;
  - "AI" stars and shimmer effects.
- **Generic components and motion:**
  - interchangeable shadcn-style card stacks;
  - fade-up-on-scroll on every block;
  - typewriter headlines;
  - marquee tickers;
  - cursor followers;
  - tech-logo clouds as proof of skill;
  - eyebrow labels above every heading.
- **Generic copy:**
  - "Building the future of…", "Crafting digital experiences", "Let's build something amazing";
  - slogans that could belong to anyone;
  - claims without evidence;
  - padding paragraphs that repeat the heading.
- **This site's own clichés** (from the audit): the pinned orbit with brand logos, the coordinate readout, the viewport frame, word reveals, mono uppercase on every button, and a sample dashboard as marketing. Keep any of them only if the user decides it carries meaning.

**What to do instead:**

- Start from the content: who the user is, what they built, the decisions they made, and the outcomes.
- Make one deliberate idea per page. Use typography and layout that follow the material.
- Use real artefacts: actual screenshots, diagrams of the real systems, real numbers with sources.
- Restrained motion that explains something.
- Every element must answer: *what does this do for a prospective client?*

### 8.5 Audit the website

Cover the live staging site (`https://new.biniyam.com`) and the code. Output `docs/rebuild/phase-5-audit.md`, with evidence and KEEP / FIX / REFACTOR / REDESIGN per item (`CLAUDE.md` section 3).

1. **Per page:** home, projects, case study (use a seeded project locally, because none are published), `/saas`, the sign-in, sign-up and reset pages, the dashboard and settings, the admin pages, privacy, terms and 404. Assess each for:
   - purpose and audience;
   - content and copy;
   - information architecture and navigation;
   - visual hierarchy;
   - mobile (375 px) and desktop (1440 px) screenshots;
   - accessibility (axe, keyboard, focus, reduced motion);
   - performance (Lighthouse mobile and desktop, LCP, INP, CLS, JavaScript shipped per page);
   - SEO (titles, descriptions, headings, structured data, internal links).
2. **System-wide:**
   - **The design system:** what `DESIGN-SYSTEM.md` and `globals.css` contain, what is used, and what is dead. Use `grep` for token consumers before calling anything unused.
   - **Duplicate components.**
   - **The CSS budget.**
3. **Each feature's purpose,** so the user can decide what stays on the public pages: the hero devices, the demo dashboard, GitHub activity, `LIVE_SYSTEMS`.
4. **Record the test conditions:** URL, device or emulation, network, date.
5. **Gate:** in chat, the top findings and the decisions the user must make, including the open questions in section 7 ("Open for Phase 5"). Ask for the visual direction and the content the user can supply.

### 8.6 Direction and design-system proposal (Opus, High)

1. **Direction.** From the user's answers, propose **one** direction in a few sentences: what the site says about the person, the idea behind it, and the typography, colour and layout principles, each with its reason.
   - Offer a second direction only if the user asks for alternatives.
   - Use `frontend-design` for this, not catalogues.
2. **Show it.** Make a small visual specimen (type scale, colour roles, one section at mobile and desktop) as an Artifact page or screenshots. Present no finished pages yet.
3. **Design-system plan.**
   - Tokens: colour roles with computed contrast, type scale, spacing, radii, surfaces and motion.
   - Responsive rules.
   - Component inventory: keep, change or new.
   - Migration: legacy tokens are removed only after their consumers move (`CLAUDE.md` section 5).
   - Performance budget per public page: JavaScript, CSS, fonts, LCP target.
4. **Record and gate:** write `docs/rebuild/phase-5-design-system.md`. **Gate:** the user approves the direction and the system, or changes them.

### 8.7 Implement section by section, with approval after each one

**Order** (the user can change it):

1. Tokens and base styles (`globals.css`, fonts).
2. Layout shell: header, navigation (including mobile), footer, page frame.
3. Home hero.
4. The remaining home sections, one at a time.
5. Projects index.
6. Case study.
7. `/saas` landing.
8. SaaS sign-in pages.
9. Creator Dashboard and settings.
10. Admin pages.
11. Privacy, terms and 404.
12. The assistant panel's look (behaviour unchanged).

**For each section:**

1. **Propose (short):** its purpose, its content, a sketch or specimen, and what it replaces or removes. Removing something needs the user's decision.
2. **Implement** the smallest complete change. Keep Server Components by default and client islands small. Introduce no new dependency without a stated reason and the user's approval.
3. **Verify:**
   - lint, types and unit tests;
   - e2e and axe, with copy assertions updated;
   - production build;
   - screenshots at 375, 768 and 1440 px;
   - keyboard and reduced-motion checks;
   - a Lighthouse run for public pages;
   - JavaScript size compared with the baseline.
4. **Record** the section in `docs/rebuild/phase-5-progress.md`: what changed, evidence and numbers.
5. **Commit and push** in small commits, then **show the user:** screenshots, plus a link if one exists. A local run doesn't give the user a URL. Deploy Previews need a pull request, which only the user can request. **Gate:** the user approves, or asks for changes, before the next section starts.
6. **Keep `client/DESIGN-SYSTEM.md` current** as the new source of truth, rewritten for the new identity, with reasons.

**Merges and deploys:** propose a pull request at sensible milestones (for example after the shell and home page) only when the user asks for one. Mind the Netlify credits (section 5).

### 8.8 Close Phase 5 and prepare the launch (no launch without approval)

1. **SEO pass:** titles, descriptions, canonical URLs, structured data, sitemap and Open Graph images.
2. **Accessibility pass:** WCAG 2.2 AA, tested in the browser. Don't claim compliance that wasn't tested.
3. **Performance:** mobile and desktop Lighthouse 95+ under a recorded setup, and Core Web Vitals within their "good" thresholds.
4. **Reviews:** run `security-review` and `code-review` over Phase 5, and `simplify`. Fix what they find.
5. **Handover to launch:** give the user the launch checklist from `docs/deploy.md` and the leftovers from section 7. The launch itself is the user's decision.

---

## 9. Credentials and access in cloud sessions

- **Secrets never go in chat, git or docs.**
  - `.claude/settings.json` denies reading and editing `.env` files.
  - Pass test values in a single command's environment.
- **Render API:** a Render API key is saved as a network secret on the `portfolio` environment for `api.render.com`. The proxy adds it to requests, so `curl https://api.render.com/v1/...` works without the key appearing anywhere. Use it to read service status, deploys and logs.
- **Keys stored on Render** (Stripe, Resend, Gemini and so on) may be read through Render's API and used **only after the user explicitly authorises it in that session**. Authorisation from an earlier session doesn't carry over.
  - The Resend key can only send email; it can't read mail.
  - Never print a key's value.
- **Credential forms.** `request_credential` shows the user a secure form for a new key. It failed in a very long session, so ask early in the session.
- **Gmail connector:** needs re-authorisation by the user before use.
- **Provider UIs** that need the user (no API, or browser login only): Namecheap DNS, Netlify UI settings (badge, domains), Vercel, Atlas UI, and the Stripe Dashboard for live mode.
- **The repository is public.** Don't commit personal details, private IDs or anything not already in the docs.

---

## 10. Where to find things

| Need | File |
| --- | --- |
| Project rules, model policy, commands | `CLAUDE.md` |
| Current visual language and its reasons | `client/DESIGN-SYSTEM.md`, `client/src/app/globals.css` |
| Next.js docs for the installed version | `client/node_modules/next/dist/docs/` |
| Audit, plan, MVP record | `docs/rebuild/phase-2-audit.md`, `phase-3-plan.md`, `phase-4-mvp.md` |
| Hosting, DNS, limits, launch steps | `docs/deploy.md`, `netlify.toml`, `render.yaml` |
| Site content and links | `client/src/lib/site.ts`, `client/src/lib/systems.ts` |
| Assistant and planner | `client/src/components/chat/`, `client/src/lib/discovery/`, `server/src/modules/ai-chat/` |
| Billing and accounts | `server/src/modules/saas/`, `client/src/app/saas/` |
| Tests | `client/e2e/` (Playwright, axe, mock API), `server/src/**/*.test.ts`, `.github/workflows/ci.yml` |
