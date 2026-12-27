import { expect, test, type Page } from '@playwright/test';
import { ABOUT_CONTACT, ABOUT_INTRO, ABOUT_NOW, ABOUT_WORK, CONTACT } from '../src/site.config';
import { aboutSection as about } from './site';

const note = (page: Page, heading: string) => about(page).getByRole('article', { name: heading, exact: true });
const nextButton = (page: Page) => about(page).getByRole('button', { name: 'Next note' });
const prevButton = (page: Page) => about(page).getByRole('button', { name: 'Previous note' });
const counter = (page: Page) => about(page).getByTestId('counter');
const tabs = (page: Page) => about(page).getByRole('button', { name: /^Show note: / });
const tabButton = (page: Page, label: string) => about(page).getByRole('button', { name: `Show note: ${label}`, exact: true });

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
const HEADINGS = ['Hi, I’m Alexis.', 'Senior UI Engineer at Forté Group', 'Career', 'Tools', 'How I work', 'Drop me a line'];
const DAILY_TOOLS = ['Next.js', 'TypeScript', 'Vitest', 'Playwright', 'GitLab CI', 'Claude Code'];
const CLIENTS = ['Forté Group', 'Darwoft', 'Globant · airline', 'Globant · Sportian', 'Globant · Telecom', 'Globant · Disney / Marvel / NatGeo', 'Globant · LATAM', 'Globant · Southwest'];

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
	});

	test('the receipt lists all eight jobs and the total', async ({ page }) => {
		await page.goto('/');
		const receipt = note(page, 'Career');
		const jobs = receipt.getByRole('listitem');
		await expect(jobs).toHaveCount(CLIENTS.length);
		for (const [i, client] of CLIENTS.entries()) await expect(jobs.nth(i)).toContainText(client);
		await expect(jobs.first()).toContainText('Oct 2025 – now');
		await expect(receipt).toContainText('7+ years');
	});

	test('the tools note marks six tools as used daily, in words', async ({ page }) => {
		await page.goto('/');
		const daily = note(page, 'Tools').getByRole('listitem').filter({ hasText: 'used daily' });
		const names = await daily.evaluateAll((items) => items.map((li) => li.firstChild!.textContent!.trim()));
		expect(names).toEqual(DAILY_TOOLS);
	});

	test('the sticky note says how the author works', async ({ page }) => {
		await page.goto('/');
		const sticky = note(page, 'How I work');
		for (const line of ABOUT_WORK.lines) await expect(sticky.getByText(line)).toBeAttached();
	});

	test('the postcard has the email as a mailto link and no phone number', async ({ page }) => {
		await page.goto('/');
		const postcard = note(page, 'Drop me a line');
		for (const line of ABOUT_CONTACT.lines) await expect(postcard.getByText(line)).toBeAttached();
		await expect(postcard.getByRole('link', { name: CONTACT.email })).toHaveAttribute('href', `mailto:${CONTACT.email}`);
		await expect(postcard.locator('a[href^="tel:"]')).toHaveCount(0);
		expect(await about(page).innerText()).not.toMatch(/\+?\d[\d\s-]{7,}\d/);
	});

	test('starts with the intro note on top', async ({ page }) => {
		await page.goto('/');
		await expectOnTop(page, 1);
		await expect(counter(page)).toHaveAttribute('aria-live', 'polite');
		await expect(counter(page)).toContainText('Note 1 of 6: About me');
	});

	test('"Next note" deals through the pile and wraps around', async ({ page }) => {
		await page.goto('/');
		await about(page).scrollIntoViewIfNeeded();
		for (const position of [2, 3, 4, 5, 6, 1]) {
			await nextButton(page).click();
			await expectOnTop(page, position);
		}
		await expect(counter(page)).toContainText('Note 1 of 6: About me');
	});

	test('"Previous note" goes back, wrapping from the first note to the last', async ({ page }) => {
		await page.goto('/');
		await prevButton(page).click();
		await expectOnTop(page, 6);
		await expect(counter(page)).toContainText('Note 6 of 6: Drop me a line');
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
		const email = note(page, 'Drop me a line').getByRole('link', { name: CONTACT.email });
		await email.evaluate((link) => link.addEventListener('click', (event) => event.preventDefault()));
		await email.click();
		await page.waitForTimeout(500);
		await expectOnTop(page, 6);
	});

	test('Tab reaches the top note\'s links, then the tabs from the top of the pile down, then prev and next', async ({ page }) => {
		await page.goto('/');
		await prevButton(page).click();
		await expectOnTop(page, 6);
		await note(page, 'Drop me a line').getByRole('link', { name: CONTACT.email }).focus();
		for (const label of ['About me', 'Now', 'Career']) {
			await page.keyboard.press('Tab');
			await expect(tabButton(page, label)).toBeFocused();
		}
		await page.keyboard.press('Tab');
		await expect(prevButton(page)).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(nextButton(page)).toBeFocused();
		// The notes at depths 4 and 5 are out of sight: their tabs can't be reached.
		for (const label of ['Tools', 'How I work']) {
			await expect(tabButton(page, label)).toHaveCount(0);
			const focusable = await about(page).evaluate((section, name) => {
				const tab = [...section.querySelectorAll('button')].find((button) => button.getAttribute('aria-label') === name);
				tab?.focus();
				return !!tab && document.activeElement === tab;
			}, `Show note: ${label}`);
			expect(focusable, label).toBe(false);
		}
	});

	test('a tab pulls its note to the top, moves focus there, and next goes on from it', async ({ page }) => {
		await page.goto('/');
		const height = await sectionHeight(page);
		await tabButton(page, 'Tools').click();
		await expectOnTop(page, 4);
		await expect(counter(page)).toContainText('Note 4 of 6: Tools');
		await expect(note(page, 'Tools')).toBeFocused();
		// Pressing the tab didn't also count as a click on the pile, or note 5 would be on top.
		expect(await sectionHeight(page)).toBe(height);

		await nextButton(page).click();
		await expectOnTop(page, 5);
	});

	test('Enter on a focused tab pulls its note to the top', async ({ page }) => {
		await page.goto('/');
		await tabButton(page, 'Career').focus();
		await page.keyboard.press('Enter');
		await expectOnTop(page, 3);
		await expect(note(page, 'Career')).toBeFocused();
	});

	test('only the top note\'s links can be reached with Tab', async ({ page }) => {
		await page.goto('/');
		const email = note(page, 'Drop me a line').getByRole('link', { name: CONTACT.email });
		// The postcard comes just before the tabs and the controls in the page, so Shift+Tab from them, past
		// the three tabs, would reach its link.
		const TABS_UNDER_THE_PILE = 3;
		const tabBackFromControls = async () => {
			await prevButton(page).focus();
			for (let i = 0; i < TABS_UNDER_THE_PILE + 1; i++) await page.keyboard.press('Shift+Tab');
		};

		await tabBackFromControls();
		await expect(email).not.toBeFocused();

		await prevButton(page).click();
		await expectOnTop(page, 6);
		await tabBackFromControls();
		await expect(email).toBeFocused();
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
		const email = note(page, 'Drop me a line').getByRole('link', { name: CONTACT.email });
		await email.scrollIntoViewIfNeeded();
		const hit = await email.evaluate((link) => {
			const rect = link.getBoundingClientRect();
			return link.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2));
		});
		expect(hit).toBe(true);

		await expect(nextButton(page)).toBeHidden();
		await expect(prevButton(page)).toBeHidden();
		await expect(tabs(page)).toHaveCount(0);
		await expect(counter(page)).toBeHidden();
	});
});
