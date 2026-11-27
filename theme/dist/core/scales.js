import { toGamut } from "./color.js";
//#region src/core/scales.ts
/** Ramp steps, the Tailwind names (`brand-50` … `brand-950`). */
const SCALE_STEPS = [
	50,
	100,
	200,
	300,
	400,
	500,
	600,
	700,
	800,
	900,
	950
];
/** A Tailwind-like curve: near-white 50, mid 500, near-black 950. */
const DEFAULT_SCALE_CURVE = {
	lightness: {
		50: .97,
		100: .935,
		200: .885,
		300: .82,
		400: .74,
		500: .66,
		600: .575,
		700: .495,
		800: .415,
		900: .335,
		950: .255
	},
	chroma: {
		50: .22,
		100: .38,
		200: .6,
		300: .8,
		400: .95,
		500: 1,
		600: 1,
		700: .92,
		800: .8,
		900: .65,
		950: .5
	}
};
/** How far (in steps) pinning the seed onto its nearest step bends the neighbouring steps. */
const ANCHOR_REACH = 3;
/** The step whose curve lightness is closest to `l`. */
function nearestStep(l, curve = DEFAULT_SCALE_CURVE) {
	let best = 500;
	for (const step of SCALE_STEPS) if (Math.abs(curve.lightness[step] - l) < Math.abs(curve.lightness[best] - l)) best = step;
	return best;
}
/**
* An 11-step ramp from one seed, every step in sRGB gamut. With `anchor` (the default) the seed lands
* exactly on its nearest step and the steps around it bend towards it, so the brand colour itself is
* in the ramp; without it the ramp follows the curve and only borrows the seed's hue and chroma.
*/
function generateScale(seed, options = {}) {
	const curve = options.curve ?? DEFAULT_SCALE_CURVE;
	const anchored = options.anchor ?? true;
	const pinned = nearestStep(seed.l, curve);
	const pinIndex = SCALE_STEPS.indexOf(pinned);
	const offset = seed.l - curve.lightness[pinned];
	const entry = (step, index) => {
		if (anchored && step === pinned) return toGamut({
			l: seed.l,
			c: seed.c,
			h: seed.h
		});
		const bend = anchored ? Math.max(0, 1 - Math.abs(index - pinIndex) / ANCHOR_REACH) : 0;
		return toGamut({
			l: curve.lightness[step] + offset * bend,
			c: seed.c * curve.chroma[step],
			h: seed.h
		});
	};
	return mapSteps(entry);
}
/** Builds a per-step record with every step present (a literal, so the type needs no cast). */
function mapSteps(fn) {
	return {
		50: fn(50, 0),
		100: fn(100, 1),
		200: fn(200, 2),
		300: fn(300, 3),
		400: fn(400, 4),
		500: fn(500, 5),
		600: fn(600, 6),
		700: fn(700, 7),
		800: fn(800, 8),
		900: fn(900, 9),
		950: fn(950, 10)
	};
}
/** Radius names and their multiple of the base `--radius`, exactly as src/styles.css derives them. */
const RADIUS_MULTIPLIERS = {
	xs: .5,
	sm: .75,
	md: 1,
	lg: 1.5,
	xl: 2,
	"2xl": 2.5,
	"3xl": 3.5,
	"4xl": 2.6
};
/** The base radius src/styles.css ships, in rem. */
const DEFAULT_RADIUS = .5;
/** The designer's radius range, in rem (0 = square, 1 = very round). */
const RADIUS_RANGE = {
	min: 0,
	max: 1,
	step: .0625
};
/** Every named radius for a base, in rem. */
function radiusScale(base = DEFAULT_RADIUS) {
	const at = (name) => Number((base * RADIUS_MULTIPLIERS[name]).toFixed(4));
	return {
		xs: at("xs"),
		sm: at("sm"),
		md: at("md"),
		lg: at("lg"),
		xl: at("xl"),
		"2xl": at("2xl"),
		"3xl": at("3xl"),
		"4xl": at("4xl")
	};
}
/** The built-in densities. `compact` is the repo's default (Tailwind's 0.25rem spacing unit). */
const DENSITIES = ["compact", "comfortable"];
/** Sizes per density, in rem. */
const DENSITY_TOKENS = {
	compact: {
		spacing: .25,
		controlHeight: 1.75,
		rowPaddingY: .25,
		fontSize: .8125
	},
	comfortable: {
		spacing: .3,
		controlHeight: 2.25,
		rowPaddingY: .5,
		fontSize: .875
	}
};
/** Tailwind's spacing steps a gallery table shows (multiples of the `--spacing` unit). */
const SPACING_STEPS = [
	.5,
	1,
	1.5,
	2,
	3,
	4,
	6,
	8,
	12,
	16
];
/** Each spacing step in rem for a density. */
function spacingScale(density) {
	return SPACING_STEPS.map((step) => ({
		step,
		rem: Number((step * density.spacing).toFixed(4))
	}));
}
/** The type steps src/styles.css defines (`--text-*`), in rem. Tighter than Tailwind's for compact UIs. */
const TYPE_SCALE = {
	"2xs": .6875,
	xs: .75,
	sm: .8125,
	base: .875,
	md: .9375,
	lg: 1.0625,
	xl: 1.25,
	"2xl": 1.5,
	"3xl": 1.875,
	"4xl": 2.5,
	"5xl": 3.5,
	"6xl": 4.5
};
/** The type steps in order, smallest first. */
const TYPE_STEPS = Object.keys(TYPE_SCALE).filter((k) => k in TYPE_SCALE);
/** Rem rounding for a generated scale: quarter pixels at a 16px root. */
const TYPE_ROUND = 64;
/** A modular type scale: `base` rem at step `base`, multiplied by `ratio` per step (1.125 = major second). */
function modularTypeScale(base, ratio) {
	const baseIndex = TYPE_STEPS.indexOf("base");
	const at = (step) => Math.round(base * ratio ** (TYPE_STEPS.indexOf(step) - baseIndex) * TYPE_ROUND) / TYPE_ROUND;
	return {
		"2xs": at("2xs"),
		xs: at("xs"),
		sm: at("sm"),
		base: at("base"),
		md: at("md"),
		lg: at("lg"),
		xl: at("xl"),
		"2xl": at("2xl"),
		"3xl": at("3xl"),
		"4xl": at("4xl"),
		"5xl": at("5xl"),
		"6xl": at("6xl")
	};
}
//#endregion
export { DEFAULT_RADIUS, DEFAULT_SCALE_CURVE, DENSITIES, DENSITY_TOKENS, RADIUS_MULTIPLIERS, RADIUS_RANGE, SCALE_STEPS, SPACING_STEPS, TYPE_SCALE, TYPE_STEPS, generateScale, mapSteps, modularTypeScale, nearestStep, radiusScale, spacingScale };
