import { expect, test, type Page } from '@playwright/test';
import { CONTACT, SITE, SOCIAL_LINKS } from '../src/site.config';
import { navbar, PAGES } from './site';

/**
 * One footer, two variants: home ends with a big "sign-off" (a Trocchi line, the email, social
 * links and a large arch cropped by the page edge); every other page ends with a one-line strip.
 */

const footer = (page: Page) => page.getByRole('contentinfo');
const EMAIL_HREF = `mailto:${CONTACT.email}`;
const COPYRIGHT = `© ${new Date().getFullYear()}`;

async function expectContactLinks(page: Page) {
	await expect(footer(page).getByRole('link', { name: CONTACT.email })).toHaveAttribute('href', EMAIL_HREF);
	for (const { label, href } of SOCIAL_LINKS) {
		await expect(footer(page).getByRole('link', { name: label, exact: true })).toHaveAttribute('href', href);
	}
}

test.describe('sign-off footer on home', () => {
	test('has the closing line, the email and the social links from the site config', async ({ page }) => {
		await page.goto('/');
		await expect(footer(page).getByRole('heading', { name: CONTACT.signOff })).toBeVisible();
		await expectContactLinks(page);
	});

	test('has a large arch cropped by the page edge, without sideways scrolling', async ({ page }) => {
		await page.goto('/');
		const arch = footer(page).getByTestId('arch');
		await arch.scrollIntoViewIfNeeded();
		await expect(arch).toBeVisible();
		expect(await arch.ariaSnapshot()).toBe('');

		const box = (await arch.boundingBox())!;
		const pageWidth = await page.evaluate(() => document.documentElement.clientWidth);
		const footerBox = (await footer(page).boundingBox())!;

		// Large: a real presence, not a thumbnail.
		expect(box.width).toBeGreaterThan(Math.min(pageWidth * 0.4, 280));
		// Cropped: part of the arch runs past the right edge of the page or the bottom of the footer.
		const croppedRight = box.x + box.width > pageWidth;
		const croppedBottom = box.y + box.height > footerBox.y + footerBox.height;
		expect(croppedRight || croppedBottom).toBe(true);
		// ...and that hidden part never widens the page.
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(pageWidth);
	});

	test('is the last thing on the page', async ({ page }) => {
		await page.goto('/');
		const footerBox = (await footer(page).boundingBox())!;
		const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
		const scrollY = await page.evaluate(() => window.scrollY);
		expect(Math.abs(footerBox.y + scrollY + footerBox.height - scrollHeight)).toBeLessThanOrEqual(1);
	});
});

for (const { name, path } of PAGES.filter((p) => p.name !== 'home')) {
	test.describe(`strip footer on ${name}`, () => {
		test('is one thin line with © year, email and social links', async ({ page }) => {
			await page.goto(path);
			await expect(footer(page)).toContainText(COPYRIGHT);
			await expectContactLinks(page);

			// No sign-off: no closing line, no arch.
			await expect(footer(page).getByRole('heading')).toHaveCount(0);
			await expect(footer(page).getByTestId('arch')).toHaveCount(0);

			// One line: the year, the email and the links share a baseline row.
			const items = [
				footer(page).getByText(COPYRIGHT),
				footer(page).getByRole('link', { name: CONTACT.email }),
				...SOCIAL_LINKS.map(({ label }) => footer(page).getByRole('link', { name: label, exact: true }))
			];
			const tops = await Promise.all(items.map(async (item) => (await item.boundingBox())!.y));
			for (const top of tops) expect(Math.abs(top - tops[0])).toBeLessThanOrEqual(2);
		});

		test('lines up with the shared content width and sits at the bottom of the page', async ({ page }) => {
			await page.goto(path);
			const handle = (await navbar(page).getByRole('link', { name: SITE.handle }).boundingBox())!;
			const year = (await footer(page).getByText(COPYRIGHT).boundingBox())!;
			expect(Math.abs(year.x - handle.x)).toBeLessThanOrEqual(1);

			// Even when the page is shorter than the screen, the footer ends where the page ends.
			const { bottom, pageBottom } = await footer(page).evaluate((el) => ({
				bottom: el.getBoundingClientRect().bottom + window.scrollY,
				pageBottom: Math.max(document.documentElement.scrollHeight, window.innerHeight)
			}));
			expect(Math.abs(bottom - pageBottom)).toBeLessThanOrEqual(1);
		});
	});
}
