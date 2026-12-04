import StaticImage from '@/components/ui/StaticImage';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import OpenChatButton from '@/components/chat/OpenChatButton';
import ButtonLink from '@/components/ui/ButtonLink';
import { LIVE_SYSTEMS } from '@/lib/systems';
import SectionEyebrow from './SectionEyebrow';

// The title's link or button covers the whole card (::after), so the card
// is one target with the title as its name. Its focus ring is drawn inside
// the card's edge: the card clips anything outside it.
const TARGET =
  'text-left after:absolute after:inset-0 after:rounded-panel after:content-[""] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-ring';

/** 02, Selected projects: the two live products, then the full list. */
export default function ProjectsSection() {
  return (
    <section id="work" aria-labelledby="work-title" className="ground-dark">
      <div className="container-page grid gap-10 py-section lg:grid-cols-12 lg:items-center lg:gap-8">
        <div className="lg:col-span-4">
          <SectionEyebrow index="02">Selected projects</SectionEyebrow>
          <h2 id="work-title" className="mt-6 text-h2 font-light">
            Technology with purpose.
          </h2>
          <p className="mt-5 max-w-[24rem] text-foreground/80">Products running on this site, built end to end.</p>
          <ButtonLink href="/projects" variant="secondary" size="lg" className="mt-8 gap-3 px-7">
            View all projects
            <ArrowRight aria-hidden="true" className="h-4 w-4 text-primary" strokeWidth={1.75} />
          </ButtonLink>
        </div>

        <ul className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
          {LIVE_SYSTEMS.map((project, i) => {
            const title = (
              <>
                <span aria-hidden="true" className="text-primary">
                  {String(i + 1).padStart(2, '0')}.{' '}
                </span>
                {project.name}
              </>
            );
            return (
              <li
                key={project.name}
                className="glass group relative flex flex-col overflow-hidden rounded-panel transition-[border-color] duration-200 hover:border-primary/40 active:border-primary/40"
              >
                <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-subtle">
                  <StaticImage
                    src={project.image}
                    alt={project.alt}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover object-left-top transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3 className="text-body-lg font-semibold">
                    {project.action.kind === 'link' ? (
                      <Link href={project.action.href} className={TARGET}>
                        {title}
                      </Link>
                    ) : (
                      <OpenChatButton mode="chat" className={TARGET}>
                        {title}
                      </OpenChatButton>
                    )}
                  </h3>
                  {/* The arrow sits with the description, so the title has the full width. */}
                  <div className="mt-2 flex flex-1 gap-4">
                    <p className="flex-1 text-body-sm text-muted-foreground">{project.summary}</p>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0 self-end text-primary transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      strokeWidth={1.75}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
