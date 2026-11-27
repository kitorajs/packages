import { ColorTokens, Scheme, Theme } from "./theme.js";
//#region src/core/export.d.ts
/** The pluggable seam: one export format. */
export interface ThemeExporter {
  readonly id: string;
  readonly label: string;
  /** The language the output is in, for a code view's highlighter (`css`, `js`, `json`). */
  readonly language: string;
  /** A file name to suggest on download. */
  readonly filename: string;
  readonly export: (theme: Theme) => string;
}
/** Where scheme blocks go: `:root` + `.dark` by default (the class src/styles.css switches on). */
export interface CssSelectors {
  readonly light: string;
  readonly dark: string;
}
/** Kitora's selectors: `:root` for light and `.dark` for dark. */
export declare const DEFAULT_SELECTORS: CssSelectors;
/** The non-colour variables (radius base, spacing unit, density sizes) a scheme-independent block carries. */
export declare function foundationVariables(theme: Theme): ReadonlyArray<readonly [string, string]>;
/** The brand ramp as `brand-50` … `brand-950` variables. */
export declare function brandVariables(theme: Theme): ReadonlyArray<readonly [string, string]>;
/** One scheme's colour variables. */
export declare function colorVariables(tokens: ColorTokens): ReadonlyArray<readonly [string, string]>;
/** Every variable of one scheme, foundations first (what an inline `style` or a scoped block needs). */
export declare function schemeVariables(theme: Theme, scheme: Scheme): ReadonlyArray<readonly [string, string]>;
/**
 * The theme as plain CSS: foundations, the brand ramp and light colours on `selectors.light`, dark
 * colours on `selectors.dark`. With `only` set, a single scheme's full set goes on `selectors.light`
 * (a subtree pinned to one scheme).
 */
export declare function toCss(theme: Theme, selectors?: CssSelectors, only?: Scheme): string;
/** A Tailwind v4 stylesheet: the CSS variables plus an `@theme inline` block wiring them to utilities. */
export declare function toTailwindV4(theme: Theme): string;
/** A Tailwind v3 `tailwind.config.js`: colours and radii point at the CSS variables (ship {@link toCss} beside it). */
export declare function toTailwindV3(theme: Theme): string;
/** Design-token JSON (W3C DTCG shape: `$value` / `$type`), both schemes plus foundations, with hex fallbacks. */
export declare function toTokensJson(theme: Theme): string;
/** The built-in formats, in the order the designer's Export tabs show them. */
export declare const DEFAULT_EXPORTERS: readonly ThemeExporter[];
//#endregion