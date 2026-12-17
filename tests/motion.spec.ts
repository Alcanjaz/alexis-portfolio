import { expect, test, type Page } from '@playwright/test';
import { expectTheme, PAGES, themeToggle as toggle } from './site';

/** Transitions/animations the browser is running right now, anywhere in the document. */
const runningAnimations = (page: Page) => page.evaluate(() => document.getAnimations().length);

test('switching themes fades colours instead of jumping', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
	await page.goto('/');

	await toggle(page).click();
	await expectTheme(page, 'dark');
	expect(await runningAnimations(page)).toBeGreaterThan(0);

	// The fade settles: nothing keeps animating once the switch is done.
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

	test('switching themes is instant', async ({ page }) => {
		await page.goto('/');
		await toggle(page).click();
		await expectTheme(page, 'dark');
		expect(await runningAnimations(page)).toBe(0);
	});
});
