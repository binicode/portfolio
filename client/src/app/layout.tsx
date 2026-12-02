import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { clientEnv } from '@/lib/config';
import { indexingAllowed } from '@/lib/indexing';
import { OG_IMAGE, pageOpenGraph } from '@/lib/open-graph';
import { site } from '@/lib/site';
import { THEME_SCRIPT } from '@/lib/theme';
import './globals.css';

// One self-hosted family (OFL, licence in ./fonts), regenerated with
// `npm run fonts:subset` (scripts/subset-fonts.mjs): Overpass, Latin,
// weight 400–800, about 27 KB. Code uses the system monospace.
const sans = localFont({
  src: './fonts/overpass-latin-wght400-800.woff2',
  variable: '--font-sans-face',
  weight: '400 800',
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

// The browser's own colours follow the device's theme, like the page does
// until the visitor overrides it (lib/theme.ts).
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#111214' },
  ],
  colorScheme: 'light dark',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The theme script may set data-theme before React hydrates, so React
    // accepts the DOM's attributes on <html>.
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
