import { expect, test, type Page } from '@playwright/test';
import { expectTheme, PAGES, themeToggle as toggle } from './site';

const runningAnimations = (page: Page) => page.evaluate(() => document.getAnimations().length);

test('switching themes fades colours instead of jumping', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
	await page.goto('/');

	await toggle(page).click();
	await expectTheme(page, 'dark');
	expect(await runningAnimations(page)).toBeGreaterThan(0);

	await expect.poll(() => runningAnimations(page)).toBe(0);
});

test.describe('with prefers-reduced-motion: reduce', () => {
	test.beforeEach(async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
	});

	for (const { name, path } of PAGES) {
		test(`${name}: no element has a transition or animation`, async ({ page }) => {
			await page.goto(path);

			const moving = await page.evaluate(() =>
				[...document.querySelectorAll('*')].flatMap((el) => {
					const style = getComputedStyle(el);
					const durations = `${style.transitionDuration},${style.animationDuration}`.split(',');
					const moves = style.animationName !== 'none' || durations.some((d) => parseFloat(d) > 0);
					return moves ? [el.tagName.toLowerCase()] : [];
				})
			);

			expect(moving).toEqual([]);
		});
	}

	test('pulling a note to the top with its tab is instant', async ({ page }) => {
		await page.goto('/');
		await page.getByRole('button', { name: 'Show note: Career' }).click();
		expect(await runningAnimations(page)).toBe(0);
	});

	test('switching themes is instant', async ({ page }) => {
		await page.goto('/');
		await toggle(page).click();
		await expectTheme(page, 'dark');
		expect(await runningAnimations(page)).toBe(0);
	});
});
