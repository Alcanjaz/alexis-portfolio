import { expect, test, type Locator, type Page } from '@playwright/test';
import { BLOG_ENABLED } from '../src/site.config';

export const navbar = (page: Page) => page.getByRole('banner');

export const themeToggle = (page: Page) => page.getByRole('button', { name: 'Cambiar tema' });

export const THEMES = ['light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

export const postPath = (slug: string) => `/blog/${slug}`;

// Newest first.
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

export const HOME_POSTS = PUBLISHED_POSTS.slice(0, 3);

export const ROW_POST = PUBLISHED_POSTS[1];

export const latestPosts = (page: Page) => page.getByRole('region', { name: 'Últimos artículos' });

export const postEntry = (scope: Page | Locator, title: string) => scope.getByRole('article', { name: title, exact: true });

export const DRAFT_POST = { slug: 'borrador-sin-publicar', title: 'Borrador sin publicar' };

// Long, with several h2 sections, a quote, a list, a link and an image.
export const SAMPLE_ARTICLE = PUBLISHED_POSTS[PUBLISHED_POSTS.length - 1];

export const CODE_POST = PUBLISHED_POSTS[1];

export const PAGES = [
	{ name: 'home', path: '/' },
	...(BLOG_ENABLED
		? [
				{ name: 'blog', path: '/blog' },
				{ name: 'article', path: postPath(SAMPLE_ARTICLE.slug) }
			]
		: [])
];

export const skipWithoutBlog = () => test.skip(!BLOG_ENABLED, 'The blog is disabled in site.config.');

export const SCREENSHOT_DIR = 'tests/screenshots';

export async function expectTheme(page: Page, theme: Theme) {
	const html = page.locator('html');
	if (theme === 'dark') await expect(html).toHaveAttribute('data-theme', 'dark');
	else await expect(html).not.toHaveAttribute('data-theme', 'dark');
}

export const primaryFontOf = (locator: Locator) =>
	locator.evaluate((el) => getComputedStyle(el).fontFamily.split(',')[0].replaceAll('"', '').trim());
