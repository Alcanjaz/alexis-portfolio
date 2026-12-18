/**
 * El arte del sitio es un cielo: amanecer de día, atardecer de noche. Un degradé vertical del
 * cenit al horizonte, con un sol bajo que brilla sobre la base. Todo sale de las variables CSS
 * de la paleta, así el mismo arte sigue al tema.
 *
 * Lo usan el cielo del hero (a todo el ancho) y los arcos (ventanas al mismo cielo).
 * `artFor(seed)` es la entrada de los arcos: sin seed, el arte firma; con el slug de un post,
 * su cielo propio — un hash puro del slug mueve el sol y su halo, inclina el cielo y elige qué
 * colores de la paleta entran y en qué orden. Misma seed, mismo arte, en cada build.
 */

/** Paradas de la paleta en global.css, del cenit (`--g-deep`) al sol (`--g5`). */
export type PaletteVar = '--g-deep' | '--g1' | '--g2' | '--g3' | '--g4' | '--g5';

/** Un resplandor radial sobre el cielo (el sol y su halo). */
export interface Glow {
	/** Tamaño de la elipse, en % de la caja. */
	size: [number, number];
	/** Centro de la elipse, en % de la caja. */
	at: [number, number];
	color: PaletteVar;
	/** Dónde el color se funde a transparente, en %. */
	fade: number;
}

export interface SkyArt {
	/** Ángulo del degradé del cielo, en grados CSS: 180 es de arriba hacia abajo. */
	angle: number;
	/** Resplandores; los primeros se pintan arriba. */
	glows: Glow[];
	/** El cielo de arriba hacia abajo: cada parada con su altura en %. */
	sky: { color: PaletteVar; at: number }[];
}

/** El arte de los arcos sin seed: un amanecer en una ventana angosta y alta. */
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

/**
 * El cielo del hero: ancho y bajo. La parte profunda dura más (el texto crema vive ahí) y el
 * amanecer queda pegado al borde inferior.
 */
export const HERO_SKY: SkyArt = {
	angle: 180,
	glows: [
		{ size: [45, 30], at: [50, 108], color: '--g5', fade: 72 },
		{ size: [110, 38], at: [50, 104], color: '--g3', fade: 72 }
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

/**
 * El cielo de un post. Varía dentro de lo que sigue leyéndose como cielo: arriba siempre lo
 * profundo, el sol siempre bajo; cambian dónde sale el sol, cuánto brilla, la inclinación y la
 * mezcla de colores del medio.
 */
function skyFromSeed(seed: string): SkyArt {
	const random = seededRandom(hash(seed));
	const between = (min: number, max: number) => Math.round(min + random() * (max - min));
	const pick = <T>(options: readonly T[]): T => options[Math.floor(random() * options.length)];

	const sunX = between(18, 82);
	// El halo acompaña al sol, corrido un poco hacia algún lado.
	const haloX = sunX + between(-15, 15);

	// Los colores del medio: siempre --g1, más uno o dos de los cálidos, a veces cruzados.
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

/** FNV-1a de 32 bits: un número estable por texto. */
function hash(text: string): number {
	let h = 0x811c9dc5;
	for (let i = 0; i < text.length; i++) {
		h ^= text.charCodeAt(i);
		h = Math.imul(h, 0x01000193);
	}
	return h >>> 0;
}

/** mulberry32: una secuencia de números en [0, 1) que solo depende de la semilla. */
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

/** El arte como valor de `background` CSS. */
export function toBackground({ angle, glows, sky }: SkyArt): string {
	const radials = glows.map(
		({ size: [w, h], at: [x, y], color, fade }) =>
			`radial-gradient(${w}% ${h}% at ${x}% ${y}%, var(${color}), transparent ${fade}%)`
	);
	const vertical = `linear-gradient(${angle}deg, ${sky.map(({ color, at }) => `var(${color}) ${at}%`).join(', ')})`;
	return [...radials, vertical].join(', ');
}

/**
 * Nombre de view transition del arco de un post: el mismo en las listas y en el header del
 * artículo, así el arco se transforma de una página a la otra. Como es por slug, cada página
 * puede tener a lo sumo un arco por post. Lo que no entra en un identificador CSS (y el `_`, que
 * hace de escape) pasa a `_<código hex>_`, así dos slugs distintos nunca dan el mismo nombre.
 */
export function archTransitionName(slug: string): string {
	return `arch-${slug.replace(/[^a-zA-Z0-9-]/gu, (char) => `_${char.codePointAt(0)!.toString(16)}_`)}`;
}
