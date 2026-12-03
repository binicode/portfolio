import StaticImage from '@/components/ui/StaticImage';
import { ArrowRight } from 'lucide-react';
import OpenChatButton from '@/components/chat/OpenChatButton';
import building from '@/assets/visuals/about-building.webp';
import SectionEyebrow from './SectionEyebrow';

/**
 * 01, About: the move from civil engineering to software, in two lines,
 * then a way to hear the rest from the assistant. The image (a building
 * rendered for this site) runs off the right edge from 768px.
 */
export default function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="ground-teal overflow-hidden">
      <div className="container-page grid items-center gap-10 py-section md:grid-cols-12 md:gap-8">
        <div className="md:col-span-6 lg:col-span-5">
          <SectionEyebrow index="01">About me</SectionEyebrow>
          <h2 id="about-title" className="mt-6 text-h2 font-light">
            Built on an engineering mindset.
          </h2>
          <p className="mt-6 max-w-[28rem] text-foreground/80">
            From civil engineering to software engineering. Six years managing construction projects taught me to plan
            for the load a system will carry and the places it could fail. I build software the same way.
          </p>
          <OpenChatButton
            mode="chat"
            question="How did you move from civil engineering to software?"
            className="group mt-8 inline-flex min-h-11 items-center gap-2 text-left font-semibold text-foreground/90 transition-colors hover:text-foreground"
          >
            Ask my AI about my background
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 text-primary transition-transform duration-200 group-hover:translate-x-0.5"
              strokeWidth={1.75}
            />
          </OpenChatButton>
        </div>

        <div className="relative aspect-[16/9] overflow-hidden rounded-panel border border-foreground/10 md:col-span-6 md:-mr-[var(--gutter)] lg:col-span-7 md:aspect-[2/1] md:rounded-r-none md:border-r-0">
          <StaticImage
            src={building}
            alt=""
            fill
            sizes="(min-width: 768px) 55vw, 100vw"
            className="object-cover object-[70%_center]"
          />
        </div>
      </div>
    </section>
  );
}
