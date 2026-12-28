import { expect, test, type Page } from '@playwright/test';
import { OG_CARD, SITE } from '../src/site.config';

const meta = (page: Page, key: string) => page.locator(`head meta[property="${key}"], head meta[name="${key}"]`);
const content = (page: Page, key: string) => meta(page, key).getAttribute('content');

const isAbsolute = (url: string | null) => url !== null && /^https:\/\/[^/]+\//.test(url);

test.describe('link preview', () => {
	test('og and twitter meta repeat the page title and description, with absolute URLs', async ({ page }) => {
		await page.goto('/');

		expect(await content(page, 'og:title')).toBe(await page.title());
		expect(await content(page, 'og:description')).toBe(await content(page, 'description'));
		expect(await content(page, 'og:type')).toBe('website');
		expect(await content(page, 'twitter:card')).toBe('summary_large_image');

		const url = await content(page, 'og:url');
		expect(isAbsolute(url), `og:url ${url}`).toBe(true);
		expect(new URL(url!).pathname).toBe('/');

		const image = await content(page, 'og:image');
		expect(isAbsolute(image), `og:image ${image}`).toBe(true);
		expect(await content(page, 'og:image:width')).toBe(String(OG_CARD.width));
		expect(await content(page, 'og:image:height')).toBe(String(OG_CARD.height));
		expect(await content(page, 'og:image:alt')).toBeTruthy();
	});

	test('the canonical URL is og:url, and the home page says who the site is about', async ({ page }) => {
		await page.goto('/');
		expect(await page.locator('head link[rel="canonical"]').getAttribute('href')).toBe(await content(page, 'og:url'));

		const person = JSON.parse((await page.locator('head script[type="application/ld+json"]').textContent())!);
		expect(person['@type']).toBe('Person');
		expect(person.name).toBe(SITE.title);
		expect(isAbsolute(person.image), `image ${person.image}`).toBe(true);
	});

	test('the og image is a 1200×630 JPEG under 200 KB', async ({ page }) => {
		await page.goto('/');
		// The tag points at the live site; ask this server for the same path.
		const image = new URL((await content(page, 'og:image'))!);
		const response = await page.request.get(image.pathname);

		expect(response.status()).toBe(200);
		expect(response.headers()['content-type']).toContain('image/jpeg');
		expect((await response.body()).length).toBeLessThan(200_000);
		const size = await page.evaluate(async (src) => {
			const img = new Image();
			img.src = src;
			await img.decode();
			return { width: img.naturalWidth, height: img.naturalHeight };
		}, image.pathname);
		expect(size).toEqual({ width: 1200, height: 630 });
	});

	test('theme-color is the top of the sky (light; theme.spec covers dark)', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'light' });
		await page.goto('/');
		expect(await content(page, 'theme-color')).toBe('#1e2266');
	});

	test('the dev-only card page is not in the build', async ({ page }) => {
		const response = await page.request.get(OG_CARD.devPath);
		expect(response.status()).toBe(404);
	});
});
