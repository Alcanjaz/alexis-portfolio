import { expect, test } from '@playwright/test';
import { PAGES } from './site';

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
});
