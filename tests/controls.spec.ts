import { expect, test, type Locator, type Page } from '@playwright/test';
import { aboutSection as about, controlLabel, emailMe, themeToggle, tokenColour } from './site';

const deckButtons = (page: Page) => [
	about(page).getByRole('button', { name: 'Previous note' }),
	about(page).getByRole('button', { name: 'Next note' })
];

const settled = (page: Page) => expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);

const transformOf = (control: Locator) => control.evaluate((el) => getComputedStyle(el).transform);
const PRESSED = 'matrix(0.97, 0, 0, 0.97, 0, 0)';

async function pressAndHold(page: Page, control: Locator) {
	await control.scrollIntoViewIfNeeded();
	const box = (await control.boundingBox())!;
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.mouse.down();
}

test.describe('deck buttons', () => {
	test('have a border in the secondary text colour, so they read as enabled', async ({ page }) => {
		await page.goto('/');
		for (const button of deckButtons(page)) {
			const border = await button.evaluate((el) => getComputedStyle(el).borderTopColor);
			expect(border).toBe(await tokenColour(button, '--text-secondary'));
		}
	});

	test('press in slightly while held', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.goto('/');
		for (const button of deckButtons(page)) {
			expect(await transformOf(button)).toBe('none');
			await pressAndHold(page, button);
			await expect.poll(() => transformOf(button)).toBe(PRESSED);
			await page.mouse.up();
			await settled(page);
			expect(await transformOf(button)).toBe('none');
		}
	});

	test('don’t move when pressed with reduced motion', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/');
		for (const button of deckButtons(page)) {
			await pressAndHold(page, button);
			expect(await transformOf(button)).toBe('none');
			await page.mouse.up();
		}
	});
});

test.describe('the hero\'s "Email me" button', () => {
	test('is filled cream with deep-sky text, square, and at least 44 px tall', async ({ page }) => {
		await page.goto('/');
		const button = emailMe(page);
		const look = await button.evaluate((el) => {
			const style = getComputedStyle(el);
			return { background: style.backgroundColor, color: style.color, radius: style.borderTopLeftRadius, height: el.getBoundingClientRect().height };
		});
		expect(look.background).toBe(await tokenColour(button, '--on-sky'));
		expect(look.color).toBe(await tokenColour(button, '--g-deep'));
		expect(look.radius).toBe('0px');
		expect(look.height).toBeGreaterThanOrEqual(44);
	});

	test('presses in slightly while held', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.goto('/');
		const button = emailMe(page);
		expect(await transformOf(button)).toBe('none');
		await pressAndHold(page, button);
		await expect.poll(() => transformOf(button)).toBe(PRESSED);
		await page.mouse.move(0, 0);
		await page.mouse.up();
		await settled(page);
		expect(await transformOf(button)).toBe('none');
	});

	test('doesn’t move when pressed with reduced motion', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/');
		const button = emailMe(page);
		await pressAndHold(page, button);
		expect(await transformOf(button)).toBe('none');
		await page.mouse.move(0, 0);
		await page.mouse.up();
	});

	test('brightens under a fine pointer', async ({ page, isMobile }) => {
		test.skip(isMobile, 'Fine pointers only.');
		await page.goto('/');
		const button = emailMe(page);
		const rest = await hoverableStyles(button);
		await button.hover();
		await settled(page);
		expect((await hoverableStyles(button)).background).not.toBe(rest.background);
	});
});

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
	test('the theme toggle shows a faint square under a fine pointer', async ({ page, isMobile }) => {
		test.skip(isMobile, 'Fine pointers only.');
		await page.goto('/');
		const toggle = themeToggle(page);
		const rest = await hoverableStyles(toggle);
		await toggle.hover();
		await settled(page);
		expect((await hoverableStyles(toggle)).background).not.toBe(rest.background);
	});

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
