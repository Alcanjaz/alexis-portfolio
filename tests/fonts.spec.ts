import { expect, test, type Page } from '@playwright/test';
import { CODE_POST, expectTheme, plainFamily, primaryFontOf, PAGES, postPath, SAMPLE_ARTICLE, skipWithoutBlog, THEMES, tokenColour } from './site';

test.describe('post meta and code', () => {
	skipWithoutBlog();

	test('dates and reading time are set in uppercase IBM Plex Mono', async ({ page }) => {
		await page.goto(postPath(SAMPLE_ARTICLE.slug));
		await page.evaluate(() => document.fonts.ready);

		const meta = page.getByRole('main').getByText(/2026 · \d+ min/i);
		await expect(meta).toHaveText(/^[^a-z]+$/, { useInnerText: true });
		expect(await primaryFontOf(meta)).toBe('IBM Plex Mono');
		expect(await page.evaluate(() => document.fonts.check('12px "IBM Plex Mono"'))).toBe(true);
	});

	test('post lists show dates in IBM Plex Mono too', async ({ page }) => {
		await page.goto('/blog');
		const meta = page.getByRole('main').getByText(/2026 · \d+ min/i).first();
		await expect(meta).toHaveText(/^[^a-z]+$/, { useInnerText: true });
		expect(await primaryFontOf(meta)).toBe('IBM Plex Mono');
	});

	test('inline code and code blocks are set in IBM Plex Mono', async ({ page }) => {
		await page.goto(postPath(CODE_POST.slug));
		const main = page.getByRole('main');

		expect(await primaryFontOf(main.getByRole('code').filter({ hasText: 'src/content/blog' }))).toBe('IBM Plex Mono');
		expect(await primaryFontOf(main.getByRole('code').filter({ hasText: 'getCollection' }))).toBe('IBM Plex Mono');
	});
});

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

const isLatin = (unicodeRange: string) => /U\+0+-0*FF\b/i.test(unicodeRange);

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

	test('the fallback fonts are metric-matched', async ({ page }) => {
		await page.goto('/');

		// Each family's stack goes to a generated, size-adjusted local() fallback before the generic one.
		const faces = await declaredFaces(page);
		for (const stack of await fontStacks(page)) {
			const fallback = plainFamily(stack[1] ?? '');
			expect(fallback, stack.join()).toMatch(/fallback/i);
			const face = faces.find((f) => f.family === fallback);
			expect(face?.src, stack.join()).toMatch(/local\(/);
			expect(face?.sizeAdjust, stack.join()).toMatch(/%$/);
		}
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

// "rgb(178, 84, 138)", "rgba(…, 0.25)" or "color(srgb 0.698 0.329 0.541 / 0.25)" as [r, g, b, a] on a 0–255 scale.
const rgba = (color: string) => {
	const [r, g, b, a = 1] = color.match(/[\d.]+/g)!.map(Number);
	const scale = color.startsWith('color(srgb') ? 255 : 1;
	return [Math.round(r * scale), Math.round(g * scale), Math.round(b * scale), a];
};

test.describe('global text styling', () => {
	test('the root never synthesises missing weights or italics', async ({ page }) => {
		await page.goto('/');
		expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSynthesis)).toBe('none');
		expect(await page.evaluate(() => getComputedStyle(document.body).fontSynthesis)).toBe('none');
	});

	for (const theme of THEMES) {
		test(`(${theme}) selected text gets a warm highlight and keeps its colour`, async ({ page }) => {
			await page.emulateMedia({ colorScheme: theme });
			await page.goto('/');
			await expectTheme(page, theme);

			const text = page.getByRole('main').locator('p').first();
			const g2 = await tokenColour(text, '--g2');
			const { selection, color, selectionColor } = await text.evaluate((el) => {
				const selected = getComputedStyle(el, '::selection');
				return { selection: selected.backgroundColor, selectionColor: selected.color, color: getComputedStyle(el).color };
			});

			const [r, g, b] = rgba(g2);
			const [sr, sg, sb, sa] = rgba(selection);
			expect([sr, sg, sb]).toEqual([r, g, b]);
			expect(sa).toBeGreaterThanOrEqual(0.2);
			expect(sa).toBeLessThanOrEqual(0.3);
			expect(selectionColor).toBe(color);
		});
	}
});
