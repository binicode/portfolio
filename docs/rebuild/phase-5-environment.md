# Rebuild Phase 5: environment

- **Date:** 2026-12-02
- **Branch:** `rebuild/phase-5-redesign`, from `rebuild/phase-5-handover` at `636900f` (`main` at `9565978` plus the handover)
- **Brief:** `PORTFOLIO-REDESIGN-HANDOVER.md`, step 8.1

## Toolchain and baseline

Node 24.22.3 (`/opt/node24/bin`; the shell's default is still 22.23.5, so commands are prefixed with `PATH=/opt/node24/bin:$PATH`), npm 11.19.1. Client checks use CI's placeholder public values.

| Check | server | client |
| --- | --- | --- |
| `npm ci` | pass, 6 s | pass, 19 s |
| `npm audit --omit=dev` | 0 vulnerabilities | 0 vulnerabilities |
| `npm run lint` | pass | pass |
| `npx tsc --noEmit` | pass | pass |
| `npm test` | 147 / 147, 18 s | 41 / 41, 1 s |
| `npm run build` | pass | pass, 23 routes |
| `npm run test:e2e` | n/a | 94 passed, 10 skipped by design, 4.3 min |

The handover's counts (146 server, 38 client unit, 80 e2e) are older than the last Phase 4 commits; these are the current ones. Every check was run again after the dependency fix below, with the same results.

## Dependencies

**Fixed:** `cross-spawn` 7.0.6 → 7.1.2 in both lockfiles (Dependabot alerts 35 and 36, GHSA-ghv9-86vm-4v8m, critical: command injection on Windows through batch-file arguments; first patched version 7.1.0). It is a development dependency of ESLint 9.39.5, inside ESLint's `^7.0.6` range, so only the lockfiles changed. Before taking a 4-day-old release: same publisher as 7.0.6, same three dependencies, no install scripts, and the code diff (read in full) only changes Windows escaping and closes a file handle. Integrity matches the registry. `npm audit` (including development dependencies) is now clean in both packages. Commit `1127a39`.

**Outdated (proposals only, nothing upgraded):**

| Package | Installed | Latest | Recommendation |
| --- | --- | --- | --- |
| `next` | 16.4.6 | 16.4.6 | Current |
| `react`, `react-dom` | 19.2.4 (pinned) | 19.3.1 (2026-10-14) | Not needed now. 19.3 makes `<ViewTransition>` and Fragment Refs stable; the App Router already uses the React that Next bundles. Revisit if a section needs a 19.3 API (bundled Next.js docs, Installation: "The App Router uses React canary releases built-in") |
| `tailwindcss`, `@tailwindcss/postcss` | 4.3.3 | 4.3.5 (patch, inside `^4`) | Take with the tokens step (8.7.1), after reading its notes |
| `@playwright/test` | 1.64.1 (pinned) | 1.65.2 (2026-12-01) | Stay. 1.65 is breaking for this suite: `test.skip()` and friends accept only a description, and the e2e uses `test.skip(condition, reason)` in four places. It also needs a new browser build |

Other outdated packages (ESLint 10, TypeScript 7, `@types/node`, `lucide-react`, server patch releases) are outside the redesign and left alone.

## Network

Checked with `curl -sI` through the session proxy:

| Host | Result |
| --- | --- |
| `new.biniyam.com` | 200, HTTP/2 |
| `api.biniyam.com/health`, `biniyam-api.onrender.com/health` | 200 |
| `portfolio-dser.netlify.app` | 200 |
| `web.dev`, `tailwindcss.com`, `developer.mozilla.org` | reachable |
| `www.w3.org`, `www.nngroup.com`, `arxiv.org`, `en.wikipedia.org` | Blocked at first. Added to the `portfolio` environment on 2026-12-02 (the user approved the prompt) for the research's primary sources: WCAG 2.2, NN/g studies, papers on design homogenization, Wikipedia's guide to AI writing. All four now answer 200 |

Otherwise the `portfolio` environment's allowlist matches handover assumption 3. `api.render.com` is reachable through the saved network secret.

## Tools, skills and plugins

Researched in step 8.2; the full table, with publishers and reasons, is in `phase-5-research.md` section 4. In short:

- **Already available:** Playwright and axe (project), Lighthouse 13.6.0 through `npx` (pinned), `web-features` for Baseline checks, `next analyze`, and the skills `frontend-design`, `humanizer`, `ui-ux-pro-max`, `run`, `code-review`, `security-review` and `simplify`.
- **Recommended, needs the user:** Anthropic's Design plugin (structured design critique and UX-copy review). Plugin installs need the user's click on the install card.
- **Not installed, with reasons:** UI Design Review (UXKIN), Axe MCP Server (Deque), A11y Enforcer, SEO Audit, AEOTester, Playwright MCP, `next-devtools-mcp`, Perplexity, Figma, and the `21st` skill (ruled out by `CLAUDE.md` section 15).

## Browser tooling

- **Playwright** 1.64.1 with its pinned headless shell (Chromium 156.0.8078.4). Screenshots of `https://new.biniyam.com/` at 375 × 812 and 1440 × 900 (scale 2) both load (200), with no horizontal scroll (`scrollWidth` equals the viewport). QA media stays in the session scratchpad, not in git.
- **Lighthouse** 13.6.0 (released 2026-10-27), installed in a scratch folder outside the project, so no project dependency. It runs Chrome for Testing 158.0.8127.36 from `/opt/pw-browsers/chromium-1243`.

### Repeatable Lighthouse setup

- **Target:** the live site, `https://new.biniyam.com/`, which Netlify serves over HTTP/2.
- **Mobile:** Lighthouse's defaults: simulated throttling, 150 ms RTT, 1.6 Mbit/s, CPU slowdown 4.
- **Desktop:** `--preset=desktop`.
- **Categories:** performance, accessibility, best practices, SEO.
- **Chrome flags:** `--headless=new --no-sandbox --disable-dev-shm-usage`.
- **Method:** three runs per form factor, median reported, benchmark index recorded (this container: 1,512 to 1,865).

Home page, 2026-12-02:

| | Performance (runs) | Median LCP | Median TBT | CLS | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mobile | 96 (78, 98, 96) | 1.1 s | 240 ms (990, 160, 240) | 0.003 | 100 | 100 | 66 |
| Desktop | 100 (100, 100, 100) | 0.3 s | 50 ms | ≤ 0.001 | 100 | 100 | 66 |

- **SEO 66** is only `is-crawlable`: indexing is off until launch (`SITE_INDEXING` unset), as intended.
- **Mobile TBT varies a lot** at 4× CPU in this container. The first run's 990 ms coincided with a lower benchmark index. Compare medians only.
- For the audit (8.5): on mobile, main-thread time is mostly script evaluation, and the largest items are two Next.js chunks. Netlify's badge script (`/.netlify/scripts/hud`, the "Powered by Netlify" badge, handover section 7 item 5) also costs about 130 ms of main thread at 4× CPU and covers the assistant launcher on both viewports.

## Housekeeping

`CLAUDE.md` section 11: Phase 4 marked done, with its leftovers in the Phase 4 record; Phase 5 marked in progress on this branch.
