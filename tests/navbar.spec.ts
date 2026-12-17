import { expect, test } from '@playwright/test';
import { SITE } from '../src/site.config';
import { PAGES, SAMPLE_ARTICLE, THEMES, navbar, postPath, themeToggle } from './site';

/** The navbar: stuck to the top of every page, solid paper, lined up with the content. */

/** "Close by" for layout checks: next to, not pushed across the screen. */
const NEAR = 64;

/** Pages long enough to scroll on every viewport (the /blog index is short with three sample posts). */
const LONG_PAGES = PAGES.filter(({ name }) => name !== 'blog');

for (const { name, path } of LONG_PAGES) {
	test(`${name}: the navbar stays at the top after scrolling down`, async ({ page }) => {
		await page.goto(path);
		await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
		await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

		const box = (await navbar(page).boundingBox())!;
		expect(Math.abs(box.y)).toBeLessThanOrEqual(1);
		await expect(navbar(page).getByRole('link', { name: SITE.handle })).toBeInViewport();
		await expect(navbar(page).getByRole('link', { name: 'Blog' })).toBeInViewport();
		await expect(themeToggle(page)).toBeInViewport();
	});
}

for (const theme of THEMES) {
	test(`(${theme}) the navbar is solid paper with a thin ink line underneath`, async ({ page }) => {
		await page.emulateMedia({ colorScheme: theme });
		await page.goto(postPath(SAMPLE_ARTICLE.slug));

		const look = await navbar(page).evaluate((el) => {
			const style = getComputedStyle(el);
			return {
				background: style.backgroundColor,
				paper: getComputedStyle(document.body).backgroundColor,
				borderStyle: style.borderBottomStyle,
				borderWidth: parseFloat(style.borderBottomWidth),
				borderColor: style.borderBottomColor
			};
		});

		expect(look.background).toBe(look.paper);
		expect(look.borderStyle).toBe('solid');
		expect(look.borderWidth).toBeGreaterThanOrEqual(1);
		expect(look.borderWidth).toBeLessThanOrEqual(2);
		expect(look.borderColor).not.toBe(look.paper);
	});
}

test('handle and Blog on the left, toggle on the right, aligned to the content edges', async ({ page }) => {
	await page.goto(postPath(SAMPLE_ARTICLE.slug));

	const handle = (await navbar(page).getByRole('link', { name: SITE.handle }).boundingBox())!;
	const blog = (await navbar(page).getByRole('link', { name: 'Blog' }).boundingBox())!;
	const toggle = (await themeToggle(page).boundingBox())!;
	const title = (await page.getByRole('heading', { level: 1, name: SAMPLE_ARTICLE.title }).boundingBox())!;
	const pageWidth = await page.evaluate(() => document.documentElement.clientWidth);
	// The content column is centred, so its right edge mirrors the left one (where the title starts).
	const contentLeft = title.x;
	const contentRight = pageWidth - title.x;

	expect(Math.abs(handle.x - contentLeft)).toBeLessThanOrEqual(1);
	expect(blog.x).toBeGreaterThan(handle.x + handle.width);
	// Blog sits next to the handle, not pushed out toward the toggle.
	expect(blog.x - (handle.x + handle.width)).toBeLessThan(NEAR);
	expect(Math.abs(toggle.x + toggle.width - contentRight)).toBeLessThanOrEqual(1);

	// One row: everything shares a vertical centre.
	const centre = (b: { y: number; height: number }) => b.y + b.height / 2;
	expect(Math.abs(centre(handle) - centre(toggle))).toBeLessThanOrEqual(2);
	expect(Math.abs(centre(blog) - centre(toggle))).toBeLessThanOrEqual(2);
});

test("going to an article heading's anchor leaves the heading fully visible below the navbar", async ({ page }) => {
	await page.goto(postPath(SAMPLE_ARTICLE.slug));
	// A heading in the middle of the body (SAMPLE_ARTICLE has several sections): far enough down that
	// the page has to scroll to reach it, with enough text after it that it can land at the top.
	const heading = page.getByRole('article').getByRole('heading', { level: 2 }).nth(2);
	const id = await heading.getAttribute('id');
	expect(id).toBeTruthy();

	await page.goto(`${postPath(SAMPLE_ARTICLE.slug)}#${encodeURIComponent(id!)}`);
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

	const box = (await heading.boundingBox())!;
	const bar = (await navbar(page).boundingBox())!;
	const below = bar.y + bar.height;
	expect(box.y).toBeGreaterThanOrEqual(below);
	// And it lands just under the bar, not somewhere further down the screen.
	expect(box.y - below).toBeLessThan(NEAR);
});
