import { expect, test, type Page } from '@playwright/test';
import { CONTACT } from '../src/site.config';
import { emailMe, hero, THEMES, tokenColour } from './site';

const copyButton = (page: Page) => hero(page).getByRole('button', { name: /^(Copy email|Copied ✓)$/ });
const resume = (page: Page) => hero(page).getByRole('link', { name: 'Download résumé (PDF)' });

test.describe('hero action', () => {
	test('a link named "Email me" opens a mail to the configured address', async ({ page }) => {
		await page.goto('/');
		await expect(emailMe(page)).toBeVisible();
		await expect(emailMe(page)).toHaveAttribute('href', `mailto:${CONTACT.email}`);
	});

	test('"Download résumé (PDF)" downloads the résumé as a PDF', async ({ page }) => {
		await page.goto('/');
		await expect(resume(page)).toBeVisible();

		const [download] = await Promise.all([page.waitForEvent('download'), resume(page).click()]);
		expect(download.suggestedFilename()).toMatch(/^Alexis-Schmoker.*\.pdf$/);
		const response = await page.request.get((await resume(page).getAttribute('href'))!);
		expect(response.status()).toBe(200);
		expect(response.headers()['content-type']).toContain('application/pdf');
		expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
	});

	test('"Copy email" copies the address, confirms in place for about 2 s and announces it', async ({ page, context }) => {
		await context.grantPermissions(['clipboard-read', 'clipboard-write']);
		await page.goto('/');
		const button = copyButton(page);
		await expect(button).toHaveAccessibleName('Copy email');
		const before = (await button.boundingBox())!;

		await button.click();
		await expect(button).toHaveAccessibleName('Copied ✓');
		await expect(button).toHaveText('Copied ✓', { useInnerText: true });
		expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(CONTACT.email);
		await expect(hero(page).getByRole('status')).toHaveText('Email copied');
		const during = (await button.boundingBox())!;
		expect(during.width).toBe(before.width);
		expect(during.height).toBe(before.height);

		// Goes back after about 2 s, not before.
		await page.waitForTimeout(1500);
		await expect(button).toHaveAccessibleName('Copied ✓');
		await expect(button).toHaveAccessibleName('Copy email', { timeout: 1500 });
		expect((await button.boundingBox())!.width).toBe(before.width);
	});

	test('clicking again while confirming restarts the 2 s', async ({ page, context }) => {
		await context.grantPermissions(['clipboard-read', 'clipboard-write']);
		await page.goto('/');
		const button = copyButton(page);
		await button.click();
		await page.waitForTimeout(1200);
		await button.click();
		await page.waitForTimeout(1200);
		await expect(button).toHaveAccessibleName('Copied ✓');
		await expect(button).toHaveAccessibleName('Copy email', { timeout: 1500 });
	});

	test('a failed copy changes nothing', async ({ page }) => {
		await page.addInitScript(() => {
			navigator.clipboard.writeText = () => Promise.reject(new DOMException('Denied', 'NotAllowedError'));
		});
		await page.goto('/');
		const button = copyButton(page);
		await button.click();
		await page.waitForTimeout(300);
		await expect(button).toHaveAccessibleName('Copy email');
		await expect(hero(page).getByRole('status')).toHaveText('');
	});

	test('without the Clipboard API the copy button stays hidden', async ({ page }) => {
		await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
		await page.goto('/');
		await expect(emailMe(page)).toBeVisible();
		const copy = hero(page).getByRole('button', { name: 'Copy email', includeHidden: true });
		await expect(copy).toHaveCount(1);
		await expect(copy).toBeHidden();
	});
});

for (const theme of THEMES) {
	test(`(${theme}) focus rings on the hero buttons are cream, so they show on the sky`, async ({ page, context }) => {
		await context.grantPermissions(['clipboard-read', 'clipboard-write']);
		await page.emulateMedia({ colorScheme: theme });
		await page.goto('/');
		const ring = (el: Element) => {
			const style = getComputedStyle(el);
			return { style: style.outlineStyle, width: parseFloat(style.outlineWidth), colour: style.outlineColor };
		};
		const cream = await tokenColour(emailMe(page), '--on-sky');
		const nearBlack = await tokenColour(page.getByRole('main'), '--text-primary');

		for (const control of [emailMe(page), copyButton(page), resume(page)]) {
			await control.focus();
			await page.keyboard.press('Shift+Tab');
			await page.keyboard.press('Tab');
			await expect(control).toBeFocused();
			const focused = await control.evaluate(ring);
			expect(focused.style).not.toBe('none');
			expect(focused.width).toBeGreaterThanOrEqual(1);
			expect(focused.colour).toBe(cream);
			if (theme === 'light') expect(focused.colour).not.toBe(nearBlack);
		}
	});
}

test.describe('hero action without JavaScript', () => {
	test.use({ javaScriptEnabled: false });

	test('only the mailto button and the résumé link show', async ({ page }) => {
		await page.goto('/');
		await expect(emailMe(page)).toBeVisible();
		await expect(resume(page)).toBeVisible();
		await expect(emailMe(page)).toHaveAttribute('href', `mailto:${CONTACT.email}`);
		const copy = hero(page).getByRole('button', { name: 'Copy email', includeHidden: true });
		await expect(copy).toHaveCount(1);
		await expect(copy).toBeHidden();
	});
});
