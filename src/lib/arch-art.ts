export type PaletteVar = '--g-deep' | '--g1' | '--g2' | '--g3' | '--g4' | '--g5' | '--glow-sun' | '--glow-halo';

export interface Glow {
	size: [number, number];
	at: [number, number];
	color: PaletteVar;
	fade: number;
}

export interface SkyArt {
	angle: number;
	glows: Glow[];
	sky: { color: PaletteVar; at: number }[];
}

export const SIGNATURE_ART: SkyArt = {
	angle: 180,
	glows: [
		{ size: [70, 38], at: [50, 104], color: '--g5', fade: 70 },
		{ size: [120, 45], at: [50, 100], color: '--g3', fade: 72 }
	],
	sky: [
		{ color: '--g-deep', at: 0 },
		{ color: '--g1', at: 32 },
		{ color: '--g2', at: 62 },
		{ color: '--g3', at: 86 },
		{ color: '--g4', at: 100 }
	]
};

export const HERO_SKY: SkyArt = {
	angle: 180,
	glows: [
		{ size: [45, 30], at: [50, 108], color: '--glow-sun', fade: 72 },
		{ size: [110, 38], at: [50, 104], color: '--glow-halo', fade: 72 }
	],
	sky: [
		{ color: '--g-deep', at: 0 },
		{ color: '--g-deep', at: 30 },
		{ color: '--g1', at: 58 },
		{ color: '--g2', at: 80 },
		{ color: '--g3', at: 93 },
		{ color: '--g4', at: 100 }
	]
};

export function artFor(seed?: string): SkyArt {
	return seed === undefined ? SIGNATURE_ART : skyFromSeed(seed);
}

function skyFromSeed(seed: string): SkyArt {
	const random = seededRandom(hash(seed));
	const between = (min: number, max: number) => Math.round(min + random() * (max - min));
	const pick = <T>(options: readonly T[]): T => options[Math.floor(random() * options.length)];

	const sunX = between(18, 82);
	const haloX = sunX + between(-15, 15);

	const middle: PaletteVar[] = pick([
		['--g1', '--g2', '--g3'],
		['--g1', '--g3', '--g2'],
		['--g1', '--g2'],
		['--g1', '--g3'],
		['--g2', '--g1', '--g3']
	]);
	const horizon: PaletteVar = pick(['--g3', '--g4', '--g5']);
	const deepUntil = between(0, 22);
	const step = (100 - deepUntil) / (middle.length + 1);
	const sky = [
		{ color: '--g-deep' as const, at: 0 },
		{ color: '--g-deep' as const, at: deepUntil },
		...middle.map((color, i) => ({ color, at: Math.round(deepUntil + step * (i + 1) + between(-6, 6)) })),
		{ color: horizon, at: 100 }
	];

	return {
		angle: between(166, 194),
		glows: [
			{ size: [between(50, 95), between(26, 44)], at: [sunX, between(98, 108)], color: pick(['--g5', '--g4']), fade: between(62, 74) },
			{ size: [between(100, 150), between(36, 56)], at: [haloX, between(96, 104)], color: pick(['--g3', '--g2']), fade: 72 }
		],
		sky
	};
}

// 32-bit FNV-1a.
function hash(text: string): number {
	let h = 0x811c9dc5;
	for (let i = 0; i < text.length; i++) {
		h ^= text.charCodeAt(i);
		h = Math.imul(h, 0x01000193);
	}
	return h >>> 0;
}

// mulberry32: deterministic PRNG in [0, 1).
function seededRandom(seed: number): () => number {
	let state = seed;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

// `colour` says how a palette variable is written: `var(--g3)` unless the caller reads a copy of it.
export function toBackground(
	{ angle, glows, sky }: SkyArt,
	colour: (name: PaletteVar) => string = (name) => `var(${name})`
): string {
	const radials = glows.map(
		({ size: [w, h], at: [x, y], color, fade }) =>
			`radial-gradient(${w}% ${h}% at ${x}% ${y}%, ${colour(color)}, transparent ${fade}%)`
	);
	const vertical = `linear-gradient(${angle}deg, ${sky.map(({ color, at }) => `${colour(color)} ${at}%`).join(', ')})`;
	return [...radials, vertical].join(', ');
}

// Characters that aren't valid in a CSS identifier (plus `_`, the escape char) become `_<hex>_`,
// so two different slugs never produce the same transition name.
export function archTransitionName(slug: string): string {
	return `arch-${slug.replace(/[^a-zA-Z0-9-]/gu, (char) => `_${char.codePointAt(0)!.toString(16)}_`)}`;
}
