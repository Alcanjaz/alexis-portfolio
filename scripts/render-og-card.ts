// Renders the link preview card to public/og-card.png: starts `astro dev`, which alone serves the card
// page, screenshots it at 1200×630 with Playwright's Chromium, and stops the server.
// Run it with `pnpm og-card` whenever the headline, name or role changes.
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { dev } from 'astro';
import { OG_CARD } from '../src/site.config.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = fileURLToPath(new URL(`../public${OG_CARD.href}`, import.meta.url));

const server = await dev({ root, logLevel: 'warn', server: { port: 4329 } });
const browser = await chromium.launch();
try {
	const page = await browser.newPage({ viewport: { width: OG_CARD.width, height: OG_CARD.height }, deviceScaleFactor: 1 });
	const response = await page.goto(`http://localhost:${server.address.port}${OG_CARD.devPath}`);
	if (!response?.ok()) throw new Error(`The card page answered ${response?.status()}`);
	await page.evaluate(() => document.fonts.ready);
	await page.screenshot({ path: out, animations: 'disabled' });
	console.log(`Wrote ${out}`);
} finally {
	await browser.close();
	await server.stop();
}
