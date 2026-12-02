import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { clientEnv } from '@/lib/config';
import { indexingAllowed } from '@/lib/indexing';
import { OG_IMAGE, pageOpenGraph } from '@/lib/open-graph';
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
  twitter: {
    card: 'summary_large_image',
    title: `${site.name} | ${site.role}`,
    description: site.description,
    images: [{ url: OG_IMAGE.url, alt: OG_IMAGE.alt }],
  },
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
      <body>{children}</body>
    </html>
  );
}
