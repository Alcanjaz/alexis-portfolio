import { expect, test } from '@playwright/test';
import { DRAFT_POST, postPath, PUBLISHED_POSTS } from './site';

test('/blog lists every published post', async ({ page }) => {
	await page.goto('/blog');
	const main = page.getByRole('main');

	for (const { slug, title } of PUBLISHED_POSTS) {
		await expect(main.getByRole('link', { name: title })).toHaveAttribute('href', postPath(slug));
	}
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
