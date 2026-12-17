let filterCount = 0;

/**
 * Id único para cada filtro de grano de la página. Es un contador, no algo aleatorio: así el
 * HTML sale igual en cada build.
 */
export function nextGrainFilterId(): string {
	filterCount += 1;
	return `grain-${filterCount}`;
}
