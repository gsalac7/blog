// Everything about the site's identity lives here. Rename freely.
export const SITE = {
  title: 'Side Quests',
  author: 'Gabe Salac',
  description: "Gabe Salac's blog: a software developer learning new things, picking up new hobbies and trying new experiences.",
  // Shown at the top of the home page.
  intro:
    "I'm a software developer trying to learn new things, pick up new hobbies and have new experiences. This is where I write about all of it: what I'm building, what I'm learning, and whatever I'm into lately.",
};

export const NAV = [
  { href: '/', label: 'Posts' },
  { href: '/about', label: 'About' },
];

// Post categories. To add one: add it here, in src/content.config.ts, and give it a colour in src/styles/global.css.
export const CATEGORIES = {
  career: 'Career',
  learning: 'Learning',
  gamedev: 'Game Dev',
  games: 'Games',
  watching: 'Watching',
  reading: 'Reading',
  photography: 'Photography',
  cooking: 'Cooking',
  finds: 'Cool Finds',
  life: 'Life',
} as const;

export function formatDate(date: Date, opts: Intl.DateTimeFormatOptions = {}) {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
    ...opts,
  });
}
