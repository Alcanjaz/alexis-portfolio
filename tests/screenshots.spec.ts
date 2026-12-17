import { expect, test } from '@playwright/test';
import { expectTheme, PAGES, SCREENSHOT_DIR, THEMES } from './site';

/**
 * Not a visual regression test: it just saves every page × theme × viewport
 * to tests/screenshots/<viewport>/<page>-<theme>.png for a human to review.
 */
for (const { name, path } of PAGES) {
	for (const theme of THEMES) {
		test(`screenshot: ${name} (${theme})`, async ({ page }, testInfo) => {
			await page.emulateMedia({ colorScheme: theme });
			await page.goto(path);
			await expectTheme(page, theme);
			await expect(page.getByRole('main')).toBeVisible();
			await page.evaluate(() => document.fonts.ready);

			await page.screenshot({
				path: `${SCREENSHOT_DIR}/${testInfo.project.name}/${name}-${theme}.png`,
				fullPage: true
			});
		});
	}
}
