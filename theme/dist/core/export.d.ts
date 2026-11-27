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
/**
 * The rest of Kitora's default look, beyond the generated colours, radius and type scale: the values the Kitora site's
 * own stylesheet (src/styles.css) defines, so an app built from {@link toTailwindV4} looks like the site by default.
 * src/__tests__/site-theme-export.test.ts fails when the site and these drift apart.
 */
export declare const KITORA_FOUNDATIONS: {
  /** Geist (the host loads it, e.g. `@fontsource-variable/geist`), then a metric-matched local fallback, then the system face. */
  readonly fonts: {
    readonly sans: "'Geist Variable', 'Geist Fallback', ui-sans-serif, system-ui, sans-serif";
    readonly mono: "'Geist Mono Variable', 'Geist Mono Fallback', ui-monospace, \"SF Mono\", Menlo, monospace";
    readonly heading: "var(--font-sans)";
  };
  readonly tracking: {
    readonly tighter: "-0.04em";
    readonly tight: "-0.02em";
    readonly normal: "0em";
    readonly wide: "0.02em";
    readonly wider: "0.06em";
  };
  /** A design language may replace each step through `--dk-base-shadow-<step>` (the theme's DOM adapter writes it). */
  readonly shadows: {
    readonly xs: "var(--dk-base-shadow-xs, 0 1px 0 0 rgb(0 0 0 / 0.04))";
    readonly sm: "var(--dk-base-shadow-sm, 0 1px 2px 0 rgb(0 0 0 / 0.06), 0 1px 3px 0 rgb(0 0 0 / 0.05))";
    readonly md: "var(--dk-base-shadow-md, 0 2px 4px -1px rgb(0 0 0 / 0.06), 0 4px 8px -2px rgb(0 0 0 / 0.06))";
    readonly lg: "var(--dk-base-shadow-lg, 0 8px 16px -4px rgb(0 0 0 / 0.08), 0 4px 6px -2px rgb(0 0 0 / 0.05))";
    readonly xl: "var(--dk-base-shadow-xl, 0 24px 48px -12px rgb(0 0 0 / 0.18))";
    readonly "2xl": "var(--dk-base-shadow-2xl, 0 25px 50px -12px rgb(0 0 0 / 0.25))";
  };
  /** Status colours, the same in both schemes. */
  readonly status: {
    readonly success: "oklch(0.78 0.16 162)";
    readonly "success-foreground": "oklch(0.16 0.02 162)";
    readonly warning: "oklch(0.82 0.15 75)";
    readonly "warning-foreground": "oklch(0.20 0.05 75)";
    readonly danger: "oklch(0.68 0.20 22)";
    readonly "danger-foreground": "oklch(0.99 0 0)";
    readonly info: "oklch(0.72 0.13 235)";
    readonly "info-foreground": "oklch(0.99 0 0)";
  };
  readonly ease: {
    readonly "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)";
    readonly "in-out-soft": "cubic-bezier(0.65, 0, 0.35, 1)";
  };
  readonly duration: {
    readonly instant: "50ms";
    readonly fast: "150ms";
    readonly base: "200ms";
    readonly slow: "300ms";
  };
  /** Chart colours per scheme. The sidebar's are theme tokens (SIDEBAR_TOKENS), derived from each theme's surfaces. */
  readonly light: {
    readonly "chart-1": "oklch(0.87 0 0)";
    readonly "chart-2": "oklch(0.556 0 0)";
    readonly "chart-3": "oklch(0.439 0 0)";
    readonly "chart-4": "oklch(0.371 0 0)";
    readonly "chart-5": "oklch(0.269 0 0)";
  };
  readonly dark: {
    readonly "chart-1": "oklch(0.87 0 0)";
    readonly "chart-2": "oklch(0.556 0 0)";
    readonly "chart-3": "oklch(0.439 0 0)";
    readonly "chart-4": "oklch(0.371 0 0)";
    readonly "chart-5": "oklch(0.269 0 0)";
  };
};
/**
 * Geist's metrics on Arial (Liberation Sans where Arial is missing) and Geist Mono's on Courier New: the faces text
 * shows until Geist arrives, measured so the swap keeps line breaks and heights (the site's own fallback faces).
 */
export declare const GEIST_FALLBACK_FACES = "@font-face {\n  font-family: \"Geist Fallback\";\n  font-weight: 100 500;\n  src: local(\"Arial\"), local(\"ArialMT\"), local(\"Liberation Sans\"), local(\"LiberationSans\"), local(\"Helvetica\");\n  size-adjust: 100.62%;\n  ascent-override: 99.87%;\n  descent-override: 29.32%;\n  line-gap-override: 0%;\n}\n@font-face {\n  font-family: \"Geist Fallback\";\n  font-weight: 600 900;\n  src: local(\"Arial Bold\"), local(\"Arial-BoldMT\"), local(\"Liberation Sans Bold\"), local(\"LiberationSans-Bold\"), local(\"Helvetica Bold\");\n  size-adjust: 99.47%;\n  ascent-override: 101.03%;\n  descent-override: 29.65%;\n  line-gap-override: 0%;\n}\n@font-face {\n  font-family: \"Geist Mono Fallback\";\n  src: local(\"Courier New\"), local(\"Liberation Mono\"), local(\"Cousine\");\n  size-adjust: 100%;\n  ascent-override: 101%;\n  descent-override: 30%;\n  line-gap-override: 0%;\n}";
/**
 * The base rules the components' classes and the site's look rely on: a bare `border`, `border-t` or `outline` takes
 * the theme's border and (half-strength) ring colour (Tailwind v4's own default is `currentColor`, which drew a dialog
 * footer's rule in the text colour); the page's font, colours and colour scheme; the selection colour; the hand cursor
 * on controls (Tailwind v4 sets buttons to the default arrow); the keyboard focus ring. The same rules as the site's.
 */
export declare const TAILWIND_V4_BASE = "@layer base {\n  * {\n    border-color: var(--color-border);\n    outline-color: color-mix(in oklab, var(--color-ring) 50%, transparent);\n  }\n  html {\n    font-family: var(--font-sans);\n    color-scheme: light;\n  }\n  html.dark {\n    color-scheme: dark;\n  }\n  body {\n    background: var(--color-background);\n    color: var(--color-foreground);\n    font-feature-settings: \"ss01\", \"cv11\";\n    -webkit-font-smoothing: antialiased;\n    -moz-osx-font-smoothing: grayscale;\n    text-rendering: optimizeLegibility;\n  }\n  ::selection {\n    background: var(--color-primary);\n    color: var(--color-primary-foreground);\n  }\n  button:not(:disabled),\n  [role=\"button\"]:not(:disabled),\n  [role=\"checkbox\"]:not([aria-disabled=\"true\"]),\n  a[href],\n  summary {\n    cursor: pointer;\n  }\n  :focus-visible {\n    outline: 2px solid var(--color-ring);\n    outline-offset: 2px;\n    border-radius: var(--radius-xs);\n  }\n}";
/**
 * A Tailwind v4 stylesheet with Kitora's default look: the CSS variables, an `@theme inline` block wiring them (and the
 * fonts, tracking, shadows, status and chart colours and motion of {@link KITORA_FOUNDATIONS}) to utilities, the Geist fallback
 * faces and the base rules. It starts with `@import "tailwindcss"`; the host loads Geist itself.
 */
export declare function toTailwindV4(theme: Theme): string;
/** A Tailwind v3 `tailwind.config.js`: colours and radii point at the CSS variables (ship {@link toCss} beside it). */
export declare function toTailwindV3(theme: Theme): string;
/** Design-token JSON (W3C DTCG shape: `$value` / `$type`), both schemes plus foundations, with hex fallbacks. */
export declare function toTokensJson(theme: Theme): string;
/** The built-in formats, in the order the designer's Export tabs show them. */
export declare const DEFAULT_EXPORTERS: readonly ThemeExporter[];
//#endregion