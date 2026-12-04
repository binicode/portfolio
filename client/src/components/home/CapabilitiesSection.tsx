import StaticImage from '@/components/ui/StaticImage';
import { BrainCircuit, Cloud, CodeXml, Database, type LucideIcon } from 'lucide-react';
import OpenChatButton from '@/components/chat/OpenChatButton';
import sculpture from '@/assets/visuals/hero-sculpture.webp';
import SectionEyebrow from './SectionEyebrow';

// Each discipline opens the assistant with a question about it in the
// message box, so a visitor reads the answer from my own notes.
const CAPABILITIES: { name: string; icon: LucideIcon; question: string }[] = [
  { name: 'Full-stack development', icon: CodeXml, question: 'What full-stack products have you built?' },
  { name: 'AI engineering', icon: BrainCircuit, question: 'How does your AI knowledge assistant work?' },
  { name: 'Cloud architecture', icon: Cloud, question: 'How do you deploy and run your projects?' },
  { name: 'System design', icon: Database, question: 'How do you design a system so it holds up?' },
];

/** 03, Capabilities: four disciplines, each a question for the assistant. */
export default function CapabilitiesSection() {
  return (
    <section aria-labelledby="capabilities-title" className="ground-teal relative overflow-hidden border-y border-border">
      {/* A fragment of the hero's sculpture, curling in at the left edge. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-[22%] lg:block">
        <StaticImage
          src={sculpture}
          alt=""
          fill
          // The hero's sizes, so the browser picks the file the hero already loaded.
          sizes="(min-width: 768px) 66vw, 100vw"
          className="object-cover object-[58%_62%] opacity-70 [mask-image:linear-gradient(to_right,#000_30%,transparent)]"
        />
      </div>

      <div className="container-page relative grid gap-10 py-section lg:grid-cols-12 lg:items-center lg:gap-8">
        <div className="lg:col-span-5 lg:col-start-3 xl:col-span-4 xl:col-start-3">
          <SectionEyebrow index="03">Capabilities</SectionEyebrow>
          <h2 id="capabilities-title" className="mt-6 text-h2 font-light">
            <span className="block">One engineer.</span> <span className="block">Multiple disciplines.</span>
          </h2>
          <p className="mt-5 text-body-sm text-foreground/75">
            Full-stack development <span aria-hidden="true">·</span> AI engineering{' '}
            <span aria-hidden="true">·</span> SaaS architecture
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-5 lg:grid-cols-2 xl:grid-cols-4 lg:col-start-8 xl:col-span-6 xl:col-start-7">
          {CAPABILITIES.map(({ name, icon: Icon, question }) => (
            <li key={name}>
              <OpenChatButton
                mode="chat"
                question={question}
                className="glass group flex h-full min-h-[8.5rem] w-full flex-col items-center justify-center gap-4 rounded-panel px-3 py-5 text-center transition-[border-color] duration-200 hover:border-primary/45 active:border-primary/45"
              >
                <Icon
                  aria-hidden="true"
                  className="h-7 w-7 text-primary transition-transform duration-200 motion-safe:group-hover:-translate-y-0.5"
                  strokeWidth={1.5}
                />
                <span className="text-body-sm leading-snug text-foreground/90">
                  {name}
                  <span className="sr-only">: ask my AI assistant</span>
                </span>
              </OpenChatButton>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
