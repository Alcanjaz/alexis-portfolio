// Draws the images that used to be live SVG filters: the grain and paper-fibre tiles, and the portrait
// print in its day and night inks. Safari recalculates such a filter whenever anything it touches
// repaints, which dropped a theme switch to 3 fps on an iPhone, so they are drawn once, here.
// Run it with `pnpm textures` whenever the portrait or the palette's surface, sky, glow, duotone or
// figure colours change.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { HERO_SKY, toBackground } from '../src/lib/arch-art.ts';
import { DAY, declarations, duotoneTables, NIGHT, paletteVars, type Palette } from '../src/lib/palette.ts';

const path = (relative: string) => fileURLToPath(new URL(`../${relative}`, import.meta.url));
const portrait = `data:image/webp;base64,${readFileSync(path('public/about/alexis-cutout.webp')).toString('base64')}`;

interface Image {
	out: string;
	width: number;
	height: number;
	/** Pixels per CSS pixel. */
	scale: number;
	quality: number;
	html: string;
}

// Drawn at the size the CSS repeats it at, with edges that meet.
const tile = (filter: string) =>
	`<svg width="100%" height="100%" style="display: block">
		<filter id="noise" x="0" y="0" width="100%" height="100%">${filter}</filter>
		<rect width="100%" height="100%" filter="url(#noise)" />
	</svg>`;

const inks = (id: string, stops: Palette['duotone']) => {
	const { r, g, b } = duotoneTables(stops);
	return `<filter id="${id}" color-interpolation-filters="sRGB">
		<feColorMatrix type="saturate" values="0" />
		<feComponentTransfer>
			<feFuncR type="table" tableValues="${r}" /><feFuncG type="table" tableValues="${g}" /><feFuncB type="table" tableValues="${b}" />
		</feComponentTransfer>
	</filter>`;
};

// The figure in its own inks, in front of the sky printed at half strength over the page colour.
const print = (palette: Palette, figureContrast: number) =>
	`<svg width="0" height="0" style="position: absolute">${inks('sky', palette.duotone)}${inks('figure', palette.figure ?? palette.duotone)}</svg>
	<div style="${declarations(paletteVars(palette))} position: absolute; inset: 0; overflow: hidden; background: var(--surface)">
		<div style="position: absolute; inset: 0; opacity: 0.5; background: ${toBackground(HERO_SKY)}; filter: url(#sky) contrast(1.08)"></div>
		<img src="${portrait}" alt="" style="position: absolute; left: 9%; top: 6%; width: 82%; filter: url(#figure) contrast(${figureContrast})" />
	</div>`;

// The print is 17 rem wide on the page: 3 pixels per CSS pixel keeps it sharp on a phone's screen.
const PRINT = { width: 272, height: 363, scale: 3, quality: 0.82 };

const GRAIN = {
	width: 128,
	height: 128,
	quality: 0.4,
	html: tile(`<feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
		<feColorMatrix type="saturate" values="0.2" />`)
};

const IMAGES: Image[] = [
	// Two grains, one per screen density: the sharp one shrunk onto an ordinary screen averages itself away.
	{ out: 'src/assets/textures/grain.webp', ...GRAIN, scale: 1 },
	{ out: 'src/assets/textures/grain@2x.webp', ...GRAIN, scale: 2 },
	{
		// Long, thin streaks of warm brown.
		out: 'src/assets/textures/fibres.webp',
		width: 400,
		height: 200,
		scale: 2,
		quality: 0.5,
		html: tile(`<feTurbulence type="fractalNoise" baseFrequency="0.015 0.35" numOctaves="2" seed="7" stitchTiles="stitch" color-interpolation-filters="sRGB" />
			<feColorMatrix type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.33  0 0 0 0 0.25  3 0 0 0 -1.6" color-interpolation-filters="sRGB" />`)
	},
	{ out: 'src/assets/print/day.webp', ...PRINT, html: print(DAY, 1.05) },
	{ out: 'src/assets/print/night.webp', ...PRINT, html: print(NIGHT, 1.08) }
];

const browser = await chromium.launch();
try {
	for (const { out, width, height, scale, quality, html } of IMAGES) {
		const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
		await page.setContent(`<!doctype html><style>html, body { margin: 0; background: transparent }</style>${html}`);
		await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())));
		const png = await page.screenshot({ omitBackground: true });
		// Chromium's canvas writes the WebP, so the script needs no image library.
		const webp = await page.evaluate(
			async ([source, quality]) => {
				const image = new Image();
				image.src = source;
				await image.decode();
				const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
				canvas.getContext('2d')!.drawImage(image, 0, 0);
				return canvas.toDataURL('image/webp', quality).split(',')[1];
			},
			[`data:image/png;base64,${png.toString('base64')}`, quality] as const
		);
		const bytes = Buffer.from(webp, 'base64');
		writeFileSync(path(out), bytes);
		console.log(`Wrote ${out} (${Math.round(bytes.length / 1024)} KB)`);
		await page.close();
	}
} finally {
	await browser.close();
}
