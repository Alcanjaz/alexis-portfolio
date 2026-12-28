import { expect, test, type Page } from '@playwright/test';
import { SITE, THEME_COLOR } from '../src/site.config';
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

test('with site storage blocked, the system setting still counts and the toggle still works', async ({ page }) => {
	// What browsers do with cookies and site data turned off: reading `localStorage` throws.
	await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get: () => { throw new DOMException('Denied', 'SecurityError'); } }));
	const errors: Error[] = [];
	page.on('pageerror', (error) => errors.push(error));
	await page.emulateMedia({ colorScheme: 'dark' });
	await page.goto('/');
	await expectTheme(page, 'dark');

	await toggle(page).click();
	await expectTheme(page, 'light');
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
	expect(errors).toEqual([]);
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

test.describe('theme-color follows the active theme', () => {
	const themeColor = (page: Page) => page.locator('meta[name="theme-color"]').getAttribute('content');

	for (const theme of THEMES) {
		test(`on first load in ${theme}, and after toggling`, async ({ page }) => {
			await page.emulateMedia({ colorScheme: theme });
			await page.goto('/');
			expect(await themeColor(page)).toBe(THEME_COLOR[theme]);

			await toggle(page).click();
			await expectTheme(page, theme === 'dark' ? 'light' : 'dark');
			expect(await themeColor(page)).toBe(THEME_COLOR[theme === 'dark' ? 'light' : 'dark']);
		});
	}

	test('a saved choice wins over the system setting', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'light' });
		await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
		await page.goto('/');
		expect(await themeColor(page)).toBe(THEME_COLOR.dark);
	});

	test('after moving to another page in the site', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'dark' });
		await page.goto('/');
		const swapped = page.evaluate(() => new Promise((done) => document.addEventListener('astro:page-load', done, { once: true })));
		await navbar(page).getByRole('link', { name: SITE.title }).click();
		await swapped;
		expect(await themeColor(page)).toBe(THEME_COLOR.dark);
	});
});
