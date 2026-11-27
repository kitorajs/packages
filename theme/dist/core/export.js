import { formatHex, formatOklch } from "./color.js";
import { RADIUS_MULTIPLIERS, SCALE_STEPS, TYPE_SCALE } from "./scales.js";
import { COLOR_TOKENS } from "./theme.js";
//#region src/core/export.ts
/** Kitora's selectors: `:root` for light and `.dark` for dark. */
const DEFAULT_SELECTORS = {
	light: ":root",
	dark: ".dark"
};
const rem = (x) => `${x}rem`;
const decl = (name, value) => `  --${name}: ${value};`;
/** The non-colour variables (radius base, spacing unit, density sizes) a scheme-independent block carries. */
function foundationVariables(theme) {
	return [
		["radius", rem(theme.config.radius)],
		["spacing", rem(theme.density.spacing)],
		["density-control-h", rem(theme.density.controlHeight)],
		["density-row-py", rem(theme.density.rowPaddingY)],
		["density-text", rem(theme.density.fontSize)]
	];
}
/** The brand ramp as `brand-50` … `brand-950` variables. */
function brandVariables(theme) {
	return SCALE_STEPS.map((step) => [`brand-${step}`, formatOklch(theme.brandScale[step])]);
}
/** One scheme's colour variables. */
function colorVariables(tokens) {
	return COLOR_TOKENS.map((t) => [t, formatOklch(tokens[t])]);
}
/** Every variable of one scheme, foundations first (what an inline `style` or a scoped block needs). */
function schemeVariables(theme, scheme) {
	return [
		...foundationVariables(theme),
		...brandVariables(theme),
		...colorVariables(theme[scheme])
	];
}
const block = (selector, vars) => `${selector} {\n${vars.map(([n, v]) => decl(n, v)).join("\n")}\n}`;
/**
* The theme as plain CSS: foundations, the brand ramp and light colours on `selectors.light`, dark
* colours on `selectors.dark`. With `only` set, a single scheme's full set goes on `selectors.light`
* (a subtree pinned to one scheme).
*/
function toCss(theme, selectors = DEFAULT_SELECTORS, only) {
	if (only) return block(selectors.light, schemeVariables(theme, only));
	return `${block(selectors.light, schemeVariables(theme, "light"))}\n\n${block(selectors.dark, colorVariables(theme.dark))}\n`;
}
/** The radius names as Tailwind `--radius-*` theme variables derived from `--radius` (src/styles.css's formula). */
const radiusTheme = () => Object.entries(RADIUS_MULTIPLIERS).map(([name, k]) => decl(`radius-${name}`, k === 1 ? "var(--radius)" : `calc(var(--radius) * ${k})`));
/**
* The rest of Kitora's default look, beyond the generated colours, radius and type scale: the values the Kitora site's
* own stylesheet (src/styles.css) defines, so an app built from {@link toTailwindV4} looks like the site by default.
* src/__tests__/site-theme-export.test.ts fails when the site and these drift apart.
*/
const KITORA_FOUNDATIONS = {
	/** Geist (the host loads it, e.g. `@fontsource-variable/geist`), then a metric-matched local fallback, then the system face. */
	fonts: {
		sans: "'Geist Variable', 'Geist Fallback', ui-sans-serif, system-ui, sans-serif",
		mono: "'Geist Mono Variable', 'Geist Mono Fallback', ui-monospace, \"SF Mono\", Menlo, monospace",
		heading: "var(--font-sans)"
	},
	tracking: {
		tighter: "-0.04em",
		tight: "-0.02em",
		normal: "0em",
		wide: "0.02em",
		wider: "0.06em"
	},
	/** A design language may replace each step through `--dk-base-shadow-<step>` (the theme's DOM adapter writes it). */
	shadows: {
		xs: "var(--dk-base-shadow-xs, 0 1px 0 0 rgb(0 0 0 / 0.04))",
		sm: "var(--dk-base-shadow-sm, 0 1px 2px 0 rgb(0 0 0 / 0.06), 0 1px 3px 0 rgb(0 0 0 / 0.05))",
		md: "var(--dk-base-shadow-md, 0 2px 4px -1px rgb(0 0 0 / 0.06), 0 4px 8px -2px rgb(0 0 0 / 0.06))",
		lg: "var(--dk-base-shadow-lg, 0 8px 16px -4px rgb(0 0 0 / 0.08), 0 4px 6px -2px rgb(0 0 0 / 0.05))",
		xl: "var(--dk-base-shadow-xl, 0 24px 48px -12px rgb(0 0 0 / 0.18))",
		"2xl": "var(--dk-base-shadow-2xl, 0 25px 50px -12px rgb(0 0 0 / 0.25))"
	},
	/** Status colours, the same in both schemes. */
	status: {
		success: "oklch(0.78 0.16 162)",
		"success-foreground": "oklch(0.16 0.02 162)",
		warning: "oklch(0.82 0.15 75)",
		"warning-foreground": "oklch(0.20 0.05 75)",
		danger: "oklch(0.68 0.20 22)",
		"danger-foreground": "oklch(0.99 0 0)",
		info: "oklch(0.72 0.13 235)",
		"info-foreground": "oklch(0.99 0 0)"
	},
	ease: {
		"out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
		"in-out-soft": "cubic-bezier(0.65, 0, 0.35, 1)"
	},
	duration: {
		instant: "50ms",
		fast: "150ms",
		base: "200ms",
		slow: "300ms"
	},
	/** Chart colours per scheme. The sidebar's are theme tokens (SIDEBAR_TOKENS), derived from each theme's surfaces. */
	light: {
		"chart-1": "oklch(0.87 0 0)",
		"chart-2": "oklch(0.556 0 0)",
		"chart-3": "oklch(0.439 0 0)",
		"chart-4": "oklch(0.371 0 0)",
		"chart-5": "oklch(0.269 0 0)"
	},
	dark: {
		"chart-1": "oklch(0.87 0 0)",
		"chart-2": "oklch(0.556 0 0)",
		"chart-3": "oklch(0.439 0 0)",
		"chart-4": "oklch(0.371 0 0)",
		"chart-5": "oklch(0.269 0 0)"
	}
};
/**
* Geist's metrics on Arial (Liberation Sans where Arial is missing) and Geist Mono's on Courier New: the faces text
* shows until Geist arrives, measured so the swap keeps line breaks and heights (the site's own fallback faces).
*/
const GEIST_FALLBACK_FACES = `@font-face {
  font-family: "Geist Fallback";
  font-weight: 100 500;
  src: local("Arial"), local("ArialMT"), local("Liberation Sans"), local("LiberationSans"), local("Helvetica");
  size-adjust: 100.62%;
  ascent-override: 99.87%;
  descent-override: 29.32%;
  line-gap-override: 0%;
}
@font-face {
  font-family: "Geist Fallback";
  font-weight: 600 900;
  src: local("Arial Bold"), local("Arial-BoldMT"), local("Liberation Sans Bold"), local("LiberationSans-Bold"), local("Helvetica Bold");
  size-adjust: 99.47%;
  ascent-override: 101.03%;
  descent-override: 29.65%;
  line-gap-override: 0%;
}
@font-face {
  font-family: "Geist Mono Fallback";
  src: local("Courier New"), local("Liberation Mono"), local("Cousine");
  size-adjust: 100%;
  ascent-override: 101%;
  descent-override: 30%;
  line-gap-override: 0%;
}`;
/**
* The base rules the components' classes and the site's look rely on: a bare `border`, `border-t` or `outline` takes
* the theme's border and (half-strength) ring colour (Tailwind v4's own default is `currentColor`, which drew a dialog
* footer's rule in the text colour); the page's font, colours and colour scheme; the selection colour; the hand cursor
* on controls (Tailwind v4 sets buttons to the default arrow); the keyboard focus ring. The same rules as the site's.
*/
const TAILWIND_V4_BASE = `@layer base {
  * {
    border-color: var(--color-border);
    outline-color: color-mix(in oklab, var(--color-ring) 50%, transparent);
  }
  html {
    font-family: var(--font-sans);
    color-scheme: light;
  }
  html.dark {
    color-scheme: dark;
  }
  body {
    background: var(--color-background);
    color: var(--color-foreground);
    font-feature-settings: "ss01", "cv11";
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
  }
  ::selection {
    background: var(--color-primary);
    color: var(--color-primary-foreground);
  }
  button:not(:disabled),
  [role="button"]:not(:disabled),
  [role="checkbox"]:not([aria-disabled="true"]),
  a[href],
  summary {
    cursor: pointer;
  }
  :focus-visible {
    outline: 2px solid var(--color-ring);
    outline-offset: 2px;
    border-radius: var(--radius-xs);
  }
}`;
const named = (prefix, values) => Object.entries(values).map(([k, v]) => decl(`${prefix}-${k}`, v));
const SCHEME_EXTRA = (scheme) => Object.entries(KITORA_FOUNDATIONS[scheme]);
/**
* A Tailwind v4 stylesheet with Kitora's default look: the CSS variables, an `@theme inline` block wiring them (and the
* fonts, tracking, shadows, status and chart colours and motion of {@link KITORA_FOUNDATIONS}) to utilities, the Geist fallback
* faces and the base rules. It starts with `@import "tailwindcss"`; the host loads Geist itself.
*/
function toTailwindV4(theme) {
	const F = KITORA_FOUNDATIONS;
	const colors = [
		...COLOR_TOKENS,
		...SCALE_STEPS.map((s) => `brand-${s}`),
		...Object.keys(F.light)
	].map((t) => decl(`color-${t}`, `var(--${t})`));
	const text = Object.entries(TYPE_SCALE).map(([step, size]) => decl(`text-${step}`, rem(size)));
	const foundations = [
		...named("font", F.fonts),
		...named("tracking", F.tracking),
		...named("shadow", F.shadows),
		...named("color", F.status),
		...named("ease", F.ease),
		...named("duration", F.duration)
	];
	const themeBlock = `@theme inline {\n${[
		...colors,
		...radiusTheme(),
		...text,
		...foundations
	].join("\n")}\n}`;
	const extra = `${block(DEFAULT_SELECTORS.light, SCHEME_EXTRA("light"))}\n\n${block(DEFAULT_SELECTORS.dark, SCHEME_EXTRA("dark"))}`;
	return `@import "tailwindcss";\n\n@custom-variant dark (&:is(.dark *));\n\n${GEIST_FALLBACK_FACES}\n\n${themeBlock}\n\n${TAILWIND_V4_BASE}\n\n${toCss(theme)}\n${extra}\n`;
}
const jsKey = (key) => /^[a-z_$][\w$]*$/i.test(key) ? key : JSON.stringify(key);
/** A Tailwind v3 `tailwind.config.js`: colours and radii point at the CSS variables (ship {@link toCss} beside it). */
function toTailwindV3(theme) {
	const colors = COLOR_TOKENS.map((t) => `        ${jsKey(t)}: "var(--${t})",`);
	const brand = SCALE_STEPS.map((s) => `          ${s}: "var(--brand-${s})",`);
	const radii = Object.entries(RADIUS_MULTIPLIERS).map(([n, k]) => `        ${jsKey(n)}: "${k === 1 ? "var(--radius)" : `calc(var(--radius) * ${k})`}",`);
	return [
		"/** @type {import('tailwindcss').Config} */",
		"export default {",
		"  darkMode: \"class\",",
		"  theme: {",
		"    extend: {",
		`      spacing: { DEFAULT: "${rem(theme.density.spacing)}" },`,
		"      colors: {",
		...colors,
		"        brand: {",
		...brand,
		"        },",
		"      },",
		"      borderRadius: {",
		...radii,
		"      },",
		"    },",
		"  },",
		"}",
		""
	].join("\n");
}
/** Design-token JSON (W3C DTCG shape: `$value` / `$type`), both schemes plus foundations, with hex fallbacks. */
function toTokensJson(theme) {
	const color = (tokens) => Object.fromEntries(COLOR_TOKENS.map((t) => [t, {
		$type: "color",
		$value: formatOklch(tokens[t]),
		$extensions: { hex: formatHex(tokens[t]) }
	}]));
	const radius = Object.fromEntries(Object.keys(RADIUS_MULTIPLIERS).filter((k) => k in theme.radius).map((n) => [n, {
		$type: "dimension",
		$value: rem(theme.radius[n])
	}]));
	const doc = {
		color: {
			light: color(theme.light),
			dark: color(theme.dark),
			brand: Object.fromEntries(SCALE_STEPS.map((s) => [s, {
				$type: "color",
				$value: formatOklch(theme.brandScale[s])
			}]))
		},
		radius,
		spacing: { unit: {
			$type: "dimension",
			$value: rem(theme.density.spacing)
		} },
		density: {
			name: theme.config.density,
			controlHeight: rem(theme.density.controlHeight),
			rowPaddingY: rem(theme.density.rowPaddingY),
			fontSize: rem(theme.density.fontSize)
		},
		fontSize: Object.fromEntries(Object.entries(TYPE_SCALE).map(([s, v]) => [s, {
			$type: "dimension",
			$value: rem(v)
		}]))
	};
	return `${JSON.stringify(doc, null, 2)}\n`;
}
/** The built-in formats, in the order the designer's Export tabs show them. */
const DEFAULT_EXPORTERS = [
	{
		id: "css",
		label: "CSS variables",
		language: "css",
		filename: "theme.css",
		export: (t) => toCss(t)
	},
	{
		id: "tailwind-v4",
		label: "Tailwind v4",
		language: "css",
		filename: "app.css",
		export: toTailwindV4
	},
	{
		id: "tailwind-v3",
		label: "Tailwind v3",
		language: "js",
		filename: "tailwind.config.js",
		export: toTailwindV3
	},
	{
		id: "json",
		label: "Tokens JSON",
		language: "json",
		filename: "tokens.json",
		export: toTokensJson
	}
];
//#endregion
export { DEFAULT_EXPORTERS, DEFAULT_SELECTORS, GEIST_FALLBACK_FACES, KITORA_FOUNDATIONS, TAILWIND_V4_BASE, brandVariables, colorVariables, foundationVariables, schemeVariables, toCss, toTailwindV3, toTailwindV4, toTokensJson };
