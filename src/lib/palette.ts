// The site's colours, one palette per theme, written in OKLCH. Everything colour-related is generated
// from here at build time: the page tokens and paper colours (as custom properties on :root, see
// PaletteStyle.astro), the sky stops the hero and stamps share, and theme-color. The portrait's day and
// night prints are images made from it: run `pnpm textures` after changing the surface, sky, glows,
// duotone or figure colours.
import { toCss, toHex, type Oklch } from './oklch.ts';

export interface Palette {
	page: { surface: Oklch; line: Oklch; textPrimary: Oklch; textSecondary: Oklch; onSky: Oklch; onSkySecondary: Oklch };
	/** Top to horizon. `deep` is the top of the sky. */
	sky: { deep: Oklch; g1: Oklch; g2: Oklch; g3: Oklch; g4: Oklch; g5: Oklch };
	/** The hero's two radial glows on the horizon: the small bright sun and the wide halo around it. */
	glows: { sun: Oklch; halo: Oklch };
	papers: { sheet: Oklch; card: Oklch; receipt: Oklch; graph: Oklch; sticky: Oklch; postcard: Oklch };
	/** Rules, grids and lines drawn on the papers (with alpha). */
	rules: { strong: Oklch; sheet: Oklch; cardRed: Oklch; card: Oklch; graphGrid: Oklch; sticky: Oklch };
	inks: { ink: Oklch; muted: Oklch; accent: Oklch; stickyInk: Oklch; stickyMuted: Oklch };
	/** The print's duotone, darkest to lightest: the photo's greys are mapped onto these stops. */
	duotone: Oklch[];
	/** When set, the figure is printed in these inks instead, apart from its sky (day: plain ink on cream; night: moonlit). */
	figure?: Oklch[];
}

export const DAY: Palette = {
	page: {
		surface: [0.975, 0.012, 80],
		line: [0.866, 0.025, 75],
		textPrimary: [0.197, 0.013, 56],
		textSecondary: [0.493, 0.025, 69],
		onSky: [0.967, 0.019, 80],
		onSkySecondary: [0.881, 0.033, 303]
	},
	sky: {
		deep: [0.297, 0.117, 274],
		g1: [0.422, 0.136, 294],
		g2: [0.579, 0.138, 347],
		g3: [0.735, 0.132, 39.3],
		g4: [0.827, 0.108, 64],
		g5: [0.914, 0.111, 90]
	},
	glows: {
		sun: [0.914, 0.111, 90],
		halo: [0.735, 0.132, 39.3]
	},
	papers: {
		sheet: [0.951, 0.022, 83],
		card: [0.98, 0.01, 87],
		receipt: [0.994, 0.007, 89],
		graph: [0.967, 0.008, 122],
		sticky: [0.865, 0.092, 71],
		postcard: [0.922, 0.03, 84]
	},
	rules: {
		strong: [0.197, 0.013, 56, 0.32],
		sheet: [0.422, 0.136, 294, 0.14],
		cardRed: [0.571, 0.159, 23.6, 0.5],
		card: [0.542, 0.119, 261, 0.2],
		graphGrid: [0.297, 0.117, 274, 0.12],
		sticky: [0.197, 0.013, 56, 0.35]
	},
	inks: {
		ink: [0.197, 0.013, 56],
		muted: [0.493, 0.025, 69],
		accent: [0.524, 0.126, 346],
		stickyInk: [0.197, 0.013, 56],
		stickyMuted: [0.41, 0.039, 63]
	},
	duotone: [
		[0.297, 0.117, 274],
		[0.735, 0.132, 39.3],
		[0.967, 0.019, 80]
	],
	figure: [
		[0.197, 0.013, 56],
		[0.967, 0.019, 80]
	]
};

export const NIGHT: Palette = {
	page: {
		surface: [0.172, 0.047, 277],
		line: [0.3, 0.03, 275],
		textPrimary: [0.948, 0.014, 78],
		textSecondary: [0.745, 0.025, 69],
		onSky: [0.967, 0.019, 80],
		onSkySecondary: [0.881, 0.033, 303]
	},
	sky: {
		deep: [0.204, 0.075, 274],
		g1: [0.284, 0.097, 291],
		g2: [0.396, 0.114, 335],
		g3: [0.46, 0.13, 8],
		g4: [0.544, 0.153, 18.5],
		g5: [0.66, 0.15, 40]
	},
	glows: {
		sun: [0.66, 0.15, 40],
		halo: [0.46, 0.13, 8]
	},
	papers: {
		// Near-neutral greys with a hint of the page's navy, so the pile sits in the night page.
		sheet: [0.3, 0.012, 275],
		card: [0.327, 0.008, 275],
		receipt: [0.342, 0.006, 275],
		graph: [0.285, 0.014, 260],
		sticky: [0.38, 0.045, 60],
		postcard: [0.313, 0.012, 285]
	},
	rules: {
		strong: [0.967, 0.019, 80, 0.3],
		sheet: [0.967, 0.019, 80, 0.08],
		cardRed: [0.827, 0.108, 64, 0.35],
		card: [0.967, 0.019, 80, 0.08],
		graphGrid: [0.967, 0.019, 80, 0.07],
		sticky: [0.967, 0.019, 80, 0.35]
	},
	inks: {
		ink: [0.948, 0.014, 78],
		muted: [0.745, 0.025, 69],
		accent: [0.8, 0.1, 65],
		stickyInk: [0.948, 0.014, 78],
		stickyMuted: [0.85, 0.035, 70]
	},
	duotone: [
		[0.204, 0.075, 274],
		[0.396, 0.114, 335],
		[0.544, 0.153, 18.5],
		[0.906, 0.076, 74]
	],
	figure: [
		[0.204, 0.075, 274],
		[0.52, 0.045, 255],
		[0.95, 0.015, 250]
	]
};

/** The browser chrome's colour: the top of the sky. */
export const themeColor = (palette: Palette) => toHex(palette.sky.deep);

/** The sky's custom properties, which the sky art (arch-art.ts) reads. */
export const skyVars = ({ sky, glows }: Palette): Record<string, string> => ({
	'--g-deep': toCss(sky.deep),
	'--g1': toCss(sky.g1),
	'--g2': toCss(sky.g2),
	'--g3': toCss(sky.g3),
	'--g4': toCss(sky.g4),
	'--g5': toCss(sky.g5),
	'--glow-sun': toCss(glows.sun),
	'--glow-halo': toCss(glows.halo)
});

/** Every custom property a theme sets on :root. */
export function paletteVars(palette: Palette): Record<string, string> {
	const { page, papers, rules, inks } = palette;
	return {
		'--surface': toCss(page.surface),
		'--line': toCss(page.line),
		'--text-primary': toCss(page.textPrimary),
		'--text-secondary': toCss(page.textSecondary),
		'--on-sky': toCss(page.onSky),
		'--on-sky-secondary': toCss(page.onSkySecondary),
		...skyVars(palette),
		'--sheet': toCss(papers.sheet),
		'--card': toCss(papers.card),
		'--receipt': toCss(papers.receipt),
		'--graph': toCss(papers.graph),
		'--sticky': toCss(papers.sticky),
		'--postcard': toCss(papers.postcard),
		'--rule-strong': toCss(rules.strong),
		'--sheet-rule': toCss(rules.sheet),
		'--card-red': toCss(rules.cardRed),
		'--card-rule': toCss(rules.card),
		'--graph-grid': toCss(rules.graphGrid),
		'--sticky-rule': toCss(rules.sticky),
		'--ink': toCss(inks.ink),
		'--muted': toCss(inks.muted),
		'--accent': toCss(inks.accent),
		'--sticky-ink': toCss(inks.stickyInk),
		'--sticky-muted': toCss(inks.stickyMuted)
	};
}

export const declarations = (vars: Record<string, string>) =>
	Object.entries(vars)
		.map(([name, value]) => `${name}: ${value};`)
		.join(' ');

/** The stylesheet that puts both palettes on the page. */
export const paletteCss = () =>
	`:root { ${declarations(paletteVars(DAY))} }\n:root[data-theme="dark"] { ${declarations(paletteVars(NIGHT))} }`;

/** feComponentTransfer table values (R, G, B) that map a grey ramp onto these ink stops. */
export function duotoneTables(inks: Oklch[]): { r: string; g: string; b: string } {
	const stops = inks.map((stop) => toHex(stop));
	const channel = (offset: number) =>
		stops.map((hex) => (parseInt(hex.slice(offset, offset + 2), 16) / 255).toFixed(3)).join(' ');
	return { r: channel(1), g: channel(3), b: channel(5) };
}
