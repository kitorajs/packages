import { Oklch } from "./color.js";
//#region src/core/scales.d.ts
/** Ramp steps, the Tailwind names (`brand-50` … `brand-950`). */
export declare const SCALE_STEPS: readonly [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
/** One ramp step, `50` … `950`. */
export type ScaleStep = (typeof SCALE_STEPS)[number];
/** One ramp: a colour per step, light to dark. */
export type ColorScale = { readonly [S in ScaleStep]: Oklch; };
/** How a ramp is shaped: a lightness per step and a share of the seed's chroma per step. */
export interface ScaleCurve {
  readonly lightness: { readonly [S in ScaleStep]: number; };
  /** 0–1 share of the seed chroma; tints and shades carry less colour than the middle. */
  readonly chroma: { readonly [S in ScaleStep]: number; };
}
/** A Tailwind-like curve: near-white 50, mid 500, near-black 950. */
export declare const DEFAULT_SCALE_CURVE: ScaleCurve;
/** The step whose curve lightness is closest to `l`. */
export declare function nearestStep(l: number, curve?: ScaleCurve): ScaleStep;
/**
 * An 11-step ramp from one seed, every step in sRGB gamut. With `anchor` (the default) the seed lands
 * exactly on its nearest step and the steps around it bend towards it, so the brand colour itself is
 * in the ramp; without it the ramp follows the curve and only borrows the seed's hue and chroma.
 */
export declare function generateScale(seed: Oklch, options?: {
  readonly curve?: ScaleCurve;
  readonly anchor?: boolean;
}): ColorScale;
/** Builds a per-step record with every step present (a literal, so the type needs no cast). */
export declare function mapSteps<T>(fn: (step: ScaleStep, index: number) => T): { readonly [S in ScaleStep]: T; };
/** Radius names and their multiple of the base `--radius`, exactly as src/styles.css derives them. */
export declare const RADIUS_MULTIPLIERS: {
  readonly xs: 0.5;
  readonly sm: 0.75;
  readonly md: 1;
  readonly lg: 1.5;
  readonly xl: 2;
  readonly "2xl": 2.5;
  readonly "3xl": 3.5;
  readonly "4xl": 2.6;
};
/** One named radius, `xs` … `4xl`. */
export type RadiusName = keyof typeof RADIUS_MULTIPLIERS;
/** The base radius src/styles.css ships, in rem. */
export declare const DEFAULT_RADIUS = 0.5;
/** The designer's radius range, in rem (0 = square, 1 = very round). */
export declare const RADIUS_RANGE: {
  readonly min: 0;
  readonly max: 1;
  readonly step: 0.0625;
};
/** Every named radius for a base, in rem. */
export declare function radiusScale(base?: number): { readonly [N in RadiusName]: number; };
/** The built-in densities. `compact` is the repo's default (Tailwind's 0.25rem spacing unit). */
export declare const DENSITIES: readonly ["compact", "comfortable"];
/** One of {@link DENSITIES}: `compact` or `comfortable`. */
export type DensityName = (typeof DENSITIES)[number];
/**
 * What a density sets. `spacing` is Tailwind v4's `--spacing` unit, which every `h-7`, `px-2`, `gap-1`
 * multiplies, so one variable re-flows every kit component; the rest are named sizes a component can
 * read directly (`h-(--density-control-h)`).
 */
export interface DensityTokens {
  readonly spacing: number;
  readonly controlHeight: number;
  readonly rowPaddingY: number;
  readonly fontSize: number;
}
/** Sizes per density, in rem. */
export declare const DENSITY_TOKENS: { readonly [D in DensityName]: DensityTokens; };
/** Tailwind's spacing steps a gallery table shows (multiples of the `--spacing` unit). */
export declare const SPACING_STEPS: readonly [0.5, 1, 1.5, 2, 3, 4, 6, 8, 12, 16];
/** Each spacing step in rem for a density. */
export declare function spacingScale(density: DensityTokens): ReadonlyArray<{
  readonly step: number;
  readonly rem: number;
}>;
/** The type steps src/styles.css defines (`--text-*`), in rem. Tighter than Tailwind's for compact UIs. */
export declare const TYPE_SCALE: {
  readonly "2xs": 0.6875;
  readonly xs: 0.75;
  readonly sm: 0.8125;
  readonly base: 0.875;
  readonly md: 0.9375;
  readonly lg: 1.0625;
  readonly xl: 1.25;
  readonly "2xl": 1.5;
  readonly "3xl": 1.875;
  readonly "4xl": 2.5;
  readonly "5xl": 3.5;
  readonly "6xl": 4.5;
};
/** One type step name, `2xs` … `6xl`. */
export type TypeStep = keyof typeof TYPE_SCALE;
/** The type steps in order, smallest first. */
export declare const TYPE_STEPS: ("xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "2xs" | "base" | "3xl" | "4xl" | "5xl" | "6xl")[];
/** A modular type scale: `base` rem at step `base`, multiplied by `ratio` per step (1.125 = major second). */
export declare function modularTypeScale(base: number, ratio: number): { readonly [S in TypeStep]: number; };
//#endregion