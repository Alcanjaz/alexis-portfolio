import { expect, test, type Locator, type Page } from '@playwright/test';
import { aboutSection as about, controlLabel, themeToggle } from './site';

const deckButtons = (page: Page) => [
	about(page).getByRole('button', { name: 'Previous note' }),
	about(page).getByRole('button', { name: 'Next note' })
];

const settled = (page: Page) => expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);

// The computed styles a hover could change on a control.
const hoverableStyles = (control: Locator) =>
	control.evaluate((el) => {
		const style = getComputedStyle(el);
		const after = getComputedStyle(el, '::after');
		return {
			color: style.color,
			background: style.backgroundColor,
			border: style.borderColor,
			decoration: `${style.textDecorationLine} ${style.textDecorationColor} ${style.textDecorationThickness}`,
			transform: style.transform,
			filter: style.filter,
			shadow: style.boxShadow,
			opacity: style.opacity,
			afterBackground: after.backgroundColor
		};
	});

test.describe('hover states', () => {
	test('nothing stays highlighted after a tap on a touch screen', async ({ page, isMobile }) => {
		test.skip(!isMobile, 'Touch only.');
		await page.goto('/');
		const controls = page.locator('a[href]:not([tabindex="-1"]), button:not([tabindex="-1"])').filter({ visible: true });

		const stuck: string[] = [];
		for (const control of await controls.all()) {
			await control.scrollIntoViewIfNeeded();
			const rest = await hoverableStyles(control);
			// A tap on a touch screen also moves the (emulated) mouse there, which is what sets :hover.
			await control.hover();
			await settled(page);
			if (JSON.stringify(await hoverableStyles(control)) !== JSON.stringify(rest)) stuck.push(await controlLabel(control));
		}
		expect(stuck).toEqual([]);

		// The deck buttons can be tapped for real: they only shuffle the pile.
		for (const button of deckButtons(page)) {
			const rest = await hoverableStyles(button);
			await button.tap();
			await settled(page);
			expect(await hoverableStyles(button)).toEqual(rest);
		}

		// So can the theme toggle, twice, to end in the theme it started in. Taps scroll the page up, and the
		// header's colour depends on whether the page is at its top (it sits over the sky there), so start at
		// the top: the page can't scroll further and the colour can't change under the comparison.
		await page.evaluate(() => window.scrollTo(0, 0));
		await expect(page.locator('html')).toHaveAttribute('data-at-top', '');
		await settled(page);
		const toggle = themeToggle(page);
		const rest = await hoverableStyles(toggle);
		await toggle.tap();
		await toggle.tap();
		await settled(page);
		expect(await hoverableStyles(toggle)).toEqual(rest);
	});
});
