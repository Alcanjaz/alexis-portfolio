import { expect, test, type Page } from '@playwright/test';
import { SITE } from '../src/site.config';
import { expectTheme, navbar } from './site';

/** The home hero (who the author is, over a full-width sky) and the arches that carry the same art. */

const hero = (page: Page) => page.getByRole('region', { name: SITE.title });
const heroSky = (page: Page) => hero(page).getByTestId('sky');
/** Post rows on home carry arches. */
const anArch = (page: Page) => page.getByRole('main').getByTestId('arch').first();

type Box = { x: number; y: number; width: number; height: number };

/** Average brightness jump between neighbouring pixels: ~0 on flat paper or a smooth gradient, clearly higher with grain. */
async function texture(page: Page, box: Box): Promise<number> {
	// Boxes come from boundingBox() (viewport coordinates); shoot the full page so they may reach below the fold.
	const scrollY = await page.evaluate(() => window.scrollY);
	const png = await page.screenshot({ clip: { ...box, y: box.y + scrollY }, fullPage: true, animations: 'disabled' });
	return page.evaluate(async (src) => {
		const img = new Image();
		img.src = src;
		await img.decode();
		const canvas = document.createElement('canvas');
		[canvas.width, canvas.height] = [img.width, img.height];
		const ctx = canvas.getContext('2d')!;
		ctx.drawImage(img, 0, 0);
		const { data, width, height } = ctx.getImageData(0, 0, img.width, img.height);
		const lum = (i: number) => 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
		let sum = 0;
		let count = 0;
		for (let y = 0; y < height; y++) {
			for (let x = 1; x < width; x++) {
				const i = (y * width + x) * 4;
				sum += Math.abs(lum(i) - lum(i - 4));
				count++;
			}
		}
		return sum / count;
	}, `data:image/png;base64,${png.toString('base64')}`);
}

test.describe('hero', () => {
	test('shows the site name, the role line and the bio over the sky', async ({ page }) => {
		await page.goto('/');

		await expect(hero(page).getByRole('heading', { level: 1, name: SITE.title })).toBeVisible();
		await expect(hero(page).getByText(SITE.role)).toBeVisible();
		await expect(hero(page).getByText(SITE.bio)).toBeVisible();
		await expect(heroSky(page)).toBeVisible();

		// The text sits on the sky, not beside it.
		const sky = (await heroSky(page).boundingBox())!;
		const name = (await hero(page).getByRole('heading', { level: 1 }).boundingBox())!;
		expect(name.y).toBeGreaterThan(sky.y);
		expect(name.y + name.height).toBeLessThan(sky.y + sky.height);
	});

	test('the sky spans the full width of the page', async ({ page }) => {
		await page.goto('/');
		const sky = (await heroSky(page).boundingBox())!;
		const pageWidth = await page.evaluate(() => document.documentElement.clientWidth);

		expect(sky.x).toBe(0);
		expect(sky.width).toBe(pageWidth);
	});

	test('the sky fills the first screen, with the text vertically centred on it', async ({ page }) => {
		await page.goto('/');
		const sky = (await heroSky(page).boundingBox())!;
		const viewportHeight = page.viewportSize()!.height;
		expect(Math.abs(sky.y)).toBeLessThanOrEqual(1);
		expect(Math.abs(sky.height - viewportHeight)).toBeLessThanOrEqual(1);

		// The text block (name to bio) sits around the middle of the sky below the navbar.
		const header = (await navbar(page).boundingBox())!;
		const name = (await hero(page).getByRole('heading', { level: 1 }).boundingBox())!;
		const bio = (await hero(page).getByText(SITE.bio).boundingBox())!;
		const visibleSkyTop = header.y + header.height;
		const textMiddle = (name.y + bio.y + bio.height) / 2;
		const skyMiddle = (visibleSkyTop + sky.y + sky.height) / 2;
		expect(Math.abs(textMiddle - skyMiddle)).toBeLessThan(viewportHeight * 0.12);
	});

	test('the sky is hidden from assistive tech', async ({ page }) => {
		await page.goto('/');
		await expect(heroSky(page)).toBeVisible();
		expect(await heroSky(page).ariaSnapshot()).toBe('');
	});

	test("the sky's colours change between day and night", async ({ page }) => {
		const shootSky = async (theme: 'light' | 'dark') => {
			await page.emulateMedia({ colorScheme: theme });
			await page.goto('/');
			await expectTheme(page, theme);
			const box = (await heroSky(page).boundingBox())!;
			// The lower sky, below the text: only art, no type.
			return page.screenshot({
				clip: { x: box.x, y: box.y + box.height * 0.8, width: box.width, height: box.height * 0.15 },
				animations: 'disabled'
			});
		};

		expect((await shootSky('light')).equals(await shootSky('dark'))).toBe(false);
	});

	test('grain shows on the sky and not on the paper below it', async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => document.fonts.ready);
		const sky = (await heroSky(page).boundingBox())!;
		const heading = (await page.getByRole('heading', { name: 'Últimos artículos' }).boundingBox())!;

		const lowerSky = { x: sky.x, y: sky.y + sky.height * 0.85, width: sky.width, height: sky.height * 0.1 };
		const paper = { x: sky.x, y: sky.y + sky.height + 4, width: sky.width, height: heading.y - (sky.y + sky.height) - 8 };

		expect(paper.height).toBeGreaterThan(4);
		expect(await texture(page, paper)).toBeLessThan(0.1);
		expect(await texture(page, lowerSky)).toBeGreaterThan(1);
	});
});

test.describe('arch', () => {
	test('is hidden from assistive tech', async ({ page }) => {
		await page.goto('/');
		await expect(anArch(page)).toBeVisible();
		expect(await anArch(page).ariaSnapshot()).toBe('');
	});

	test('has a round top and a flat bottom', async ({ page }) => {
		await page.goto('/');
		const arch = anArch(page);
		await arch.scrollIntoViewIfNeeded();
		const box = (await arch.boundingBox())!;
		expect(box.height).toBeGreaterThan(box.width);

		// Hit testing follows the clip: outside the round top, a point lands on the paper, not the arch.
		// (The post's link is stretched over its arch, so look through every layer at the point.)
		const pointIsOnArch = (x: number, y: number) =>
			arch.evaluate((el, [px, py]) => document.elementsFromPoint(px, py).some((hit) => el.contains(hit)), [x, y]);
		const inset = 3;
		const [left, right, top, bottom] = [box.x + inset, box.x + box.width - inset, box.y + inset, box.y + box.height - inset];

		expect(await pointIsOnArch(left, top)).toBe(false);
		expect(await pointIsOnArch(right, top)).toBe(false);
		expect(await pointIsOnArch(box.x + box.width / 2, top)).toBe(true);
		expect(await pointIsOnArch(left, bottom)).toBe(true);
		expect(await pointIsOnArch(right, bottom)).toBe(true);
	});

	test('has grain inside it', async ({ page }) => {
		await page.goto('/');
		const arch = anArch(page);
		await arch.scrollIntoViewIfNeeded();
		const box = (await arch.boundingBox())!;

		// Below the round top the arch is full width.
		const inside = { x: box.x + 4, y: box.y + box.height * 0.6, width: box.width - 8, height: box.height * 0.35 };
		expect(await texture(page, inside)).toBeGreaterThan(1);
	});

	test("its colours change between day and night", async ({ page }) => {
		const shootArch = async (theme: 'light' | 'dark') => {
			await page.emulateMedia({ colorScheme: theme });
			await page.goto('/');
			await expectTheme(page, theme);
			const arch = anArch(page);
			await arch.scrollIntoViewIfNeeded();
			const box = (await arch.boundingBox())!;
			return page.screenshot({
				clip: { x: box.x + 4, y: box.y + box.height * 0.5, width: box.width - 8, height: box.height * 0.45 },
				animations: 'disabled'
			});
		};

		expect((await shootArch('light')).equals(await shootArch('dark'))).toBe(false);
	});
});
