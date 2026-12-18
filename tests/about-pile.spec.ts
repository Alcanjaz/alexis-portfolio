import { expect, test, type Page } from '@playwright/test';
import { ABOUT_CONTACT, ABOUT_INTRO, ABOUT_NOW, ABOUT_WORK, CONTACT } from '../src/site.config';
import { aboutSection as about } from './site';

const note = (page: Page, heading: string) => about(page).getByRole('article', { name: heading, exact: true });
const nextButton = (page: Page) => about(page).getByRole('button', { name: 'Siguiente nota' });
const prevButton = (page: Page) => about(page).getByRole('button', { name: 'Nota anterior' });
const counter = (page: Page) => about(page).getByTestId('counter');

// The note a visitor sees on top: whatever is painted near the top of the pile, where every note
// starts reading once it's on top (notes keep their own size, so the middle may be past a short one).
const topNote = (page: Page): Promise<string> =>
	about(page)
		.getByRole('article')
		.first()
		.evaluate((first) => {
			const pile = first.parentElement!.getBoundingClientRect();
			window.scrollBy(0, pile.top + 120 - window.innerHeight / 2);
			const article = document.elementFromPoint(pile.left + pile.width / 2, window.innerHeight / 2)?.closest('article');
			return article ? document.getElementById(article.getAttribute('aria-labelledby')!)!.textContent!.trim() : '';
		});

const shuffling = (page: Page) => about(page).evaluate((section) => section.getAnimations({ subtree: true }).length);

// The note on top once the pile has come to rest.
async function expectOnTop(page: Page, position: number) {
	await expect.poll(() => shuffling(page)).toBe(0);
	await expect.poll(() => topNote(page)).toBe(HEADINGS[position - 1]);
	await expect(counter(page)).toContainText(`${position} / 6`);
}

const sectionHeight = async (page: Page) => (await about(page).boundingBox())!.height;

// Content order, from the spec.
const HEADINGS = ['Hola, soy Alexis.', 'Sr. UI Engineer en Forté Group', 'Recorrido', 'Herramientas', 'Cómo trabajo', 'Hablemos'];
const EDGE_LABELS = ['Sobre mí', 'Ahora', 'Recorrido', 'Herramientas', 'Cómo trabajo', 'Hablemos'];
const DAILY_TOOLS = ['Next.js', 'TypeScript', 'Vitest', 'Playwright', 'GitLab CI', 'Claude Code'];
const CLIENTS = ['Forté Group', 'Darwoft', 'Globant · aerolínea', 'Globant · Sportian', 'Globant · Telecom', 'Globant · Disney / Marvel / NatGeo', 'Globant · LATAM', 'Globant · Southwest'];

test.describe('the pile of notes', () => {
	test('holds six notes in content order, each named by its heading', async ({ page }) => {
		await page.goto('/');
		const names = await about(page)
			.getByRole('article')
			.evaluateAll((articles) => articles.map((a) => document.getElementById(a.getAttribute('aria-labelledby')!)!.textContent!.trim()));
		expect(names).toEqual(HEADINGS);
	});

	test('the index card has the current role', async ({ page }) => {
		await page.goto('/');
		const card = note(page, ABOUT_NOW.heading);
		await expect(card.getByText(ABOUT_NOW.label)).toBeAttached();
		for (const item of ABOUT_NOW.items) await expect(card.getByRole('listitem').filter({ hasText: item })).toHaveCount(1);
		await expect(card.getByText(ABOUT_NOW.footer)).toBeAttached();
	});

	test('the receipt lists all eight jobs and the total', async ({ page }) => {
		await page.goto('/');
		const receipt = note(page, 'Recorrido');
		const jobs = receipt.getByRole('listitem');
		await expect(jobs).toHaveCount(CLIENTS.length);
		for (const [i, client] of CLIENTS.entries()) await expect(jobs.nth(i)).toContainText(client);
		await expect(jobs.first()).toContainText('oct 2025 — hoy');
		await expect(receipt).toContainText('7+ años');
	});

	test('the tools note marks six tools as used daily, in words', async ({ page }) => {
		await page.goto('/');
		const daily = note(page, 'Herramientas').getByRole('listitem').filter({ hasText: 'de uso diario' });
		const names = await daily.evaluateAll((items) => items.map((li) => li.firstChild!.textContent!.trim()));
		expect(names).toEqual(DAILY_TOOLS);
	});

	test('the sticky note says how the author works', async ({ page }) => {
		await page.goto('/');
		const sticky = note(page, 'Cómo trabajo');
		for (const line of ABOUT_WORK.lines) await expect(sticky.getByText(line)).toBeAttached();
	});

	test('the postcard has the email as a mailto link and no phone number', async ({ page }) => {
		await page.goto('/');
		const postcard = note(page, 'Hablemos');
		for (const line of ABOUT_CONTACT.lines) await expect(postcard.getByText(line)).toBeAttached();
		await expect(postcard.getByRole('link', { name: CONTACT.email })).toHaveAttribute('href', `mailto:${CONTACT.email}`);
		await expect(postcard.locator('a[href^="tel:"]')).toHaveCount(0);
		expect(await about(page).innerText()).not.toMatch(/\+?\d[\d\s-]{7,}\d/);
	});

	test('starts with the intro note on top', async ({ page }) => {
		await page.goto('/');
		await expectOnTop(page, 1);
		await expect(counter(page)).toHaveAttribute('aria-live', 'polite');
		await expect(counter(page)).toContainText('Nota 1 de 6: Sobre mí');
	});

	test('"Siguiente nota" deals through the pile and wraps around', async ({ page }) => {
		await page.goto('/');
		await about(page).scrollIntoViewIfNeeded();
		for (const position of [2, 3, 4, 5, 6, 1]) {
			await nextButton(page).click();
			await expectOnTop(page, position);
		}
		await expect(counter(page)).toContainText('Nota 1 de 6: Sobre mí');
	});

	test('"Nota anterior" goes back, wrapping from the first note to the last', async ({ page }) => {
		await page.goto('/');
		await prevButton(page).click();
		await expectOnTop(page, 6);
		await expect(counter(page)).toContainText('Nota 6 de 6: Hablemos');
		await prevButton(page).click();
		await expectOnTop(page, 5);
	});

	test('the arrow keys shuffle while focus is in the deck', async ({ page }) => {
		await page.goto('/');
		await nextButton(page).focus();
		await page.keyboard.press('ArrowRight');
		await expectOnTop(page, 2);
		await page.keyboard.press('ArrowLeft');
		await expectOnTop(page, 1);
		await page.keyboard.press('ArrowLeft');
		await expectOnTop(page, 6);
	});

	test('clicking the top note shuffles, but clicking a link on it does not', async ({ page }) => {
		await page.goto('/');
		await note(page, HEADINGS[0]).getByText(ABOUT_INTRO.quote).click();
		await expectOnTop(page, 2);

		await prevButton(page).click();
		await prevButton(page).click();
		await expectOnTop(page, 6);
		const email = note(page, 'Hablemos').getByRole('link', { name: CONTACT.email });
		await email.evaluate((link) => link.addEventListener('click', (event) => event.preventDefault()));
		await email.click();
		await page.waitForTimeout(500);
		await expectOnTop(page, 6);
	});

	test('the section keeps its height through every shuffle', async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => document.fonts.ready);
		const height = await sectionHeight(page);
		for (const position of [2, 3, 4, 5, 6]) {
			await nextButton(page).click();
			await expectOnTop(page, position);
			expect(await sectionHeight(page)).toBe(height);
		}
	});

	test('the notes underneath show their edge labels, three at most', async ({ page }) => {
		await page.goto('/');
		await about(page).scrollIntoViewIfNeeded();
		for (const position of [1, 2, 3, 4, 5, 6]) {
			if (position > 1) await nextButton(page).click();
			await expectOnTop(page, position);
			// Edge labels are decoration (the headings say the same), so they're hidden from assistive tech.
			const shown = await about(page).evaluate((section) => {
				const tabs = [...section.querySelectorAll('[data-note-tab]')];
				return tabs.flatMap((tab) => {
					tab.scrollIntoView({ block: 'center' });
					const rect = tab.getBoundingClientRect();
					const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
					return hit === tab || tab.contains(hit) ? [tab.textContent!.trim()] : [];
				});
			});
			const under = [1, 2, 3].map((depth) => EDGE_LABELS[(position - 1 + depth) % 6]);
			expect(shown.sort(), `note ${position} on top`).toEqual(under.sort());
		}
	});

	test('only the top note\'s links can be reached with Tab', async ({ page }) => {
		await page.goto('/');
		const email = note(page, 'Hablemos').getByRole('link', { name: CONTACT.email });
		// The postcard comes just before the controls in the page, so Shift+Tab from them would reach its link.
		const tabBackFromControls = async () => {
			await prevButton(page).focus();
			await page.keyboard.press('Shift+Tab');
		};

		await tabBackFromControls();
		await expect(email).not.toBeFocused();

		await prevButton(page).click();
		await expectOnTop(page, 6);
		await tabBackFromControls();
		await expect(email).toBeFocused();
	});

	test('each paper keeps its own shape: a square sticky note and a landscape postcard', async ({ page }) => {
		await page.goto('/');
		const size = async (heading: string) => {
			const { width, height } = (await note(page, heading).evaluate((el: HTMLElement) => ({ width: el.offsetWidth, height: el.offsetHeight })));
			return { width, height };
		};
		const sticky = await size('Cómo trabajo');
		expect(sticky.height / sticky.width).toBeGreaterThan(0.85);
		expect(sticky.height / sticky.width).toBeLessThan(1.2);
		const postcard = await size('Hablemos');
		expect(postcard.width).toBeGreaterThan(postcard.height);
	});

	test('on a desktop screen the whole pile and its controls fit below the navbar', async ({ page, isMobile }) => {
		test.skip(isMobile, 'a phone scrolls through the taller notes');
		await page.goto('/');
		await page.evaluate(() => document.fonts.ready);
		const room = page.viewportSize()!.height - (await page.getByRole('banner').boundingBox())!.height;
		const span = await about(page).evaluate((section) => {
			const notes = [...section.querySelectorAll('article')].map((note) => note.getBoundingClientRect());
			const print = section.querySelector('[data-testid="print"]')!.getBoundingClientRect();
			const controls = section.querySelector('button')!.getBoundingClientRect();
			return controls.bottom - Math.min(print.top, ...notes.map((note) => note.top));
		});
		// With some breathing room above and below.
		expect(span).toBeLessThanOrEqual(room - 48);
	});

	test('the navbar stays above the notes when they scroll under it', async ({ page }) => {
		await page.goto('/');
		const header = (await page.getByRole('banner').boundingBox())!;
		// Scroll so the top of the pile sits right under the middle of the navbar.
		await about(page).evaluate((section, headerMiddle) => {
			const top = section.querySelector('article')!.getBoundingClientRect().top;
			window.scrollBy(0, top + 60 - headerMiddle);
		}, header.y + header.height / 2);
		const inBanner = await page.evaluate(
			({ x, y }) => !!document.elementFromPoint(x, y)?.closest('header'),
			{ x: header.x + header.width / 2, y: header.y + header.height / 2 }
		);
		expect(inBanner).toBe(true);
	});

	test('a shuffle takes about a third of a second', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.goto('/');
		await nextButton(page).click();
		const durations = await about(page).evaluate((section) =>
			section.getAnimations({ subtree: true }).map((animation) => Number(animation.effect!.getComputedTiming().duration))
		);
		expect(durations.length).toBeGreaterThan(0);
		for (const duration of durations) {
			expect(duration).toBeGreaterThanOrEqual(300);
			expect(duration).toBeLessThanOrEqual(400);
		}
		await expectOnTop(page, 2);
	});

	test('fast clicks all count and leave every note at rest', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.goto('/');
		await about(page).scrollIntoViewIfNeeded();
		for (let i = 0; i < 5; i++) await nextButton(page).click({ delay: 0 });
		await expectOnTop(page, 6);
		const inlineTransforms = await about(page)
			.getByRole('article')
			.evaluateAll((articles) => articles.map((a) => (a as HTMLElement).style.transform).filter(Boolean));
		expect(inlineTransforms).toEqual([]);
	});

	test('with reduced motion, the notes reorder instantly', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/');
		await nextButton(page).click();
		expect(await shuffling(page)).toBe(0);
		await expectOnTop(page, 2);
	});

	test.describe('on a touch screen', () => {
		test.skip(({ isMobile }) => !isMobile, 'touch only');

		// A real touch gesture, through the browser's input pipeline (so it can scroll the page).
		async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
			const cdp = await page.context().newCDPSession(page);
			const steps = 8;
			await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
			for (let i = 1; i <= steps; i++) {
				const point = { x: from.x + ((to.x - from.x) * i) / steps, y: from.y + ((to.y - from.y) * i) / steps };
				await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] });
			}
			await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		}

		async function pileCentre(page: Page) {
			await topNote(page);
			const { width, height } = page.viewportSize()!;
			return { x: width / 2, y: height / 2 };
		}

		test('a sideways swipe shuffles', async ({ page }) => {
			await page.goto('/');
			const centre = await pileCentre(page);
			await drag(page, { x: centre.x - 80, y: centre.y }, { x: centre.x + 80, y: centre.y + 10 });
			await expectOnTop(page, 2);
		});

		test('a vertical drag scrolls the page instead', async ({ page }) => {
			await page.goto('/');
			const centre = await pileCentre(page);
			const scrolled = await page.evaluate(() => window.scrollY);
			await drag(page, { x: centre.x, y: centre.y + 150 }, { x: centre.x + 10, y: centre.y - 150 });
			await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scrolled + 100);
			await page.waitForTimeout(400);
			await expect(counter(page)).toContainText('1 / 6');
		});
	});
});

test.describe('the pile without JavaScript', () => {
	test.use({ javaScriptEnabled: false });

	test('lays the notes out one after another and hides the controls', async ({ page }) => {
		await page.goto('/');
		const boxes = await about(page)
			.getByRole('article')
			.evaluateAll((articles) => articles.map((a) => a.getBoundingClientRect()).map(({ top, bottom }) => ({ top, bottom })));
		expect(boxes).toHaveLength(6);
		for (let i = 1; i < boxes.length; i++) expect(boxes[i].top).toBeGreaterThan(boxes[i - 1].bottom);
		for (const heading of HEADINGS) await expect(note(page, heading)).toBeVisible();

		// The postcard's email works: nothing (like a pile pose) leaves it untouchable.
		const email = note(page, 'Hablemos').getByRole('link', { name: CONTACT.email });
		await email.scrollIntoViewIfNeeded();
		const hit = await email.evaluate((link) => {
			const rect = link.getBoundingClientRect();
			return link.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2));
		});
		expect(hit).toBe(true);

		await expect(nextButton(page)).toBeHidden();
		await expect(prevButton(page)).toBeHidden();
		await expect(counter(page)).toBeHidden();
	});
});
