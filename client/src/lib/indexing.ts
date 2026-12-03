/**
 * Whether search engines may index the site. Off unless SITE_INDEXING=on,
 * which is set at launch: until then, and in any deployment that leaves the
 * setting out, the site stays out of search results. Server-side only, read
 * at build time by the root layout (robots meta tag), next.config.ts
 * (X-Robots-Tag header) and robots.txt (sitemap line), and again by the
 * pages that regenerate while the site runs (/projects and the case
 * studies), so the server needs it as well as the build. No imports, so
 * next.config.ts can load it.
 */
export const indexingAllowed = process.env.SITE_INDEXING === 'on';
