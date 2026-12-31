import { expect, test } from '@playwright/test';
import { expectTheme, PAGES, THEMES } from './site';

// Visual regression: every page in both themes, on the desktop and phone projects, compared with the
// committed images in screenshots.spec.ts-snapshots/. These stand in for exact checks on colours, sizes,
// shapes and grain. After a change you mean to make, run `pnpm test:screenshots` to rewrite the images
// and look at them in the diff before committing.

// Text renders slightly differently on each machine, and the committed images are from the owner's Mac.
test.skip(!!process.env.CI || process.platform !== 'darwin', "The baselines are from the owner's Mac.");

for (const { name, path } of PAGES) {
	for (const theme of THEMES) {
		test(`${name} looks as before (${theme})`, async ({ page }) => {
			// Reduced motion shows the hero's rotating line on its last word, so every run captures the same frame.
			await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
			await page.goto(path);
			await expectTheme(page, theme);
			await expect(page.getByRole('main')).toBeVisible();
			await page.evaluate(() => document.fonts.ready);
			// Images further down load lazily, and a full-page screenshot doesn't scroll to them.
			await page.evaluate(() =>
				Promise.all(
					[...document.images].map((image) => {
						image.loading = 'eager';
						return image.decode();
					})
				)
			);

			await expect(page).toHaveScreenshot(`${name}-${theme}.png`, {
				fullPage: true,
				animations: 'disabled',
				maxDiffPixelRatio: 0.002
			});
		});
	}
}
