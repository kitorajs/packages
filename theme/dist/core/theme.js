import { composite, formatOklch, parseColor, toGamut } from "./color.js";
import { WCAG, bestForeground, contrastRatio, ensureContrast, ensureContrastOnTint, focusRing } from "./contrast.js";
import { DEFAULT_RADIUS, DENSITY_TOKENS, generateScale, radiusScale } from "./scales.js";
//#region src/core/theme.ts
/** The colour schemes a theme carries. */
const SCHEMES = ["light", "dark"];
/** Every colour token a theme sets, by its CSS variable name without `--` (the src/styles.css set). */
const COLOR_TOKENS = [
	"background",
	"foreground",
	"card",
	"card-foreground",
	"popover",
	"popover-foreground",
	"primary",
	"primary-foreground",
	"secondary",
	"secondary-foreground",
	"muted",
	"muted-foreground",
	"accent",
	"accent-foreground",
	"destructive",
	"destructive-foreground",
	"border",
	"border-strong",
	"input",
	"ring",
	"surface-1",
	"surface-2",
	"surface-3",
	"sidebar",
	"sidebar-foreground",
	"sidebar-primary",
	"sidebar-primary-foreground",
	"sidebar-accent",
	"sidebar-accent-foreground",
	"sidebar-border",
	"sidebar-ring"
];
/**
* The sidebar's tokens (`@kitora/sidebar` reads `--sidebar`, `--sidebar-foreground` and `--sidebar-border`; the rest
* keep the shadcn names an app's own sidebar classes use). Each is derived from the theme's own surfaces, so a brand,
* a tinted neutral or a language that paints its own surfaces reaches the sidebar; an override sets one directly.
*/
const SIDEBAR_TOKENS = [
	"sidebar",
	"sidebar-foreground",
	"sidebar-primary",
	"sidebar-primary-foreground",
	"sidebar-accent",
	"sidebar-accent-foreground",
	"sidebar-border",
	"sidebar-ring"
];
/**
* The brand accent, Kitora's cobalt (`#4767D3`, oklch(0.549 0.17 268)), at the light-mode L that clears AA as text on
* its own 15% tint over the page, a card, a popup and `muted` (src/styles.css `--primary`, #3A58C3). The brand hex
* itself reads 5.06:1 on white but 4.29:1 on that tint over `muted`; the logo keeps the brand hex.
*/
const DEFAULT_BRAND = {
	l: .5,
	c: .17,
	h: 268
};
/** The brand accent for dark backgrounds (`#8AA8F7`): dark mode's `primary` (src/styles.css `.dark --primary`). */
const DEFAULT_BRAND_DARK = {
	l: .741,
	c: .12,
	h: 267.6
};
/** The config that reproduces src/styles.css. */
const DEFAULT_THEME_CONFIG = {
	brand: DEFAULT_BRAND,
	neutral: {
		hue: 285,
		chroma: .005
	},
	radius: DEFAULT_RADIUS,
	density: "compact",
	contrast: WCAG.AA_TEXT,
	destructiveHue: 22
};
/** Lightness of every neutral token, read off src/styles.css; chroma is relative to `neutral.chroma` (0.005 → 0.6 = 0.003). */
const NEUTRALS = {
	light: {
		background: {
			l: 1,
			c: 0
		},
		foreground: {
			l: .18,
			c: 1
		},
		card: {
			l: 1,
			c: 0
		},
		"card-foreground": {
			l: .18,
			c: 1
		},
		popover: {
			l: .985,
			c: .6
		},
		"popover-foreground": {
			l: .18,
			c: 1
		},
		secondary: {
			l: .965,
			c: .6
		},
		"secondary-foreground": {
			l: .22,
			c: 2
		},
		muted: {
			l: .965,
			c: .6
		},
		"muted-foreground": {
			l: .48,
			c: 2
		},
		accent: {
			l: .965,
			c: .6
		},
		"accent-foreground": {
			l: .22,
			c: 2
		},
		border: {
			l: .925,
			c: .6
		},
		"border-strong": {
			l: .86,
			c: .6
		},
		input: {
			l: .94,
			c: .6
		},
		"surface-1": {
			l: .99,
			c: .4
		},
		"surface-2": {
			l: .975,
			c: .6
		},
		"surface-3": {
			l: .955,
			c: .6
		}
	},
	dark: {
		background: {
			l: .155,
			c: 1
		},
		foreground: {
			l: .96,
			c: 0
		},
		card: {
			l: .195,
			c: 1
		},
		"card-foreground": {
			l: .96,
			c: 0
		},
		popover: {
			l: .215,
			c: 1
		},
		"popover-foreground": {
			l: .96,
			c: 0
		},
		secondary: {
			l: .235,
			c: 1
		},
		"secondary-foreground": {
			l: .96,
			c: 0
		},
		muted: {
			l: .215,
			c: 1
		},
		"muted-foreground": {
			l: .65,
			c: 1
		},
		accent: {
			l: .235,
			c: 1
		},
		"accent-foreground": {
			l: .96,
			c: 0
		},
		border: {
			l: .265,
			c: 1
		},
		"border-strong": {
			l: .34,
			c: 1
		},
		input: {
			l: .235,
			c: 1
		},
		"surface-1": {
			l: .195,
			c: 1
		},
		"surface-2": {
			l: .235,
			c: 1
		},
		"surface-3": {
			l: .275,
			c: 1
		}
	}
};
/**
* How much of `muted` the sidebar's surface carries over the page background: a step off the content, in the theme's
* own neutrals (the mix an app wrote by hand before the theme emitted it: `color-mix(in oklab, var(--muted) 55%, var(--background))`).
*/
const SIDEBAR_MUTED_MIX = .55;
/** Dark mode fills are light (dark text on them), the scheme src/styles.css argues for; this is the fill's lightness floor. */
const DARK_FILL_L = .78;
/**
* The destructive seed per scheme (src/styles.css: L 0.52 C 0.20 light, L 0.705 C 0.18 dark). Each is made for its
* scheme, so the dark one is not raised to the dark fill floor ({@link DARK_FILL_L}, a brand colour's): raised, it
* came out at L 0.78, lighter than the site's tuned red.
*/
const DESTRUCTIVE_SEED = {
	light: {
		l: .52,
		c: .2
	},
	dark: {
		l: .705,
		c: .18
	}
};
/**
* The strongest tint of the destructive colour that carries destructive text, per scheme: light mode's
* soft button hover (`bg-destructive/15`), dark mode's badge and menu-item highlight (`dark:bg-destructive/20`).
* A weaker tint reads better, so passing at these covers every softer one (`/5`, `/8`, `/10`).
*/
const DESTRUCTIVE_SOFT_TINT = {
	light: .15,
	dark: .2
};
/**
* The strongest tint of the brand colour that carries primary text, per scheme: the soft button's hover
* (`hover:bg-primary/15` in light, `dark:hover:bg-primary/20`). Passing here covers its rest state (`/10`, `/15`)
* and every softer tint (a selected chip, a 10% badge).
*/
const PRIMARY_SOFT_TINT = {
	light: .15,
	dark: .2
};
/**
* The lowest focus-ring opacity per scheme (src/styles.css: 75% light, 60% dark). `focusRing` raises
* it, in 5% steps, until the ring reaches 3:1 (WCAG 2.2 SC 1.4.11) on background, card and muted.
* The light floor was 35%, which composited to about 1.7:1 on white.
*/
const RING_ALPHA = {
	light: .75,
	dark: .6
};
/** Label colours a fill can take: near-white, or a near-black tinted with the fill's hue. */
const LIGHT_LABEL = {
	l: .99,
	c: 0
};
const DARK_LABEL = {
	l: .16,
	c: .02
};
const same = (a, b) => formatOklch(a) === formatOklch(b);
/** `color` moved until it reads as text on every surface and, when asked, on its own tint over each. */
function fitFill(color, on, target) {
	let out = color;
	for (const surface of on.surfaces) out = ensureContrast(out, surface, target);
	if (on.tint !== null) for (const surface of on.surfaces) out = ensureContrastOnTint(out, surface, on.tint, target);
	return out;
}
/** Whether `fill` reads as text on every surface and its tint, measured as given (no gamut mapping). */
function fillReads(fill, on, target) {
	return on.surfaces.every((s) => contrastRatio(fill, s) >= target && (on.tint === null || contrastRatio(fill, composite({
		...fill,
		alpha: on.tint
	}, s)) >= target));
}
/** Rounds of fix-then-gamut-map before giving up; each pass only trims chroma, so two settle in practice. */
const GAMUT_PASSES = 4;
/** {@link fitFill}, then kept inside sRGB, repeated until the in-gamut colour itself passes. */
function ensureInGamutFill(color, on, target) {
	let out = toGamut(color);
	for (let i = 0; i < GAMUT_PASSES && !fillReads(out, on, target); i++) out = toGamut(fitFill(out, on, target));
	return out;
}
/** A fill passes however the browser shows an out-of-gamut colour: clipped (as measured here) or chroma-reduced. */
function fillReadsEitherWay(fill, on, target) {
	return fillReads(fill, on, target) && fillReads(toGamut(fill), {
		surfaces: on.surfaces.map(toGamut),
		tint: on.tint
	}, target);
}
/** A label passes however the browser shows an out-of-gamut pair. */
function passesEitherWay(fg, bg, target) {
	return contrastRatio(fg, bg) >= target && contrastRatio(toGamut(fg), toGamut(bg)) >= target;
}
function pairFrom(fill, target) {
	const label = bestForeground(fill, [{
		...LIGHT_LABEL,
		h: fill.h
	}, {
		...DARK_LABEL,
		h: fill.h
	}]);
	return [label, ensureContrast(label, fill, target)];
}
/**
* A fill colour (primary or destructive) and the label on it, both checked: the fill must read as text
* on the surfaces in `on` (and on its own tint when `on.tint` is set), the label must read on the fill.
* Each move is pushed onto `log`. A vivid seed stays as authored when every pair passes whether the
* browser clips it or reduces its chroma (engines and checkers like axe differ); otherwise the fill is
* moved into sRGB first, so nothing is left for the browser to map and the ratio measured here is the one on screen.
*/
function fillPair(seed, scheme, on, target, names, log, darkSeed = false) {
	const start = scheme === "dark" && !darkSeed ? {
		...seed,
		l: Math.max(seed.l, DARK_FILL_L)
	} : seed;
	const asAuthored = fitFill(start, on, target);
	const [authoredLabel, authoredFixed] = pairFrom(asAuthored, target);
	const robust = fillReadsEitherWay(asAuthored, on, target) && passesEitherWay(authoredFixed, asAuthored, target);
	const fill = robust ? asAuthored : ensureInGamutFill(start, on, target);
	const where = on.tint === null ? "background" : `its surfaces and its ${Math.round(on.tint * 100)}% tint`;
	if (!same(fill, start)) log.push({
		scheme,
		token: names[0],
		from: start,
		to: fill,
		reason: `${target}:1 as text on ${where}${robust ? "" : ", kept inside sRGB"}`
	});
	const [label, fixed] = robust ? [authoredLabel, authoredFixed] : pairFrom(fill, target);
	if (!same(fixed, label)) log.push({
		scheme,
		token: names[1],
		from: label,
		to: fixed,
		reason: `${target}:1 on ${names[0]}`
	});
	return [fill, fixed];
}
function schemeTokens(config, scheme, log, overrides = {}) {
	const spec = NEUTRALS[scheme];
	const n = (token) => overrides[token] ?? {
		l: spec[token].l,
		c: spec[token].c * config.neutral.chroma,
		h: config.neutral.hue
	};
	const background = n("background");
	const muted = n("muted");
	const mutedStart = n("muted-foreground");
	const mutedForeground = ensureContrast(ensureContrast(mutedStart, muted, config.contrast), background, config.contrast);
	if (!same(mutedStart, mutedForeground)) log.push({
		scheme,
		token: "muted-foreground",
		from: mutedStart,
		to: mutedForeground,
		reason: `${config.contrast}:1 on muted`
	});
	const surfaces = [
		background,
		n("card"),
		n("popover")
	];
	const brandDark = config.brandDark ?? (same(config.brand, DEFAULT_BRAND) ? DEFAULT_BRAND_DARK : void 0);
	const darkSeed = scheme === "dark" && !overrides.primary && brandDark !== void 0;
	const [primary, primaryForeground] = fillPair(overrides.primary ?? (darkSeed && brandDark ? brandDark : config.brand), scheme, {
		surfaces,
		tint: PRIMARY_SOFT_TINT[scheme]
	}, config.contrast, ["primary", "primary-foreground"], log, darkSeed);
	const [destructive, destructiveForeground] = fillPair(overrides.destructive ?? {
		...DESTRUCTIVE_SEED[scheme],
		h: config.destructiveHue
	}, scheme, {
		surfaces,
		tint: DESTRUCTIVE_SOFT_TINT[scheme]
	}, config.contrast, ["destructive", "destructive-foreground"], log, !overrides.destructive);
	const base = {
		background,
		foreground: n("foreground"),
		card: n("card"),
		"card-foreground": n("card-foreground"),
		popover: n("popover"),
		"popover-foreground": n("popover-foreground"),
		primary,
		"primary-foreground": primaryForeground,
		secondary: n("secondary"),
		"secondary-foreground": n("secondary-foreground"),
		muted,
		"muted-foreground": mutedForeground,
		accent: n("accent"),
		"accent-foreground": n("accent-foreground"),
		destructive,
		"destructive-foreground": destructiveForeground,
		border: n("border"),
		"border-strong": n("border-strong"),
		input: n("input"),
		ring: focusRing(primary, [
			background,
			n("card"),
			muted
		], RING_ALPHA[scheme]),
		"surface-1": n("surface-1"),
		"surface-2": n("surface-2"),
		"surface-3": n("surface-3")
	};
	const given = (token) => overrides[token] ? { [token]: overrides[token] } : {};
	const tokens = {
		...base,
		...given("primary-foreground"),
		...given("destructive-foreground"),
		...given("ring")
	};
	return {
		...tokens,
		...sidebarTokens(tokens, scheme, config.contrast, log, overrides)
	};
}
/**
* The sidebar's tokens from a scheme's finished tokens: its surface is {@link SIDEBAR_MUTED_MIX} of `muted` over the
* background, its text the page's text (moved, and reported, only if it no longer reads there), and its fill, accent,
* border and ring the page's own. Each override wins as given.
*/
function sidebarTokens(tokens, scheme, target, log, overrides) {
	const sidebar = overrides.sidebar ?? toGamut(composite({
		...tokens.muted,
		alpha: .55
	}, tokens.background));
	const fgStart = tokens.foreground;
	const foreground = overrides["sidebar-foreground"] ?? ensureContrast(fgStart, sidebar, target);
	if (!overrides["sidebar-foreground"] && !same(fgStart, foreground)) log.push({
		scheme,
		token: "sidebar-foreground",
		from: fgStart,
		to: foreground,
		reason: `${target}:1 on sidebar`
	});
	return {
		sidebar,
		"sidebar-foreground": foreground,
		"sidebar-primary": overrides["sidebar-primary"] ?? tokens.primary,
		"sidebar-primary-foreground": overrides["sidebar-primary-foreground"] ?? tokens["primary-foreground"],
		"sidebar-accent": overrides["sidebar-accent"] ?? tokens.accent,
		"sidebar-accent-foreground": overrides["sidebar-accent-foreground"] ?? tokens["accent-foreground"],
		"sidebar-border": overrides["sidebar-border"] ?? tokens.border,
		"sidebar-ring": overrides["sidebar-ring"] ?? tokens.ring
	};
}
/**
* Generates a theme. Pure and deterministic: the same config (and overrides) always gives the same tokens.
* `overrides` replaces generated tokens per scheme BEFORE the fills are fitted, so a language that paints its
* own surfaces (Retro's grey face) still gets a primary and destructive that read on them.
*/
function buildTheme(input = {}, overrides = {}) {
	const config = {
		...DEFAULT_THEME_CONFIG,
		...input
	};
	const log = [];
	return {
		config,
		overrides,
		light: schemeTokens(config, "light", log, overrides.light),
		dark: schemeTokens(config, "dark", log, overrides.dark),
		brandScale: generateScale(config.brand),
		neutralScale: generateScale({
			l: .6,
			c: config.neutral.chroma,
			h: config.neutral.hue
		}, { anchor: false }),
		radius: radiusScale(config.radius),
		density: DENSITY_TOKENS[config.density],
		adjustments: log
	};
}
/** A brand from colour text (`#10b981`, `oklch(0.6 0.15 162)`); `null` when it does not parse. */
function brandFrom(text) {
	const parsed = parseColor(text);
	return parsed ? toGamut({
		l: parsed.l,
		c: parsed.c,
		h: parsed.h
	}) : null;
}
/** A theme's colour tokens for one scheme as a name → colour map (what {@link auditContrast} reads). */
function tokenMap(theme, scheme) {
	return new Map(COLOR_TOKENS.map((t) => [t, theme[scheme][t]]));
}
/** The contrast of a token pair in a theme, for one-off checks. */
function pairRatio(theme, scheme, fg, bg) {
	return contrastRatio(theme[scheme][fg], theme[scheme][bg]);
}
//#endregion
export { COLOR_TOKENS, DEFAULT_BRAND, DEFAULT_BRAND_DARK, DEFAULT_THEME_CONFIG, DESTRUCTIVE_SOFT_TINT, PRIMARY_SOFT_TINT, SCHEMES, SIDEBAR_MUTED_MIX, SIDEBAR_TOKENS, brandFrom, buildTheme, pairRatio, tokenMap };
