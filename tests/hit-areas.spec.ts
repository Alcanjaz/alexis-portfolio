import { expect, test, type Locator, type Page } from '@playwright/test';
import { aboutSection as about, controlLabel } from './site';

// Every control on the home page must be easy to hit with a finger: a 44×44 px box centred on it
// lands on the control, whatever its visible size. Inline links in running prose are exempt.
const MIN_TARGET = 44;

// Controls a visitor can reach right now: links and buttons that are painted and not tucked under the
// pile (notes underneath take their controls out of Tab order).
const reachableControls = (scope: Page | Locator) =>
	scope.locator(':is(a[href], button):not([tabindex="-1"], .prose a)').filter({ visible: true });

// Where a tap meant for the control misses it: the corners of the 44×44 px box centred on it, and a
// grid of points across its own visible box (a neighbour's hit area must never cover the control).
async function missedPoints(control: Locator): Promise<string[]> {
	return control.evaluate((el, size) => {
		// Centred, a button in a project scene that sticks would already be under the next one.
		const scene = el.closest('[data-scene]');
		const sticks = !!scene && getComputedStyle(scene).position === 'sticky';
		el.scrollIntoView({ block: sticks ? 'nearest' : 'center', inline: 'center' });
		const box = el.getBoundingClientRect();
		const [cx, cy] = [box.left + box.width / 2, box.top + box.height / 2];
		// Just inside each edge: a point exactly on a far edge belongs to the next pixel.
		const reach = size / 2 - 0.5;
		const points: [string, number, number][] = [
			['top left', cx - reach, cy - reach],
			['top right', cx + reach, cy - reach],
			['bottom left', cx - reach, cy + reach],
			['bottom right', cx + reach, cy + reach]
		];
		for (const fx of [0, 0.5, 1]) {
			for (const fy of [0, 0.5, 1]) {
				const [x, y] = [box.left + 1 + fx * (box.width - 2), box.top + 1 + fy * (box.height - 2)];
				points.push([`own box at ${Math.round(fx * 100)}%, ${Math.round(fy * 100)}%`, x, y]);
			}
		}
		return points.flatMap(([name, x, y]) => {
			const hit = document.elementFromPoint(x, y);
			return hit && el.contains(hit) ? [] : [name];
		});
	}, MIN_TARGET);
}

async function expectBigEnough(controls: Locator) {
	const misses: string[] = [];
	for (const control of await controls.all()) {
		const missed = await missedPoints(control);
		if (missed.length) misses.push(`${await controlLabel(control)}: ${missed.join(', ')}`);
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
		// The hero's actions and the header's GitHub link are among them.
		for (const control of [
			page.getByRole('link', { name: 'Email me' }),
			page.getByRole('button', { name: 'Copy email' }),
			page.getByRole('link', { name: 'Download résumé (PDF)' }),
			page.getByRole('banner').getByRole('link', { name: 'GitHub' })
		]) {
			await expect(controls.and(control)).toHaveCount(1);
		}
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

// The narrowest phones in use (a folded Galaxy Fold): the footer line wraps, the email on a row of its
// own, right above the GitHub link.
test.describe('hit areas on a narrow phone, where the footer line wraps', () => {
	test.use({ viewport: { width: 280, height: 640 } });

	test('wrapped footer links still each get their own 44×44 px', async ({ page }) => {
		await page.goto('/');
		const links = page.getByRole('contentinfo').getByRole('link');
		const tops = await links.evaluateAll((all) => all.map((link) => link.getBoundingClientRect().top));
		// Otherwise this test proves nothing: the links must sit on more than one row.
		expect(new Set(tops.map(Math.round)).size).toBeGreaterThan(1);
		await expectBigEnough(links);
	});

	test('every visible link and button is at least 44×44 px to a finger', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/');
		await expectBigEnough(reachableControls(page));
	});
});
