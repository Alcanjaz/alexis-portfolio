import { expect, test, type Page } from '@playwright/test';
import { DRAFT_POST, postEntry, postPath, PUBLISHED_POSTS, ROW_POST, skipWithoutBlog } from './site';

skipWithoutBlog();

const blogMain = (page: Page) => page.getByRole('main');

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

test.describe('with a mouse', () => {
	test.skip(({ isMobile }) => isMobile, 'No hover on touch screens.');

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
