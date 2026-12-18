import { expect, test, type Locator, type Page } from '@playwright/test';
import { CODE_POST, primaryFontOf, postPath, PUBLISHED_POSTS, SAMPLE_ARTICLE } from './site';

/** The article page: a strong header (mono meta, big title, italic description, the post's arch), then calm text. */

const article = (page: Page, title: string) => page.getByRole('article', { name: title, exact: true });
const title = (page: Page, text: string) => page.getByRole('heading', { level: 1, name: text, exact: true });
const archOf = (scope: Locator) => scope.getByTestId('arch');

/** The ink colour: the page's main text colour. */
const inkOf = (page: Page) => page.locator('body').evaluate((el) => getComputedStyle(el).color);

test('opens with the mono meta line, a large title, the italic description and the post’s arch', async ({ page }) => {
	const { slug, title: text, description, tags } = SAMPLE_ARTICLE;
	await page.goto(postPath(slug));
	const post = article(page, text);

	// "9 de julio de 2026 · 3 min · meta": date, reading time and tags on one mono line.
	const meta = post.getByText(new RegExp(`2026 · \\d+ min · ${tags.join(' · ')}`, 'i'));
	await expect(meta).toBeVisible();
	expect(await primaryFontOf(meta)).toBe('IBM Plex Mono');

	const heading = title(page, text);
	await expect(heading).toBeVisible();
	expect(await primaryFontOf(heading)).toBe('Trocchi');
	// Large: well above the body text size.
	const titleSize = await heading.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
	expect(titleSize).toBeGreaterThanOrEqual(40);

	const lead = post.getByText(description, { exact: true });
	await expect(lead).toBeVisible();
	expect(await primaryFontOf(lead)).toBe('Lora');
	expect(await lead.evaluate((el) => getComputedStyle(el).fontStyle)).toBe('italic');

	await expect(archOf(post)).toHaveCount(1);
	await expect(archOf(post)).toBeVisible();
});

test('the article’s arch matches the same post’s art in the list', async ({ page }) => {
	const paint = (arch: Locator) => arch.evaluate((el) => getComputedStyle(el).backgroundImage);

	for (const { slug, title: text } of PUBLISHED_POSTS) {
		await page.goto('/blog');
		const inList = await paint(archOf(page.getByRole('article', { name: text, exact: true })));

		await page.goto(postPath(slug));
		expect(await paint(archOf(article(page, text))), text).toBe(inList);
	}
});

test.describe('on desktop', () => {
	test.skip(({ isMobile }) => isMobile, 'Desktop layout only.');

	test('the arch sits beside the title', async ({ page }) => {
		await page.goto(postPath(SAMPLE_ARTICLE.slug));
		const heading = (await title(page, SAMPLE_ARTICLE.title).boundingBox())!;
		const arch = (await archOf(article(page, SAMPLE_ARTICLE.title)).boundingBox())!;

		const sideBySide = arch.x >= heading.x + heading.width || arch.x + arch.width <= heading.x;
		const overlapsVertically = arch.y < heading.y + heading.height && heading.y < arch.y + arch.height;
		expect(sideBySide).toBe(true);
		expect(overlapsVertically).toBe(true);
	});

	test('the body column holds about 65–70 characters per line', async ({ page }) => {
		await page.goto(postPath(SAMPLE_ARTICLE.slug));
		await page.evaluate(() => document.fonts.ready);
		const paragraph = article(page, SAMPLE_ARTICLE.title).locator('p').filter({ hasText: 'escribir seguido y corto' });

		// Line width divided by the average width of a character of this very text, in its own font.
		const perLine = await paragraph.evaluate((el) => {
			const style = getComputedStyle(el);
			const context = document.createElement('canvas').getContext('2d')!;
			context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
			const text = el.textContent!;
			const averageChar = context.measureText(text).width / text.length;
			return el.getBoundingClientRect().width / averageChar;
		});

		expect(perLine).toBeGreaterThanOrEqual(62);
		expect(perLine).toBeLessThanOrEqual(73);
	});
});

test.describe('on a phone', () => {
	test.skip(({ isMobile }) => !isMobile, 'Phone layout only.');

	test('the arch sits above the title', async ({ page }) => {
		await page.goto(postPath(SAMPLE_ARTICLE.slug));
		const heading = (await title(page, SAMPLE_ARTICLE.title).boundingBox())!;
		const arch = (await archOf(article(page, SAMPLE_ARTICLE.title)).boundingBox())!;

		expect(arch.y + arch.height).toBeLessThanOrEqual(heading.y);
	});

	for (const { slug, title: text } of PUBLISHED_POSTS) {
		test(`${text}: no sideways scrolling`, async ({ page }) => {
			await page.goto(postPath(slug));
			await page.evaluate(() => document.fonts.ready);
			// Against the device width: a phone zooms out to fit wide content, growing innerWidth with it.
			const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
			expect(pageWidth).toBeLessThanOrEqual(page.viewportSize()!.width);
		});
	}
});

test.describe('the body follows the system', () => {
	test('headings in Trocchi, text and lists in Lora', async ({ page }) => {
		await page.goto(postPath(SAMPLE_ARTICLE.slug));
		const post = article(page, SAMPLE_ARTICLE.title);

		expect(await primaryFontOf(post.getByRole('heading', { level: 2, name: 'Por qué un blog' }))).toBe('Trocchi');
		expect(await primaryFontOf(post.getByText('Nada muy elaborado por ahora', { exact: false }))).toBe('Lora');
		expect(await primaryFontOf(post.getByRole('listitem').first())).toBe('Lora');
	});

	test('quotes are marked with an ink rule', async ({ page }) => {
		await page.goto(postPath(SAMPLE_ARTICLE.slug));
		const quote = article(page, SAMPLE_ARTICLE.title).getByRole('blockquote');
		const rule = await quote.evaluate((el) => {
			const style = getComputedStyle(el);
			return { width: parseFloat(style.borderLeftWidth), style: style.borderLeftStyle, color: style.borderLeftColor };
		});

		expect(rule.width).toBeGreaterThan(0);
		expect(rule.style).toBe('solid');
		expect(rule.color).toBe(await inkOf(page));
	});

	test('images and code blocks have square corners', async ({ page }) => {
		const radius = (locator: Locator) => locator.evaluate((el) => getComputedStyle(el).borderRadius);

		await page.goto(postPath(SAMPLE_ARTICLE.slug));
		const image = article(page, SAMPLE_ARTICLE.title).getByRole('img', { name: 'Boceto de un arco' });
		await expect(image).toBeVisible();
		expect(await radius(image)).toBe('0px');

		await page.goto(postPath(CODE_POST.slug));
		expect(await radius(article(page, CODE_POST.title).locator('pre'))).toBe('0px');
	});

	test.describe('links', () => {
		test.skip(({ isMobile }) => isMobile, 'No hover on touch screens.');

		test('are underlined, and the ink underline grows on hover over 150–250ms', async ({ page }) => {
			await page.emulateMedia({ reducedMotion: 'no-preference' });
			await page.goto(postPath(SAMPLE_ARTICLE.slug));
			const link = article(page, SAMPLE_ARTICLE.title).getByRole('link', { name: 'Astro' });
			await link.scrollIntoViewIfNeeded();

			const underline = () =>
				link.evaluate((el) => {
					const style = getComputedStyle(el);
					return { line: style.textDecorationLine, color: style.textDecorationColor, thickness: parseFloat(style.textDecorationThickness) };
				});
			const before = await underline();
			expect(before.line).toContain('underline');

			const duration = await link.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration) * 1000);
			expect(duration).toBeGreaterThanOrEqual(150);
			expect(duration).toBeLessThanOrEqual(250);

			await link.hover();
			const ink = await inkOf(page);
			await expect.poll(async () => (await underline()).color).toBe(ink);
			await expect.poll(async () => (await underline()).thickness).toBeGreaterThan(before.thickness);
		});
	});
});
