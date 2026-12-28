import { DAY, NIGHT, themeColor } from './lib/palette.ts';

export const SITE = {
  title: 'Alexis Schmoker',
  role: 'Senior UI Engineer · React & TypeScript',
  headline: 'I write code the next person can read without hating me.',
  // The home page's <title> and meta description (and their og copies). Each says one thing: the title
  // the name and role, the description what the work is. The link preview card adds neither.
  pageTitle: 'Alexis Schmoker · Senior UI Engineer',
  description: 'Senior UI Engineer working remotely from Córdoba. React, TypeScript, Node, and the guardrails that make AI-written code safe to merge.',
  // The hero's line: `lead` stays put and the words take turns after it. Screen readers hear it once,
  // as one sentence.
  lead: '7+ years of',
  words: ['quality', 'creativity', 'teamwork', 'bug hunting']
};

// The home page's "About me" section: a pile of six notes, in content order. `edgeLabel` is the
// tab that peeks out from under the pile. The postcard's email comes from CONTACT below.

// Note 1, on top: the ruled sheet with the portrait print.
export const ABOUT_INTRO = {
  edgeLabel: 'About me',
  label: 'About me · Córdoba, 2026',
  heading: 'Hi, I’m Alexis.',
  quote: 'I do frontend because I couldn’t afford filmmaking.',
  bio: 'I read comics and the classics, watch David Lynch films, and spend a lot of time thinking about how to mix all of it.',
  photoAlt: 'Alexis in a cap and a light sweatshirt, arms crossed'
};

// Note 2: index card.
export const ABOUT_NOW = {
  edgeLabel: 'Now',
  label: 'Now · Oct 2025 – present',
  heading: 'Senior UI Engineer at Forté Group',
  items: [
    'I write Claude Code skills that teach agents our component library and monorepo conventions. More than three teams use them.',
    'I built the guardrails for AI-assisted code: strict TypeScript, custom ESLint rules and CI checks.',
    'My team tripled its merged MRs, and defects and regressions stayed flat.',
    'I own the shared component library and the Turborepo monorepo.'
  ]
};

// Note 3: receipt. Newest first.
export const ABOUT_CAREER = {
  edgeLabel: 'Career',
  heading: 'Career',
  jobs: [
    { dates: 'Oct 2025 – now', client: 'Forté Group', what: 'Senior UI Engineer' },
    { dates: 'Mar – Oct 2025', client: 'Darwoft', what: 'Analytics tools for healthcare' },
    { dates: '2024 – 2025', client: 'Globant · airline', what: 'Libraries shared across teams' },
    { dates: '2023 – 2024', client: 'Globant · Sportian', what: 'Microfrontends, frontend lead' },
    { dates: '2022 – 2023', client: 'Globant · Telecom', what: 'Self-service app, Cypress E2E tests' },
    { dates: '2021 – 2022', client: 'Globant · Disney / Marvel / NatGeo', what: 'Internal tools' },
    { dates: '2020 – 2021', client: 'Globant · LATAM', what: 'Virtual assistant on GCP' },
    { dates: '2019 – 2020', client: 'Globant · Southwest', what: 'Booking and payments' }
  ],
  total: { label: 'Total', value: '7+ years' }
};

// Note 4: graph paper. `daily` marks the tools in use today; those come first in their group.
export const ABOUT_TOOLS = {
  edgeLabel: 'Tools',
  heading: 'Tools',
  dailyLabel: 'used daily',
  groups: [
    {
      name: 'Frontend',
      tools: [{ name: 'Next.js', daily: true }, { name: 'TypeScript', daily: true }, { name: 'React' }, { name: 'Tailwind' }, { name: 'Vite' }, { name: 'Webpack' }, { name: 'SASS' }]
    },
    {
      name: 'Backend',
      tools: [{ name: 'Node.js' }, { name: 'Nest.js' }, { name: 'Express' }, { name: 'REST & GraphQL' }, { name: 'Kotlin' }, { name: 'Java' }, { name: 'Spring Boot' }]
    },
    {
      name: 'Testing',
      tools: [{ name: 'Vitest', daily: true }, { name: 'Playwright', daily: true }, { name: 'React Testing Library' }, { name: 'Jest' }, { name: 'Cypress' }, { name: 'Pact' }]
    },
    {
      name: 'Cloud & CI',
      tools: [{ name: 'GitLab CI', daily: true }, { name: 'GitHub Actions' }, { name: 'AWS' }, { name: 'GCP' }, { name: 'Terraform' }]
    },
    {
      name: 'AI',
      tools: [{ name: 'Claude Code', daily: true }, { name: 'Cursor' }, { name: 'Agent skills' }]
    }
  ]
};

// Note 5: sticky note. Four lines at most.
export const ABOUT_WORK = {
  edgeLabel: 'How I work',
  heading: 'How I work',
  lines: [
    'I mentor junior and mid-level devs.',
    'I make testing a team habit, not a phase.',
    'I sit between product and engineering, and I’m in the room for architecture calls.'
  ]
};

// Note 6: postcard. No phone number on the site.
export const ABOUT_CONTACT = {
  edgeLabel: 'Drop me a line',
  heading: 'Drop me a line',
  lines: ['Córdoba, Argentina · remote', 'Spanish (native) · English (advanced)']
};

// The home page's "Projects" section: one full-screen scene each, in this order, written like a film's
// script and credits.
export interface Project {
  /** Seeds the sunset and the stamp drawn for the project, so changing it changes them. */
  id: string;
  title: string;
  year: string;
  /** The scene heading, as in a screenplay. */
  scene: string;
  /** Shown as "Genre". */
  kind: string;
  /** One line that says what it is. */
  line: string;
  /** Two or three sentences. */
  detail: string;
  /** Shown as "Written in". */
  stack: string[];
  /** The rest of the credits: [role, name]. */
  credits: [string, string][];
  /** The first is the main button. */
  links: { label: string; href: string }[];
  /** A short, silent loop in public/, instead of the sunset. Its still is in src/assets/projects/. */
  trailer?: { src: string; alt: string; focus: string };
  /** Use the hero's own sky as the sunset. */
  heroSky?: boolean;
}

export const PROJECTS: Project[] = [
  {
    id: 'pipe-crashers',
    title: 'Pipe Crashers',
    year: '2026',
    scene: 'Int. CI pipeline, night',
    kind: '3D browser game',
    line: 'A hack and slash set inside a CI pipeline that is losing.',
    detail: 'Swap between three heroes and smash waves of errors before the 45-second CI clock runs out. There are no model or sound files: simple shapes and arithmetic make all of it.',
    stack: ['Blood', 'WebAssembly', 'WebGL2'],
    credits: [
      ['Starring', 'Lin, Enforce and Looker'],
      ['Running time', '45 seconds a wave'],
      ['Trailer', 'Path-traced, nine hours to render']
    ],
    links: [
      { label: 'Play it', href: 'https://pipecrashers.alexisch.dev' },
      { label: 'Code', href: 'https://github.com/Alcanjaz/pipeline-crashers' }
    ],
    trailer: {
      src: '/projects/pipe-crashers.mp4',
      alt: 'Three robot heroes, Looker, Lin and Enforce, in a neon city in the rain',
      focus: '46% 45%'
    }
  },
  {
    id: 'effect-api-template',
    title: 'effect-api-template',
    year: '2026',
    scene: 'Int. server, always on',
    kind: 'API template',
    line: 'The parts most APIs need before they do anything interesting.',
    detail: 'It began in 2018 as a course exercise that crashed when you ordered a product that didn’t exist. I rewrote it from nothing, and each of those bugs now has a test.',
    stack: ['Effect', 'Postgres', 'TypeScript'],
    credits: [
      ['Based on', 'a 2018 course exercise'],
      ['Running time', 'Until you stop it, plus 20 seconds']
    ],
    links: [{ label: 'Code', href: 'https://github.com/Alcanjaz/effect-api-template' }]
  },
  {
    id: 'alexis-portfolio',
    title: 'This site',
    year: '2026',
    scene: 'Ext. Córdoba, sunset',
    kind: 'Portfolio',
    line: 'You’re already inside it.',
    detail: 'Paper, stamps and a sunset, all drawn in CSS from one palette file with a day and a night.',
    stack: ['Astro', 'Tailwind', 'Playwright'],
    credits: [
      ['Shot in', 'Córdoba'],
      ['Running time', 'As long as you scroll']
    ],
    links: [{ label: 'Code', href: 'https://github.com/Alcanjaz/alexis-portfolio' }],
    heroSky: true
  },
  {
    id: 'lyrics-challenge',
    title: 'Lyrics Challenge',
    year: '2025',
    scene: 'Int. record shop, afternoon',
    kind: 'Take-home',
    line: 'A small music browser with a grown-up monorepo.',
    detail: 'Browse bands and albums, with search and genre filters. It comes with its own component library, a Storybook and end-to-end tests.',
    stack: ['Next.js', 'Nx', 'Storybook', 'Playwright'],
    credits: [['Running time', 'One take-home']],
    links: [{ label: 'Code', href: 'https://github.com/Alcanjaz/lyrics-challenge' }]
  }
];

// Off until there is real content: hides the navbar link and home's latest posts, and skips building /blog.
export const BLOG_ENABLED = false;

export const CONTACT = {
  email: 'schmokeralexis@gmail.com'
};

// The hero's résumé link. The PDF lives in public/, so it ships with every deploy; replace the file to
// update it. `fileName` is the name the browser saves it under.
export const RESUME = {
  href: '/alexis-schmoker-resume.pdf',
  fileName: 'Alexis-Schmoker-resume.pdf'
};

// In the header and the footer.
export const GITHUB = { label: 'GitHub', href: 'https://github.com/alcanjaz' };

export const SOCIAL_LINKS = [GITHUB];

// The link preview card: a static JPEG in public/, rendered from the dev-only page at `devPath` by
// `pnpm og-card` (scripts/render-og-card.ts). Re-render it when the portrait, the postcard's heading
// or the domain changes.
export const OG_CARD = {
  domain: 'alexisch.dev',
  href: '/og-card.jpg',
  width: 1200,
  height: 630,
  alt: `A postcard on a sunset sky with a taped photo of ${SITE.title}, an arch stamp and “${ABOUT_CONTACT.heading}” from Córdoba, addressed to alexisch.dev.`,
  devPath: '/_og-card'
};

// The browser chrome's colour on phones: the top of each theme's sky. The theme script in Layout.astro
// sets the active one; without JS the page is light, and so is the meta.
export const THEME_COLOR = { light: themeColor(DAY), dark: themeColor(NIGHT) };
