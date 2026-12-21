// OKLCH ↔ sRGB (Björn Ottosson's OKLab matrices). The palette is written in OKLCH; the page gets
// hex and rgba, so what renders is exactly the 8-bit colour the values round to.

/** [L 0–1, C, h in degrees], plus an optional alpha. */
export type Oklch = readonly [l: number, c: number, h: number, alpha?: number];

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

/** sRGB channels 0–1, unclamped (out-of-gamut colours fall outside 0–1). */
export function oklchToRgb([l, c, h]: Oklch): [number, number, number] {
	const a = c * Math.cos((h * Math.PI) / 180);
	const b = c * Math.sin((h * Math.PI) / 180);
	const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
	return [
		toGamma(4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_),
		toGamma(-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_),
		toGamma(-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_)
	];
}

export function rgbToOklch([r, g, b]: readonly [number, number, number]): Oklch {
	const [lr, lg, lb] = [r, g, b].map(toLinear);
	const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
	const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
	const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
	const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
	const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
	const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
	const h = (Math.atan2(B, A) * 180) / Math.PI;
	return [L, Math.hypot(A, B), h < 0 ? h + 360 : h];
}

/** 8-bit sRGB channels, clamped to the gamut. */
export const toBytes = (color: Oklch) =>
	oklchToRgb(color).map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255)) as [number, number, number];

export const toHex = (color: Oklch) => `#${toBytes(color).map((v) => v.toString(16).padStart(2, '0')).join('')}`;

/** Hex when opaque; `rgba(r, g, b, a)` when the colour carries an alpha. */
export function toCss(color: Oklch): string {
	const alpha = color[3];
	return alpha === undefined ? toHex(color) : `rgba(${toBytes(color).join(', ')}, ${alpha})`;
}
