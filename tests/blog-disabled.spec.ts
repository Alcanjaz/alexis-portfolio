import { expect, test } from '@playwright/test';
import { BLOG_ENABLED } from '../src/site.config';
import { navbar, postPath, PUBLISHED_POSTS } from './site';

test.skip(BLOG_ENABLED, 'The blog is enabled in site.config.');

test('the navbar has no Blog link', async ({ page }) => {
	await page.goto('/');
	await expect(navbar(page).getByRole('link', { name: 'Blog' })).toHaveCount(0);
});

test('home lists no posts', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('region', { name: 'Últimos artículos' })).toHaveCount(0);
	for (const { title } of PUBLISHED_POSTS) {
		await expect(page.getByRole('article', { name: title })).toHaveCount(0);
	}
});

test('/blog sends visitors home', async ({ page }) => {
	await page.goto('/blog');
	await expect(page).toHaveURL('/');
});

test('articles have no public page', async ({ page }) => {
	for (const { slug } of PUBLISHED_POSTS) {
		const response = await page.goto(postPath(slug));
		expect(response?.status()).toBe(404);
	}
});
