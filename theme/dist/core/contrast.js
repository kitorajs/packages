import { composite, luminance } from "./color.js";
//#region src/core/contrast.ts
/** What a foreground/background pair is used for; it decides the minimum ratio. */
const CONTRAST_USES = [
	"text",
	"large-text",
	"ui"
];
/** WCAG 2.2 minimums: SC 1.4.3 (AA text), 1.4.6 (AAA text), 1.4.11 (non-text UI, 3:1). */
const WCAG = {
	AA_TEXT: 4.5,
	AA_LARGE: 3,
	AAA_TEXT: 7,
	AAA_LARGE: 4.5,
	UI: 3
};
/** The grade a ratio earns for one use, best first. */
const CONTRAST_LEVELS = [
	"AAA",
	"AA",
	"fail"
];
/** WCAG 2 contrast ratio, 1–21. Translucent foregrounds are composited over the background first. */
function contrastRatio(fg, bg) {
	const back = {
		...bg,
		alpha: 1
	};
	const front = composite(fg, back);
	const a = luminance(front);
	const b = luminance(back);
	return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
}
/** The default algorithm: WCAG 2.x ratios. */
const wcag2 = {
	id: "wcag2",
	score: contrastRatio,
	thresholds: {
		text: {
			AA: WCAG.AA_TEXT,
			AAA: WCAG.AAA_TEXT
		},
		"large-text": {
			AA: WCAG.AA_LARGE,
			AAA: WCAG.AAA_LARGE
		},
		ui: {
			AA: WCAG.UI,
			AAA: WCAG.UI
		}
	},
	format: (score) => `${score.toFixed(2)}:1`
};
/** The level a score earns for a use under an algorithm. */
function contrastLevel(score, use = "text", algorithm = wcag2) {
	const t = algorithm.thresholds[use];
	if (score >= t.AAA) return "AAA";
	if (score >= t.AA) return "AA";
	return "fail";
}
/** Lightness search precision for {@link ensureContrast}: 0.001 L, below a visible step. */
const L_PRECISION = .001;
/**
* `fg` with its lightness moved the smallest distance that gives `target` against `bg` (hue and chroma
* kept as authored; the ratio is measured as the screen clips it). It goes darker or lighter, whichever side of the background can
* reach the target with the smaller change; when neither can, the extreme with the better ratio wins.
*/
function ensureContrast(fg, bg, target, algorithm = wcag2) {
	if (algorithm.score(fg, bg) >= target) return fg;
	const at = (l) => ({
		...fg,
		l
	});
	const search = (towards) => {
		if (algorithm.score(at(towards), bg) < target) return null;
		let lo = fg.l;
		let hi = towards;
		while (Math.abs(hi - lo) > L_PRECISION) {
			const mid = (lo + hi) / 2;
			if (algorithm.score(at(mid), bg) >= target) hi = mid;
			else lo = mid;
		}
		const snapped = towards === 0 ? Math.floor(hi / L_PRECISION) * L_PRECISION : Math.ceil(hi / L_PRECISION) * L_PRECISION;
		return at(Math.min(1, Math.max(0, Number(snapped.toFixed(3)))));
	};
	const closest = [search(0), search(1)].filter((x) => x !== null).toSorted((a, b) => Math.abs(a.l - fg.l) - Math.abs(b.l - fg.l))[0];
	if (closest) return closest;
	return algorithm.score(at(0), bg) >= algorithm.score(at(1), bg) ? at(0) : at(1);
}
/** The luminance where black and white text read equally well (about 0.18): above it a surface counts as light. */
const MID_LUMINANCE = .18;
/**
* `fg` with its lightness moved the smallest distance that gives `target` as text on its OWN tint: `fg` at
* `alpha` painted over `under` (a soft button's `bg-destructive/10`, a badge's `/20`). The tint follows the
* colour, so this is a separate search from {@link ensureContrast}: it moves away from `under` (darker on a
* light surface, lighter on a dark one), snapped outwards to the printed precision. When even the extreme
* falls short, the extreme is returned (it is the best there is).
*/
function ensureContrastOnTint(fg, under, alpha, target, algorithm = wcag2) {
	const back = {
		...under,
		alpha: 1
	};
	const score = (c) => algorithm.score(c, composite({
		...c,
		alpha
	}, back));
	if (score(fg) >= target) return fg;
	const at = (l) => ({
		...fg,
		l
	});
	const towards = luminance(back) > MID_LUMINANCE ? 0 : 1;
	if (score(at(towards)) < target) return at(towards);
	let lo = fg.l;
	let hi = towards;
	while (Math.abs(hi - lo) > L_PRECISION) {
		const mid = (lo + hi) / 2;
		if (score(at(mid)) >= target) hi = mid;
		else lo = mid;
	}
	const snapped = towards === 0 ? Math.floor(hi / L_PRECISION) * L_PRECISION : Math.ceil(hi / L_PRECISION) * L_PRECISION;
	return at(Math.min(1, Math.max(0, Number(snapped.toFixed(3)))));
}
/** Opacity steps {@link focusRing} tries, in hundredths; 5% is finer than anyone tunes a ring by hand. */
const RING_ALPHA_STEP = 5;
const PERCENT = 100;
/**
* A focus-ring colour from a brand colour: the lowest opacity, from `minAlpha` upwards in 5% steps,
* whose composite reaches `target` (WCAG 2.2 SC 1.4.11 non-text, 3:1 by default) on EVERY backdrop
* the ring is drawn over (background, card, muted). When even the opaque colour falls short (a light
* amber on white) its lightness is moved with {@link ensureContrast} against the worst backdrop first.
* The returned colour carries the alpha, so `ring-ring` (no extra `/NN` opacity) is the full ring.
*/
function focusRing(color, backdrops, minAlpha, target = WCAG.UI, algorithm = wcag2) {
	const opaque = {
		...color,
		alpha: 1
	};
	const worst = (c) => backdrops.reduce((w, b) => w === null || algorithm.score(c, b) < algorithm.score(c, w) ? b : w, null);
	const back = worst(opaque);
	const base = back && algorithm.score(opaque, back) < target ? ensureContrast(opaque, back, target, algorithm) : opaque;
	for (let pct = Math.ceil(minAlpha * PERCENT / RING_ALPHA_STEP) * RING_ALPHA_STEP; pct < PERCENT; pct += RING_ALPHA_STEP) {
		const ring = {
			...base,
			alpha: pct / PERCENT
		};
		if (backdrops.every((b) => algorithm.score(composite(ring, {
			...b,
			alpha: 1
		}), b) >= target)) return ring;
	}
	return {
		...base,
		alpha: 1
	};
}
/** Of `candidates`, the one that reads best on `bg` (e.g. white vs near-black text on a brand fill). */
function bestForeground(bg, candidates, algorithm = wcag2) {
	let best = candidates[0] ?? {
		l: 0,
		c: 0,
		h: 0
	};
	for (const c of candidates) if (algorithm.score(c, bg) > algorithm.score(best, bg)) best = c;
	return best;
}
/** The pairs every theme in this repo must keep readable (the ones src/styles.css comments argue about). */
const DEFAULT_CONTRAST_PAIRS = [
	{
		fg: "foreground",
		bg: "background",
		use: "text",
		label: "Body text"
	},
	{
		fg: "muted-foreground",
		bg: "background",
		use: "text",
		label: "Secondary text"
	},
	{
		fg: "muted-foreground",
		bg: "muted",
		use: "text",
		label: "Secondary text on muted"
	},
	{
		fg: "card-foreground",
		bg: "card",
		use: "text",
		label: "Card text"
	},
	{
		fg: "popover-foreground",
		bg: "popover",
		use: "text",
		label: "Popover text"
	},
	{
		fg: "primary-foreground",
		bg: "primary",
		use: "text",
		label: "Primary button label"
	},
	{
		fg: "primary",
		bg: "background",
		use: "text",
		label: "Link / primary text"
	},
	{
		fg: "secondary-foreground",
		bg: "secondary",
		use: "text",
		label: "Secondary button label"
	},
	{
		fg: "accent-foreground",
		bg: "accent",
		use: "text",
		label: "Hovered menu item"
	},
	{
		fg: "destructive-foreground",
		bg: "destructive",
		use: "text",
		label: "Destructive button label"
	},
	{
		fg: "destructive",
		bg: "background",
		use: "text",
		label: "Error text"
	},
	{
		fg: "ring",
		bg: "background",
		use: "ui",
		label: "Focus ring"
	},
	{
		fg: "border-strong",
		bg: "background",
		use: "ui",
		label: "Strong border (decorative unless it is the only boundary)"
	},
	{
		fg: "sidebar-foreground",
		bg: "sidebar",
		use: "text",
		label: "Sidebar text"
	}
];
/**
* Audits `pairs` against a token map (name → colour). Pairs whose tokens are missing or unparsed are
* returned in `missing` rather than silently dropped, so a typo in a pair list is visible.
*/
function auditContrast(tokens, pairs = DEFAULT_CONTRAST_PAIRS, algorithm = wcag2) {
	const results = [];
	const missing = [];
	for (const pair of pairs) {
		const fg = tokens.get(pair.fg);
		const bg = tokens.get(pair.bg);
		if (!fg || !bg) {
			missing.push(pair);
			continue;
		}
		const score = algorithm.score(fg, bg);
		results.push({
			...pair,
			score,
			level: contrastLevel(score, pair.use, algorithm),
			formatted: algorithm.format(score)
		});
	}
	return {
		results,
		missing
	};
}
//#endregion
export { CONTRAST_LEVELS, CONTRAST_USES, DEFAULT_CONTRAST_PAIRS, WCAG, auditContrast, bestForeground, contrastLevel, contrastRatio, ensureContrast, ensureContrastOnTint, focusRing, wcag2 };
