import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ViewTransition } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, MessageSquareText } from 'lucide-react';
import { getProject, getProjects, projectYear } from '@/lib/projects';
import { parseCaseStudy } from '@/lib/case-study';
import { clientEnv } from '@/lib/config';
import { site } from '@/lib/site';
import JsonLdScript from '@/components/site/JsonLd';
import StackMap from '@/components/work/StackMap';
import ProjectCta from '@/components/work/ProjectCta';
import OpenChatButton from '@/components/chat/OpenChatButton';
import { pageOpenGraph } from '@/lib/open-graph';
// The case study's long-form text (StackMap imports the same file for the map).
import '@/components/work/work.css';

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { projects } = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  const path = `/projects/${project.slug}`;

  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: path },
    openGraph: pageOpenGraph({
      type: 'article',
      url: path,
      title: project.title,
      description: project.summary,
      publishedTime: project.createdAt,
      modifiedTime: project.updatedAt,
      authors: [site.name],
    }),
  };
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-1.5 text-body-sm font-medium text-foreground/85 transition-colors hover:text-foreground"
    >
      {children}
      <ArrowUpRight aria-hidden="true" className="size-3.5 text-primary" strokeWidth={1.75} />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/**
 * A case study: the project's header (what it is, its architecture, the
 * assistant to ask how it was built), the write-up, the planner for a
 * similar project, then the next case study.
 */
export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const [project, { projects }] = await Promise.all([getProject(slug), getProjects()]);

  const blocks = project.caseStudyBody ? parseCaseStudy(project.caseStudyBody) : [];
  const index = projects.findIndex((p) => p.slug === project.slug);
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;
  const siteUrl = clientEnv.NEXT_PUBLIC_SITE_URL;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    headline: project.title,
    description: project.summary,
    url: `${siteUrl}/projects/${project.slug}`,
    dateCreated: project.createdAt,
    dateModified: project.updatedAt,
    keywords: project.techStack.join(', '),
    author: { '@type': 'Person', '@id': `${siteUrl}/#person`, name: site.name },
    ...(project.liveUrl ? { sameAs: project.liveUrl } : {}),
  };

  return (
    <article>
      <JsonLdScript data={jsonLd} />

      <header className="ground-hero under-header border-b border-border">
        <div className="container-page pb-14 pt-8 md:pb-20 md:pt-12">
          <Link
            href="/projects"
            className="group inline-flex min-h-11 items-center gap-2 text-body-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
          >
            <ArrowLeft
              aria-hidden="true"
              className="h-4 w-4 text-primary transition-transform duration-200 ease-out group-hover:-translate-x-0.5"
              strokeWidth={1.75}
            />
            All work
          </Link>

          <div className="mt-8 grid gap-12 lg:mt-12 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="lg:col-span-7">
              <p className="eyebrow text-foreground/90">
                <span>Case study / {projectYear(project)}</span>
              </p>
              <ViewTransition name={`project-title-${project.slug}`}>
                <h1 className="mt-6 w-fit text-h1 font-light">{project.title}</h1>
              </ViewTransition>
              <p className="mt-6 max-w-[40rem] text-lead text-foreground/80">{project.summary}</p>
              <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
                <OpenChatButton mode="chat" question={`How was ${project.title} built?`} className="cta-pill cta-pill-ai">
                  Ask my AI how it was built
                  <span className="cta-disc">
                    <MessageSquareText aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                </OpenChatButton>
                {(project.liveUrl || project.repoUrl) && (
                  <span className="flex items-center gap-6">
                    {project.liveUrl && <ExternalLink href={project.liveUrl}>Live site</ExternalLink>}
                    {project.repoUrl && <ExternalLink href={project.repoUrl}>Source code</ExternalLink>}
                  </span>
                )}
              </div>
            </div>
            {/* The project's architecture: the same map as on the work index (shared view-transition name). */}
            <ViewTransition name={`project-plate-${project.slug}`}>
              <StackMap techStack={project.techStack} className="lg:col-span-5" />
            </ViewTransition>
          </div>
        </div>
      </header>

      <div className="container-page py-section">
        {blocks.length > 0 ? (
          // The write-up comes first in the source, so it is read before the planner; from 1280px the planner sits on the left, sticky.
          <div className="grid gap-12 xl:grid-cols-12 xl:gap-8">
            <div className="xl:col-span-7 xl:col-start-6 xl:row-start-1">
              <div className="case-study">
                {blocks.map((block, i) => {
                  if (block.type === 'heading') {
                    const Tag = block.level === 2 ? 'h2' : 'h3';
                    return (
                      <Tag key={i} id={block.id}>
                        {block.text}
                      </Tag>
                    );
                  }
                  if (block.type === 'list') {
                    return (
                      <ul key={i}>
                        {block.items.map((item, j) => (
                          <li key={j}>{item}</li>
                        ))}
                      </ul>
                    );
                  }
                  return <p key={i}>{block.text}</p>;
                })}
              </div>
            </div>
            <div className="xl:col-span-4 xl:row-start-1">
              <ProjectCta techStack={project.techStack} className="max-w-[38rem] xl:sticky xl:top-[calc(var(--header-h)+2rem)]" />
            </div>
          </div>
        ) : (
          // No write-up yet: the summary above says what it is, and the planner follows.
          <ProjectCta techStack={project.techStack} className="max-w-[38rem]" />
        )}

        {next && (
          <nav aria-label="Next case study" className="mt-[var(--section)]">
            <Link
              href={`/projects/${next.slug}`}
              className="glass group flex items-end justify-between gap-6 rounded-panel p-6 transition-colors sm:p-8 lg:p-10"
            >
              <span>
                <span className="eyebrow block text-muted-foreground">
                  <span>Next case study</span>
                </span>{' '}
                <span className="mt-5 block text-title font-light transition-colors group-hover:text-primary-hover">
                  {next.title}
                </span>
              </span>
              <ArrowRight
                aria-hidden="true"
                className="mb-2 h-7 w-7 shrink-0 text-primary transition-transform duration-200 ease-out group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </Link>
          </nav>
        )}
      </div>
    </article>
  );
}
