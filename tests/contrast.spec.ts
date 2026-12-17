import { expect, test } from '@playwright/test';
import { CODE_POST, expectTheme, PAGES, postPath, THEMES } from './site';

/**
 * WCAG AA: 4.5:1 for normal text, 3:1 for large text (≥ 24px, or ≥ 18.66px bold).
 * Each piece of visible text is measured against the solid background it actually sits on.
 */
const PAGES_WITH_CODE = [...PAGES, { name: 'article with code', path: postPath(CODE_POST.slug) }];

for (const { name, path } of PAGES_WITH_CODE) {
	for (const theme of THEMES) {
		test(`${name} (${theme}): all text passes WCAG AA`, async ({ page }) => {
			await page.emulateMedia({ colorScheme: theme });
			await page.goto(path);
			await expectTheme(page, theme);

			const failures = await page.evaluate(() => {
				const parse = (color: string) => {
					const [r, g, b, a = 1] = color.match(/[\d.]+/g)!.map(Number);
					return { rgb: [r, g, b], a };
				};
				const luminance = (rgb: number[]) => {
					const [r, g, b] = rgb.map((c) => {
						const s = c / 255;
						return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
					});
					return 0.2126 * r + 0.7152 * g + 0.0722 * b;
				};
				const backgroundOf = (el: Element | null): number[] => {
					for (; el; el = el.parentElement) {
						const { rgb, a } = parse(getComputedStyle(el).backgroundColor);
						if (a === 1) return rgb;
					}
					return parse(getComputedStyle(document.documentElement).backgroundColor).rgb;
				};

				const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
				const results: string[] = [];
				for (let node = walker.nextNode(); node; node = walker.nextNode()) {
					const el = node.parentElement!;
					if (!node.textContent!.trim() || el.closest('[aria-hidden="true"], script, style')) continue;
					const style = getComputedStyle(el);
					if (style.visibility === 'hidden' || el.getClientRects().length === 0) continue;

					const { rgb } = parse(style.color);
					const [hi, lo] = [luminance(rgb), luminance(backgroundOf(el))].sort((a, b) => b - a);
					const ratio = (hi + 0.05) / (lo + 0.05);
					const size = parseFloat(style.fontSize);
					const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
					if (ratio < (large ? 3 : 4.5)) results.push(`"${node.textContent!.trim().slice(0, 40)}" ${ratio.toFixed(2)}:1`);
				}
				return results;
			});

			expect(failures).toEqual([]);
		});
	}
}
