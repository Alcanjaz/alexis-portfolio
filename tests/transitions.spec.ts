import { expect, test, type Locator, type Page } from '@playwright/test';
import { SITE } from '../src/site.config';
import { expectTheme, HOME_POSTS, latestPosts, PAGES, postEntry, postPath, PUBLISHED_POSTS, ROW_POST, themeToggle as toggle } from './site';

/**
 * Moving between pages: links navigate client-side with view transitions, and a post's arch morphs
 * from the list into the article header. The arch's transition name comes from the post's slug.
 */

/** Today's slugs are plain kebab-case, so the name is just the slug with a prefix. */
const archName = (slug: string) => `arch-${slug}`;

/** What the page-side watcher keeps on `window`. */
type Watched = { __sameWindow?: boolean; __animations: string[] };

/** Every view-transition name on the page, one entry per element that has one. */
const transitionNames = (page: Page) =>
	page.evaluate(() =>
		[...document.querySelectorAll('*')].map((el) => getComputedStyle(el).viewTransitionName).filter((name) => name && name !== 'none')
	);

/**
 * Marks the window and, from then on, records every animation the document runs — including the view
 * transition's own pseudo-elements. Client-side navigation keeps the window, so the record survives it.
 */
async function watchNavigation(page: Page) {
	await page.evaluate(() => {
		const w = window as unknown as Watched;
		w.__sameWindow = true;
		w.__animations = [];
		const record = () => {
			for (const animation of document.getAnimations()) {
				const effect = animation.effect as KeyframeEffect | null;
				const label = `${effect?.pseudoElement ?? effect?.target?.nodeName ?? '?'}`;
				if (!w.__animations.includes(label)) w.__animations.push(label);
			}
			requestAnimationFrame(record);
		};
		record();
	});
}

const recordedAnimations = (page: Page) => page.evaluate(() => (window as unknown as Watched).__animations);
const stayedInSameWindow = (page: Page) => page.evaluate(() => (window as unknown as Watched).__sameWindow === true);

/** Clicks a post in a list and waits for its article, checking the page was swapped in, not reloaded. */
async function openPost(page: Page, list: Page | Locator, { slug, title }: { slug: string; title: string }) {
	await postEntry(list, title).getByRole('link').click();
	await expect(page).toHaveURL(postPath(slug));
	await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
	expect(await stayedInSameWindow(page)).toBe(true);
}

test.describe('each arch carries its post’s transition name, once per page', () => {
	for (const { name, path } of PAGES) {
		test(`${name}: no two elements share a transition name`, async ({ page }) => {
			await page.goto(path);
			const names = await transitionNames(page);
			expect(names.length).toBe(new Set(names).size);
		});
	}

	test('lists name each arch after its post', async ({ page }) => {
		await page.goto('/');
		for (const { slug, title } of HOME_POSTS) {
			const arch = postEntry(latestPosts(page), title).getByTestId('arch');
			await expect(arch).toHaveCSS('view-transition-name', archName(slug));
		}

		await page.goto('/blog');
		for (const { slug, title } of PUBLISHED_POSTS) {
			await expect(postEntry(page, title).getByTestId('arch')).toHaveCSS('view-transition-name', archName(slug));
		}
	});

	test('the article header’s arch has the same name as in the lists', async ({ page }) => {
		for (const { slug } of PUBLISHED_POSTS) {
			await page.goto(postPath(slug));
			await expect(page.getByTestId('arch')).toHaveCSS('view-transition-name', archName(slug));
		}
	});
});

test.describe('clicking a post morphs its arch into the article header', () => {
	test.beforeEach(async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
	});

	test('from home', async ({ page }) => {
		const [featured] = HOME_POSTS;
		await page.goto('/');
		await watchNavigation(page);

		await openPost(page, latestPosts(page), featured);
		expect(await recordedAnimations(page)).toContain(`::view-transition-group(${archName(featured.slug)})`);
	});

	test('from /blog', async ({ page }) => {
		await page.goto('/blog');
		await watchNavigation(page);

		await openPost(page, page, ROW_POST);
		expect(await recordedAnimations(page)).toContain(`::view-transition-group(${archName(ROW_POST.slug)})`);
	});
});

test('with prefers-reduced-motion: reduce, navigating runs no transitions or animations', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/blog');
	await watchNavigation(page);

	await openPost(page, page, ROW_POST);
	expect(await recordedAnimations(page)).toEqual([]);
});

test('the theme survives navigating from /blog to an article and back, and the toggle keeps working', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto('/blog');
	await toggle(page).click();
	await expectTheme(page, 'dark');
	await watchNavigation(page);

	await openPost(page, page, ROW_POST);
	await expectTheme(page, 'dark');

	await page.goBack();
	await expect(page).toHaveURL('/blog');
	await expectTheme(page, 'dark');
	expect(await stayedInSameWindow(page)).toBe(true);

	// The toggle on the swapped-in page still works, and the choice is still saved.
	await toggle(page).click();
	await expectTheme(page, 'light');
	await page.reload();
	await expectTheme(page, 'light');
});

test('home’s navbar is see-through over the sky after navigating back to home', async ({ page }) => {
	await page.goto('/blog');
	await watchNavigation(page);

	await page.getByRole('banner').getByRole('link', { name: SITE.handle }).click();
	await expect(page).toHaveURL('/');
	expect(await stayedInSameWindow(page)).toBe(true);
	await expect(page.locator('html')).toHaveAttribute('data-at-top', '');

	await page.getByRole('banner').getByRole('link', { name: 'Blog' }).click();
	await expect(page).toHaveURL('/blog');
	expect(await stayedInSameWindow(page)).toBe(true);
	await expect(page.locator('html')).not.toHaveAttribute('data-at-top');
});
