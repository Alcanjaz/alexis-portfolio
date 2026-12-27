import { expect, test, type Page } from '@playwright/test';
import { ABOUT_INTRO, SITE } from '../src/site.config';
import { aboutSection as about } from './site';

const introNote = (page: Page) => about(page).getByRole('article', { name: ABOUT_INTRO.heading });

test.describe('about section', () => {
	test('comes right after the hero, with the intro note', async ({ page }) => {
		await page.goto('/');
		const regions = page.getByRole('main').getByRole('region');
		await expect(regions.nth(0)).toHaveAccessibleName(SITE.headline);
		await expect(regions.nth(1)).toHaveAccessibleName('About me');

		await expect(about(page).getByRole('article').first()).toHaveAccessibleName(ABOUT_INTRO.heading);
		const note = introNote(page);
		await expect(note.getByRole('heading', { name: ABOUT_INTRO.heading })).toBeVisible();
		await expect(note.getByText(ABOUT_INTRO.label)).toBeVisible();
		await expect(note.getByText(ABOUT_INTRO.quote)).toBeVisible();
		await expect(note.getByText(ABOUT_INTRO.bio)).toBeVisible();
	});

	test('announces the portrait once, with its description', async ({ page }) => {
		await page.goto('/');
		const images = about(page).getByRole('img');
		await expect(images).toHaveCount(1);
		await expect(images).toHaveAccessibleName(ABOUT_INTRO.photoAlt);
	});
});
