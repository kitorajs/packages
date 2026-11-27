//#region src/core/color.ts
/** The three text formats the inputs can show and `formatColor` can write. */
const COLOR_FORMATS = [
	"hex",
	"rgb",
	"hsl"
];
/** WCAG 2 contrast thresholds: AA body text, AA large text / UI, AAA body text. */
const WCAG_AA = 4.5;
/** WCAG 2 AA contrast threshold for large text and UI parts. */
const WCAG_AA_LARGE = 3;
/** WCAG 2 AAA contrast threshold for body text. */
const WCAG_AAA = 7;
const MAX_CHANNEL = 255;
const MAX_HUE = 360;
const MAX_PERCENT = 100;
const HEX_RE = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const FN_RE = /^(rgba?|hsla?)\(\s*([^)]*?)\s*\)$/i;
/** Clamps `n` into `[min, max]`. */
function clamp(n, min, max) {
	return Math.min(max, Math.max(min, n));
}
/** Wraps a hue into `[0, 360)` so 360 and -30 land on 0 and 330. */
function wrapHue(h) {
	return (h % MAX_HUE + MAX_HUE) % MAX_HUE;
}
const round = (n, places = 0) => {
	const f = 10 ** places;
	return Math.round(n * f) / f;
};
function parseHex(body) {
	const full = body.length <= 4 ? [...body].map((c) => c + c).join("") : body;
	const n = (i) => Number.parseInt(full.slice(i, i + 2), 16);
	const a = full.length === 8 ? n(6) / MAX_CHANNEL : 1;
	return {
		r: n(0),
		g: n(2),
		b: n(4),
		a
	};
}
/** A number or percentage token; `percentOf` scales `%` (e.g. 255 for an rgb channel). Null when malformed. */
function parseNumber(token, percentOf) {
	const pct = token.endsWith("%");
	const text = pct ? token.slice(0, -1) : token;
	if (text === "" || !/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(text)) return null;
	const n = Number(text);
	return pct ? n / MAX_PERCENT * percentOf : n;
}
function parseHue(token) {
	const m = /^(.*?)(deg|turn|rad|grad)?$/i.exec(token);
	if (!m) return null;
	const n = parseNumber(m[1] ?? "", MAX_HUE);
	if (n === null) return null;
	switch ((m[2] ?? "deg").toLowerCase()) {
		case "turn": return n * MAX_HUE;
		case "rad": return n * 180 / Math.PI;
		case "grad": return n * .9;
		default: return n;
	}
}
/** Splits a function body into its channel tokens and alpha token, for both comma and space syntax. */
function splitArgs(body) {
	if (body.includes(",")) {
		const parts = body.split(",").map((p) => p.trim());
		if (parts.length !== 3 && parts.length !== 4) return null;
		return {
			channels: parts.slice(0, 3),
			alpha: parts[3] ?? null
		};
	}
	const [main = "", alpha, extra] = body.split("/").map((p) => p.trim());
	if (extra !== void 0) return null;
	const channels = main.split(/\s+/).filter(Boolean);
	if (channels.length !== 3) return null;
	return {
		channels,
		alpha: alpha ?? null
	};
}
/** Parses `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa` (leading `#` optional), `rgb()`/`rgba()` and `hsl()`/`hsla()`; null when malformed. Out-of-range channels clamp. */
function parseColor(input) {
	if (typeof input !== "string") return null;
	const text = input.trim();
	const hex = HEX_RE.exec(text);
	if (hex?.[1]) return parseHex(hex[1]);
	const fn = FN_RE.exec(text);
	if (!fn?.[1] || fn[2] === void 0) return null;
	const args = splitArgs(fn[2]);
	if (!args) return null;
	let a = 1;
	if (args.alpha !== null) {
		const parsed = parseNumber(args.alpha, 1);
		if (parsed === null) return null;
		a = clamp(parsed, 0, 1);
	}
	const [c0 = "", c1 = "", c2 = ""] = args.channels;
	if (fn[1].toLowerCase().startsWith("rgb")) {
		const [r, g, b] = [
			c0,
			c1,
			c2
		].map((t) => parseNumber(t, MAX_CHANNEL));
		if (r == null || g == null || b == null) return null;
		return {
			r: Math.round(clamp(r, 0, MAX_CHANNEL)),
			g: Math.round(clamp(g, 0, MAX_CHANNEL)),
			b: Math.round(clamp(b, 0, MAX_CHANNEL)),
			a
		};
	}
	const h = parseHue(c0);
	const s = parseNumber(c1, MAX_PERCENT);
	const l = parseNumber(c2, MAX_PERCENT);
	if (h === null || s === null || l === null) return null;
	return hslaToRgba({
		h: wrapHue(h),
		s: clamp(s, 0, MAX_PERCENT),
		l: clamp(l, 0, MAX_PERCENT),
		a
	});
}
/** RGB → HSV. A grey (no saturation) reports hue 0; callers that care keep their own hue. */
function rgbaToHsva({ r, g, b, a }) {
	const rn = r / MAX_CHANNEL;
	const gn = g / MAX_CHANNEL;
	const bn = b / MAX_CHANNEL;
	const max = Math.max(rn, gn, bn);
	const d = max - Math.min(rn, gn, bn);
	let h = 0;
	if (d !== 0) {
		if (max === rn) h = (gn - bn) / d % 6;
		else if (max === gn) h = (bn - rn) / d + 2;
		else h = (rn - gn) / d + 4;
	}
	return {
		h: wrapHue(h * 60),
		s: max === 0 ? 0 : d / max * MAX_PERCENT,
		v: max * MAX_PERCENT,
		a
	};
}
/** HSV → RGB with integer channels; hue 360 equals hue 0. */
function hsvaToRgba({ h, s, v, a }) {
	const sn = clamp(s, 0, MAX_PERCENT) / MAX_PERCENT;
	const vn = clamp(v, 0, MAX_PERCENT) / MAX_PERCENT;
	const f = (n) => {
		const k = (n + wrapHue(h) / 60) % 6;
		return Math.round((vn - vn * sn * Math.max(0, Math.min(k, 4 - k, 1))) * MAX_CHANNEL);
	};
	return {
		r: f(5),
		g: f(3),
		b: f(1),
		a: clamp(a, 0, 1)
	};
}
/** HSV → HSL without going through RGB, so the hue survives. */
function hsvaToHsla({ h, s, v, a }) {
	const sn = s / MAX_PERCENT;
	const vn = v / MAX_PERCENT;
	const l = vn * (1 - sn / 2);
	return {
		h,
		s: (l === 0 || l === 1 ? 0 : (vn - l) / Math.min(l, 1 - l)) * MAX_PERCENT,
		l: l * MAX_PERCENT,
		a
	};
}
/** HSL → HSV without going through RGB, so the hue survives. */
function hslaToHsva({ h, s, l, a }) {
	const sn = s / MAX_PERCENT;
	const ln = l / MAX_PERCENT;
	const v = ln + sn * Math.min(ln, 1 - ln);
	return {
		h,
		s: (v === 0 ? 0 : 2 * (1 - ln / v)) * MAX_PERCENT,
		v: v * MAX_PERCENT,
		a
	};
}
/** RGB → HSL (via HSV). */
function rgbaToHsla(rgba) {
	return hsvaToHsla(rgbaToHsva(rgba));
}
/** HSL → RGB (via HSV). */
function hslaToRgba(hsla) {
	return hsvaToRgba(hslaToHsva(hsla));
}
const hex2 = (n) => Math.round(clamp(n, 0, MAX_CHANNEL)).toString(16).padStart(2, "0");
/** Lowercase `#rrggbb`, or `#rrggbbaa` only when `a < 1`. */
function formatHex({ r, g, b, a }) {
	const alpha = a < 1 ? hex2(a * MAX_CHANNEL) : "";
	return `#${hex2(r)}${hex2(g)}${hex2(b)}${alpha === "ff" ? "" : alpha}`;
}
/** `rgb(r g b)`, or `rgb(r g b / a)` when not opaque (CSS Color 4 space syntax). */
function formatRgb({ r, g, b, a }) {
	return a < 1 ? `rgb(${r} ${g} ${b} / ${round(a, 3)})` : `rgb(${r} ${g} ${b})`;
}
/** `hsl(h s% l%)`, or with `/ a` when not opaque; numbers rounded to whole degrees and percents. */
function formatHsl({ h, s, l, a }) {
	const body = `${round(h)} ${round(s)}% ${round(l)}%`;
	return a < 1 ? `hsl(${body} / ${round(a, 3)})` : `hsl(${body})`;
}
/** Writes `rgba` in the chosen format. */
function formatColor(rgba, format) {
	if (format === "rgb") return formatRgb(rgba);
	if (format === "hsl") return formatHsl(rgbaToHsla(rgba));
	return formatHex(rgba);
}
/** Any parseable colour string → canonical hex; null when it does not parse. */
function normalizeHex(input) {
	const rgba = parseColor(input);
	return rgba ? formatHex(rgba) : null;
}
/** `top` painted over `bottom` (alpha blending); the result is opaque when `bottom` is. */
function compositeOver(top, bottom) {
	const a = top.a + bottom.a * (1 - top.a);
	if (a === 0) return {
		r: 0,
		g: 0,
		b: 0,
		a: 0
	};
	const mix = (t, u) => Math.round((t * top.a + u * bottom.a * (1 - top.a)) / a);
	return {
		r: mix(top.r, bottom.r),
		g: mix(top.g, bottom.g),
		b: mix(top.b, bottom.b),
		a
	};
}
const WHITE = {
	r: MAX_CHANNEL,
	g: MAX_CHANNEL,
	b: MAX_CHANNEL,
	a: 1
};
/** WCAG relative luminance 0–1; a translucent colour is first composited over white. */
function relativeLuminance(color) {
	const { r, g, b } = color.a < 1 ? compositeOver(color, WHITE) : color;
	const lin = (c) => {
		const n = c / MAX_CHANNEL;
		return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
	};
	return .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
}
/** WCAG 2 contrast ratio between two colours, 1–21. */
function contrastRatio(a, b) {
	const la = relativeLuminance(a);
	const lb = relativeLuminance(b);
	return (Math.max(la, lb) + .05) / (Math.min(la, lb) + .05);
}
/** Which of black or white reads better on `background`: for checkmarks on swatches and text on previews. */
function readableOn(background) {
	return contrastRatio(background, {
		r: 0,
		g: 0,
		b: 0,
		a: 1
	}) >= contrastRatio(background, WHITE) ? "black" : "white";
}
//#endregion
export { COLOR_FORMATS, WCAG_AA, WCAG_AAA, WCAG_AA_LARGE, clamp, compositeOver, contrastRatio, formatColor, formatHex, formatHsl, formatRgb, hslaToHsva, hslaToRgba, hsvaToHsla, hsvaToRgba, normalizeHex, parseColor, readableOn, relativeLuminance, rgbaToHsla, rgbaToHsva };
