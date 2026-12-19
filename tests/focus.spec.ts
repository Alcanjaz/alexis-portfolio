import { expect, test } from '@playwright/test';
import { PAGES, THEMES } from './site';

for (const { name, path } of PAGES) {
	for (const theme of THEMES) {
		test(`${name} (${theme}): tabbing shows a focus ring on every link and the toggle`, async ({ page }) => {
			await page.emulateMedia({ colorScheme: theme });
			await page.goto(path);

			// Links on notes under the "About me" pile are taken out of Tab order (tabindex -1) on purpose, and
			// the pile's tabs for notes out of sight are hidden.
			const focusables = await page
				.locator('a[href]:not([tabindex="-1"]), button:not([tabindex="-1"])')
				.filter({ visible: true })
				.count();
			const seen: string[] = [];
			const missingRing: string[] = [];

			for (let i = 0; i < focusables; i++) {
				await page.keyboard.press('Tab');
				const focused = await page.evaluate(() => {
					const el = document.activeElement as HTMLElement;
					const style = getComputedStyle(el);
					const ring = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 1;
					const paper = getComputedStyle(document.body).backgroundColor;
					return { label: el.getAttribute('aria-label') || el.textContent!.trim().slice(0, 30), ring, visible: style.outlineColor !== paper };
				});
				seen.push(focused.label);
				if (!focused.ring || !focused.visible) missingRing.push(focused.label);
			}

			expect(seen).toContain('Switch theme');
			expect(missingRing).toEqual([]);
		});
	}
}
