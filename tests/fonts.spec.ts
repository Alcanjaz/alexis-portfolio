import { expect, test } from '@playwright/test';
import { CODE_POST, primaryFontOf, PAGES, postPath, SAMPLE_ARTICLE, skipWithoutBlog } from './site';

test.describe('post meta and code', () => {
	skipWithoutBlog();

	test('dates and reading time are set in uppercase IBM Plex Mono', async ({ page }) => {
		await page.goto(postPath(SAMPLE_ARTICLE.slug));
		await page.evaluate(() => document.fonts.ready);

		const meta = page.getByRole('main').getByText(/2026 · \d+ min/i);
		await expect(meta).toHaveText(/^[^a-z]+$/, { useInnerText: true });
		expect(await primaryFontOf(meta)).toBe('IBM Plex Mono');
		expect(await page.evaluate(() => document.fonts.check('12px "IBM Plex Mono"'))).toBe(true);
	});

	test('post lists show dates in IBM Plex Mono too', async ({ page }) => {
		await page.goto('/blog');
		const meta = page.getByRole('main').getByText(/2026 · \d+ min/i).first();
		await expect(meta).toHaveText(/^[^a-z]+$/, { useInnerText: true });
		expect(await primaryFontOf(meta)).toBe('IBM Plex Mono');
	});

	test('inline code and code blocks are set in IBM Plex Mono', async ({ page }) => {
		await page.goto(postPath(CODE_POST.slug));
		const main = page.getByRole('main');

		expect(await primaryFontOf(main.getByRole('code').filter({ hasText: 'src/content/blog' }))).toBe('IBM Plex Mono');
		expect(await primaryFontOf(main.getByRole('code').filter({ hasText: 'getCollection' }))).toBe('IBM Plex Mono');
	});
});

for (const { name, path } of PAGES) {
	test(`${name}: fonts are self-hosted`, async ({ page, baseURL }) => {
		const fontRequests: string[] = [];
		page.on('request', (request) => {
			if (request.resourceType() === 'font') fontRequests.push(request.url());
		});

		await page.goto(path);
		await page.evaluate(() => document.fonts.ready);

		expect(fontRequests.length).toBeGreaterThan(0);
		for (const url of fontRequests) expect(new URL(url).origin).toBe(new URL(baseURL!).origin);
	});
}
