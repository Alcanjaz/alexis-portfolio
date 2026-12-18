import { expect, test, type Page } from '@playwright/test';
import { SITE } from '../src/site.config';
import { aboutSection, expectTheme, navbar, skipWithoutBlog, texture } from './site';

const hero = (page: Page) => page.getByRole('region', { name: SITE.headline });
const heroSky = (page: Page) => hero(page).getByTestId('sky');
const anArch = (page: Page) => page.getByRole('main').getByTestId('arch').first();

test.describe('hero', () => {
	test('shows the role, the headline and the rotating line over the sky', async ({ page }) => {
		await page.goto('/');

		await expect(hero(page).getByRole('heading', { level: 1, name: SITE.headline })).toBeVisible();
		await expect(hero(page).getByText(SITE.role)).toBeVisible();
		await expect(hero(page).locator('[data-rotator]')).toBeVisible();
		await expect(heroSky(page)).toBeVisible();

		const sky = (await heroSky(page).boundingBox())!;
		const name = (await hero(page).getByRole('heading', { level: 1 }).boundingBox())!;
		expect(name.y).toBeGreaterThan(sky.y);
		expect(name.y + name.height).toBeLessThan(sky.y + sky.height);
	});

	test('the rotating line reads as one sentence and keeps its size while the words change', async ({ page }) => {
		await page.goto('/');
		const sentence = `${SITE.lead} ${SITE.words.slice(0, -1).join(', ')} and ${SITE.words.at(-1)}.`;
		const line = hero(page).locator('[data-rotator]');
		expect(await line.ariaSnapshot()).toContain(sentence);
		for (const word of SITE.words) expect(await line.ariaSnapshot()).not.toContain(`- text: ${word}`);

		const active = line.locator('[data-word][data-active]');
		await expect(active).toHaveText(SITE.words[0]);
		const before = (await line.boundingBox())!;
		await expect(active).toHaveText(SITE.words[1], { timeout: 6000 });
		const after = (await line.boundingBox())!;
		expect(after.width).toBe(before.width);
		expect(after.height).toBe(before.height);
	});

	test('with reduced motion the first word stays put', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/');
		const active = hero(page).locator('[data-word][data-active]');
		await expect(active).toHaveText(SITE.words[0]);
		await page.waitForTimeout(4000);
		await expect(active).toHaveText(SITE.words[0]);
	});

	test('the sky spans the full width of the page', async ({ page }) => {
		await page.goto('/');
		const sky = (await heroSky(page).boundingBox())!;
		const pageWidth = await page.evaluate(() => document.documentElement.clientWidth);

		expect(sky.x).toBe(0);
		expect(sky.width).toBe(pageWidth);
	});

	test('the sky fills most of the first screen, with the text vertically centred on it', async ({ page }) => {
		await page.goto('/');
		const sky = (await heroSky(page).boundingBox())!;
		const viewportHeight = page.viewportSize()!.height;
		expect(Math.abs(sky.y)).toBeLessThanOrEqual(1);
		expect(sky.height).toBeLessThan(viewportHeight);
		expect(sky.height).toBeGreaterThan(viewportHeight * 0.75);

		const header = (await navbar(page).boundingBox())!;
		const name = (await hero(page).getByRole('heading', { level: 1 }).boundingBox())!;
		const line = (await hero(page).locator('[data-rotator]').boundingBox())!;
		const visibleSkyTop = header.y + header.height;
		const textMiddle = (name.y + line.y + line.height) / 2;
		const skyMiddle = (visibleSkyTop + sky.y + sky.height) / 2;
		expect(Math.abs(textMiddle - skyMiddle)).toBeLessThan(viewportHeight * 0.12);
	});

	test('the top note of the pile peeks into the first screen, resting over the horizon', async ({ page }) => {
		await page.goto('/');
		const sky = (await heroSky(page).boundingBox())!;
		const viewportHeight = page.viewportSize()!.height;
		const topNote = aboutSection(page).getByRole('article').first();
		const note = (await topNote.boundingBox())!;
		expect(note.y).toBeLessThan(sky.y + sky.height);
		expect(note.y).toBeGreaterThan(sky.y + sky.height - 80);
		expect(note.y).toBeLessThan(viewportHeight - 60);
		// Painted over the sky, not under it.
		const onTop = await topNote.evaluate((el, y) => el.contains(document.elementFromPoint(el.getBoundingClientRect().left + 40, y)), note.y + 12);
		expect(onTop).toBe(true);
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
			return page.screenshot({
				clip: { x: box.x, y: box.y + box.height * 0.8, width: box.width, height: box.height * 0.15 },
				animations: 'disabled'
			});
		};

		expect((await shootSky('light')).equals(await shootSky('dark'))).toBe(false);
	});

	test('grain shows on the sky and not on the paper below it', async ({ page }) => {
		skipWithoutBlog();
		await page.goto('/');
		await page.evaluate(() => document.fonts.ready);
		const sky = (await heroSky(page).boundingBox())!;
		const heading = (await page.getByRole('heading', { name: 'Latest posts' }).boundingBox())!;

		const lowerSky = { x: sky.x, y: sky.y + sky.height * 0.85, width: sky.width, height: sky.height * 0.1 };
		const paper = { x: sky.x, y: sky.y + sky.height + 4, width: sky.width, height: heading.y - (sky.y + sky.height) - 8 };

		expect(paper.height).toBeGreaterThan(4);
		expect(await texture(page, paper)).toBeLessThan(0.1);
		expect(await texture(page, lowerSky)).toBeGreaterThan(1);
	});
});

test.describe('arch', () => {
	skipWithoutBlog();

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

		// Hit testing follows the clip. The post's link is stretched over the arch, so check every layer at the point.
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
