import { expect, test, type Locator, type Page } from '@playwright/test';
import { buildPage, buildPageWithoutPublishedPosts } from './build';
import { DRAFT_POST, postPath, PUBLISHED_POSTS } from './site';

/** "Latest posts" on home: the newest post featured large, the next ones as compact rows, each with its own art. */

const HOME_POSTS = PUBLISHED_POSTS.slice(0, 3);

const latestPosts = (page: Page) => page.getByRole('region', { name: 'Últimos artículos' });
const postEntry = (scope: Page | Locator, title: string) => scope.getByRole('article', { name: title, exact: true });
const archOf = (scope: Page | Locator, title: string) => postEntry(scope, title).getByTestId('arch');

/**
 * Each post's art as written in the page (the arch's inline style), by title. A page loaded with
 * setContent has no stylesheet, so the art is compared as written rather than as painted.
 */
async function artByTitle(page: Page): Promise<Record<string, string | null>> {
	const art: Record<string, string | null> = {};
	for (const { title } of HOME_POSTS) art[title] = await archOf(page, title).getAttribute('style');
	return art;
}

test('lists the newest posts (up to 3), newest first, each linking to its article', async ({ page }) => {
	await page.goto('/');
	const section = latestPosts(page);

	await expect(section.getByRole('article')).toHaveCount(HOME_POSTS.length);
	const tops: number[] = [];
	for (const { slug, title } of HOME_POSTS) {
		await expect(section.getByRole('link', { name: title, exact: true })).toHaveAttribute('href', postPath(slug));
		tops.push((await postEntry(section, title).boundingBox())!.y);
	}
	expect(tops).toEqual([...tops].sort((a, b) => a - b));
});

test('exactly one post is featured, and it is the newest', async ({ page }) => {
	await page.goto('/');
	const section = latestPosts(page);
	const widths = await Promise.all(HOME_POSTS.map(async ({ title }) => (await archOf(section, title).boundingBox())!.width));

	// Featured = a big arch; rows carry small ones. Only the newest post gets the big one.
	const [newest, ...rest] = widths;
	for (const row of rest) expect(newest).toBeGreaterThan(row * 2);
	expect(widths.filter((w) => w > Math.min(...widths) * 2)).toHaveLength(1);

	// The featured post shows its description and mono meta; so does every row.
	for (const { title } of HOME_POSTS) {
		const entry = postEntry(section, title);
		await expect(entry.getByRole('heading', { name: title })).toBeVisible();
		await expect(entry.getByText(/\d+ min/)).toBeVisible();
	}
});

test('drafts are not listed', async ({ page }) => {
	await page.goto('/');
	await expect(postEntry(latestPosts(page), HOME_POSTS[0].title)).toBeVisible();
	await expect(page.getByText(DRAFT_POST.title)).toHaveCount(0);
	await expect(page.getByRole('link', { name: DRAFT_POST.title })).toHaveCount(0);
});

test('different posts get different art', async ({ page }) => {
	await page.goto('/');
	const section = latestPosts(page);
	const painted = await Promise.all(
		HOME_POSTS.map(({ title }) => archOf(section, title).evaluate((el) => getComputedStyle(el).backgroundImage))
	);

	expect(new Set(painted).size).toBe(HOME_POSTS.length);
});

test.describe('across builds', () => {
	test.skip(({ isMobile }) => isMobile, 'Builds the site; once is enough.');
	test.describe.configure({ mode: 'serial' });

	test('the same post gets the same art on a second build', async ({ page }) => {
		await page.goto('/');
		const first = await artByTitle(page);

		await page.setContent(buildPage('/'));
		const second = await artByTitle(page);

		for (const { title } of HOME_POSTS) expect(first[title]).toBeTruthy();
		expect(second).toEqual(first);
	});

	test('with no published posts, home shows an empty-state message', async ({ page }) => {
		await page.setContent(buildPageWithoutPublishedPosts('/', DRAFT_POST.slug));
		const section = latestPosts(page);

		await expect(section.getByText('Todavía no hay artículos publicados.')).toBeVisible();
		await expect(section.getByRole('article')).toHaveCount(0);
		await expect(page.getByText(DRAFT_POST.title)).toHaveCount(0);
	});
});

test.describe('row hover', () => {
	test.skip(({ isMobile }) => isMobile, 'No hover on touch screens.');

	test('underlines the title and shifts the arch, over 150–250ms', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.goto('/');
		const { title } = HOME_POSTS[1];
		const row = postEntry(latestPosts(page), title);
		const link = row.getByRole('link', { name: title, exact: true });
		const arch = row.getByTestId('arch');
		await row.scrollIntoViewIfNeeded();

		const underline = () => link.evaluate((el) => getComputedStyle(el).textDecorationColor);
		const archLook = () => arch.evaluate((el) => getComputedStyle(el).filter);
		const ink = await link.evaluate((el) => getComputedStyle(el).color);
		const [underlineBefore, archBefore] = [await underline(), await archLook()];
		expect(underlineBefore).not.toBe(ink);

		for (const el of [link, arch]) {
			const duration = await el.evaluate((node) => parseFloat(getComputedStyle(node).transitionDuration) * 1000);
			expect(duration).toBeGreaterThanOrEqual(150);
			expect(duration).toBeLessThanOrEqual(250);
		}

		// Hover the row anywhere — its meta line, not just the title.
		const meta = (await row.getByText(/\d+ min/).boundingBox())!;
		await page.mouse.move(meta.x + meta.width / 2, meta.y + meta.height / 2);
		await expect.poll(underline).toBe(ink);
		await expect.poll(archLook).not.toBe(archBefore);

		await page.mouse.move(0, 0);
		await expect.poll(underline).toBe(underlineBefore);
	});

	test('clicking anywhere on a row opens its article', async ({ page }) => {
		await page.goto('/');
		const { slug, title } = HOME_POSTS[1];
		const arch = postEntry(latestPosts(page), title).getByTestId('arch');
		await arch.scrollIntoViewIfNeeded();
		const box = (await arch.boundingBox())!;
		await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.75);
		await expect(page).toHaveURL(postPath(slug));
	});
});

/** The featured arch may take at most this share of a phone screen, so its title follows soon after. */
const MAX_FEATURED_ARCH_SHARE = 0.3;

test.describe('on a phone', () => {
	test.skip(({ isMobile }) => !isMobile, 'Phone layout only.');

	test('row descriptions wrap instead of being cut off', async ({ page }) => {
		await page.goto('/');
		for (const { title, description: text } of HOME_POSTS.slice(1)) {
			const description = postEntry(latestPosts(page), title).getByText(text);
			const clipped = await description.evaluate((el) => el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight);
			expect(clipped, `${title}: description is cut off`).toBe(false);
		}
	});

	test("each post's date and reading time fit on one line", async ({ page }) => {
		await page.goto('/');
		for (const { title } of HOME_POSTS) {
			// The whole meta line (date · minutes), not just the minutes.
			const meta = postEntry(latestPosts(page), title).locator('p').filter({ hasText: /\d+ min/ });
			// Under 1.5 line-heights = a single line.
			const lines = await meta.evaluate((el) => el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
			expect(lines, `${title}: meta wraps`).toBeLessThan(1.5);
		}
	});

	test('the featured arch is short enough that its title follows soon after', async ({ page }) => {
		await page.goto('/');
		const arch = (await archOf(latestPosts(page), HOME_POSTS[0].title).boundingBox())!;
		const viewport = page.viewportSize()!;
		expect(arch.height).toBeLessThanOrEqual(viewport.height * MAX_FEATURED_ARCH_SHARE);
	});
});
