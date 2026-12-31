import { expect, test, type Page } from '@playwright/test';
import { plainFamily, PAGES } from './site';

for (const { name, path } of PAGES) {
	test(`${name}: fonts are self-hosted`, async ({ page, baseURL }) => {
		const fontRequests: string[] = [];
		page.on('request', (request) => {
			if (request.resourceType() === 'font') fontRequests.push(request.url());
		});

		await page.goto(path);
		await page.evaluate(() => document.fonts.ready);

		expect(fontRequests.length).toBeGreaterThan(0);
		for (const url of fontRequests) expect(new URL(url).origin).toBe(new URL(baseURL!).origin);
	});
}

// The faces the site ships (PORT-S03): anything else, like Lora 600 italic, must not be declared or requested.
const FACES = [
	{ family: 'Trocchi', weight: '400', style: 'normal' },
	{ family: 'Lora', weight: '400', style: 'normal' },
	{ family: 'Lora', weight: '400', style: 'italic' },
	{ family: 'Lora', weight: '600', style: 'normal' },
	{ family: 'IBM Plex Mono', weight: '400', style: 'normal' },
	{ family: 'IBM Plex Mono', weight: '500', style: 'normal' }
];

const FONT_VARIABLES = ['--font-display', '--font-body', '--font-mono'];

// The font stacks the CSS variables resolve to, e.g. ['Trocchi-5d57…', '"Trocchi-5d57… fallback: Times New Roman"', 'serif'].
const fontStacks = (page: Page) =>
	page.evaluate((names) => names.map((name) => getComputedStyle(document.documentElement).getPropertyValue(name).split(',').map((f) => f.trim())), FONT_VARIABLES);

// Every @font-face rule the page declares, read from its stylesheets.
const declaredFaces = (page: Page) =>
	page.evaluate(() => {
		const faces: { family: string; weight: string; style: string; unicodeRange: string; src: string; sizeAdjust: string }[] = [];
		const collect = (rules: CSSRuleList) => {
			for (const rule of rules) {
				if (rule instanceof CSSFontFaceRule) {
					const s = rule.style;
					faces.push({
						family: s.getPropertyValue('font-family'),
						weight: s.getPropertyValue('font-weight') || '400',
						style: s.getPropertyValue('font-style') || 'normal',
						unicodeRange: s.getPropertyValue('unicode-range'),
						src: s.getPropertyValue('src'),
						sizeAdjust: s.getPropertyValue('size-adjust')
					});
				} else if ('cssRules' in rule) collect((rule as CSSGroupingRule).cssRules);
			}
		};
		for (const sheet of document.styleSheets) collect(sheet.cssRules);
		return faces;
	}).then((faces) => faces.map((face) => ({ ...face, family: plainFamily(face.family) })));

// The face with the basic Latin letters: a font's latin file declares U+0000-00FF, or U+0020-007E and more pieces.
const isLatin = (unicodeRange: string) => /U\+0*(0-0*FF|20-0*7E)\b/i.test(unicodeRange);

test.describe('font loading', () => {
	test("the head preloads Trocchi's latin woff2 and no other font", async ({ page }) => {
		await page.goto('/');

		const preloads = await page
			.locator('head link[rel="preload"][as="font"]')
			.evaluateAll((links) => links.map((link) => ({ href: (link as HTMLLinkElement).href, type: link.getAttribute('type'), crossorigin: link.hasAttribute('crossorigin') })));
		expect(preloads).toHaveLength(1);
		expect(preloads[0]).toMatchObject({ type: 'font/woff2', crossorigin: true });

		const trocchiLatin = (await declaredFaces(page)).filter((face) => face.family === 'Trocchi' && isLatin(face.unicodeRange));
		expect(trocchiLatin).toHaveLength(1);
		const woff2 = trocchiLatin[0].src.match(/url\("?([^")]+\.woff2)"?\)/)![1];
		expect(new URL(woff2, page.url()).href).toBe(preloads[0].href);
	});

	test('every shipped family, weight and style renders', async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => document.fonts.ready);

		// The actual (hashed) family names, keyed by plain name.
		const families = new Map((await fontStacks(page)).map(([first]) => [plainFamily(first), first.replaceAll(/["']/g, '')]));
		for (const { family, weight, style } of FACES) {
			const font = `${style} ${weight} 16px "${families.get(family)}"`;
			const loaded = await page.evaluate(async (font) => (await document.fonts.load(font, 'Aa')).length, font);
			expect(loaded, font).toBeGreaterThan(0);
			expect(await page.evaluate((font) => document.fonts.check(font, 'Aa'), font), font).toBe(true);
		}
	});

	test('only the shipped faces are declared, so Lora 600 italic is never requested', async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => document.fonts.ready);

		const faces = await declaredFaces(page);
		const shipped = new Set(FACES.map(({ family, weight, style }) => `${family} ${weight} ${style}`));
		for (const { family, weight, style } of faces.filter((face) => !/fallback/i.test(face.family))) {
			expect(shipped, `${family} ${weight} ${style}`).toContain(`${family} ${weight} ${style}`);
		}
		expect(faces.filter((face) => face.family === 'Lora' && face.style === 'italic' && face.weight === '600')).toEqual([]);
	});

	// Layout shift measured with Fontsource and no preload, before PORT-014. Fonts must not make it worse.
	const CLS_BEFORE: Record<string, number | undefined> = { desktop: 0.0054, mobile: 0.0147 };

	test('the home page does not shift more than before while fonts arrive on a slow connection', async ({ page }, testInfo) => {
		const cdp = await page.context().newCDPSession(page);
		await cdp.send('Network.enable');
		// Roughly "Slow 4G": fonts land well after the first paint.
		await cdp.send('Network.emulateNetworkConditions', {
			offline: false,
			latency: 400,
			downloadThroughput: (400 * 1024) / 8,
			uploadThroughput: (400 * 1024) / 8
		});
		await page.addInitScript(() => {
			(window as unknown as { cls: number }).cls = 0;
			new PerformanceObserver((list) => {
				for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
					if (!entry.hadRecentInput) (window as unknown as { cls: number }).cls += entry.value;
				}
			}).observe({ type: 'layout-shift', buffered: true });
		});

		await page.goto('/', { timeout: 60_000 });
		await page.evaluate(() => document.fonts.ready);
		await page.waitForTimeout(500);

		const before = CLS_BEFORE[testInfo.project.name];
		if (before === undefined) throw new Error(`No layout-shift baseline for project "${testInfo.project.name}"`);
		expect(await page.evaluate(() => (window as unknown as { cls: number }).cls)).toBeLessThanOrEqual(before);
	});
});
