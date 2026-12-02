import type { Metadata } from 'next';
import { MessageSquareText } from 'lucide-react';
import { getProjects } from '@/lib/projects';
import OpenChatButton from '@/components/chat/OpenChatButton';
import ProjectShowcase from '@/components/work/ProjectShowcase';
import LiveSystemsList from '@/components/work/LiveSystemsList';
import SectionEyebrow from '@/components/home/SectionEyebrow';
import { pageOpenGraph } from '@/lib/open-graph';

export const metadata: Metadata = {
  title: 'Work',
  description:
    'Products Biniyam Abera designed and built, running on this site: a subscription SaaS with Stripe billing and an AI assistant that answers with its sources, plus case studies.',
  alternates: { canonical: '/projects' },
  openGraph: pageOpenGraph({ url: '/projects' }),
};

/**
 * The work index: the products running on this site (always), then the
 * case studies published through the admin, when there are any. The
 * assistant is the page's main action, as everywhere.
 */
export default async function ProjectsPage() {
  const { projects, unavailable } = await getProjects();

  return (
    <>
      <section
        aria-labelledby="work-page-title"
        className="ground-hero -mt-[var(--header-h)] border-b border-border pt-[var(--header-h)]"
      >
        <div className="container-page pb-14 pt-14 md:pb-20 md:pt-20">
          <h1 id="work-page-title" className="text-h1 font-light">
            Work
          </h1>
          <p className="mt-5 max-w-[32rem] text-lead text-foreground/80">
            What I built, how, and why. The products below run on this site, so you can try them.
          </p>
          <OpenChatButton mode="chat" className="cta-pill cta-pill-ai mt-9">
            Ask my AI about my work
            <span className="cta-disc">
              <MessageSquareText aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
            </span>
          </OpenChatButton>
        </div>
      </section>

      <section aria-labelledby="live-title" className="ground-dark">
        <div className="container-page py-section">
          <SectionEyebrow>Live on this site</SectionEyebrow>
          <h2 id="live-title" className="mt-6 text-h2 font-light">
            Products you can use now.
          </h2>
          <div className="mt-10 lg:mt-14">
            <LiveSystemsList />
          </div>
        </div>
      </section>

      {(projects.length > 0 || unavailable) && (
        <section aria-labelledby="case-studies-title" className="ground-teal border-t border-border">
          <div className="container-page py-section">
            <SectionEyebrow>Case studies</SectionEyebrow>
            <h2 id="case-studies-title" className="mt-6 text-h2 font-light">
              Decisions, trade-offs and results.
            </h2>
            <div className="mt-10 lg:mt-14">
              {projects.length > 0 ? (
                <ProjectShowcase projects={projects} headingLevel="h3" />
              ) : (
                <p className="max-w-[40rem] text-foreground/80">Case studies didn’t load. Please try again in a minute.</p>
              )}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
