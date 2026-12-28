// Renders the link preview card to public/og-card.jpg: starts `astro dev`, which alone serves the card
// page, screenshots it at 1200×630 with Playwright's Chromium, and stops the server.
// Run it with `pnpm og-card` whenever the portrait, the postcard's heading or the domain changes.
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { dev } from 'astro';
import { OG_CARD } from '../src/site.config.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = fileURLToPath(new URL(`../public${OG_CARD.href}`, import.meta.url));

// No dev toolbar: it would show at the bottom of the card.
const server = await dev({ root, logLevel: 'warn', server: { port: 4329 }, devToolbar: { enabled: false } });
const browser = await chromium.launch();
try {
	const page = await browser.newPage({ viewport: { width: OG_CARD.width, height: OG_CARD.height }, deviceScaleFactor: 1 });
	const response = await page.goto(`http://localhost:${server.address.port}${OG_CARD.devPath}`);
	if (!response?.ok()) throw new Error(`The card page answered ${response?.status()}`);
	// The dev server may reload the page once while it optimises dependencies, which wipes any fonts in
	// flight (and `document.fonts.ready` can resolve before a face even starts). So wait for the network
	// to settle, load every declared face explicitly, start over if a reload still lands, and refuse to
	// write a card in the fallback fonts.
	let failed: string[] = [];
	for (let attempt = 1; ; attempt++) {
		await page.waitForLoadState('networkidle');
		try {
			failed = await page.evaluate(async () => {
				const faces = [...document.fonts];
				await Promise.allSettled(faces.map((face) => face.load()));
				return faces.filter((face) => face.status !== 'loaded').map((face) => `${face.family} ${face.weight} ${face.style}`);
			});
			break;
		} catch (error) {
			if (attempt === 3 || !String(error).includes('Execution context was destroyed')) throw error;
		}
	}
	if (failed.length > 0) throw new Error(`Fonts didn't load: ${failed.join(', ')}`);
	// The portrait print's images are lazy: make them load now and wait until every one has decoded.
	await page.evaluate(() => document.querySelectorAll('img').forEach((img) => (img.loading = 'eager')));
	await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth > 0));
	// JPEG, not PNG: the grain over the sky doesn't compress losslessly (the PNG was 989 KB).
	await page.screenshot({ path: out, type: 'jpeg', quality: 85, animations: 'disabled' });
	console.log(`Wrote ${out}`);
} finally {
	await browser.close();
	await server.stop();
}
