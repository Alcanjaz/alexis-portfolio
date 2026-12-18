/**
 * Fechas de los posts. `pubDate` es medianoche UTC: todo se formatea en UTC para no mostrar el día
 * anterior en zonas al oeste.
 */

/** "14 de septiembre de 2026". */
export const longDate = (date: Date) =>
	date.toLocaleDateString('es-AR', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** "14 sep 2026", para filas en mobile. es-AR abrevia "sept.": el slice deja tres letras sin punto. */
export const shortDate = (date: Date) =>
	`${date.getUTCDate()} ${date.toLocaleDateString('es-AR', { month: 'short', timeZone: 'UTC' }).slice(0, 3)} ${date.getUTCFullYear()}`;

/** El valor de `datetime` de un `<time>`: "2026-09-14". */
export const isoDay = (date: Date) => date.toISOString().slice(0, 10);
