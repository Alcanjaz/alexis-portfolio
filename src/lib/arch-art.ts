/**
 * El arte dentro de un arco: una pila de gradientes radiales sobre un color base, todos
 * tomados de las variables CSS de la paleta, así el mismo arte sigue al día (amanecer) y a la
 * noche (atardecer).
 *
 * `artFor(seed)` es la única entrada. Sin seed devuelve el arte firma fijo (el del hero). El
 * arte por post (Paper & Arches 05) se enchufa acá: el slug es la seed y un hash puro elige
 * posiciones, ángulo y orden de la paleta — misma seed, mismo arte.
 */

/** Paradas de la paleta definidas en global.css, por tema. */
export type PaletteVar = '--g1' | '--g2' | '--g3' | '--g4' | '--g5' | '--g-deep';

export interface ArtLayer {
	/** Tamaño de la elipse, en % de la caja del arco. */
	size: [number, number];
	/** Centro de la elipse, en % de la caja del arco. */
	at: [number, number];
	color: PaletteVar;
	/** Dónde el color se funde a transparente, en %. */
	fade: number;
}

export interface ArchArt {
	/** Las primeras se pintan arriba. */
	layers: ArtLayer[];
	base: PaletteVar;
}

/** El arte del hero: la receta original del grain gradient, más una parada profunda abajo. */
export const SIGNATURE_ART: ArchArt = {
	layers: [
		{ size: [130, 120], at: [12, 10], color: '--g1', fade: 58 },
		{ size: [120, 120], at: [85, 14], color: '--g2', fade: 54 },
		{ size: [140, 130], at: [80, 60], color: '--g3', fade: 55 },
		{ size: [150, 150], at: [26, 108], color: '--g4', fade: 58 },
		{ size: [175, 155], at: [58, 122], color: '--g5', fade: 60 },
		{ size: [120, 60], at: [10, 112], color: '--g-deep', fade: 62 }
	],
	base: '--g1'
};

export function artFor(seed?: string): ArchArt {
	// El arte por post llega en el ticket 05; hasta entonces todos los arcos dibujan la firma.
	void seed;
	return SIGNATURE_ART;
}

/** El arte como valor de `background` CSS. */
export function toBackground({ layers, base }: ArchArt): string {
	const gradients = layers.map(
		({ size: [w, h], at: [x, y], color, fade }) =>
			`radial-gradient(${w}% ${h}% at ${x}% ${y}%, var(${color}), transparent ${fade}%)`
	);
	return [...gradients, `var(${base})`].join(', ');
}

let grainFilterCount = 0;

/**
 * Id único por arco para su filtro de grano. Es un contador, no algo aleatorio: así el HTML
 * sale igual en cada build.
 */
export function nextGrainFilterId(): string {
	grainFilterCount += 1;
	return `arch-grain-${grainFilterCount}`;
}
