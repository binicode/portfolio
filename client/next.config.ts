import type { NextConfig } from 'next';
import { indexingAllowed } from './src/lib/indexing';
import { securityHeaderRules } from './src/lib/security-headers';

const nextConfig: NextConfig = {
  // React <ViewTransition> on route changes needs no flag since Next 16.3
  // (native View Transitions API, no added JavaScript library).
  experimental: {
    // Not enabled: experimental.inlineCss. Measured on Next 16.2 it embedded
    // the stylesheet roughly three times per page (the <style> tag plus the
    // RSC payload), growing the home HTML from ~12 KB to ~42 KB gzipped —
    // more than the one stylesheet request it saves.
  },
  poweredByHeader: false,
  // Hardening headers and the CSP (src/lib/security-headers.ts) on every
  // page in production builds. `next dev` needs eval, so it is left alone.
  async headers() {
    if (process.env.NODE_ENV !== 'production') return [];
    const rules = securityHeaderRules({
      apiUrl: process.env.NEXT_PUBLIC_API_URL ?? '',
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? '',
    });
    // Before launch (src/lib/indexing.ts) responses say noindex: the pages'
    // robots meta tag does not cover files, and robots.txt lets crawlers in
    // so they can see it. On Netlify this reaches pages and the app's route
    // files (icons, Open Graph image, robots.txt, sitemap), not public files
    // (llms.txt), /_next/static or /_next/image (checked 2026-12-04).
    if (!indexingAllowed) {
      rules.push({ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] });
    }
    return rules;
  },
};

export default nextConfig;
