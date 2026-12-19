import { expect, test, type Locator, type Page } from '@playwright/test';
import { BLOG_ENABLED, SITE } from '../src/site.config';

export const navbar = (page: Page) => page.getByRole('banner');

export const themeToggle = (page: Page) => page.getByRole('button', { name: 'Switch theme' });

// How a test failure names a control: its accessible label, or the start of its text.
export const controlLabel = (control: Locator) =>
	control.evaluate((el) => el.getAttribute('aria-label') || el.textContent!.trim().slice(0, 30));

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

export const hero = (page: Page) => page.getByRole('region', { name: SITE.headline });

export const emailMe = (page: Page) => hero(page).getByRole('link', { name: 'Email me' });

export const aboutSection = (page: Page) => page.getByRole('region', { name: 'About me' });

export const latestPosts = (page: Page) => page.getByRole('region', { name: 'Latest posts' });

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

// The colour a token resolves to, next to the control (tokens are redefined per section and theme).
export const tokenColour = (control: Locator, token: string) =>
	control.evaluate((el, token) => {
		const probe = document.createElement('span');
		probe.style.color = `var(${token})`;
		el.parentElement!.append(probe);
		const colour = getComputedStyle(probe).color;
		probe.remove();
		return colour;
	}, token);

// Astro's Fonts API names each family with a hash suffix ("Trocchi-5d57146c5063bc3a"); compare on the plain name.
export const plainFamily = (family: string) => family.replaceAll(/["']/g, '').trim().replace(/-[0-9a-f]{16}$/, '');

export const primaryFontOf = async (locator: Locator) =>
	plainFamily(await locator.evaluate((el) => getComputedStyle(el).fontFamily.split(',')[0]));

type Box = { x: number; y: number; width: number; height: number };

// Average brightness jump between neighbouring pixels: ~0 on flat paper or a smooth gradient, clearly higher with grain.
export async function texture(page: Page, box: Box): Promise<number> {
	// Boxes come from boundingBox() (viewport coordinates); shoot the full page so they may reach below the fold.
	const scrollY = await page.evaluate(() => window.scrollY);
	const png = await page.screenshot({ clip: { ...box, y: box.y + scrollY }, fullPage: true, animations: 'disabled' });
	return page.evaluate(async (src) => {
		const img = new Image();
		img.src = src;
		await img.decode();
		const canvas = document.createElement('canvas');
		[canvas.width, canvas.height] = [img.width, img.height];
		const ctx = canvas.getContext('2d')!;
		ctx.drawImage(img, 0, 0);
		const { data, width, height } = ctx.getImageData(0, 0, img.width, img.height);
		const lum = (i: number) => 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
		let sum = 0;
		let count = 0;
		for (let y = 0; y < height; y++) {
			for (let x = 1; x < width; x++) {
				const i = (y * width + x) * 4;
				sum += Math.abs(lum(i) - lum(i - 4));
				count++;
			}
		}
		return sum / count;
	}, `data:image/png;base64,${png.toString('base64')}`);
}
