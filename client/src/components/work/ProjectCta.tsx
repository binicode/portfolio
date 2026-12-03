import { ArrowRight } from 'lucide-react';
import OpenChatButton from '@/components/chat/OpenChatButton';
import { buildFromStack } from '@/lib/discovery/flow';
import { PLANNER_NOTE } from '@/lib/site';

interface ProjectCtaProps {
  techStack: readonly string[];
  className?: string;
}

/**
 * The case study's call to action, where interest peaks: plan a project
 * like this one (the planner opens with its type preselected from the
 * project's stack). Asking how it was built is the page header's action.
 */
export default function ProjectCta({ techStack, className = '' }: ProjectCtaProps) {
  return (
    <div className={`glass rounded-panel p-6 sm:p-7 ${className}`}>
      <p className="text-h3 font-semibold">Need something like this?</p>
      <p className="mt-2 text-body-sm text-foreground/70">{PLANNER_NOTE}</p>
      <OpenChatButton mode="discovery" build={buildFromStack(techStack)} className="cta-pill mt-6">
        Plan a similar project
        <span className="cta-disc">
          <ArrowRight aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
        </span>
      </OpenChatButton>
    </div>
  );
}
