import { Oklch } from "./color.js";
//#region src/core/contrast.d.ts
/** What a foreground/background pair is used for; it decides the minimum ratio. */
export declare const CONTRAST_USES: readonly ["text", "large-text", "ui"];
/** One of {@link CONTRAST_USES}: text, large text or non-text UI. */
export type ContrastUse = (typeof CONTRAST_USES)[number];
/** WCAG 2.2 minimums: SC 1.4.3 (AA text), 1.4.6 (AAA text), 1.4.11 (non-text UI, 3:1). */
export declare const WCAG: {
  readonly AA_TEXT: 4.5;
  readonly AA_LARGE: 3;
  readonly AAA_TEXT: 7;
  readonly AAA_LARGE: 4.5;
  readonly UI: 3;
};
/** The grade a ratio earns for one use, best first. */
export declare const CONTRAST_LEVELS: readonly ["AAA", "AA", "fail"];
/** One of {@link CONTRAST_LEVELS}: the grade a ratio earns. */
export type ContrastLevel = (typeof CONTRAST_LEVELS)[number];
/** The pluggable seam: a function scoring a pair plus what score each use must reach. */
export interface ContrastAlgorithm {
  readonly id: string;
  /** The score of `fg` on `bg` (both opaque). Higher is more readable. */
  readonly score: (fg: Oklch, bg: Oklch) => number;
  /** The minimum score for AA and AAA per use. */
  readonly thresholds: { readonly [U in ContrastUse]: {
    readonly AA: number;
    readonly AAA: number;
  }; };
  /** How a score prints (`4.52:1`). */
  readonly format: (score: number) => string;
}
/** WCAG 2 contrast ratio, 1–21. Translucent foregrounds are composited over the background first. */
export declare function contrastRatio(fg: Oklch, bg: Oklch): number;
/** The default algorithm: WCAG 2.x ratios. */
export declare const wcag2: ContrastAlgorithm;
/** The level a score earns for a use under an algorithm. */
export declare function contrastLevel(score: number, use?: ContrastUse, algorithm?: ContrastAlgorithm): ContrastLevel;
/**
 * `fg` with its lightness moved the smallest distance that gives `target` against `bg` (hue and chroma
 * kept as authored; the ratio is measured as the screen clips it). It goes darker or lighter, whichever side of the background can
 * reach the target with the smaller change; when neither can, the extreme with the better ratio wins.
 */
export declare function ensureContrast(fg: Oklch, bg: Oklch, target: number, algorithm?: ContrastAlgorithm): Oklch;
/**
 * `fg` with its lightness moved the smallest distance that gives `target` as text on its OWN tint: `fg` at
 * `alpha` painted over `under` (a soft button's `bg-destructive/10`, a badge's `/20`). The tint follows the
 * colour, so this is a separate search from {@link ensureContrast}: it moves away from `under` (darker on a
 * light surface, lighter on a dark one), snapped outwards to the printed precision. When even the extreme
 * falls short, the extreme is returned (it is the best there is).
 */
export declare function ensureContrastOnTint(fg: Oklch, under: Oklch, alpha: number, target: number, algorithm?: ContrastAlgorithm): Oklch;
/**
 * A focus-ring colour from a brand colour: the lowest opacity, from `minAlpha` upwards in 5% steps,
 * whose composite reaches `target` (WCAG 2.2 SC 1.4.11 non-text, 3:1 by default) on EVERY backdrop
 * the ring is drawn over (background, card, muted). When even the opaque colour falls short (a light
 * amber on white) its lightness is moved with {@link ensureContrast} against the worst backdrop first.
 * The returned colour carries the alpha, so `ring-ring` (no extra `/NN` opacity) is the full ring.
 */
export declare function focusRing(color: Oklch, backdrops: readonly Oklch[], minAlpha: number, target?: number, algorithm?: ContrastAlgorithm): Oklch;
/** Of `candidates`, the one that reads best on `bg` (e.g. white vs near-black text on a brand fill). */
export declare function bestForeground(bg: Oklch, candidates: readonly Oklch[], algorithm?: ContrastAlgorithm): Oklch;
/** A named pair to audit: token names without the leading `--`. */
export interface ContrastPair {
  readonly fg: string;
  readonly bg: string;
  readonly use: ContrastUse;
  /** Why the pair matters, for the report. */
  readonly label: string;
}
/** The pairs every theme in this repo must keep readable (the ones src/styles.css comments argue about). */
export declare const DEFAULT_CONTRAST_PAIRS: readonly ContrastPair[];
/** One audited pair. */
export interface ContrastResult extends ContrastPair {
  readonly score: number;
  readonly level: ContrastLevel;
  readonly formatted: string;
}
/**
 * Audits `pairs` against a token map (name → colour). Pairs whose tokens are missing or unparsed are
 * returned in `missing` rather than silently dropped, so a typo in a pair list is visible.
 */
export declare function auditContrast(tokens: ReadonlyMap<string, Oklch>, pairs?: readonly ContrastPair[], algorithm?: ContrastAlgorithm): {
  readonly results: readonly ContrastResult[];
  readonly missing: readonly ContrastPair[];
};
//#endregion