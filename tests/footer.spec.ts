import { expect, test, type Page } from '@playwright/test';
import { CONTACT, SOCIAL_LINKS } from '../src/site.config';
import { PAGES } from './site';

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

			await expect(footer(page).getByRole('heading')).toHaveCount(0);
			await expect(footer(page).getByTestId('arch')).toHaveCount(0);

			const items = [
				footer(page).getByText(COPYRIGHT),
				footer(page).getByRole('link', { name: CONTACT.email }),
				...SOCIAL_LINKS.map(({ label }) => footer(page).getByRole('link', { name: label, exact: true }))
			];
			const tops = await Promise.all(items.map(async (item) => (await item.boundingBox())!.y));
			for (const top of tops) expect(Math.abs(top - tops[0])).toBeLessThanOrEqual(2);
		});
	});
}
