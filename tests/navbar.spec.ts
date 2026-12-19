import { expect, test, type Page } from '@playwright/test';
import { BLOG_ENABLED, SITE, SOCIAL_LINKS } from '../src/site.config';
import { PAGES, SAMPLE_ARTICLE, THEMES, navbar, postPath, skipWithoutBlog, themeToggle, tokenColour } from './site';

const NEAR = 64;

function navbarLook(page: Page) {
	return navbar(page).evaluate((el) => {
		const style = getComputedStyle(el);
		return {
			background: style.backgroundColor,
			paper: getComputedStyle(document.body).backgroundColor,
			borderStyle: style.borderBottomStyle,
			borderWidth: parseFloat(style.borderBottomWidth),
			borderColor: style.borderBottomColor
		};
	});
}

const isClear = (color: string) => color === 'transparent' || /rgba\(.*,\s*0\)$/.test(color);

function expectSolidPaper(look: Awaited<ReturnType<typeof navbarLook>>) {
	expect(look.background).toBe(look.paper);
	expect(look.borderStyle).toBe('solid');
	expect(look.borderWidth).toBeGreaterThanOrEqual(1);
	expect(look.borderWidth).toBeLessThanOrEqual(2);
	expect(look.borderColor).not.toBe(look.paper);
	expect(isClear(look.borderColor)).toBe(false);
}

// The /blog index is too short to scroll with three sample posts.
const LONG_PAGES = PAGES.filter(({ name }) => name !== 'blog');

for (const { name, path } of LONG_PAGES) {
	test(`${name}: the navbar stays at the top after scrolling down`, async ({ page }) => {
		await page.goto(path);
		await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
		await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

		const box = (await navbar(page).boundingBox())!;
		expect(Math.abs(box.y)).toBeLessThanOrEqual(1);
		await expect(navbar(page).getByRole('link', { name: SITE.title })).toBeInViewport();
		if (BLOG_ENABLED) await expect(navbar(page).getByRole('link', { name: 'Blog' })).toBeInViewport();
		await expect(themeToggle(page)).toBeInViewport();
	});
}

for (const theme of THEMES) {
	test(`(${theme}) the navbar is solid paper with a thin ink line underneath`, async ({ page }) => {
		skipWithoutBlog();
		await page.emulateMedia({ colorScheme: theme });
		await page.goto(postPath(SAMPLE_ARTICLE.slug));

		expectSolidPaper(await navbarLook(page));
	});

	test(`(${theme}) on home the navbar lets the sky show through until you scroll`, async ({ page }) => {
		await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
		await page.goto('/');

		const atTop = await navbarLook(page);
		expect(isClear(atTop.background)).toBe(true);
		expect(isClear(atTop.borderColor)).toBe(true);

		await page.evaluate(() => window.scrollTo(0, 200));
		await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
		await expect.poll(async () => (await navbarLook(page)).background).toBe(atTop.paper);
		expectSolidPaper(await navbarLook(page));

		await page.evaluate(() => window.scrollTo(0, 0));
		await expect.poll(async () => isClear((await navbarLook(page)).background)).toBe(true);
	});
}

test('logo and Blog on the left, toggle on the right, aligned to the content edges', async ({ page }) => {
	skipWithoutBlog();
	await page.goto(postPath(SAMPLE_ARTICLE.slug));

	const home = (await navbar(page).getByRole('link', { name: SITE.title }).boundingBox())!;
	const blog = (await navbar(page).getByRole('link', { name: 'Blog' }).boundingBox())!;
	const toggle = (await themeToggle(page).boundingBox())!;
	const title = (await page.getByRole('heading', { level: 1, name: SAMPLE_ARTICLE.title }).boundingBox())!;
	const pageWidth = await page.evaluate(() => document.documentElement.clientWidth);
	const contentLeft = title.x;
	const contentRight = pageWidth - title.x;

	expect(Math.abs(home.x - contentLeft)).toBeLessThanOrEqual(1);
	expect(blog.x).toBeGreaterThan(home.x + home.width);
	expect(blog.x - (home.x + home.width)).toBeLessThan(NEAR);
	expect(Math.abs(toggle.x + toggle.width - contentRight)).toBeLessThanOrEqual(1);

	const centre = (b: { y: number; height: number }) => b.y + b.height / 2;
	expect(Math.abs(centre(home) - centre(toggle))).toBeLessThanOrEqual(2);
	expect(Math.abs(centre(blog) - centre(toggle))).toBeLessThanOrEqual(2);
});

test("going to an article heading's anchor leaves the heading fully visible below the navbar", async ({ page }) => {
	skipWithoutBlog();
	await page.goto(postPath(SAMPLE_ARTICLE.slug));
	const heading = page.getByRole('article').getByRole('heading', { level: 2 }).nth(2);
	const id = await heading.getAttribute('id');
	expect(id).toBeTruthy();

	await page.goto(`${postPath(SAMPLE_ARTICLE.slug)}#${encodeURIComponent(id!)}`);
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

	const box = (await heading.boundingBox())!;
	const bar = (await navbar(page).boundingBox())!;
	const below = bar.y + bar.height;
	expect(box.y).toBeGreaterThanOrEqual(below);
	expect(box.y - below).toBeLessThan(NEAR);
});

test('the home link is the stamp logo, an "A" on the sky, named for assistive tech', async ({ page }) => {
	await page.goto('/');
	const home = navbar(page).getByRole('link', { name: SITE.title, exact: true });
	await expect(home).toBeVisible();
	const logo = home.getByTestId('logo');
	await expect(logo).toBeVisible();
	await expect(logo).toHaveText('A');
	await expect(logo).toHaveAttribute('aria-hidden', 'true');

	const [logoBox, homeBox] = [(await logo.boundingBox())!, (await home.boundingBox())!];
	expect(Math.abs(logoBox.x - homeBox.x)).toBeLessThanOrEqual(1);
	// Taller than wide, like a stamp, and fits the bar.
	expect(logoBox.height).toBeGreaterThan(logoBox.width);
	expect(logoBox.height).toBeLessThan((await navbar(page).boundingBox())!.height);
});

const GITHUB = SOCIAL_LINKS.find(({ label }) => label === 'GitHub')!;
const githubLink = (page: Page) => navbar(page).getByRole('link', { name: 'GitHub' });

test('the navbar has a GitHub link, on the right just before the theme toggle', async ({ page }) => {
	await page.goto('/');
	await expect(githubLink(page)).toBeVisible();
	await expect(githubLink(page)).toHaveAttribute('href', GITHUB.href);

	const github = (await githubLink(page).boundingBox())!;
	const toggle = (await themeToggle(page).boundingBox())!;
	const pageWidth = await page.evaluate(() => document.documentElement.clientWidth);
	expect(github.x).toBeGreaterThan(pageWidth / 2);
	expect(github.x + github.width).toBeLessThan(toggle.x);
	expect(toggle.x - (github.x + github.width)).toBeLessThan(NEAR);
	const centre = (b: { y: number; height: number }) => b.y + b.height / 2;
	expect(Math.abs(centre(github) - centre(toggle))).toBeLessThanOrEqual(2);
});

for (const theme of THEMES) {
	test(`(${theme}) the GitHub link is cream over the sky and ink once you scroll`, async ({ page }) => {
		await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
		await page.goto('/');
		const colour = () => githubLink(page).evaluate((el) => getComputedStyle(el).color);

		expect(await colour()).toBe(await tokenColour(page.getByRole('main'), '--on-sky'));

		await page.evaluate(() => window.scrollTo(0, 200));
		await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
		await expect.poll(colour).toBe(await tokenColour(page.getByRole('main'), '--text-primary'));
	});
}
