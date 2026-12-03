import type { Metadata } from 'next';
import { clientEnv } from '@/lib/config';
import { site, socials } from '@/lib/site';
import JsonLdScript from '@/components/site/JsonLd';
import Hero from '@/components/home/Hero';
import AboutSection from '@/components/home/AboutSection';
import ProjectsSection from '@/components/home/ProjectsSection';
import CapabilitiesSection from '@/components/home/CapabilitiesSection';
import { pageOpenGraph } from '@/lib/open-graph';

export const metadata: Metadata = {
  // The layout's default title ("Biniyam Abera | Freelance full-stack
  // engineer") and description are the home page's own.
  alternates: { canonical: '/' },
  openGraph: pageOpenGraph({ url: '/' }),
};

function JsonLd() {
  const siteUrl = clientEnv.NEXT_PUBLIC_SITE_URL;
  const data = [
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${siteUrl}/#person`,
      name: site.name,
      jobTitle: site.role,
      description: site.description,
      url: siteUrl,
      address: { '@type': 'PostalAddress', addressLocality: 'Addis Ababa', addressCountry: 'ET' },
      knowsAbout: [
        'Full-stack development',
        'AI engineering',
        'Retrieval-augmented generation',
        'SaaS architecture',
        'Next.js',
        'TypeScript',
        'Node.js',
        'Express',
        'MongoDB',
        'Stripe',
        'Civil engineering',
      ],
      hasCredential: [
        { '@type': 'EducationalOccupationalCredential', name: 'Meta Front-End Developer Professional Certificate' },
        { '@type': 'EducationalOccupationalCredential', name: 'IBM JavaScript Back-End Developer Professional Certificate' },
      ],
      sameAs: socials.map((s) => s.href),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      name: site.name,
      url: siteUrl,
      author: { '@id': `${siteUrl}/#person` },
    },
  ];
  return <JsonLdScript data={data} />;
}

/**
 * Home: hero, 01 About, 02 Selected projects, 03 Capabilities; 04 Let's
 * connect closes every page from the footer. The AI assistant is the main
 * action throughout.
 */
export default function HomePage() {
  return (
    <>
      <JsonLd />
      <Hero />
      <AboutSection />
      <ProjectsSection />
      <CapabilitiesSection />
    </>
  );
}
