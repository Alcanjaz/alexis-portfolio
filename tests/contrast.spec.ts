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
				const opaqueAncestor = (el: Element | null): Element | undefined => {
					for (; el; el = el.parentElement) if (parse(getComputedStyle(el).backgroundColor).a === 1) return el;
				};
				const rgbOf = (el: Element) => parse(getComputedStyle(el).backgroundColor).rgb;
				// Text whose only solid ancestor is the page itself may sit in a see-through layer (the
				// navbar over the home sky): measure it against whatever is painted right beneath it.
				const backgroundOf = (el: Element): number[] => {
					const own = opaqueAncestor(el) ?? document.documentElement;
					if (own !== document.body && own !== document.documentElement) return rgbOf(own);
					const rect = el.getBoundingClientRect();
					const beneath = document
						.elementsFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
						.find((other) => !other.contains(el) && !el.contains(other));
					return rgbOf(opaqueAncestor(beneath ?? null) ?? own);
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
