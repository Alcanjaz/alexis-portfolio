import { test, type Page } from '@playwright/test';
import { expectTheme, PAGES, THEMES } from './site';

const toggle = (page: Page) => page.getByRole('button', { name: 'Cambiar tema' });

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

	// Choosing day while the system prefers dark must also stick.
	await page.emulateMedia({ colorScheme: 'dark' });
	await toggle(page).click();
	await expectTheme(page, 'light');

	await page.reload();
	await expectTheme(page, 'light');
});
