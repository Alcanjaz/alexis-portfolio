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
