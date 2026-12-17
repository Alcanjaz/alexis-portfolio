/**
 * El arte del sitio es un cielo: amanecer de día, atardecer de noche. Un degradé vertical del
 * cenit al horizonte, con un sol bajo que brilla sobre la base. Todo sale de las variables CSS
 * de la paleta, así el mismo arte sigue al tema.
 *
 * Lo usan el cielo del hero (a todo el ancho) y los arcos (ventanas al mismo cielo).
 * `artFor(seed)` es la entrada de los arcos: sin seed, el arte firma. El arte por post
 * (Paper & Arches 05) se enchufa acá: un hash puro del slug mueve el sol y el horizonte y
 * elige la mezcla — misma seed, mismo arte.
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
	/** Resplandores; los primeros se pintan arriba. */
	glows: Glow[];
	/** El cielo de arriba hacia abajo: cada parada con su altura en %. */
	sky: { color: PaletteVar; at: number }[];
}

/** El arte de los arcos sin seed: un amanecer en una ventana angosta y alta. */
export const SIGNATURE_ART: SkyArt = {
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
	// El arte por post llega en el ticket 05; hasta entonces todos los arcos dibujan la firma.
	void seed;
	return SIGNATURE_ART;
}

/** El arte como valor de `background` CSS. */
export function toBackground({ glows, sky }: SkyArt): string {
	const radials = glows.map(
		({ size: [w, h], at: [x, y], color, fade }) =>
			`radial-gradient(${w}% ${h}% at ${x}% ${y}%, var(${color}), transparent ${fade}%)`
	);
	const vertical = `linear-gradient(to bottom, ${sky.map(({ color, at }) => `var(${color}) ${at}%`).join(', ')})`;
	return [...radials, vertical].join(', ');
}
