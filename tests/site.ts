/** Shared fixtures for the suite: the pages every check visits and the sample content they rely on. */
import { expect, type Page } from '@playwright/test';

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
		description: 'Por qué una sola forma repetida puede funcionar como identidad visual de un sitio personal.'
	},
	{
		slug: 'notas-sobre-astro',
		title: 'Notas sobre Astro',
		description: 'Lo que aprendí armando este sitio con Astro, content collections y un poco de MDX.'
	},
	{
		slug: 'hola-mundo',
		title: 'Hola, mundo',
		description: 'El primer artículo de este blog — un lugar para escribir cosas cortas de a poco.'
	}
];

export const DRAFT_POST = { slug: 'borrador-sin-publicar', title: 'Borrador sin publicar' };

/** Article used wherever "one article" is needed. Long, with several h2 sections, so anchor jumps have to scroll. */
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
