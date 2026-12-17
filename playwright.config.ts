import { defineConfig, devices } from '@playwright/test';

const PORT = 4322;

/**
 * The only test boundary for the site: build it, preview the real output, drive it in a browser.
 * `pnpm test` runs everything — the webServer below builds and previews before the suite starts.
 */
export default defineConfig({
	testDir: './tests',
	fullyParallel: true,
	reporter: 'list',
	use: {
		baseURL: `http://localhost:${PORT}`,
		trace: 'retain-on-failure'
	},
	projects: [
		{ name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
		{ name: 'mobile', use: { ...devices['Pixel 7'] } }
	],
	webServer: {
		command: `pnpm build && pnpm preview --port ${PORT}`,
		url: `http://localhost:${PORT}`,
		reuseExistingServer: false,
		timeout: 180_000
	}
});
