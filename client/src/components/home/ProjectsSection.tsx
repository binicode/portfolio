import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import OpenChatButton from '@/components/chat/OpenChatButton';
import { buttonClasses } from '@/components/ui/button-styles';
import dashboardShot from '@/assets/visuals/project-dashboard.webp';
import assistantShot from '@/assets/visuals/project-assistant.webp';
import SectionEyebrow from './SectionEyebrow';

type Featured = {
  name: string;
  body: string;
  image: StaticImageData;
  alt: string;
  action: { kind: 'link'; href: string } | { kind: 'chat' };
};

// The products running on this site, each shown by a screenshot of itself.
// (Case studies, when published, are listed on /projects.)
const FEATURED: Featured[] = [
  {
    name: 'Creator Dashboard',
    body: 'A subscription SaaS: sign-up, Stripe billing and a live data dashboard.',
    image: dashboardShot,
    alt: 'The Creator Dashboard with sample data: GitHub stars, YouTube subscribers and views, and Hacker News mentions, with charts.',
    action: { kind: 'link', href: '/saas' },
  },
  {
    name: 'AI knowledge assistant',
    body: 'Answers questions about my work from my own notes, and shows its sources.',
    image: assistantShot,
    alt: 'The AI assistant’s panel: ask a question about my work, pick a suggested one, or plan a project.',
    action: { kind: 'chat' },
  },
];

// The title's link or button covers the whole card (::after), so the card
// is one target with the title as its name.
const TARGET =
  'text-left after:absolute after:inset-0 after:rounded-panel after:content-[""] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring';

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
          <Link href="/projects" className={buttonClasses('secondary', 'lg', 'mt-8 gap-3 px-7')}>
            View all projects
            <ArrowRight aria-hidden="true" className="h-4 w-4 text-primary" strokeWidth={1.75} />
          </Link>
        </div>

        <ul className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
          {FEATURED.map((project, i) => (
            <li
              key={project.name}
              className="glass group relative flex flex-col overflow-hidden rounded-panel transition-[border-color] duration-200 hover:border-primary/40"
            >
              <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-subtle">
                <Image
                  src={project.image}
                  alt={project.alt}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover object-left-top transition-transform duration-500 ease-[var(--ease-out)] motion-safe:group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="text-body-lg font-semibold">
                  {project.action.kind === 'link' ? (
                    <Link href={project.action.href} className={TARGET}>
                      <span aria-hidden="true" className="text-primary">
                        0{i + 1}.{' '}
                      </span>
                      {project.name}
                    </Link>
                  ) : (
                    <OpenChatButton mode="chat" className={TARGET}>
                      <span aria-hidden="true" className="text-primary">
                        0{i + 1}.{' '}
                      </span>
                      {project.name}
                    </OpenChatButton>
                  )}
                </h3>
                {/* The arrow sits with the description, so the title has the full width. */}
                <div className="mt-2 flex flex-1 gap-4">
                  <p className="flex-1 text-body-sm text-muted-foreground">{project.body}</p>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 self-end text-primary transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.75}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
