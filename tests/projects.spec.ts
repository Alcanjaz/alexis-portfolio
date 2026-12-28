import { expect, test, type Locator, type Page } from '@playwright/test';
import { PROJECTS } from '../src/site.config';
import { projectsSection, scene } from './site';

const [WITH_TRAILER] = PROJECTS.filter((project) => project.trailer);
const trailerScene = (page: Page) => scene(page, WITH_TRAILER.title);
const toggle = (page: Page, action: 'Play' | 'Pause') =>
	trailerScene(page).getByRole('button', { name: `${action} the ${WITH_TRAILER.title} trailer` });

const isPlaying = (page: Page) => trailerScene(page).locator('video').evaluate((video: HTMLVideoElement) => !video.paused && video.currentTime > 0);

// Scrolls to where a scene is the one on top. A covered scene still counts as in view, so scrollIntoView
// alone wouldn't go back to it.
const scrollToScene = (page: Page, index: number) =>
	page.locator('[data-reel]').evaluate((reel, index) => {
		const scenes = [...reel.children] as HTMLElement[];
		const above = scenes.slice(0, index).reduce((sum, scene) => sum + scene.offsetHeight, 0);
		const header = document.querySelector('header')!.getBoundingClientRect().height;
		window.scrollTo(0, reel.getBoundingClientRect().top + window.scrollY + above - header);
	}, index);

// Whether the element itself is what's painted at its centre, so nothing lies over it.
const isUncovered = (control: Locator) =>
	control.evaluate((el) => {
		const { left, top, width, height } = el.getBoundingClientRect();
		const hit = document.elementFromPoint(left + width / 2, top + height / 2);
		return !!hit && el.contains(hit);
	});

test('every project has its name, its links and its credits, in order', async ({ page }) => {
	await page.goto('/');
	await expect(projectsSection(page).getByRole('heading', { level: 3 })).toHaveText(PROJECTS.map(({ title }) => title));
	for (const { title, kind, stack, links } of PROJECTS) {
		for (const { label, href } of links) {
			await expect(scene(page, title).getByRole('link', { name: `${label}: ${title}` })).toHaveAttribute('href', href);
		}
		await expect(scene(page, title).getByRole('definition').first()).toHaveText(kind);
		await expect(scene(page, title).getByText(stack.join(', '))).toBeVisible();
	}
});

test.describe('the trailer', () => {
	test('plays on its own once it can be seen, and stops when it can’t', async ({ page }) => {
		await page.goto('/');
		await expect(toggle(page, 'Play')).toBeAttached();
		expect(await isPlaying(page)).toBe(false);

		await scrollToScene(page, 0);
		await expect.poll(() => isPlaying(page)).toBe(true);
		await expect(toggle(page, 'Pause')).toBeVisible();

		// The next scene is on top of it now, or it has scrolled away.
		await scrollToScene(page, 1);
		await expect.poll(() => isPlaying(page)).toBe(false);

		await scrollToScene(page, 0);
		await expect.poll(() => isPlaying(page)).toBe(true);
	});

	test('stays paused once someone pauses it', async ({ page }) => {
		await page.goto('/');
		await scrollToScene(page, 0);
		await expect.poll(() => isPlaying(page)).toBe(true);
		await toggle(page, 'Pause').click();
		await expect(toggle(page, 'Play')).toBeVisible();

		await scrollToScene(page, 1);
		await scrollToScene(page, 0);
		// Long enough for it to have started again.
		await page.waitForTimeout(500);
		expect(await isPlaying(page)).toBe(false);
	});

	test('waits for a click with reduced motion', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/');
		await scrollToScene(page, 0);
		await page.waitForTimeout(500);
		expect(await isPlaying(page)).toBe(false);

		await toggle(page, 'Play').click();
		await expect.poll(() => isPlaying(page)).toBe(true);
	});

	test.describe('without JavaScript', () => {
		test.use({ javaScriptEnabled: false });

		test('shows its still, and no button that does nothing', async ({ page }) => {
			await page.goto('/');
			await expect(trailerScene(page).getByRole('img', { name: WITH_TRAILER.trailer!.alt })).toBeVisible();
			await expect(trailerScene(page).getByRole('button')).toHaveCount(0);
		});
	});
});

test.describe('keyboard', () => {
	test.skip(({ isMobile }) => isMobile, 'Scenes only cover each other on bigger screens.');

	test('focus is never hidden under another scene, going forward or back', async ({ page }) => {
		await page.goto('/');
		const count = await projectsSection(page).locator('a, button').count();
		await expect(toggle(page, 'Play')).toBeAttached();
		await toggle(page, 'Play').focus();

		const focused = page.locator(':focus');
		for (const key of ['Tab', 'Shift+Tab']) {
			for (let i = 1; i < count; i++) {
				await page.keyboard.press(key);
				await expect.poll(() => isUncovered(focused), `${key} ${i}: ${await focused.getAttribute('aria-label')}`).toBe(true);
			}
		}
		await expect(focused).toHaveAttribute('aria-label', new RegExp(`the ${WITH_TRAILER.title} trailer`));
	});
});

// Every size at the edges of the two layouts: a scene that sticks has to fit on the screen, because what
// doesn't fit can never be scrolled to.
test.describe('layout', () => {
	test.skip(({ isMobile }) => isMobile, 'Sets its own sizes; once is enough.');

	for (const [width, height, sticks] of [
		[1920, 1080, true],
		[1024, 720, true],
		[768, 960, true],
		[1280, 680, false],
		[440, 956, false],
		[360, 640, false],
		[740, 360, false]
	] as const) {
		test(`all of every scene can be read at ${width}×${height}`, async ({ page }) => {
			await page.setViewportSize({ width, height });
			await page.goto('/');
			await page.evaluate(() => document.fonts.ready);
			const scenes = await page.locator('[data-scene]').evaluateAll((all) =>
				all.map((el) => ({
					sticks: getComputedStyle(el).position === 'sticky',
					cutOff: el.lastElementChild!.scrollHeight - el.lastElementChild!.clientHeight,
					picture: Math.round(el.querySelector('h3')!.closest('.torn-edge')!.getBoundingClientRect().top - el.getBoundingClientRect().top)
				}))
			);
			expect(scenes).toHaveLength(PROJECTS.length);
			for (const scene of scenes) {
				expect(scene.sticks).toBe(sticks);
				expect(scene.cutOff).toBeLessThanOrEqual(0);
				// Enough of the picture to see what it is.
				expect(scene.picture).toBeGreaterThan(180);
			}
		});
	}
});
