import { expect, test, type Page } from '@playwright/test';
import { BLOG_ENABLED, GITHUB, SITE } from '../src/site.config';
import { PAGES, SAMPLE_ARTICLE, navbar, postPath, skipWithoutBlog, themeToggle } from './site';

const NEAR = 64;

// The 404 page, and the /blog index with three sample posts, are too short to scroll.
const LONG_PAGES = PAGES.filter(({ name }) => name !== 'blog' && name !== 'not-found');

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
