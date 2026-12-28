/**
 * A torn paper edge along an element's top, as a clip path: short, uneven steps, the same on every
 * build for a given seed. `depth` is how far down it may cut, in px, and `step` the average length of a
 * step, in % of the width.
 */
export function tear(seed: number, depth: number, step = 0.9): string {
	let state = seed * 7919 + 11;
	const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
	const points = ['0% 100%'];
	let y = 0.5;
	for (let x = 0; x < 100; x += step * (0.5 + random())) {
		y = Math.min(1, Math.max(0, y + (random() - 0.5) * 0.55));
		points.push(`${x.toFixed(2)}% ${(y * depth).toFixed(1)}px`);
	}
	return `polygon(${[...points, `100% ${(y * depth).toFixed(1)}px`, '100% 100%'].join(', ')})`;
}
