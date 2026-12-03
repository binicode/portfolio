import { parseBrief } from '@/lib/discovery/flow';

/**
 * A project brief's ## headings and - items as elements; the text is never
 * parsed as HTML. Used by the planner (under its h3, so h4) and the admin
 * inquiries list (under each sender's h2, so h3).
 */
export default function BriefText({ text, headingLevel: Heading = 'h4' }: { text: string; headingLevel?: 'h3' | 'h4' }) {
  if (!text) return null;
  return (
    <div className="mt-3 space-y-2.5 text-body-sm leading-relaxed">
      {parseBrief(text).map((block, index) => {
        if (block.kind === 'heading') {
          return (
            <Heading key={index} className="pt-1.5 text-caption font-semibold text-muted-foreground">
              {block.text}
            </Heading>
          );
        }
        if (block.kind === 'list') {
          return (
            <ul key={index} className="space-y-1">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex} className="relative pl-3.5 before:absolute before:left-0 before:top-[0.6em] before:h-px before:w-2 before:bg-path">
                  {item}
                </li>
              ))}
            </ul>
          );
        }
        return <p key={index}>{block.text}</p>;
      })}
    </div>
  );
}
