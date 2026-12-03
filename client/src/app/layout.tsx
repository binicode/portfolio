import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { clientEnv } from '@/lib/config';
import { indexingAllowed } from '@/lib/indexing';
import { pageOpenGraph } from '@/lib/open-graph';
import { site } from '@/lib/site';
import './globals.css';

// One self-hosted family (OFL, licence in ./fonts), regenerated with
// `npm run fonts:subset` (scripts/subset-fonts.mjs): Plus Jakarta Sans,
// Latin, weight 300–700, about 24 KB. Code uses the system monospace.
const sans = localFont({
  src: './fonts/plus-jakarta-sans-latin-wght300-700.woff2',
  variable: '--font-sans-face',
  weight: '300 700',
  display: 'swap',
  adjustFontFallback: 'Arial',
});

export const metadata: Metadata = {
  metadataBase: new URL(clientEnv.NEXT_PUBLIC_SITE_URL),
  title: {
    default: `${site.name} | ${site.role}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: clientEnv.NEXT_PUBLIC_SITE_URL }],
  creator: site.name,
  // Before launch every page also says noindex (lib/indexing.ts). Pages that
  // set their own robots (sign-in, dashboards, 404) are noindex either way.
  robots: indexingAllowed ? undefined : { index: false, follow: false },
  // Canonical URLs and og:url are set per page; defining them here would
  // make every page without its own value point at the home page.
  openGraph: pageOpenGraph({
    title: `${site.name} | ${site.role}`,
    description: site.description,
  }),
  // Only the card type: Next.js fills twitter:title, description and image
  // from each page's Open Graph fields. Setting them here made every page's
  // X card carry the home page's title.
  twitter: { card: 'summary_large_image' },
};

// The site is dark only: the browser's own colours match the page.
export const viewport: Viewport = {
  themeColor: '#050b0c',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        {/* One skip link for every frame (public pages, sign-in, dashboard, admin, 404): each has <main id="main">. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2.5 focus:text-body-sm focus:font-semibold focus:text-primary-foreground"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
