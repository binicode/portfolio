/**
 * Site-wide identity and navigation. Plain data, safe to import from
 * Server and Client Components alike.
 */

export const site = {
  name: 'Biniyam Abera',
  role: 'Freelance full-stack and AI engineer',
  description:
    'Freelance full-stack and AI engineer with a civil engineering background, building SaaS platforms and AI applications with Next.js, Node.js and MongoDB.',
  githubUsername: 'binicode',
} as const;

export const socials = [
  { label: 'LinkedIn', href: 'https://linkedin.com/in/biniyam-abera-a7bbb8410' },
  { label: 'GitHub', href: 'https://github.com/binicode' },
] as const;

/**
 * The header's links. The Creator Dashboard is a project, so it is reached
 * from the home page's projects and the work page rather than the header.
 * Contact jumps to the closing section at the foot of every page.
 */
export const primaryNav = [
  { label: 'Work', href: '/projects' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '#contact' },
] as const;

export const contactHref = socials[0].href;

/** The one line under every call to action that opens the planner. */
export const PLANNER_NOTE = 'Free. 2 minutes. You keep the brief.';
