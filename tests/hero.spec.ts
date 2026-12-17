import { expect, test, type Page } from '@playwright/test';
import { SITE } from '../src/site.config';
import { expectTheme } from './site';

/** The home hero: who the author is, plus the signature arch. */

const hero = (page: Page) => page.getByRole('region', { name: SITE.title });
const heroArch = (page: Page) => hero(page).getByTestId('arch');

test('the hero shows the site name, the role line, the bio and an arch', async ({ page }) => {
	await page.goto('/');

	await expect(hero(page).getByRole('heading', { level: 1, name: SITE.title })).toBeVisible();
	await expect(hero(page).getByText(SITE.role)).toBeVisible();
	await expect(hero(page).getByText(SITE.bio)).toBeVisible();
	await expect(heroArch(page)).toBeVisible();
});

test('the arch is hidden from assistive tech', async ({ page }) => {
	await page.goto('/');
	await expect(heroArch(page)).toBeVisible();
	// Nothing of the arch reaches the accessibility tree.
	expect(await heroArch(page).ariaSnapshot()).toBe('');
});

test('the arch has a round top and a flat bottom', async ({ page }) => {
	await page.goto('/');
	const arch = heroArch(page);
	await arch.scrollIntoViewIfNeeded();
	const box = (await arch.boundingBox())!;
	expect(box.height).toBeGreaterThan(box.width);

	// Hit testing follows the clip: outside the round top, a point lands on the paper, not the arch.
	const pointIsOnArch = (x: number, y: number) =>
		arch.evaluate((el, [px, py]) => el.contains(document.elementFromPoint(px, py)), [x, y]);
	const inset = 3;
	const [left, right, top, bottom] = [box.x + inset, box.x + box.width - inset, box.y + inset, box.y + box.height - inset];

	expect(await pointIsOnArch(left, top)).toBe(false);
	expect(await pointIsOnArch(right, top)).toBe(false);
	expect(await pointIsOnArch(box.x + box.width / 2, top)).toBe(true);
	expect(await pointIsOnArch(left, bottom)).toBe(true);
	expect(await pointIsOnArch(right, bottom)).toBe(true);
});

/** Average brightness jump between neighbouring pixels: ~0 on flat paper or a smooth gradient, clearly higher with grain. */
async function texture(page: Page, png: Awaited<ReturnType<Page['screenshot']>>): Promise<number> {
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

test('grain shows inside the arch and not on the paper beside it', async ({ page }) => {
	await page.goto('/');
	await page.evaluate(() => document.fonts.ready);
	const arch = heroArch(page);
	await arch.scrollIntoViewIfNeeded();
	const archBox = (await arch.boundingBox())!;
	const heroBox = (await hero(page).boundingBox())!;

	// The lower part of the arch is full width (below the round top), and the paper to its
	// left at that height is empty on both layouts.
	const y = archBox.y + archBox.height * 0.8;
	const height = archBox.height * 0.15;
	const inside = await page.screenshot({ clip: { x: archBox.x + 8, y, width: archBox.width - 16, height } });
	const paper = await page.screenshot({ clip: { x: heroBox.x, y, width: archBox.x - heroBox.x - 8, height } });

	expect(await texture(page, paper)).toBeLessThan(0.1);
	expect(await texture(page, inside)).toBeGreaterThan(1);
});

test("the arch's colours change between day and night", async ({ page }) => {
	// Only the middle of the arch: the paper at its corners changes with the theme on its own.
	const screenshotArchMiddle = async (theme: 'light' | 'dark') => {
		await page.emulateMedia({ colorScheme: theme });
		await page.goto('/');
		await expectTheme(page, theme);
		const arch = heroArch(page);
		await arch.scrollIntoViewIfNeeded();
		const box = (await arch.boundingBox())!;
		return page.screenshot({
			clip: { x: box.x + box.width * 0.25, y: box.y + box.height * 0.5, width: box.width * 0.5, height: box.height * 0.4 },
			animations: 'disabled'
		});
	};

	const day = await screenshotArchMiddle('light');
	const night = await screenshotArchMiddle('dark');
	expect(day.equals(night)).toBe(false);
});

test('desktop: name and arch sit side by side, the arch on the narrower side', async ({ page, isMobile }) => {
	test.skip(isMobile, 'the split only exists on wide screens');
	await page.goto('/');

	const name = (await hero(page).getByRole('heading', { level: 1 }).boundingBox())!;
	const arch = (await heroArch(page).boundingBox())!;
	const region = (await hero(page).boundingBox())!;

	expect(arch.x).toBeGreaterThanOrEqual(name.x + name.width);
	expect(arch.y).toBeLessThan(name.y + name.height);
	expect(arch.width).toBeLessThan(region.width * 0.5);
});

test('mobile: name and arch stack', async ({ page, isMobile }) => {
	test.skip(!isMobile, 'stacking is the phone layout');
	await page.goto('/');

	const text = (await hero(page).getByText(SITE.bio).boundingBox())!;
	const name = (await hero(page).getByRole('heading', { level: 1 }).boundingBox())!;
	const arch = (await heroArch(page).boundingBox())!;

	const below = arch.y >= text.y + text.height;
	const above = arch.y + arch.height <= name.y;
	expect(below || above).toBe(true);
});
