import { expect, test, type Locator, type Page } from '@playwright/test';
import { DRAFT_POST, HOME_POSTS, latestPosts, postEntry, postPath, PUBLISHED_POSTS, ROW_POST } from './site';

/** `/blog`: a magazine table of contents — every published post as a row, newest first, like the rows on home. */

const blogMain = (page: Page) => page.getByRole('main');

type Post = (typeof PUBLISHED_POSTS)[number];

/** Styles a visitor can see, read off one element. */
const looks = (locator: Locator, ...props: string[]) =>
	locator.evaluate((el, names) => {
		const style = getComputedStyle(el);
		return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name)]));
	}, props);

/**
 * How a post's row looks: the arch's size and art, the type of its title, description and meta line, and
 * the divider above it. Two rows drawn by the same shared piece give the same answer.
 */
async function rowLook(scope: Page | Locator, { title, description }: Post) {
	const row = postEntry(scope, title);
	const arch = row.getByTestId('arch');
	const { width, height } = (await arch.boundingBox())!;
	return {
		divider: await looks(row, 'border-top'),
		arch: { width, height, ...(await looks(arch, 'background-image', 'border-radius')) },
		title: await looks(row.getByRole('heading', { name: title }), 'font-family', 'font-size', 'line-height', 'color'),
		description: await looks(row.getByText(description, { exact: true }), 'font-family', 'font-size', 'white-space', 'color'),
		meta: await looks(row.getByText(/\d+ min/), 'font-family', 'font-size', 'text-transform', 'letter-spacing', 'color')
	};
}

test('lists every published post as a row, newest first, each linking to its article', async ({ page }) => {
	await page.goto('/blog');
	const main = blogMain(page);

	await expect(main.getByRole('article')).toHaveCount(PUBLISHED_POSTS.length);
	const tops: number[] = [];
	for (const { slug, title } of PUBLISHED_POSTS) {
		await expect(main.getByRole('link', { name: title, exact: true })).toHaveAttribute('href', postPath(slug));
		tops.push((await postEntry(main, title).boundingBox())!.y);
	}
	expect(tops).toEqual([...tops].sort((a, b) => a - b));

	// Newest first by the dates the rows show, too (each date is a machine-readable <time>).
	const dates = await main.getByRole('time').evaluateAll((els) => els.map((el) => el.getAttribute('datetime')!));
	expect(dates).toHaveLength(PUBLISHED_POSTS.length);
	expect(dates).toEqual([...dates].sort().reverse());
});

test('every post is a row: no featured post on /blog', async ({ page }) => {
	await page.goto('/blog');
	const widths = await Promise.all(
		PUBLISHED_POSTS.map(async ({ title }) => (await postEntry(blogMain(page), title).getByTestId('arch').boundingBox())!.width)
	);
	expect(new Set(widths).size).toBe(1);
});

test('drafts never appear on /blog', async ({ page }) => {
	await page.goto('/blog');
	await expect(page.getByRole('main').getByRole('link', { name: PUBLISHED_POSTS[0].title })).toBeVisible();
	await expect(page.getByText(DRAFT_POST.title)).toHaveCount(0);
	await expect(page.getByRole('link', { name: DRAFT_POST.title })).toHaveCount(0);
});

test('a draft has no public page', async ({ page }) => {
	const response = await page.goto(postPath(DRAFT_POST.slug));
	expect(response?.status()).toBe(404);
});

test("each post's art on /blog matches its art on home", async ({ page }) => {
	const paint = (scope: Page | Locator, title: string) =>
		postEntry(scope, title).getByTestId('arch').evaluate((el) => getComputedStyle(el).backgroundImage);

	await page.goto('/');
	const onHome = await Promise.all(HOME_POSTS.map(({ title }) => paint(latestPosts(page), title)));

	await page.goto('/blog');
	const onBlog = await Promise.all(HOME_POSTS.map(({ title }) => paint(blogMain(page), title)));

	expect(onBlog).toEqual(onHome);
});

test('a row on /blog looks the same as that row on home', async ({ page }) => {
	await page.goto('/');
	const onHome = await rowLook(latestPosts(page), ROW_POST);

	await page.goto('/blog');
	const onBlog = await rowLook(blogMain(page), ROW_POST);

	expect(onBlog).toEqual(onHome);
});

test('focusing a row’s link underlines its title and shifts its arch', async ({ page }) => {
	await page.goto('/blog');
	const row = postEntry(blogMain(page), ROW_POST.title);
	const link = row.getByRole('link', { name: ROW_POST.title, exact: true });
	const underline = () => link.evaluate((el) => getComputedStyle(el).textDecorationColor);
	const archLook = () => row.getByTestId('arch').evaluate((el) => getComputedStyle(el).filter);
	const ink = await link.evaluate((el) => getComputedStyle(el).color);
	const archBefore = await archLook();

	// Tab until the row's link has focus, so it counts as keyboard focus (:focus-visible).
	for (let i = 0; i < 20 && !(await link.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
	await expect(link).toBeFocused();
	await expect.poll(underline).toBe(ink);
	await expect.poll(archLook).not.toBe(archBefore);
});

test.describe('row hover', () => {
	test.skip(({ isMobile }) => isMobile, 'No hover on touch screens.');

	test('underlines the title and shifts the arch, like on home', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.goto('/blog');
		const { title } = ROW_POST;
		const row = postEntry(blogMain(page), title);
		const link = row.getByRole('link', { name: title, exact: true });
		const arch = row.getByTestId('arch');
		await row.scrollIntoViewIfNeeded();

		const underline = () => link.evaluate((el) => getComputedStyle(el).textDecorationColor);
		const archLook = () => arch.evaluate((el) => getComputedStyle(el).filter);
		const ink = await link.evaluate((el) => getComputedStyle(el).color);
		const archBefore = await archLook();
		expect(await underline()).not.toBe(ink);

		const meta = (await row.getByText(/\d+ min/).boundingBox())!;
		await page.mouse.move(meta.x + meta.width / 2, meta.y + meta.height / 2);
		await expect.poll(underline).toBe(ink);
		await expect.poll(archLook).not.toBe(archBefore);
	});

	test('clicking anywhere on a row opens its article', async ({ page }) => {
		await page.goto('/blog');
		const { slug, title } = ROW_POST;
		const arch = postEntry(blogMain(page), title).getByTestId('arch');
		await arch.scrollIntoViewIfNeeded();
		const box = (await arch.boundingBox())!;
		await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.75);
		await expect(page).toHaveURL(postPath(slug));
	});
});
