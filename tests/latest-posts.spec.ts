import { expect, test, type Locator, type Page } from '@playwright/test';
import { buildPageWithoutPublishedPosts } from './build';
import { DRAFT_POST, HOME_POSTS, latestPosts, postEntry, postPath, skipWithoutBlog } from './site';

skipWithoutBlog();

const archOf = (scope: Page | Locator, title: string) => postEntry(scope, title).getByTestId('arch');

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

	const [newest, ...rest] = widths;
	for (const row of rest) expect(newest).toBeGreaterThan(row * 2);
	expect(widths.filter((w) => w > Math.min(...widths) * 2)).toHaveLength(1);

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

test.describe('across builds', () => {
	test.skip(({ isMobile }) => isMobile, 'Builds the site; once is enough.');
	test.describe.configure({ mode: 'serial' });

	test('with no published posts, home shows an empty-state message', async ({ page }) => {
		await page.setContent(buildPageWithoutPublishedPosts('/', DRAFT_POST.slug));
		const section = latestPosts(page);

		await expect(section.getByText('No posts yet.')).toBeVisible();
		await expect(section.getByRole('article')).toHaveCount(0);
		await expect(page.getByText(DRAFT_POST.title)).toHaveCount(0);
	});
});

test.describe('with a mouse', () => {
	test.skip(({ isMobile }) => isMobile, 'No hover on touch screens.');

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
