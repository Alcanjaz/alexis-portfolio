import { expect, test, type Locator } from '@playwright/test';
import { CODE_POST, PAGES, postPath, SAMPLE_ARTICLE } from './site';

/** First family in the element's font stack: the one it asks for before any fallback. */
const primaryFontOf = (locator: Locator) =>
	locator.evaluate((el) => getComputedStyle(el).fontFamily.split(',')[0].replaceAll('"', '').trim());

test('dates and reading time are set in uppercase IBM Plex Mono', async ({ page }) => {
	await page.goto(postPath(SAMPLE_ARTICLE.slug));
	await page.evaluate(() => document.fonts.ready);

	// "9 de julio de 2026 · 1 min", shown in capitals.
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
