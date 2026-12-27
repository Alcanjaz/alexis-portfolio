import { expect, test } from '@playwright/test';
import { PAGES } from './site';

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

// Safari recalculates a live noise filter on every repaint: textures drawn that way took a theme switch
// down to 3 fps on an iPhone. Textures are images (scripts/render-textures.ts).
for (const { name, path } of PAGES) {
	test(`${name}: no texture is drawn by a live SVG filter`, async ({ page }) => {
		// Reduced motion, so the hero's words, which use one for a moment while they change, are at rest.
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto(path);

		const filtered = await page.evaluate(() =>
			[...document.querySelectorAll('body *')]
				.filter((el) => getComputedStyle(el).filter.includes('url('))
				.map((el) => `${el.tagName.toLowerCase()}.${el.getAttribute('class')}`)
		);

		expect(filtered).toEqual([]);
	});
}

test.describe('mobile', () => {
	test.skip(({ isMobile }) => !isMobile, 'only a phone-sized viewport can scroll sideways by accident');

	for (const { name, path } of PAGES) {
		test(`${name}: no sideways scrolling`, async ({ page }) => {
			await page.goto(path);
			await page.evaluate(() => document.fonts.ready);
			// Not innerWidth: a phone zooms out to fit wide content, growing innerWidth and hiding the overflow.
			const deviceWidth = page.viewportSize()!.width;
			const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
			expect(pageWidth).toBeLessThanOrEqual(deviceWidth);
		});
	}
});
