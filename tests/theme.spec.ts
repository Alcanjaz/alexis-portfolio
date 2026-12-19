import { expect, test } from '@playwright/test';
import { SITE } from '../src/site.config';
import { expectTheme, navbar, PAGES, THEMES, themeToggle as toggle } from './site';

test.describe('first visit follows the system setting', () => {
	for (const { name, path } of PAGES) {
		for (const theme of THEMES) {
			test(`${name}: prefers ${theme}`, async ({ page }) => {
				await page.emulateMedia({ colorScheme: theme });
				await page.goto(path);
				await expectTheme(page, theme);
			});
		}
	}
});

test.describe('the toggle says whether night is on', () => {
	for (const theme of THEMES) {
		test(`after loading in ${theme}, and after switching`, async ({ page }) => {
			await page.emulateMedia({ colorScheme: theme });
			await page.goto('/');
			await expectTheme(page, theme);
			await expect(toggle(page)).toHaveAttribute('aria-pressed', String(theme === 'dark'));

			await toggle(page).click();
			await expect(toggle(page)).toHaveAttribute('aria-pressed', String(theme !== 'dark'));

			await toggle(page).click();
			await expect(toggle(page)).toHaveAttribute('aria-pressed', String(theme === 'dark'));
		});
	}
});

test('the toggle says so before the page’s deferred scripts run', async ({ page }) => {
	// Serve the page without its module scripts, as a screen reader may find it before they've run.
	await page.route('/', async (route) => {
		const response = await route.fetch();
		const html = (await response.text()).replace(/<script type="module"[\s\S]*?<\/script>/g, '');
		await route.fulfill({ response, body: html });
	});
	await page.emulateMedia({ colorScheme: 'dark' });
	await page.goto('/');
	await expectTheme(page, 'dark');
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
});

test('the toggle still says so after moving to another page in the site', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'dark' });
	await page.goto('/');
	// ClientRouter swaps the page in place; it's done when `astro:page-load` fires.
	const swapped = page.evaluate(() => new Promise((done) => document.addEventListener('astro:page-load', done, { once: true })));
	await navbar(page).getByRole('link', { name: SITE.title }).click();
	await swapped;
	await expectTheme(page, 'dark');
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
});

test('the toggle is a 44×44 px target', async ({ page }) => {
	await page.goto('/');
	const box = (await toggle(page).boundingBox())!;
	expect(box.width).toBeCloseTo(44, 0);
	expect(box.height).toBeCloseTo(44, 0);
});

test('the toggle switches between day and night', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto('/');
	await expectTheme(page, 'light');

	await toggle(page).click();
	await expectTheme(page, 'dark');

	await toggle(page).click();
	await expectTheme(page, 'light');
});

test('the chosen theme survives a reload and wins over the system setting', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto('/');
	await toggle(page).click();
	await expectTheme(page, 'dark');

	await page.reload();
	await expectTheme(page, 'dark');

	await page.emulateMedia({ colorScheme: 'dark' });
	await toggle(page).click();
	await expectTheme(page, 'light');

	await page.reload();
	await expectTheme(page, 'light');
});
