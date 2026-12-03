import type { MetadataRoute } from 'next';
import { clientEnv } from '@/lib/config';
import { indexingAllowed } from '@/lib/indexing';

// Crawling is allowed before launch too. What keeps the site out of search
// results until then is noindex on every response (lib/indexing.ts and
// next.config.ts): a crawler only sees noindex on pages it may fetch, and a
// blocked URL can still be listed when another site links to it.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/dashboard', '/saas/dashboard'] }],
    ...(indexingAllowed && { sitemap: `${clientEnv.NEXT_PUBLIC_SITE_URL}/sitemap.xml` }),
  };
}
