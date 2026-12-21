import { expect, test, type Locator, type Page } from '@playwright/test';
import { rgbToOklch } from '../src/lib/oklch';
import { SITE } from '../src/site.config';
import { aboutSection, expectTheme, hero, navbar, skipWithoutBlog, texture } from './site';
const heroSky = (page: Page) => hero(page).getByTestId('sky');
const anArch = (page: Page) => page.getByRole('main').getByTestId('arch').first();

test.describe('hero', () => {
	test('shows the role, the headline and the rotating line over the sky', async ({ page }) => {
		await page.goto('/');

		await expect(hero(page).getByRole('heading', { level: 1, name: SITE.headline })).toBeVisible();
		await expect(hero(page).getByText(SITE.role)).toBeVisible();
		await expect(hero(page).locator('[data-rotator]')).toBeVisible();
		await expect(heroSky(page)).toBeVisible();

		const sky = (await heroSky(page).boundingBox())!;
		const name = (await hero(page).getByRole('heading', { level: 1 }).boundingBox())!;
		expect(name.y).toBeGreaterThan(sky.y);
		expect(name.y + name.height).toBeLessThan(sky.y + sky.height);
	});

	test('the rotating line reads as one sentence and keeps its size while the words change', async ({ page }) => {
		await page.goto('/');
		const sentence = `${SITE.lead} ${SITE.words.slice(0, -1).join(', ')} and ${SITE.words.at(-1)}.`;
		const line = hero(page).locator('[data-rotator]');
		expect(await line.ariaSnapshot()).toContain(sentence);
		for (const word of SITE.words) expect(await line.ariaSnapshot()).not.toContain(`- text: ${word}`);

		const active = line.locator('[data-word][data-active]');
		await expect(active).toHaveText(SITE.words[0]);
		const before = (await line.boundingBox())!;
		await expect(active).toHaveText(SITE.words[1], { timeout: 6000 });
		const after = (await line.boundingBox())!;
		expect(after.width).toBe(before.width);
		expect(after.height).toBe(before.height);
	});

	test('the line plays once: it ends on the last word and no word changes after that', async ({ page }) => {
		await page.clock.install();
		await page.goto('/');
		const line = hero(page).locator('[data-rotator]');
		const active = line.locator('[data-word][data-active]');
		await expect(active).toHaveText(SITE.words[0]);

		const before = (await line.boundingBox())!;
		// Every hold plus every dissolve, with room to spare.
		await page.clock.runFor(30_000);
		await expect(active).toHaveText(SITE.words.at(-1)!);
		await expect(line.locator('[data-word][data-leaving]')).toHaveCount(0);
		const after = (await line.boundingBox())!;
		expect(after.height).toBe(before.height);

		await page.clock.runFor(60_000);
		await expect(active).toHaveText(SITE.words.at(-1)!);
		// Nothing is left running: no pending word change and no filter on the words.
		expect(await line.locator('[data-word]').evaluateAll((words) => words.map((w) => (w as HTMLElement).style.filter))).toEqual(
			SITE.words.map(() => '')
		);
	});

	test('the line is Lora italic, smaller than the headline, with the lead dimmer than the word', async ({ page }) => {
		await page.goto('/');
		const line = hero(page).locator('[data-rotator]');
		const styles = await line.evaluate((el) => {
			const cs = getComputedStyle(el);
			return { family: cs.fontFamily, style: cs.fontStyle, size: parseFloat(cs.fontSize), color: cs.color };
		});
		const headline = await hero(page).getByRole('heading', { level: 1 }).evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
		const wordColor = await line.locator('[data-word][data-active]').evaluate((el) => getComputedStyle(el).color);
		expect(styles.family).toMatch(/Lora/);
		expect(styles.style).toBe('italic');
		expect(styles.size).toBeGreaterThanOrEqual(24);
		expect(styles.size).toBeLessThanOrEqual(28);
		expect(styles.size).toBeLessThan(headline);
		expect(styles.color).not.toBe(wordColor);
	});

	test('with reduced motion the line shows the last word from the start and never changes', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/');
		const shown = hero(page).locator('[data-word]:visible');
		await expect(shown).toHaveCount(1);
		await expect(shown).toHaveText(SITE.words.at(-1)!);
		await page.waitForTimeout(4000);
		await expect(shown).toHaveText(SITE.words.at(-1)!);
	});

	test('the role line never wraps with a dot at the end of a line', async ({ page }) => {
		await page.goto('/');
		for (const width of [320, 360, 390, 412, 480, 600]) {
			await page.setViewportSize({ width, height: 800 });
			const dotsAreFollowed = await hero(page).locator('.hero__role').evaluate((role) => {
				// Every visible character in reading order, with the line (top) it sits on.
				const chars: { char: string; top: number }[] = [];
				const walker = document.createTreeWalker(role, NodeFilter.SHOW_TEXT);
				for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
					for (let i = 0; i < node.data.length; i++) {
						const range = document.createRange();
						range.setStart(node, i);
						range.setEnd(node, i + 1);
						chars.push({ char: node.data[i], top: range.getBoundingClientRect().top });
					}
				}
				const letters = chars.filter((c) => c.char.trim());
				const dots = letters.flatMap((c, i) => (c.char === '·' ? [i] : []));
				// A dot shares its line with the letter after it.
				return dots.length > 0 && dots.every((i) => letters[i].top === letters[i + 1].top);
			});
			expect(dotsAreFollowed, `at ${width}px`).toBe(true);
		}
	});

	test('the sky spans the full width of the page', async ({ page }) => {
		await page.goto('/');
		const sky = (await heroSky(page).boundingBox())!;
		const pageWidth = await page.evaluate(() => document.documentElement.clientWidth);

		expect(sky.x).toBe(0);
		expect(sky.width).toBe(pageWidth);
	});

	test.describe('horizon', () => {
		// The mean colour of a thin strip, in screenshot pixels (so it includes the grain).
		const meanColour = async (page: Page, x: number, y: number, width = 40) => {
			const png = await page.screenshot({ clip: { x, y, width, height: 2 }, animations: 'disabled' });
			return page.evaluate(async (src) => {
				const img = new Image();
				img.src = src;
				await img.decode();
				const canvas = document.createElement('canvas');
				[canvas.width, canvas.height] = [img.width, img.height];
				const ctx = canvas.getContext('2d')!;
				ctx.drawImage(img, 0, 0);
				const { data } = ctx.getImageData(0, 0, img.width, img.height);
				const sum = [0, 0, 0];
				for (let i = 0; i < data.length; i += 4) for (let c = 0; c < 3; c++) sum[c] += data[i + c];
				return sum.map((v) => v / (data.length / 4));
			}, `data:image/png;base64,${png.toString('base64')}`);
		};

		test('the sky fades into the page over its last 12 rem, and only the hero sky does', async ({ page }) => {
			await page.goto('/');
			const sky = (await heroSky(page).boundingBox())!;
			const fade = (await hero(page).getByTestId('horizon').boundingBox())!;
			const rem = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
			expect(fade.height).toBeCloseTo(12 * rem, 0);
			expect(fade.y + fade.height).toBeCloseTo(sky.y + sky.height, 0);
			// The arches and the print use the same sky art and must not fade.
			await expect(page.getByTestId('horizon')).toHaveCount(1);
		});

		test('the sky grain fades out with the sky, so the hero edge is not a line while the theme changes', async ({ page }) => {
			await page.goto('/');
			const mask = (grain: Locator) => grain.first().evaluate((el) => getComputedStyle(el).maskImage);
			expect(await mask(heroSky(page).locator('.grain'))).toContain('linear-gradient');
			// The paper's grain keeps its full strength.
			expect(await mask(aboutSection(page).locator('.grain'))).toBe('none');
		});

		test('in light, the bottom of the hero is the page colour: no seam under the sky', async ({ page }) => {
			await page.emulateMedia({ colorScheme: 'light' });
			await page.goto('/');
			await expectTheme(page, 'light');
			const surface = await page.evaluate(() => {
				const probe = document.createElement('i');
				probe.style.color = getComputedStyle(document.documentElement).getPropertyValue('--surface');
				document.body.append(probe);
				const rgb = getComputedStyle(probe).color.match(/\d+/g)!.map(Number);
				probe.remove();
				return rgb.slice(0, 3);
			});
			const heroBox = (await hero(page).boundingBox())!;
			const bottom = heroBox.y + heroBox.height;
			// Beside the pile: the left margin (a phone has none, so there the page below the hero is the reference).
			const x = page.viewportSize()!.width > 800 ? 20 : 2;
			const above = await meanColour(page, x, bottom - 4);
			const below = await meanColour(page, x, bottom + 2);
			const near = (a: number[], b: number[], tolerance: number) => a.every((v, i) => Math.abs(v - b[i]) <= tolerance);
			expect(near(above, below, 8), `just above ${above} vs just below ${below}`).toBe(true);
			if (page.viewportSize()!.width > 800) expect(near(above, surface, 8), `just above ${above} vs --surface ${surface}`).toBe(true);
		});

		test('in dark, the fade from the ember horizon into the page never passes through brown', async ({ page }) => {
			await page.emulateMedia({ colorScheme: 'dark' });
			await page.goto('/');
			await expectTheme(page, 'dark');
			// The pile rests over the fade; hide it to see the whole strip.
			await page.addStyleTag({ content: '[aria-label="About me"] { visibility: hidden; }' });
			const fade = (await hero(page).getByTestId('horizon').boundingBox())!;
			const width = page.viewportSize()!.width;
			const browns: string[] = [];
			for (const x of [0.1, 0.5, 0.9].map((f) => Math.round(width * f - 20))) {
				for (let i = 0; i <= 12; i++) {
					const y = Math.round(fade.y - 32 + ((fade.height + 30) * i) / 12);
					const [l, c, h] = rgbToOklch((await meanColour(page, x, y)).map((v) => v / 255) as [number, number, number]);
					// Brown: mid lightness, little chroma, a hue between orange and yellow.
					if (l > 0.25 && l < 0.6 && c > 0.02 && c < 0.09 && h > 40 && h < 90) browns.push(`(${x}, ${y}) ${l.toFixed(2)}/${c.toFixed(3)}/${h.toFixed(0)}`);
				}
			}
			expect(browns).toEqual([]);
		});
	});

	test('when the theme changes, the sky and its fade ease with the page instead of snapping', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
		await page.goto('/');
		await expectTheme(page, 'light');
		const frames = await page.evaluate(async () => {
			const rgb = (text: string) => text.match(/rgb\([^)]*\)/g)!.map((c) => c.match(/\d+/g)!.slice(0, 3).map(Number));
			const fade = document.querySelector('[data-testid="horizon"]')!;
			const sky = document.querySelector('[data-testid="sky"]')!;
			const toggle = [...document.querySelectorAll('button')].find((b) => b.getAttribute('aria-pressed') !== null)!;
			const start = performance.now();
			toggle.click();
			const rows: { page: number[]; fadeEnd: number[]; skyTop: number[] }[] = [];
			while (performance.now() - start < 400) {
				await new Promise((resolve) => requestAnimationFrame(resolve));
				rows.push({
					page: rgb(getComputedStyle(document.body).backgroundColor)[0],
					fadeEnd: rgb(getComputedStyle(fade).backgroundColor)[0],
					skyTop: rgb(getComputedStyle(sky).backgroundImage)[0]
				});
			}
			return rows;
		});
		// Some frames are in between: the page is neither the day colour nor the night one.
		const midway = frames.filter((f) => f.page[0] > 40 && f.page[0] < 240);
		// (A busy machine drops frames, so only one is required.)
		expect(midway.length).toBeGreaterThan(0);
		// In those frames the fade ends on the colour the page has, and the sky has not jumped to night.
		for (const f of midway) {
			expect(Math.abs(f.fadeEnd[0] - f.page[0]), `fade ${f.fadeEnd} vs page ${f.page}`).toBeLessThan(40);
			expect(f.skyTop[2], `sky top ${f.skyTop}`).toBeGreaterThan(60);
		}
	});

	test.describe('on a phone', () => {
		test.skip(({ isMobile }) => !isMobile, 'phone layout only');

		test('the text sits at the bottom of the sky, just above the pile', async ({ page }) => {
			await page.goto('/');
			const sky = (await heroSky(page).boundingBox())!;
			const actions = (await hero(page).locator('.hero__actions').boundingBox())!;
			const name = (await hero(page).getByRole('heading', { level: 1 }).boundingBox())!;
			const header = (await navbar(page).boundingBox())!;
			// The pile's overlap, plus a little air: 3 rem + 2 to 5 rem.
			expect(sky.y + sky.height - (actions.y + actions.height)).toBeLessThan(140);
			// And empty sky above the text.
			expect(name.y - (header.y + header.height)).toBeGreaterThan(40);
		});
	});

	test('the sky fills most of the first screen, and on desktop the text is vertically centred on it', async ({ page, isMobile }) => {
		// Phones anchor the text at the bottom instead (see "on a phone").
		const centred = !isMobile;
		await page.goto('/');
		const sky = (await heroSky(page).boundingBox())!;
		const viewportHeight = page.viewportSize()!.height;
		expect(Math.abs(sky.y)).toBeLessThanOrEqual(1);
		expect(sky.height).toBeLessThan(viewportHeight);
		expect(sky.height).toBeGreaterThan(viewportHeight * 0.75);

		const header = (await navbar(page).boundingBox())!;
		const name = (await hero(page).getByRole('heading', { level: 1 }).boundingBox())!;
		const line = (await hero(page).locator('[data-rotator]').boundingBox())!;
		const visibleSkyTop = header.y + header.height;
		const textMiddle = (name.y + line.y + line.height) / 2;
		const skyMiddle = (visibleSkyTop + sky.y + sky.height) / 2;
		if (centred) expect(Math.abs(textMiddle - skyMiddle)).toBeLessThan(viewportHeight * 0.12);
	});

	test('the top note of the pile peeks into the first screen, resting over the horizon', async ({ page }) => {
		await page.goto('/');
		const sky = (await heroSky(page).boundingBox())!;
		const viewportHeight = page.viewportSize()!.height;
		const topNote = aboutSection(page).getByRole('article').first();
		const note = (await topNote.boundingBox())!;
		expect(note.y).toBeLessThan(sky.y + sky.height);
		expect(note.y).toBeGreaterThan(sky.y + sky.height - 80);
		expect(note.y).toBeLessThan(viewportHeight - 60);
		// Painted over the sky, not under it.
		const onTop = await topNote.evaluate((el, y) => el.contains(document.elementFromPoint(el.getBoundingClientRect().left + 40, y)), note.y + 12);
		expect(onTop).toBe(true);
	});

	test('the sky is hidden from assistive tech', async ({ page }) => {
		await page.goto('/');
		await expect(heroSky(page)).toBeVisible();
		expect(await heroSky(page).ariaSnapshot()).toBe('');
	});

	test("the sky's colours change between day and night", async ({ page }) => {
		const shootSky = async (theme: 'light' | 'dark') => {
			await page.emulateMedia({ colorScheme: theme });
			await page.goto('/');
			await expectTheme(page, theme);
			const box = (await heroSky(page).boundingBox())!;
			return page.screenshot({
				clip: { x: box.x, y: box.y + box.height * 0.8, width: box.width, height: box.height * 0.15 },
				animations: 'disabled'
			});
		};

		expect((await shootSky('light')).equals(await shootSky('dark'))).toBe(false);
	});

	test('grain shows on the sky and not on the paper below it', async ({ page }) => {
		skipWithoutBlog();
		await page.goto('/');
		await page.evaluate(() => document.fonts.ready);
		const sky = (await heroSky(page).boundingBox())!;
		const heading = (await page.getByRole('heading', { name: 'Latest posts' }).boundingBox())!;

		const lowerSky = { x: sky.x, y: sky.y + sky.height * 0.85, width: sky.width, height: sky.height * 0.1 };
		const paper = { x: sky.x, y: sky.y + sky.height + 4, width: sky.width, height: heading.y - (sky.y + sky.height) - 8 };

		expect(paper.height).toBeGreaterThan(4);
		expect(await texture(page, paper)).toBeLessThan(0.1);
		expect(await texture(page, lowerSky)).toBeGreaterThan(1);
	});
});

test.describe('arch', () => {
	skipWithoutBlog();

	test('is hidden from assistive tech', async ({ page }) => {
		await page.goto('/');
		await expect(anArch(page)).toBeVisible();
		expect(await anArch(page).ariaSnapshot()).toBe('');
	});

	test('has a round top and a flat bottom', async ({ page }) => {
		await page.goto('/');
		const arch = anArch(page);
		await arch.scrollIntoViewIfNeeded();
		const box = (await arch.boundingBox())!;
		expect(box.height).toBeGreaterThan(box.width);

		// Hit testing follows the clip. The post's link is stretched over the arch, so check every layer at the point.
		const pointIsOnArch = (x: number, y: number) =>
			arch.evaluate((el, [px, py]) => document.elementsFromPoint(px, py).some((hit) => el.contains(hit)), [x, y]);
		const inset = 3;
		const [left, right, top, bottom] = [box.x + inset, box.x + box.width - inset, box.y + inset, box.y + box.height - inset];

		expect(await pointIsOnArch(left, top)).toBe(false);
		expect(await pointIsOnArch(right, top)).toBe(false);
		expect(await pointIsOnArch(box.x + box.width / 2, top)).toBe(true);
		expect(await pointIsOnArch(left, bottom)).toBe(true);
		expect(await pointIsOnArch(right, bottom)).toBe(true);
	});

	test('has grain inside it', async ({ page }) => {
		await page.goto('/');
		const arch = anArch(page);
		await arch.scrollIntoViewIfNeeded();
		const box = (await arch.boundingBox())!;

		const inside = { x: box.x + 4, y: box.y + box.height * 0.6, width: box.width - 8, height: box.height * 0.35 };
		expect(await texture(page, inside)).toBeGreaterThan(1);
	});

	test("its colours change between day and night", async ({ page }) => {
		const shootArch = async (theme: 'light' | 'dark') => {
			await page.emulateMedia({ colorScheme: theme });
			await page.goto('/');
			await expectTheme(page, theme);
			const arch = anArch(page);
			await arch.scrollIntoViewIfNeeded();
			const box = (await arch.boundingBox())!;
			return page.screenshot({
				clip: { x: box.x + 4, y: box.y + box.height * 0.5, width: box.width - 8, height: box.height * 0.45 },
				animations: 'disabled'
			});
		};

		expect((await shootArch('light')).equals(await shootArch('dark'))).toBe(false);
	});
});
