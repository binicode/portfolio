export type ButtonVariant = 'accent' | 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

// Buttons (docs/rebuild/phase-5-design-system.md, Components): semibold, in
// sentence case, pill-shaped. Aqua is the one action colour, so the label
// always says what happens:
//   primary   aqua fill: the main action of a view
//   accent    the same aqua fill (the old name, kept until its consumers are rebuilt)
//   secondary outline: the alternative next to it
//   ghost     text only, for toolbars
//   danger    outline in the error colour
// Hover is a step in colour (150ms), never movement. The home page's large
// pill with an aqua disc is `.cta-pill` (globals.css).
const BASE =
  'group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap ' +
  'transition-[background-color,color,border-color] duration-150 ease-[var(--ease-out)] ' +
  'disabled:pointer-events-none disabled:opacity-45';

const VARIANTS: Record<ButtonVariant, string> = {
  accent: 'bg-primary text-primary-foreground hover:bg-primary-hover',
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
  secondary: 'border border-primary/55 text-foreground hover:border-primary hover:bg-primary/[0.08]',
  ghost: 'text-foreground hover:bg-subtle',
  danger: 'border border-destructive text-destructive hover:bg-destructive/[0.08]',
};

// Heights 40, 44 and 48px: 44 and up for a main touch target.
const SIZES: Record<ButtonSize, string> = {
  sm: 'h-10 px-4 text-body-sm',
  md: 'h-11 px-5 text-base',
  lg: 'h-12 px-6 text-base',
};

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className = ''): string {
  return `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`.trim();
}
