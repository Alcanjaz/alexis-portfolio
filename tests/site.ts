/** Shared fixtures for the suite: the pages every check visits and the sample content they rely on. */
import { expect, type Locator, type Page } from '@playwright/test';

/** The sticky navbar at the top of every page. */
export const navbar = (page: Page) => page.getByRole('banner');

/** The day/night toggle in the navbar. */
export const themeToggle = (page: Page) => page.getByRole('button', { name: 'Cambiar tema' });

export const THEMES = ['light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

export const postPath = (slug: string) => `/blog/${slug}`;

/** Published sample posts, newest first. */
export const PUBLISHED_POSTS = [
	{
		slug: 'el-arco-como-firma',
		title: 'El arco como firma',
		description: 'Por qué una sola forma repetida puede funcionar como identidad visual de un sitio personal.',
		tags: ['diseño']
	},
	{
		slug: 'notas-sobre-astro',
		title: 'Notas sobre Astro',
		description: 'Lo que aprendí armando este sitio con Astro, content collections y un poco de MDX.',
		tags: ['astro', 'web']
	},
	{
		slug: 'hola-mundo',
		title: 'Hola, mundo',
		description: 'El primer artículo de este blog — un lugar para escribir cosas cortas de a poco.',
		tags: ['meta']
	}
];

/** Posts on home's "Latest posts": the newest featured, the next two as rows. */
export const HOME_POSTS = PUBLISHED_POSTS.slice(0, 3);

/** A post shown as a row on both home and `/blog` (home features only the newest). */
export const ROW_POST = PUBLISHED_POSTS[1];

/** Home's "Latest posts" section. */
export const latestPosts = (page: Page) => page.getByRole('region', { name: 'Últimos artículos' });

/** One post in a list (featured or row), found by its title. */
export const postEntry = (scope: Page | Locator, title: string) => scope.getByRole('article', { name: title, exact: true });

export const DRAFT_POST = { slug: 'borrador-sin-publicar', title: 'Borrador sin publicar' };

/**
 * Article used wherever "one article" is needed. Long, with several h2 sections (so anchor jumps have to scroll),
 * plus a quote, a list, a link and an image, so the body's prose styles have something to show.
 */
export const SAMPLE_ARTICLE = PUBLISHED_POSTS[PUBLISHED_POSTS.length - 1];

/** Published post with inline code and a code block. */
export const CODE_POST = PUBLISHED_POSTS[1];

export const PAGES = [
	{ name: 'home', path: '/' },
	{ name: 'blog', path: '/blog' },
	{ name: 'article', path: postPath(SAMPLE_ARTICLE.slug) }
] as const;

/** Folder where page × theme × viewport screenshots land for human review (gitignored). */
export const SCREENSHOT_DIR = 'tests/screenshots';

/** Day mode is the absence of `data-theme="dark"` on <html>; night mode sets it. */
export async function expectTheme(page: Page, theme: Theme) {
	const html = page.locator('html');
	if (theme === 'dark') await expect(html).toHaveAttribute('data-theme', 'dark');
	else await expect(html).not.toHaveAttribute('data-theme', 'dark');
}

/** First family in the element's font stack: the one it asks for before any fallback. */
export const primaryFontOf = (locator: Locator) =>
	locator.evaluate((el) => getComputedStyle(el).fontFamily.split(',')[0].replaceAll('"', '').trim());
