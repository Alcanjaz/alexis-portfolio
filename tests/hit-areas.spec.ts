import { expect, test, type Locator, type Page } from '@playwright/test';
import { aboutSection as about } from './site';

// Every control on the home page must be easy to hit with a finger: a 44×44 px box centred on it
// lands on the control, whatever its visible size. Inline links in running prose are exempt.
const MIN_TARGET = 44;

// Controls a visitor can reach right now: links and buttons that are painted and not tucked under the
// pile (notes underneath take their controls out of Tab order).
const reachableControls = (scope: Page | Locator) =>
	scope.locator(':is(a[href], button):not([tabindex="-1"], .prose a)').filter({ visible: true });

// The corners of the box that don't land on the control (or something inside it).
async function missedCorners(control: Locator): Promise<string[]> {
	return control.evaluate((el, size) => {
		el.scrollIntoView({ block: 'center', inline: 'center' });
		const box = el.getBoundingClientRect();
		const [cx, cy] = [box.left + box.width / 2, box.top + box.height / 2];
		// Just inside the box's edge: a point exactly on its far edge belongs to the next pixel.
		const reach = size / 2 - 0.5;
		const corners = { 'top left': [-1, -1], 'top right': [1, -1], 'bottom left': [-1, 1], 'bottom right': [1, 1] };
		return Object.entries(corners).flatMap(([name, [dx, dy]]) => {
			const hit = document.elementFromPoint(cx + dx * reach, cy + dy * reach);
			return hit && el.contains(hit) ? [] : [name];
		});
	}, MIN_TARGET);
}

const labelOf = (control: Locator) =>
	control.evaluate((el) => `${el.tagName.toLowerCase()} "${el.getAttribute('aria-label') || el.textContent!.trim().slice(0, 30)}"`);

async function expectBigEnough(controls: Locator) {
	const misses: string[] = [];
	for (const control of await controls.all()) {
		const missed = await missedCorners(control);
		if (missed.length) misses.push(`${await labelOf(control)}: ${missed.join(', ')}`);
	}
	expect(misses).toEqual([]);
}

test.describe('hit areas on the home page', () => {
	test.beforeEach(async ({ page }) => {
		// Instant shuffles, so the pile is at rest as soon as a button is pressed.
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/');
	});

	test('every visible link and button is at least 44×44 px to a finger', async ({ page }) => {
		const controls = reachableControls(page);
		expect(await controls.count()).toBeGreaterThan(0);
		await expectBigEnough(controls);
	});

	test('so is every link and button on each note once it is on top', async ({ page }) => {
		const next = about(page).getByRole('button', { name: 'Next note' });
		const notes = await about(page).getByRole('article').count();
		for (let i = 0; i < notes; i++) {
			await expectBigEnough(reachableControls(about(page).getByRole('article')));
			await next.click();
		}
	});
});
