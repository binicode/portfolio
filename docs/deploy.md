# Deploying biniyam.com

**What runs where** (checked against each provider's documentation on
2026-11-23 and 2026-11-24):

- **Site:** Netlify Free.
- **API:** Render's free plan. It replaced Koyeb on 2026-11-24: Koyeb, joining
  Mistral, stopped self-serve sign-ups.

It all costs $0 a month and needs no card. Nothing here needs a paid plan;
where a provider pushes one, the step says so.

| Part | Where | Address |
| --- | --- | --- |
| Site (Next.js, `client/`) | Netlify Free | `https://www.biniyam.com` (the bare domain redirects there) |
| API (Express, `server/`) | Render free web service, Virginia (`render.yaml`) | `https://api.biniyam.com` |
| Database | MongoDB Atlas M0 (free), AWS N. Virginia (`us-east-1`) | — |
| Email | Resend Free, region `us-east-1` | sent from `mail.biniyam.com` |
| Payments | Stripe, test mode only: no real payment is taken | — |

**Why these choices:**

- **`www` as the main address.** With DNS outside Netlify, Netlify recommends a
  subdomain as the primary domain: only a subdomain can point at its CDN
  directly.
- **`mail.` for email.** Resend recommends a subdomain, which keeps sending
  reputation apart from the main domain.
- **Everything in US East.** The API, the database and the email service sit
  next to each other, and close to the AI providers.
- **Same site for the API and the site.** The API is on `api.` of the same
  domain because the session cookies are `SameSite` (`Strict` for the admin,
  `Lax` for customers), shared with
  `COOKIE_DOMAIN=biniyam.com`.

## Limits that matter on the free plans

**Netlify Free: 300 credits a month, a hard limit.**

- A production deploy costs 15 credits.
- Traffic costs 20 credits per GB of bandwidth, 2 per 10,000 requests, and
  10 per GB-hour of server rendering.
- When the credits run out, every site on the account is paused until the
  next month.
- To keep deploys rare, production builds only from `main` and only when
  `client/` changed (`netlify.toml`). Check usage under the team's
  **Billing** or **Usage** page.

**Render's free web service (512 MB, 0.1 CPU).**

- **Sleeping.** It sleeps after 15 minutes without traffic and takes about a
  minute to wake, longer than the site waits for it.
  - **Keep-awake:** a Netlify scheduled function
    (`client/netlify/functions/keep-api-awake.mjs`) requests `/health` every
    10 minutes, so it stays up.
  - **Hours:** that uses about 744 of the 750 free instance hours a month
    (they're shared by the workspace's free services), so run no other free
    web service in the same Render workspace.
- **Monthly allowances (Hobby workspace):** 5 GB of outbound bandwidth and 500
  build minutes. Without a card, using up the bandwidth suspends the service
  until next month instead of billing you. Render emails before a limit is
  reached.
- **Not for production.** Render says free instances aren't for production
  and may restart at any time; it fits this pre-launch stage. Keeping it
  always on at launch is Render's Starter plan, a paid choice for later.
- **No shell or one-off jobs:** run `npm run seed:kb` from your own machine
  (step 7).

**Atlas M0.** 0.5 GB of storage and no backups. Stripe stays the record of
payments, and enquiries are also emailed, so losing the database would cost
accounts and chat history, not billing state or enquiries.

**Resend Free.** 100 emails a day and 3,000 a month, counting enquiry alerts
and account email together.

## Order of setup

DNS is last: three of its values come from the accounts made before it.

### 1. MongoDB Atlas

1. Create a free **M0** cluster on AWS, region **N. Virginia (us-east-1)**.
2. **Database Access:** add a user with a generated password and
   **specific privileges** `readWrite` on the database `portfolio` only.
3. **Connect > Drivers:** copy the connection string and put `/portfolio`
   before the `?`. This is `MONGODB_URI`, a secret.
4. **Network Access:** filled in after step 3 (Render), from Render's own
   list of addresses. Until then nothing can connect, which is fine.

### 2. Resend

1. **Domains > Add domain:** `mail.biniyam.com`, region `us-east-1`.
2. Keep the page open: its **Records** tab has the exact DNS records for step
   6. Domains added since August 2026 may show `CNAME` records instead of an
   `MX` and a `TXT`; add whatever is shown.
3. **API Keys > Create:** permission **Sending access**, for this domain
   only. This is `RESEND_API_KEY`, a secret.

### 3. Render (the API)

1. Sign up at render.com (no card needed) and connect GitHub with access to
   `binicode/portfolio`.
2. **New > Blueprint**, choose `binicode/portfolio`. Render reads
   `render.yaml`, which sets everything about the service:
   - the free plan, region Virginia and the Docker build from `server/`;
   - the health check `/health`;
   - deploys from `main` only after its CI checks pass;
   - the domain `api.biniyam.com` and the non-secret variables;
   - a `JWT_SECRET` that Render generates itself.
3. **Secrets.** Render asks for each value marked `sync: false`; fill them in
   from the table below.
4. **DNS value.** After the first deploy, open the service: its `onrender.com`
   address (for example `biniyam-api.onrender.com`) is the `api` value in
   step 6.
5. **Let it reach the database.**
   - In the service, open **Connect > Outbound** and copy its IP ranges: the
     addresses Render's Virginia services send from.
   - In Atlas, add each range under **Network Access** (CIDR notation, as
     shown).
   - This is narrower than allowing every address. The ranges are shared by
     Render services in that region, so the database user's generated
     password, TLS and its access to one database still matter.
   - The API keeps retrying the database in the background, so it connects
     shortly after the list is saved; no redeploy is needed.
6. **Optional, later:** under the service's **Environment** you can add
   `GITHUB_API_TOKEN` and `YOUTUBE_API_KEY` (the dashboard's data sources) and
   `AI_DAILY_COST_CAP_USD` (default `1`: the most Gemini may cost per UTC day
   before the assistant pauses until midnight). `YOUTUBE_API_KEY` stops being
   optional at launch: see "Launch", step 1.

| Secret | Where it comes from |
| --- | --- |
| `MONGODB_URI` | Atlas, step 1 |
| `ADMIN_EMAIL` | your admin sign-in address |
| `ADMIN_PASSWORD_HASH` | the bcrypt hash command in `server/.env.example` |
| `ALERT_EMAIL_TO` | the inbox that should receive new enquiries |
| `RESEND_API_KEY` | Resend, step 2 |
| `GEMINI_API_KEY`, `VOYAGE_API_KEY` | the AI assistant's keys |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRO_PRICE_ID` | Stripe, step 5 (add them once it's done) |

Set in `render.yaml` already:

- `NODE_ENV=production`;
- `CLIENT_ORIGIN=https://www.biniyam.com,https://biniyam.com`: the sites
  that may call the API. The first, the primary domain, is where email
  links and Stripe send people back. Before launch it was
  `https://new.biniyam.com` (see **Until launch** below);
- `COOKIE_DOMAIN=biniyam.com`;
- `EMAIL_FROM=Biniyam <hello@mail.biniyam.com>`;
- `TRUST_PROXY=3`: the number of proxies in front of the API on Render
  (Cloudflare, then Render's load balancers). Render doesn't document it;
  it was measured on the first deploy (step 7). With `1`, every visitor
  shared a few rate-limit counts.

Render sets `PORT` itself.

### 4. Netlify (the site)

1. **Add new project > Import from Git:** `binicode/portfolio`.
   - `netlify.toml` already sets the base directory (`client`), the build,
     the publish directory (`.next`), Netlify's Next.js adapter, Node 24 and
     the public variables. It overrides whatever the import screen fills in.
   - Check the first deploy's log: it must say **Using Next.js Runtime** and
     package `___netlify-server-handler`. Without the adapter, Netlify
     publishes the folder as plain files and no page is server-rendered.
   - Name the project `biniyam` if that name is free. Its address
     (`<name>.netlify.app`) is the `www` value in step 6.
2. **Project configuration > Build & deploy > Branches and deploy contexts:**
   - **Production branch:** `main`.
   - **Branch deploys:** None.
   - **Deploy Previews:** on. They cost no credits (only production deploys
     and traffic do), stay private, and build each pull request the way
     production will, so a broken Netlify build shows on the pull request
     before merging.
3. **Environment variables** (optional): `GITHUB_API_TOKEN`, a token with no
   scopes, for the home page's GitHub list. Leave `SITE_INDEXING` unset until
   launch: the site then stays out of search engines. At launch, set it for
   the production context only, in all scopes (the default; on the Free plan
   scopes can't be narrowed): `/projects` and the case studies regenerate on
   the server and read it again.
4. **Domain management:** add `new.biniyam.com` (until launch; see **Until
   launch** below). Netlify shows the `CNAME` to add in step 6 and issues the
   HTTPS certificate once DNS points at it. At launch, add `www.biniyam.com`
   and make it the primary domain: Netlify adds `biniyam.com` with it and
   redirects that to `www`.
5. **Functions:** after the first production deploy, `keep-api-awake` is
   listed with its schedule (every 10 minutes); **Run now** checks it.
6. **Visitor access.** New projects on the Free plan start private: only you,
   signed in to Netlify, can open them. To run the checks in step 7 from any
   device, set **Project configuration > General > Visitor access > Project
   visibility** to public for production and keep previews private. Search
   engines stay out either way until `SITE_INDEXING` is set.
7. **Badge.** Public projects created on the Free plan since 2026-08-19 show a
   "Powered by Netlify" badge in a corner of every page. Turn it off under
   **Project configuration > General > Powered by Netlify badge** if the plan
   allows it; on Free the setting may be locked.
   **It covers controls:** measured on `new.biniyam.com` (2026-12-03), the badge
   is a 201×64px frame fixed to the bottom right, above everything
   (`z-index` 2147483645), on phones and desktops. That is where the
   assistant panel's message box and send button sit, and the footer's last
   links when scrolled to the end. The setting is locked on this project, so
   the site keeps that corner clear (2026-12-03): the panel and the end of
   every page sit above the badge's 64px (`--badge-h` in
   `client/src/app/globals.css`, checked by `client/e2e/badge.spec.ts`). If
   the badge can ever be turned off, set `--badge-h` to `0`.
8. **Changing `netlify.toml` alone doesn't start a build** (Netlify only builds
   when something under `client/` changed). After merging such a change,
   start one under **Deploys > Trigger deploy**.

### 5. Stripe (sandbox)

1. Create a product with a **recurring** price. Its id (`price_…`) is
   `STRIPE_PRO_PRICE_ID`.
2. **Webhooks > Add endpoint:**
   - **URL:** `https://biniyam-api.onrender.com/api/saas/billing/webhook`
     (the service's own address, which works with or without the `api` DNS
     record; `https://api.biniyam.com/...` works too once it exists). Any
     other path answers 404 and every event fails.
   - **API version:** `2026-11-18.endive` (the version the code pins).
   - **Events:** `checkout.session.completed`,
     `customer.subscription.created`, `customer.subscription.updated`,
     `customer.subscription.deleted`.
     Pick these exact names: the `subscription_schedule.*` events look alike
     but aren't sent for ordinary subscriptions, and without
     `customer.subscription.deleted` a cancelled customer keeps access.
     After saving, check the destination's event list once more.
   - The endpoint's signing secret is `STRIPE_WEBHOOK_SECRET`.
3. **Customer portal settings** (`dashboard.stripe.com/settings/billing/portal`,
   in the sandbox): allow updating payment methods, viewing invoices and
   cancelling subscriptions. Set cancellations to take effect **at the end of
   the billing period**, with no prorations: the terms promise access until
   the end of the paid period. Then save.
4. The sandbox's secret key (`sk_test_…`) is `STRIPE_SECRET_KEY`. A live
   key (`sk_live_…` or `rk_live_…`) turns billing off: the API refuses to
   use it and logs why, and live-mode webhook events never grant access
   (`stripe.service.ts`, `stripe-events.ts`). Checkout itself shows a note
   above the pay button: test mode (livemode: false), no real money, the
   test card, no real card or sensitive details.
5. Add the three Stripe values to the Render service's **Environment**.

### 6. DNS at Namecheap

**Domain List > Manage > Advanced DNS.**

**Since launch (2026-12-08)** `@` and `www` point at Netlify (the first two
rows below). Until then they pointed at the old site on Vercel, and the new
site ran on `new.biniyam.com` (a `CNAME` to `portfolio-dser.netlify.app`,
deleted after the switch), so search engines kept the old site while
accounts could still be tested on a `biniyam.com` address (the API's cookies
and CORS need one).

**Before adding anything:**

- Remove any `AAAA` record on `@`, `www` or `api`: neither Netlify
  nor Render supports IPv6.
- **Check Mail Settings.** If it is set to Email Forwarding or Gmail and you
  receive mail at `@biniyam.com`, switching it to **Custom MX** (needed only
  if Resend shows an `MX` record) replaces that setup. Add your existing mail
  `MX` records back as custom ones in the same step.

**Host Records.** Hosts are relative: Namecheap appends `biniyam.com` itself.

| Type | Host | Value | TTL | For |
| --- | --- | --- | --- | --- |
| ALIAS | `@` | `apex-loadbalancer.netlify.com` | 5 min | `biniyam.com`, which redirects to `www` |
| CNAME | `www` | `portfolio-dser.netlify.app` | Automatic | the site |
| CNAME | `api` | `biniyam-api.onrender.com` | 1 min | the API |
| *as shown by Resend* | e.g. `send.mail`, `resend._domainkey.mail` | exactly as shown in Resend's **Records** tab | Automatic | sending email |
| TXT | `_dmarc.mail` | `v=DMARC1; p=none;` | Automatic | email authentication policy for `mail.biniyam.com`, the sending domain; add once Resend shows the domain as verified |

**Verifying the domains.** Then, in Render, open the service's **Settings >
Custom Domains** and click **Verify** next to `api.biniyam.com`: Render
issues its HTTPS certificate.

**Resend's records, typed into Namecheap:**

- **Hosts.** Resend shows full names such as `send.mail.biniyam.com`; type
  only the part before `biniyam.com`, here `send.mail`.
- **If Resend shows an `MX` record:**
  - set **Mail Settings** to **Custom MX**;
  - add the record there with host `send.mail`;
  - Namecheap's unlabelled column after the value is the priority (use the
    one shown, usually 10).
- **If Resend shows `CNAME` records:** add them as `CNAME`s under Host
  Records instead.
- **Then** click **Verify DNS Records** in Resend.

**Timing.** Records usually work within 30 minutes; Netlify and Resend allow
up to a day or three. `dig +short www.biniyam.com CNAME` (and so on) shows
what the world sees.

`p=none` only reports. Move to `p=quarantine` once every email from the
domain passes DMARC (Resend's guide). No `rua` reporting address is set,
because it would publish an inbox in DNS; add one later if you want the
reports.

### 7. First deploy and checks (plan step 4.6)

1. **Deploy.** Merge the open rebuild work into `main` through a pull request
   (you approve it). Render deploys once CI passes; Netlify builds when
   `client/` changed.
2. **Load the knowledge base** once, from `server/` on your own machine (Render's
   free plan has no shell). In Atlas, **Network Access > Add current IP
   address** first (remove it afterwards). Put `MONGODB_URI` and
   `VOYAGE_API_KEY` in `server/.env` (never committed), then:

   ```bash
   npm ci
   ```

   ```bash
   npm run seed:kb
   ```

   Until then the assistant answers from the whole built-in knowledge base,
   matched by keyword instead of meaning.
3. **Check in a real browser** on `https://www.biniyam.com`
   (`new.biniyam.com` before launch):
   - `https://api.biniyam.com/health` answers `"database":"connected"`.
   - **Sign-up:** the confirmation email arrives from `mail.biniyam.com`, and
     its link with your password signs in.
   - **Password reset:** the link works once and signs out other sessions.
   - **Subscription:** Stripe test checkout (card `4242 4242 4242 4242`)
     unlocks the dashboard through the webhook; **Manage billing** opens the
     portal and cancelling there locks it again.
   - **Account deletion:** removes the Stripe customer.
   - **Enquiries:** a brief from the planner appears in the admin and as an
     email, and replying reaches the visitor.
   - **Assistant:** answers from the knowledge base.
   - **Rate limits** count per visitor (`TRUST_PROXY`). Recheck this whenever
     Render changes its network, with `curl -sI` on
     `https://api.biniyam.com/health`, reading `RateLimit-Remaining`:
     - **Not too high:** send `-H "X-Forwarded-For: 198.18.0.N"` with a new
       `N` each time. The count must keep falling. If it starts again at 299
       each time, callers can fake their address: lower `TRUST_PROXY`.
     - **Not too low:** from two networks (say, your phone on mobile data and
       your computer), each gets its own count. One shared count means
       visitors share limits: raise `TRUST_PROXY`.
     - **Finding the number** (how 3 was found): set `TRUST_PROXY` to 4 for a
       moment and send `X-Forwarded-For: 198.19.0.1, 198.19.0.2, 198.18.0.N`
       with a new `N` each time. If every request starts a new count, the
       API is reading the last of your three entries, one hop too far, so
       the right value is 3. If the count keeps falling, vary the middle
       entry instead: a new count each time means 2. Then set the result.
   - **Keep-awake:** after 20 quiet minutes the API still answers at once.
   - **Search engines:** until launch pages and the app's own files (icons,
     the Open Graph image, `robots.txt`, the sitemap) send
     `X-Robots-Tag: noindex, nofollow`, and pages also say `noindex`. On
     Netlify, public files (`llms.txt`), scripts and styles under
     `/_next/static`, and images through `/_next/image` do not get the
     header (checked 2026-12-04); nothing links to them as pages, and
     `SITE_INDEXING=on` ends the noindex at launch anyway. `robots.txt` lets
     crawlers in, so they can see that, and lists no sitemap.
4. Record the results in `docs/rebuild/phase-4-mvp.md`.

## Launch (end of Phase 5)

**Launched 2026-12-08.** `https://www.biniyam.com` serves the new site and
search engines may index it. What is still open is marked below; the record
is in `docs/rebuild/phase-5-progress.md` ("Launch complete").

0. **Move the domain to the new site** (done 2026-12-08; state below), in
   this order:
   - **Render:** set `CLIENT_ORIGIN` to `https://www.biniyam.com` in
     `render.yaml` (merged, so the Blueprint applies it) or in the
     service's **Environment**.
   - **Netlify:** add `www.biniyam.com` and make it the primary domain.
   - **Namecheap:** replace Vercel's records: on `@`, remove the `A`
     record and add `ALIAS` `@` to `apex-loadbalancer.netlify.com`
     (TTL 5 min); on `www`, point the `CNAME` to
     `portfolio-dser.netlify.app`.
   - **Vercel:** remove `biniyam.com` from the old project.
   - **Afterwards:** remove `new.biniyam.com` from Netlify and its `CNAME`
     from Namecheap.

   **State on 2026-12-08, after the switch:**
   - DNS points `@` and `www` at Netlify, which serves both over HTTPS.
     `http://` redirects to `https://`, keeping the path and query.
   - **Render:** `CLIENT_ORIGIN` is `https://www.biniyam.com,https://biniyam.com`,
     set through Render's API and in `render.yaml`. Both addresses pass the
     API's CORS check; any other origin is refused.
   - **Netlify's primary domain is `www.biniyam.com`,** the site's own
     address (`NEXT_PUBLIC_SITE_URL`, its canonical links, sitemap and Open
     Graph URLs). `https://biniyam.com` redirects to it (301), keeping the
     path and query. At first the bare domain was the primary, with `www`
     redirecting to it; the owner swapped them the same day.
   - **`new.biniyam.com`** is gone: off Netlify, and its `CNAME` deleted in
     Namecheap (a record left pointing at a host that no longer claims the
     name can be taken over by whoever adds the name there).
   - **Vercel:** the owner removed `biniyam.com` and `www.biniyam.com` from
     the old project (`biniyam-portfolio`); only its `vercel.app` address
     is left.
1. **Stripe stays in test mode.** The owner's decision (2026-12-04): the
   Creator Dashboard takes no real payment. Don't switch to live keys: the
   API refuses them (step 5.4). The site says so in one note, "Test mode"
   (`TestModeNotice`), on `/saas`, sign-up, the dashboard's subscribe
   screen and Settings > Billing, and also in Checkout, the terms, the
   privacy page and the assistant's notes. Live keys would need new terms
   first (refunds, who sells, liability).
   - **Product name.** Checkout and the customer portal show the sandbox
     product's name and description. It is still called "Brand Monitor Pro
     sandbox" with a "Pro Plan" price, and its description lists features
     the dashboard doesn't have (seen 2026-12-04). Rename it Creator
     Dashboard and describe only what the dashboard does.
   - **Portal settings** as in step 5: cancel at the end of the billing
     period, no prorations.
   - **Contact address** (done: the footer shows the Email link)**.** Set
     `NEXT_PUBLIC_CONTACT_EMAIL` in Netlify (all scopes) and redeploy: it
     is read at build time. The terms and privacy pages then give it for
     questions and privacy requests instead of LinkedIn, and the footer
     shows an Email link.
   - **YouTube key.** Add `YOUTUBE_API_KEY` on Render: without it every
     YouTube channel a subscriber adds shows "YouTube didn't respond" (seen
     2026-12-04). A YouTube Data API v3 key from Google Cloud, restricted to
     that API.
   - **Assistant notes.** After the knowledge base's wording changes, re-seed
     it (`npm run seed:kb` from `server/`, step 7.2), so the assistant says
     that checkout is in test mode.
   - **Test data** (done by the owner, 2026-12-08)**.** Delete what
     testing left behind once it is done:
     test accounts in the dashboard's Settings > Delete account (this also
     deletes their Stripe test customers), and test briefs in the admin's
     Inquiries. Conversations delete themselves after 30 days. The API also
     deletes accounts on its own, at start and every 6 hours
     (`account-retention.ts`): unconfirmed 7 days after sign-up, and
     confirmed ones after 6 months without a sign-in.
   - **AI providers.** The privacy page says that, depending on the plan,
     Google (Gemini) and Voyage AI may keep what they receive and use it to
     improve their services, with people possibly reviewing it, and the
     chat asks visitors not to share sensitive or confidential details.
     Google's unpaid Gemini API quota works this way; its paid tier
     doesn't. The site calls Voyage's own API (`api.voyageai.com`), so
     training is switched off in Voyage's dashboard, not Atlas:
     Organization > Terms of Service, **Opted In** to **Opted Out** (needs
     an organization Admin with a payment method on file; opting back in
     takes an email to Voyage). The owner turned it off on 2026-12-08.
2. **Search engines** (done 2026-12-08)**:** set `SITE_INDEXING=on` in Netlify and redeploy. Then
   check that `robots.txt` ends with the `Sitemap:` line and that a page's
   response has no `X-Robots-Tag` header. A minute later, reload `/projects`
   twice and check its HTML still has no `noindex` (it regenerates on the
   server, which reads the setting again).
3. **Search Console** (domain property `biniyam.com`, verified by a DNS
   `TXT` record kept in Namecheap, 2026-12-08)**:** submit
   `https://www.biniyam.com/sitemap.xml` once; Google reads it again on
   its own. `app/sitemap.ts` builds it: the home page, `/projects`,
   `/saas`, `/privacy`, `/terms`, and each published case study (two since
   2026-12-08). It refreshes within the hour of a case study being
   published or changed. Sign-in screens, dashboards and the admin are
   `noindex` and left out. To have a new page crawled sooner, use **URL
   Inspection > Request indexing** on it.
4. **Always-on API:** consider Render's paid Starter instance (a paid choice,
   yours to make) instead of the free instance kept awake.
5. **Backups:** consider Atlas Flex, about $30 a month at most, for daily
   snapshots once paying customers make them worth it.
