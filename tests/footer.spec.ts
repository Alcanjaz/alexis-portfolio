import { expect, test, type Page } from '@playwright/test';
import { CONTACT, SITE, SOCIAL_LINKS } from '../src/site.config';
import { navbar, PAGES } from './site';

/**
 * One footer on every page, home included: a single thin mono line (© year · email · social links)
 * that doesn't compete with what's above it. (Decided at the ticket 06 review: no big "sign-off".)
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

for (const { name, path } of PAGES) {
	test.describe(`strip footer on ${name}`, () => {
		test('is one thin line with © year, email and social links', async ({ page }) => {
			await page.goto(path);
			await expect(footer(page)).toContainText(COPYRIGHT);
			await expectContactLinks(page);

			// Nothing big: no closing line, no arch.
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
