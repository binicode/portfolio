import Link from 'next/link';
import { ViewTransition } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Project } from '@/types/project';
import { projectYear } from '@/lib/projects';
import StackMap from './StackMap';
// The cards' styles (StackMap imports the same file for the maps).
import './work.css';

type HeadingLevel = 'h2' | 'h3';

/**
 * The project title is the card's one primary link, stretched over the whole
 * card (::after); the external links sit above it (z-10) so they stay
 * separately clickable and focusable.
 */
function TitleLink({ project, as: Heading, className }: { project: Project; as: HeadingLevel; className: string }) {
  return (
    <ViewTransition name={`project-title-${project.slug}`}>
      <Heading className={`w-fit ${className}`}>
        <Link
          href={`/projects/${project.slug}`}
          // The ring is drawn inside the card: the card clips anything outside its edge.
          className="transition-colors duration-200 group-hover:text-primary-hover group-focus-within:text-primary-hover after:absolute after:inset-0 after:z-[1] after:rounded-panel focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-ring"
        >
          {project.title}
        </Link>
      </Heading>
    </ViewTransition>
  );
}

function ExternalLinks({ project }: { project: Project }) {
  const links = [
    project.liveUrl && { href: project.liveUrl, label: 'Live site' },
    project.repoUrl && { href: project.repoUrl, label: 'Source' },
  ].filter(Boolean) as Array<{ href: string; label: string }>;
  if (links.length === 0) return null;
  return (
    <span className="relative z-10 flex items-center gap-4">
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 text-body-sm text-foreground/80 transition-colors hover:text-foreground"
        >
          {link.label}
          <ArrowUpRight aria-hidden="true" className="size-3.5 text-primary" strokeWidth={1.75} />
          <span className="sr-only"> for {project.title} (opens in a new tab)</span>
        </a>
      ))}
    </span>
  );
}

/** The cue that the whole card opens the case study (the title link does the work). */
function CaseStudyCue() {
  return (
    <span aria-hidden="true" className="inline-flex min-h-11 items-center gap-2 text-body-sm font-semibold">
      Read the case study
      <ArrowRight
        className="size-4 text-primary transition-transform duration-200 ease-[var(--ease-out)] group-hover:translate-x-0.5"
        strokeWidth={1.75}
      />
    </span>
  );
}

function Featured({ project, heading, index }: { project: Project; heading: HeadingLevel; index: number }) {
  return (
    <article className="work-card glass group relative overflow-hidden rounded-panel p-5 sm:p-8 lg:p-10">
      <div className="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-10">
        <div className="lg:col-span-7">
          <p className="eyebrow text-muted-foreground">
            <span>
              <span className="text-primary">{String(index).padStart(2, '0')}</span> / {projectYear(project)}
            </span>
          </p>
          <TitleLink project={project} as={heading} className="mt-5 text-title font-light" />
        </div>
        <div className="lg:col-span-5">
          <p className="max-w-[34rem] text-foreground/80">{project.summary}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-1">
            <CaseStudyCue />
            <ExternalLinks project={project} />
          </div>
        </div>
      </div>
      {/* The architecture runs the full width of the card, left to right. */}
      <ViewTransition name={`project-plate-${project.slug}`}>
        <StackMap techStack={project.techStack} layout="flow" className="mt-8 lg:mt-10" />
      </ViewTransition>
    </article>
  );
}

function Compact({ project, heading, index }: { project: Project; heading: HeadingLevel; index: number }) {
  return (
    <article className="work-card glass group relative flex h-full flex-col overflow-hidden rounded-panel p-5 sm:p-6">
      <ViewTransition name={`project-plate-${project.slug}`}>
        {/* A shared minimum height keeps titles on one line across a row, whatever the layer count. */}
        <StackMap techStack={project.techStack} className="min-h-[9.25rem]" />
      </ViewTransition>
      <p className="eyebrow mt-6 text-muted-foreground">
        <span>
          <span className="text-primary">{String(index).padStart(2, '0')}</span> / {projectYear(project)}
        </span>
      </p>
      <TitleLink project={project} as={heading} className="mt-3 text-h3 font-semibold" />
      <p className="mt-2 line-clamp-3 text-body-sm text-muted-foreground">{project.summary}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 pt-4">
        <CaseStudyCue />
        <ExternalLinks project={project} />
      </div>
    </article>
  );
}

/**
 * Case studies as a composed showcase rather than identical rows: the
 * newest as a wide feature (story on the left, its architecture flowing
 * across the card), the rest as compact cards, each numbered with its
 * year. With fewer than two after the first, every one is a wide feature,
 * so no card stands alone in a row. Each card shows the project as the
 * system it is (`StackMap`), and the title and map share view-transition
 * names with the case study, so both carry across the navigation.
 * `projects` must be in the site-wide newest-first order.
 */
export default function ProjectShowcase({ projects, headingLevel = 'h3' }: { projects: Project[]; headingLevel?: HeadingLevel }) {
  if (projects.length === 0) return null;

  if (projects.length <= 2) {
    return (
      <ol className="grid gap-4 lg:gap-5">
        {projects.map((project, index) => (
          <li key={project._id}>
            <Featured project={project} heading={headingLevel} index={index + 1} />
          </li>
        ))}
      </ol>
    );
  }

  const [featured, ...rest] = projects;
  // Three to a row when they fill the rows, otherwise two; with an odd
  // count at two columns, the last card takes the full row.
  const threeUp = rest.length % 3 === 0;
  const lastSpans = rest.length % 2 === 1;

  return (
    <ol className={`grid gap-4 md:grid-cols-2 lg:gap-5 ${threeUp ? 'lg:grid-cols-3' : ''}`}>
      <li className={threeUp ? 'md:col-span-2 lg:col-span-3' : 'md:col-span-2'}>
        <Featured project={featured} heading={headingLevel} index={1} />
      </li>
      {rest.map((project, index) => (
        <li
          key={project._id}
          className={lastSpans && index === rest.length - 1 ? (threeUp ? 'md:col-span-2 lg:col-span-1' : 'md:col-span-2') : ''}
        >
          <Compact project={project} heading={headingLevel} index={index + 2} />
        </li>
      ))}
    </ol>
  );
}
