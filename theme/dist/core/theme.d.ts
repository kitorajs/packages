import { Oklch } from "./color.js";
import { ColorScale, DensityName, DensityTokens, RadiusName } from "./scales.js";
//#region src/core/theme.d.ts
/** The colour schemes a theme carries. */
export declare const SCHEMES: readonly ["light", "dark"];
/** One of {@link SCHEMES}: `light` or `dark`. */
export type Scheme = (typeof SCHEMES)[number];
/** Every colour token a theme sets, by its CSS variable name without `--` (the src/styles.css set). */
export declare const COLOR_TOKENS: readonly ["background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary", "primary-foreground", "secondary", "secondary-foreground", "muted", "muted-foreground", "accent", "accent-foreground", "destructive", "destructive-foreground", "border", "border-strong", "input", "ring", "surface-1", "surface-2", "surface-3", "sidebar", "sidebar-foreground", "sidebar-primary", "sidebar-primary-foreground", "sidebar-accent", "sidebar-accent-foreground", "sidebar-border", "sidebar-ring"];
/**
 * The sidebar's tokens (`@kitora/sidebar` reads `--sidebar`, `--sidebar-foreground` and `--sidebar-border`; the rest
 * keep the shadcn names an app's own sidebar classes use). Each is derived from the theme's own surfaces, so a brand,
 * a tinted neutral or a language that paints its own surfaces reaches the sidebar; an override sets one directly.
 */
export declare const SIDEBAR_TOKENS: readonly ["sidebar", "sidebar-foreground", "sidebar-primary", "sidebar-primary-foreground", "sidebar-accent", "sidebar-accent-foreground", "sidebar-border", "sidebar-ring"];
/** One of {@link SIDEBAR_TOKENS}. */
export type SidebarToken = (typeof SIDEBAR_TOKENS)[number];
/** One colour token name, a CSS variable name without `--`. */
export type ColorToken = (typeof COLOR_TOKENS)[number];
/** One colour per token: a whole scheme's palette. */
export type ColorTokens = { readonly [T in ColorToken]: Oklch; };
/** The neutral greys' tint: src/styles.css uses hue 285 at chroma 0.005 (a cool, barely-there violet). */
export interface NeutralTint {
  readonly hue: number;
  readonly chroma: number;
}
/** Everything a theme is generated from. */
export interface ThemeConfig {
  /** The brand colour; any CSS colour text {@link parseColor} reads, or an OKLCH value. */
  readonly brand: Oklch;
  /**
   * The brand colour for the dark scheme, when a brand has its own (a lighter, calmer tint for dark backgrounds). It
   * seeds dark mode's `primary` as given, still fitted for contrast. Without it, dark mode raises `brand` to the dark
   * fill floor (L 0.78), except the default brand ({@link DEFAULT_BRAND}), which comes with {@link DEFAULT_BRAND_DARK}.
   */
  readonly brandDark?: Oklch;
  readonly neutral: NeutralTint;
  /** Base radius in rem (`--radius`). */
  readonly radius: number;
  readonly density: DensityName;
  /** Minimum ratio for every text pair (4.5 = WCAG AA, 7 = AAA). */
  readonly contrast: number;
  /** Hue of the destructive colour, degrees. */
  readonly destructiveHue: number;
}
/**
 * The brand accent, Kitora's cobalt (`#4767D3`, oklch(0.549 0.17 268)), at the light-mode L that clears AA as text on
 * its own 15% tint over the page, a card, a popup and `muted` (src/styles.css `--primary`, #3A58C3). The brand hex
 * itself reads 5.06:1 on white but 4.29:1 on that tint over `muted`; the logo keeps the brand hex.
 */
export declare const DEFAULT_BRAND: Oklch;
/** The brand accent for dark backgrounds (`#8AA8F7`): dark mode's `primary` (src/styles.css `.dark --primary`). */
export declare const DEFAULT_BRAND_DARK: Oklch;
/** The config that reproduces src/styles.css. */
export declare const DEFAULT_THEME_CONFIG: ThemeConfig;
/**
 * How much of `muted` the sidebar's surface carries over the page background: a step off the content, in the theme's
 * own neutrals (the mix an app wrote by hand before the theme emitted it: `color-mix(in oklab, var(--muted) 55%, var(--background))`).
 */
export declare const SIDEBAR_MUTED_MIX = 0.55;
/**
 * The strongest tint of the destructive colour that carries destructive text, per scheme: light mode's
 * soft button hover (`bg-destructive/15`), dark mode's badge and menu-item highlight (`dark:bg-destructive/20`).
 * A weaker tint reads better, so passing at these covers every softer one (`/5`, `/8`, `/10`).
 */
export declare const DESTRUCTIVE_SOFT_TINT: { readonly [S in Scheme]: number; };
/**
 * The strongest tint of the brand colour that carries primary text, per scheme: the soft button's hover
 * (`hover:bg-primary/15` in light, `dark:hover:bg-primary/20`). Passing here covers its rest state (`/10`, `/15`)
 * and every softer tint (a selected chip, a 10% badge).
 */
export declare const PRIMARY_SOFT_TINT: { readonly [S in Scheme]: number; };
/** One contrast fix the generator made, for the designer's report. */
export interface ThemeAdjustment {
  readonly scheme: Scheme;
  readonly token: ColorToken;
  readonly from: Oklch;
  readonly to: Oklch;
  readonly reason: string;
}
/** A generated theme. */
export interface Theme {
  readonly config: ThemeConfig;
  /** The per-scheme tokens the theme was built around ({@link buildTheme}'s second argument). */
  readonly overrides: ThemeOverrides;
  readonly light: ColorTokens;
  readonly dark: ColorTokens;
  readonly brandScale: ColorScale;
  readonly neutralScale: ColorScale;
  readonly radius: { readonly [N in RadiusName]: number; };
  readonly density: DensityTokens;
  readonly adjustments: readonly ThemeAdjustment[];
}
/**
 * Tokens a theme is built around, per scheme. A surface or text token (background, card, muted…) is used as
 * given, and the fills are fitted against it; a fill (`primary`, `destructive`) is that fill's seed, fitted
 * like the config's. The labels and the ring are taken as given (they are not re-checked).
 */
export type ThemeOverrides = { readonly [S in Scheme]?: Partial<ColorTokens>; };
/**
 * Generates a theme. Pure and deterministic: the same config (and overrides) always gives the same tokens.
 * `overrides` replaces generated tokens per scheme BEFORE the fills are fitted, so a language that paints its
 * own surfaces (Retro's grey face) still gets a primary and destructive that read on them.
 */
export declare function buildTheme(input?: Partial<ThemeConfig>, overrides?: ThemeOverrides): Theme;
/** A brand from colour text (`#10b981`, `oklch(0.6 0.15 162)`); `null` when it does not parse. */
export declare function brandFrom(text: string): Oklch | null;
/** A theme's colour tokens for one scheme as a name → colour map (what {@link auditContrast} reads). */
export declare function tokenMap(theme: Theme, scheme: Scheme): ReadonlyMap<string, Oklch>;
/** The contrast of a token pair in a theme, for one-off checks. */
export declare function pairRatio(theme: Theme, scheme: Scheme, fg: ColorToken, bg: ColorToken): number;
//#endregion