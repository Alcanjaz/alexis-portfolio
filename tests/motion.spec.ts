import { expect, test, type Page } from '@playwright/test';
import { expectTheme, PAGES, themeToggle as toggle } from './site';

const runningAnimations = (page: Page) => page.evaluate(() => document.getAnimations().length);

test('switching themes is one step: no colour trails behind the page', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
	await page.goto('/');
	// Scrolled, so the navbar is solid paper: it eases its own colours the rest of the time.
	await page.evaluate(() => scrollTo(0, 400));
	await expect(page.locator('html')).not.toHaveAttribute('data-at-top');
	await expect.poll(() => runningAnimations(page)).toBe(0);

	// Counted in the same task as the click, and again once the switch has let transitions back in.
	const running = await toggle(page).evaluate(async (button) => {
		const count = () => document.getAnimations().length;
		(button as HTMLButtonElement).click();
		const atOnce = count();
		for (let i = 0; i < 4; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
		return [atOnce, count()];
	});
	await expectTheme(page, 'dark');
	expect(running).toEqual([0, 0]);
	await expect(page.locator('html')).not.toHaveAttribute('data-theme-switching');
});

test.describe('with prefers-reduced-motion: reduce', () => {
	test.beforeEach(async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
	});

	for (const { name, path } of PAGES) {
		test(`${name}: no element has a transition or animation`, async ({ page }) => {
			await page.goto(path);

			const moving = await page.evaluate(() =>
				[...document.querySelectorAll('*')].flatMap((el) => {
					const style = getComputedStyle(el);
					const durations = `${style.transitionDuration},${style.animationDuration}`.split(',');
					const moves = style.animationName !== 'none' || durations.some((d) => parseFloat(d) > 0);
					return moves ? [el.tagName.toLowerCase()] : [];
				})
			);

			expect(moving).toEqual([]);
		});
	}

	test('pulling a note to the top with its tab is instant', async ({ page }) => {
		await page.goto('/');
		await page.getByRole('button', { name: 'Show note: Career' }).click();
		expect(await runningAnimations(page)).toBe(0);
	});
});
