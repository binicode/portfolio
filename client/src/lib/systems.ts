import type { StaticImageData } from 'next/image';
import dashboardShot from '@/assets/visuals/project-dashboard.webp';
import assistantShot from '@/assets/visuals/project-assistant.webp';

/**
 * The products that run on this site, each shown by a screenshot of
 * itself: on the home page (Selected projects) and on the work page.
 */
export type LiveSystem = {
  name: string;
  /** One line, for the home page's cards. */
  summary: string;
  /** What it does and what it is built from, for the work page. */
  detail: string;
  image: StaticImageData;
  alt: string;
  action: { kind: 'chat'; label: string } | { kind: 'link'; label: string; href: string };
  /** What it runs on, in the order of the request. */
  stack: string[];
};

export const LIVE_SYSTEMS: LiveSystem[] = [
  {
    name: 'Creator Dashboard',
    summary: 'A subscription SaaS: sign-up, Stripe billing and a live data dashboard.',
    detail:
      'One dashboard for a creator’s GitHub, YouTube and Hacker News numbers. Accounts with email confirmation and password reset, Stripe subscriptions with the customer portal, and account deletion. Try the demo with sample data, no account needed.',
    image: dashboardShot,
    alt: 'The Creator Dashboard with sample data: GitHub stars, YouTube subscribers and views, and Hacker News mentions, with charts.',
    action: { kind: 'link', label: 'Explore the dashboard', href: '/saas' },
    stack: ['Next.js', 'Express', 'MongoDB', 'Stripe', 'TypeScript'],
  },
  {
    name: 'AI knowledge assistant',
    summary: 'Answers questions about my work from my own notes, and shows its sources.',
    detail:
      'Ask about my work and it answers from my own notes, retrieved by vector search, and shows the sources it used. It also plans a project with you: a few questions, then a brief you keep or send me.',
    image: assistantShot,
    alt: 'The AI assistant’s panel: ask a question about my work, pick a suggested one, or plan a project.',
    action: { kind: 'chat', label: 'Try the assistant' },
    stack: ['Next.js', 'Express', 'MongoDB Atlas Vector Search', 'Voyage AI', 'Gemini', 'TypeScript'],
  },
];
