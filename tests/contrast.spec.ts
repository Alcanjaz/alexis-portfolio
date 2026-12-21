import { expect, test } from '@playwright/test';
import { BLOG_ENABLED } from '../src/site.config';
import { rgbToOklch } from '../src/lib/oklch';
import { aboutSection, CODE_POST, expectTheme, PAGES, postPath, THEMES } from './site';

const PAGES_WITH_CODE = BLOG_ENABLED ? [...PAGES, { name: 'article with code', path: postPath(CODE_POST.slug) }] : PAGES;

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
				// Text in a see-through layer (the navbar over the home sky) is measured against what is painted beneath it.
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

// Night papers: each note is brought to the top (notes underneath hide their text) and its text is
// measured against its own paper.
test.describe('night papers', () => {
	test.use({ colorScheme: 'dark' });

	test('every note’s text passes WCAG AA on its own paper', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/');
		await expectTheme(page, 'dark');
		const next = aboutSection(page).getByRole('button', { name: 'Next note' });
		for (let i = 0; i < 6; i++) {
			if (i > 0) await next.click();
			const failures = await page.evaluate(() => {
				const note = document.querySelector('[data-note][data-depth="0"]')!;
				const rgb = (c: string) => c.match(/[\d.]+/g)!.slice(0, 3).map(Number);
				const lum = (c: number[]) => {
					const [r, g, b] = c.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
					return 0.2126 * r + 0.7152 * g + 0.0722 * b;
				};
				const paper = rgb(getComputedStyle(note).backgroundColor);
				const out: string[] = [];
				for (const el of note.querySelectorAll('*')) {
					const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
					if (!own || el.closest('[aria-hidden="true"]') || el.closest('.sr-only')) continue;
					const style = getComputedStyle(el);
					const [a, b] = [lum(rgb(style.color)), lum(paper)].sort((x, y) => y - x);
					const ratio = (a + 0.05) / (b + 0.05);
					const size = parseFloat(style.fontSize);
					const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
					if (ratio < (large ? 3 : 4.5)) out.push(`${note.getAttribute('data-edge-label')}: "${el.textContent!.trim().slice(0, 30)}" ${ratio.toFixed(2)}`);
				}
				return out;
			});
			expect(failures).toEqual([]);
		}
	});

	test('the six papers stay distinct from each other', async ({ page }) => {
		await page.goto('/');
		await expectTheme(page, 'dark');
		const papers = await page.evaluate(() =>
			[...document.querySelectorAll('[data-note]')].map((note) => getComputedStyle(note).backgroundColor.match(/[\d.]+/g)!.slice(0, 3).map(Number))
		);
		const lab = (rgb: number[]) => {
			const [l, c, h] = rgbToOklch(rgb.map((v) => v / 255) as [number, number, number]);
			return [l, c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)];
		};
		let closest = Infinity;
		papers.forEach((a, i) => papers.slice(i + 1).forEach((b) => (closest = Math.min(closest, Math.hypot(...lab(a).map((v, k) => v - lab(b)[k]))))));
		// The grey night papers are spaced by lightness; the closest pair is just over 0.012 apart.
		expect(closest).toBeGreaterThanOrEqual(0.012);
	});
});
