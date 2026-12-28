import { expect, test, type Page } from '@playwright/test';
import { SITE } from '../src/site.config';
import { hero, skipWithoutBlog } from './site';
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

	test('the line plays once: it ends on the last word and no word changes after that', async ({ page }) => {
		await page.clock.install();
		await page.goto('/');
		const line = hero(page).locator('[data-rotator]');
		const active = line.locator('[data-word][data-active]');
		await expect(active).toHaveText(SITE.words[0]);

		const before = (await line.boundingBox())!;
		// Every hold plus every dissolve, with room to spare.
		await page.clock.runFor(30_000);
		await expect(active).toHaveText(SITE.words.at(-1)!);
		await expect(line.locator('[data-word][data-leaving]')).toHaveCount(0);
		const after = (await line.boundingBox())!;
		expect(after.height).toBe(before.height);

		await page.clock.runFor(60_000);
		await expect(active).toHaveText(SITE.words.at(-1)!);
		// Nothing is left running: no pending word change and no filter on the words.
		expect(await line.locator('[data-word]').evaluateAll((words) => words.map((w) => (w as HTMLElement).style.filter))).toEqual(
			SITE.words.map(() => '')
		);
	});

	test('with reduced motion the line shows the last word from the start and never changes', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/');
		const shown = hero(page).locator('[data-word]:visible');
		await expect(shown).toHaveCount(1);
		await expect(shown).toHaveText(SITE.words.at(-1)!);
		await page.waitForTimeout(4000);
		await expect(shown).toHaveText(SITE.words.at(-1)!);
	});

	test('the sky is hidden from assistive tech', async ({ page }) => {
		await page.goto('/');
		await expect(heroSky(page)).toBeVisible();
		expect(await heroSky(page).ariaSnapshot()).toBe('');
	});
});

test.describe('arch', () => {
	skipWithoutBlog();

	test('is hidden from assistive tech', async ({ page }) => {
		await page.goto('/');
		await expect(anArch(page)).toBeVisible();
		expect(await anArch(page).ariaSnapshot()).toBe('');
	});
});
