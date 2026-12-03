import StaticImage from '@/components/ui/StaticImage';
import Link from 'next/link';
import { ArrowRight, MessageSquareText } from 'lucide-react';
import OpenChatButton from '@/components/chat/OpenChatButton';
import sculpture from '@/assets/visuals/hero-sculpture.webp';

/**
 * The home hero: an editorial headline on the left, a sculpture of glass
 * bands and concrete (rendered for this site) fading in from the right. The
 * main action is the AI assistant; the work is the second way in.
 *
 * The section starts under the translucent header, so its light runs up
 * behind it. Server-rendered: the only script is the assistant button's.
 * From 768px the render sits behind the text's right side; on phones it
 * follows the text as its own band.
 */
export default function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="ground-hero relative -mt-[var(--header-h)] flex flex-col overflow-hidden pt-[var(--header-h)] md:block"
    >
      <div
        aria-hidden="true"
        className="fade-left pointer-events-none relative order-last h-[22rem] sm:h-[28rem] md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[66%]"
      >
        <StaticImage
          src={sculpture}
          alt=""
          fill
          sizes="(min-width: 768px) 66vw, 100vw"
          loading="eager"
          fetchPriority="high"
          className="fade-bottom object-cover object-[35%_center]"
        />
      </div>

      <div className="container-page relative flex flex-col md:min-h-[min(48rem,calc(100svh-var(--header-h)))] md:justify-center md:py-20">
        <div className="pt-12 md:max-w-[52%] md:pt-0">
          <p className="eyebrow text-foreground/90">Full-stack developer / AI&nbsp;engineer</p>
          <h1 id="hero-title" className="mt-7 text-display font-light md:w-max">
            <span className="block">Ideas into</span> <span className="block text-primary">intelligent</span>{' '}
            <span className="block">
              digital products<span className="text-primary">.</span>
            </span>
          </h1>
          <p className="mt-7 max-w-[32rem] text-lead text-foreground/80">
            I’m Biniyam Abera, a full-stack and AI engineer trained as a civil engineer. I build SaaS platforms,
            AI applications and the integrations between them.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
            <OpenChatButton mode="chat" className="cta-pill cta-pill-ai">
              Talk to my AI assistant
              <span className="cta-disc">
                <MessageSquareText aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
              </span>
            </OpenChatButton>
            <Link
              href="/projects"
              className="group inline-flex min-h-11 items-center gap-2 font-semibold text-foreground/90 transition-colors hover:text-foreground"
            >
              Explore my work
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 text-primary transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </Link>
          </div>

          <p className="mt-12 border-l border-foreground/40 pl-4 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-foreground/80 md:mt-16">
            Addis Ababa, Ethiopia <span aria-hidden="true">·</span> Working globally
          </p>
        </div>
      </div>

      <a
        href="#about"
        className="absolute bottom-8 right-[var(--gutter)] hidden items-center gap-3 text-[0.8125rem] text-foreground/80 transition-colors hover:text-foreground md:flex"
      >
        Scroll
        <span aria-hidden="true" className="relative flex h-7 w-[1.125rem] justify-center rounded-full border border-foreground/60">
          <span className="mt-1.5 h-1.5 w-px rounded-full bg-foreground" />
        </span>
        <span className="sr-only">to About</span>
      </a>
    </section>
  );
}
