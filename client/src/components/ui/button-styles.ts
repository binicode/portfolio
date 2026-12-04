export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

// Buttons (docs/rebuild/phase-5-design-system.md, Components): semibold, in
// sentence case, pill-shaped. Aqua is the one action colour, so the label
// always says what happens:
//   primary   aqua fill: the main action of a view
//   secondary outline: the alternative next to it
//   ghost     text only, for toolbars
//   danger    outline in the error colour
// Hover and press are a step in colour (150ms), never movement. The home page's large
// pill with an aqua disc is `.cta-pill` (globals.css).
// A label stays on one line while it fits; with wide text spacing or a large
// text size it wraps and the button grows, so nothing is cut (WCAG 1.4.12).
const BASE =
  'group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-center font-semibold ' +
  'transition-[background-color,color,border-color] duration-150 ease-out ' +
  'disabled:pointer-events-none disabled:opacity-45';

// Tailwind's hover: applies only where a pointer can hover; active: gives a
// touch screen the same step while the finger is down.
const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-hover',
  secondary: 'border border-primary/55 text-foreground hover:border-primary hover:bg-primary/[0.08] active:border-primary active:bg-primary/[0.08]',
  ghost: 'text-foreground hover:bg-subtle active:bg-subtle',
  danger: 'border border-destructive text-destructive hover:bg-destructive/[0.08] active:bg-destructive/[0.08]',
};

// Heights 40, 44 and 48px (minimums): 44 and up for a main touch target.
const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-10 px-4 py-2 text-body-sm',
  md: 'min-h-11 px-5 py-2 text-base',
  lg: 'min-h-12 px-6 py-2 text-base',
};

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className = ''): string {
  return `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`.trim();
}
