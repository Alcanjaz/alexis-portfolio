import { expect, test, type Page } from '@playwright/test';
import { DAY, duotoneTables, NIGHT } from '../src/lib/palette';
import { ABOUT_INTRO, SITE } from '../src/site.config';
import { aboutSection as about, expectTheme, texture, THEMES, themeToggle as toggle, type Theme } from './site';

const introNote = (page: Page) => about(page).getByRole('article', { name: ABOUT_INTRO.heading });
const print = (page: Page) => about(page).getByTestId('print');
const nightPrint = (page: Page) => about(page).getByTestId('print-night');

type Watched = { __reprints: number; __sameWindow?: boolean };

// rAF-driven, so it never shows up in getAnimations(): the print flags itself while it runs.
async function watchReprints(page: Page) {
	await page.evaluate(() => {
		const watched = window as unknown as Watched;
		watched.__reprints = 0;
		new MutationObserver((records) => {
			for (const record of records) {
				if ((record.target as Element).hasAttribute('data-reprinting')) watched.__reprints++;
			}
		}).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-reprinting'] });
	});
}
const reprintCount = (page: Page) => page.evaluate(() => (window as unknown as Watched).__reprints);

async function expectPrintAtRest(page: Page, theme: Theme) {
	await expect(print(page)).not.toHaveAttribute('data-reprinting', { timeout: 1000 });
	await expect(nightPrint(page)).not.toHaveAttribute('style');
	await expect(nightPrint(page)).toHaveCSS('opacity', theme === 'dark' ? '1' : '0');
}

test.describe('about section', () => {
	test('comes right after the hero, with the intro note', async ({ page }) => {
		await page.goto('/');
		const regions = page.getByRole('main').getByRole('region');
		await expect(regions.nth(0)).toHaveAccessibleName(SITE.headline);
		await expect(regions.nth(1)).toHaveAccessibleName('About me');

		await expect(about(page).getByRole('article').first()).toHaveAccessibleName(ABOUT_INTRO.heading);
		const note = introNote(page);
		await expect(note.getByRole('heading', { name: ABOUT_INTRO.heading })).toBeVisible();
		await expect(note.getByText(ABOUT_INTRO.label)).toBeVisible();
		await expect(note.getByText(ABOUT_INTRO.quote)).toBeVisible();
		await expect(note.getByText(ABOUT_INTRO.bio)).toBeVisible();
	});

	test('announces the portrait once, with its description', async ({ page }) => {
		await page.goto('/');
		const images = about(page).getByRole('img');
		await expect(images).toHaveCount(1);
		await expect(images).toHaveAccessibleName(ABOUT_INTRO.photoAlt);
	});

	test('the print has grain', async ({ page }) => {
		await page.goto('/');
		await print(page).scrollIntoViewIfNeeded();
		await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode().catch(() => {}))));
		const box = (await print(page).boundingBox())!;
		const inside = { x: box.x + box.width * 0.25, y: box.y + box.height * 0.15, width: box.width * 0.5, height: box.height * 0.5 };
		expect(await texture(page, inside)).toBeGreaterThan(1);
	});

	test.describe('the print follows the theme on first paint', () => {
		for (const theme of THEMES) {
			test(theme, async ({ page }) => {
				await page.emulateMedia({ colorScheme: theme });
				await page.goto('/');
				await expectTheme(page, theme);
				await expectPrintAtRest(page, theme);
				expect(await page.evaluate(() => document.querySelector('[data-reprinting]'))).toBeNull();
			});
		}
	});

	test('toggling the theme reprints the photo, then leaves it at rest', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
		await page.goto('/');
		await expectPrintAtRest(page, 'light');
		await watchReprints(page);

		await toggle(page).click();
		await expectTheme(page, 'dark');
		await expect.poll(() => reprintCount(page)).toBe(1);
		await expectPrintAtRest(page, 'dark');

		await toggle(page).click();
		await expectTheme(page, 'light');
		await expect.poll(() => reprintCount(page)).toBe(2);
		await expectPrintAtRest(page, 'light');
	});

	test('toggling twice quickly ends in the last theme', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
		await page.goto('/');

		await toggle(page).click();
		await toggle(page).click();
		await expectTheme(page, 'light');
		await expectPrintAtRest(page, 'light');
	});

	test('with reduced motion, toggling swaps the print instantly', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
		await page.goto('/');
		await watchReprints(page);

		await toggle(page).click();
		await expectTheme(page, 'dark');
		await expectPrintAtRest(page, 'dark');
		expect(await reprintCount(page)).toBe(0);
	});

	test('a ClientRouter navigation to home does not reprint', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'no-preference' });
		await page.goto('/');
		await page.evaluate(() => ((window as unknown as Watched).__sameWindow = true));
		await watchReprints(page);

		await page.getByRole('banner').getByRole('link', { name: SITE.title }).click();
		await expect(introNote(page)).toBeVisible();
		expect(await page.evaluate(() => (window as unknown as Watched).__sameWindow)).toBe(true);
		await expectTheme(page, 'dark');
		await expectPrintAtRest(page, 'dark');
		expect(await reprintCount(page)).toBe(0);
	});

	test.describe('on a phone', () => {
		test.skip(({ isMobile }) => !isMobile, 'phone layout only');

		test('the print floats beside the heading, about 9 rem wide, and the words wrap around it', async ({ page }) => {
			await page.goto('/');
			const heading = (await introNote(page).getByRole('heading', { level: 2 }).boundingBox())!;
			const quote = (await introNote(page).getByText(ABOUT_INTRO.quote).boundingBox())!;
			const photo = (await print(page).boundingBox())!;
			const note = (await introNote(page).boundingBox())!;
			// The print's own width, before its tilt.
			const width = await print(page).evaluate((el) => (el as HTMLElement).offsetWidth);
			const rem = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));

			expect(width).toBeLessThanOrEqual(9.5 * rem);
			expect(width).toBeGreaterThanOrEqual(7 * rem);
			// Beside the heading: it overlaps the heading's vertical range, on the right of its words.
			expect(photo.y).toBeLessThan(heading.y + heading.height);
			expect(photo.y + photo.height).toBeGreaterThan(heading.y);
			const headingWords = await introNote(page)
				.getByRole('heading', { level: 2 })
				.evaluate((el) => {
					const range = document.createRange();
					range.selectNodeContents(el);
					return Math.max(...[...range.getClientRects()].map((r) => r.right));
				});
			expect(headingWords).toBeLessThanOrEqual(photo.x + 4);
			// The quote wraps around it too: it starts beside the print, not below it.
			expect(quote.y).toBeLessThan(photo.y + photo.height);
			// The print stays inside the note.
			expect(photo.x + photo.width).toBeLessThanOrEqual(note.x + note.width);
		});

		test('the intro note is much shorter than when the print sat below the text', async ({ page }) => {
			await page.goto('/');
			const note = (await introNote(page).boundingBox())!;
			// It was about 750 px tall with the print below the text.
			expect(note.height).toBeLessThan(560);
		});

		test('prev and next come up sooner on the page', async ({ page }) => {
			await page.goto('/');
			const prev = (await page.getByRole('button', { name: 'Previous note' }).boundingBox())!;
			const scrolled = await page.evaluate(() => scrollY);
			// Measured at 1563 px from the top of the page before the print was floated.
			expect(prev.y + scrolled).toBeLessThan(1520);
		});
	});
});

test.describe('the night print comes from the palette module', () => {
	test.use({ colorScheme: 'dark' });

	test('its sky renders the same stop colours as the hero’s night sky', async ({ page }) => {
		await page.goto('/');
		await expectTheme(page, 'dark');
		const stops = await page.evaluate(() => {
			const resolve = (el: Element, name: string) => {
				const probe = document.createElement('i');
				probe.style.color = `var(${name})`;
				el.append(probe);
				const colour = getComputedStyle(probe).color;
				probe.remove();
				return colour;
			};
			const names = ['g-deep', 'g1', 'g2', 'g3', 'g4', 'g5', 'glow-sun', 'glow-halo'];
			const heroSky = document.querySelector('[data-testid="sky"]')!;
			const printSky = document.querySelector('[data-print-night] .print__sky')!;
			return {
				hero: names.map((n) => resolve(heroSky, `--sky-${n}`)),
				print: names.map((n) => resolve(printSky, `--${n}`))
			};
		});
		expect(stops.print).toEqual(stops.hero);
	});

	test('its duotone tables are the module’s inks', async ({ page }) => {
		await page.goto('/');
		const tables = (id: string) =>
			page.evaluate(
				(id) => ['R', 'G', 'B'].map((ch) => document.querySelector(`#${id} feFunc${ch}`)!.getAttribute('tableValues')),
				id
			);
		const expected = (inks: ReturnType<typeof duotoneTables>) => [inks.r, inks.g, inks.b];
		expect(await tables('about-ink-plain')).toEqual(expected(duotoneTables(DAY.figure!)));
		expect(await tables('about-ink-night')).toEqual(expected(duotoneTables(NIGHT.duotone)));
		expect(await tables('about-ink-moon')).toEqual(expected(duotoneTables(NIGHT.figure!)));
	});
});
