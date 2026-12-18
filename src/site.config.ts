export const SITE = {
  title: 'Alexis Schmoker',
  handle: '@tu-handle',
  role: 'Senior Fullstack Engineer · Córdoba, AR · Forté Group',
  description: 'Alexis Schmoker — fullstack engineer con foco en frontend: React, TypeScript, Node y desarrollo asistido por IA.',
  bio: 'Más de 7 años construyendo frontend y backend para clientes de aviación, telecomunicaciones y salud. Ahora diseño skills para agentes de IA y quality guardrails que hacen que ese código se pueda mergear tranquilo.'
};

// The home page's "Sobre mí" section: a pile of six notes, in content order. `edgeLabel` is the
// tab that peeks out from under the pile. The postcard's email comes from CONTACT below.

// Note 1, on top: the ruled sheet with the portrait print.
export const ABOUT_INTRO = {
  edgeLabel: 'Sobre mí',
  label: 'Sobre mí · Córdoba, 2026',
  heading: 'Hola, soy Alexis.',
  quote: 'Hago software que otra persona pueda leer mañana sin odiarme.',
  bio: 'Más de siete años entre frontend y backend, para aviación, telecomunicaciones y salud. Hoy diseño skills para agentes de IA y los guardrails que hacen que ese código se pueda mergear tranquilo.',
  photoAlt: 'Alexis con gorra y buzo claro, brazos cruzados'
};

// Note 2: index card.
export const ABOUT_NOW = {
  edgeLabel: 'Ahora',
  label: 'Ahora · oct 2025 — hoy',
  heading: 'Sr. UI Engineer en Forté Group',
  items: [
    'Diseño skills de Claude Code que codifican nuestra librería de componentes y las convenciones del monorepo. Las usan más de tres equipos.',
    'Armé los guardrails del código asistido por IA: TypeScript estricto, reglas de ESLint propias y checks de CI.',
    'Triplicamos los MRs mergeados sin subir los defectos ni las regresiones.',
    'Me ocupo de la librería de componentes compartida y del monorepo en Turborepo.'
  ],
  footer: 'Turborepo · Next.js · Claude Code · shadcn · Playwright'
};

// Note 3: receipt. Newest first.
export const ABOUT_CAREER = {
  edgeLabel: 'Recorrido',
  heading: 'Recorrido',
  jobs: [
    { dates: 'oct 2025 — hoy', client: 'Forté Group', what: 'Sr. UI Engineer' },
    { dates: 'mar — oct 2025', client: 'Darwoft', what: 'Herramientas de analítica para salud' },
    { dates: '2024 — 2025', client: 'Globant · aerolínea', what: 'Librerías compartidas entre equipos' },
    { dates: '2023 — 2024', client: 'Globant · Sportian', what: 'Microfrontends, referente de frontend' },
    { dates: '2022 — 2023', client: 'Globant · Telecom', what: 'App de autogestión, tests E2E con Cypress' },
    { dates: '2021 — 2022', client: 'Globant · Disney / Marvel / NatGeo', what: 'Herramientas internas' },
    { dates: '2020 — 2021', client: 'Globant · LATAM', what: 'Asistente virtual en GCP' },
    { dates: '2019 — 2020', client: 'Globant · Southwest', what: 'Reservas y pagos' }
  ],
  total: { label: 'Total', value: '7+ años' }
};

// Note 4: graph paper. `daily` marks the tools in use today; those come first in their group.
export const ABOUT_TOOLS = {
  edgeLabel: 'Herramientas',
  heading: 'Herramientas',
  dailyLabel: 'de uso diario',
  groups: [
    {
      name: 'Frontend',
      tools: [{ name: 'Next.js', daily: true }, { name: 'TypeScript', daily: true }, { name: 'React' }, { name: 'Tailwind' }, { name: 'Vite' }, { name: 'Webpack' }, { name: 'SASS' }]
    },
    {
      name: 'Backend',
      tools: [{ name: 'Node.js' }, { name: 'Nest.js' }, { name: 'Express' }, { name: 'REST y GraphQL' }, { name: 'Kotlin' }, { name: 'Java' }, { name: 'Spring Boot' }]
    },
    {
      name: 'Testing',
      tools: [{ name: 'Vitest', daily: true }, { name: 'Playwright', daily: true }, { name: 'React Testing Library' }, { name: 'Jest' }, { name: 'Cypress' }, { name: 'Pact' }]
    },
    {
      name: 'Cloud y CI',
      tools: [{ name: 'GitLab CI', daily: true }, { name: 'GitHub Actions' }, { name: 'AWS' }, { name: 'GCP' }, { name: 'Terraform' }]
    },
    {
      name: 'IA',
      tools: [{ name: 'Claude Code', daily: true }, { name: 'Cursor' }, { name: 'skills para agentes' }]
    }
  ]
};

// Note 5: sticky note. Four lines at most.
export const ABOUT_WORK = {
  edgeLabel: 'Cómo trabajo',
  heading: 'Cómo trabajo',
  lines: [
    'Acompaño a devs junior y semi-senior.',
    'Empujo una cultura de testing en el equipo.',
    'Me meto en las charlas de producto y arquitectura.',
    'Hago de puente entre producto e ingeniería.'
  ]
};

// Note 6: postcard. No phone number on the site.
export const ABOUT_CONTACT = {
  edgeLabel: 'Hablemos',
  heading: 'Hablemos',
  lines: ['Córdoba, Argentina · remoto', 'Español nativo · inglés avanzado']
};

// Off until there is real content: hides the navbar link and home's latest posts, and skips building /blog.
export const BLOG_ENABLED = false;

export const CONTACT = {
  email: 'schmokeralexis@gmail.com'
};

export const SOCIAL_LINKS = [{ label: 'GitHub', href: 'https://github.com/alcanjaz' }];
