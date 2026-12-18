let filterCount = 0;

// A counter rather than a random id, so every build produces identical HTML.
export function nextGrainFilterId(): string {
	filterCount += 1;
	return `grain-${filterCount}`;
}
