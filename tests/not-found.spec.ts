import { expect, test } from '@playwright/test';
import { UNKNOWN_PATH } from './site';

for (const path of [UNKNOWN_PATH, '/no/such/page/']) {
	test(`${path} answers 404 with a page that links home`, async ({ page }) => {
		const response = await page.goto(path);
		expect(response?.status()).toBe(404);
		await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
		await expect(page.locator('head meta[name="robots"]')).toHaveAttribute('content', 'noindex');

		await page.getByRole('main').getByRole('link', { name: 'Back to the home page' }).click();
		await expect(page).toHaveURL('/');
	});
}
