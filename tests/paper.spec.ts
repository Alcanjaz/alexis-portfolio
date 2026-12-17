import { expect, test } from '@playwright/test';
import { PAGES, THEMES } from './site';

/** The warm-paper base: flat solid surfaces, readable ink, no glass. */

for (const { name, path } of PAGES) {
	test(`${name}: no glass — nothing is blurred or pinned behind the page`, async ({ page }) => {
		await page.goto(path);

		const offenders = await page.evaluate(() => {
			const { innerWidth: vw, innerHeight: vh } = window;
			return [...document.querySelectorAll('body *')].flatMap((el) => {
				const style = getComputedStyle(el);
				const problems: string[] = [];
				if (style.backdropFilter && style.backdropFilter !== 'none') problems.push('backdrop-filter');
				const rect = el.getBoundingClientRect();
				if (style.position === 'fixed' && rect.width >= vw && rect.height >= vh) problems.push('full-screen fixed layer');
				return problems.length ? [`${el.tagName.toLowerCase()}.${el.className}: ${problems.join(', ')}`] : [];
			});
		});

		expect(offenders).toEqual([]);
	});
}

test.describe('mobile', () => {
	test.skip(({ isMobile }) => !isMobile, 'only a phone-sized viewport can scroll sideways by accident');

	for (const { name, path } of PAGES) {
		test(`${name}: no sideways scrolling`, async ({ page }) => {
			await page.goto(path);
			await page.evaluate(() => document.fonts.ready);
			// Compare to the device width, not innerWidth: a phone zooms out to fit wide content,
			// which grows innerWidth along with the page and would hide the overflow.
			const deviceWidth = page.viewportSize()!.width;
			const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
			expect(pageWidth).toBeLessThanOrEqual(deviceWidth);
		});
	}
});
