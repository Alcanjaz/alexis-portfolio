import { expect, test } from '@playwright/test';
import { expectTheme, PAGES, THEMES, themeToggle as toggle } from './site';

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
