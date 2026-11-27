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
/** A Tailwind v4 stylesheet: the CSS variables plus an `@theme inline` block wiring them to utilities. */
function toTailwindV4(theme) {
	const colors = [...COLOR_TOKENS, ...SCALE_STEPS.map((s) => `brand-${s}`)].map((t) => decl(`color-${t}`, `var(--${t})`));
	const text = Object.entries(TYPE_SCALE).map(([step, size]) => decl(`text-${step}`, rem(size)));
	return `@import "tailwindcss";\n\n@custom-variant dark (&:is(.dark *));\n\n${`@theme inline {\n${[
		...colors,
		...radiusTheme(),
		...text
	].join("\n")}\n}`}\n\n${toCss(theme)}`;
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
export { DEFAULT_EXPORTERS, DEFAULT_SELECTORS, brandVariables, colorVariables, foundationVariables, schemeVariables, toCss, toTailwindV3, toTailwindV4, toTokensJson };
