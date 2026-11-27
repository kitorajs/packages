//#region src/core/color.ts
/** Below this chroma a colour is treated as grey and its hue as meaningless. */
const ACHROMATIC_C = 1e-4;
/** Binary-search steps when reducing chroma into gamut: 2^-20 of the start chroma, far below a visible step. */
const GAMUT_STEPS = 20;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const toLinear = (x) => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
const toGamma = (x) => x <= .0031308 ? 12.92 * x : 1.055 * Math.sign(x) * Math.abs(x) ** (1 / 2.4) - .055;
/** OKLCH → gamma sRGB, unclamped (check {@link inGamut} or use {@link toGamut}). */
function oklchToRgb(color) {
	const rad = color.h * Math.PI / 180;
	const a = color.c * Math.cos(rad);
	const b = color.c * Math.sin(rad);
	const l_ = color.l + .3963377774 * a + .2158037573 * b;
	const m_ = color.l - .1055613458 * a - .0638541728 * b;
	const s_ = color.l - .0894841775 * a - 1.291485548 * b;
	const l = l_ ** 3;
	const m = m_ ** 3;
	const s = s_ ** 3;
	const out = {
		r: toGamma(4.0767416621 * l - 3.3077115913 * m + .2309699292 * s),
		g: toGamma(-1.2684380046 * l + 2.6097574011 * m - .3413193965 * s),
		b: toGamma(-.0041960863 * l - .7034186147 * m + 1.707614701 * s)
	};
	return color.alpha === void 0 ? out : {
		...out,
		alpha: color.alpha
	};
}
/** Gamma sRGB → OKLCH. A grey keeps hue 0. */
function rgbToOklch(color) {
	const r = toLinear(color.r);
	const g = toLinear(color.g);
	const b = toLinear(color.b);
	const l_ = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b);
	const m_ = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b);
	const s_ = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
	const L = .2104542553 * l_ + .793617785 * m_ - .0040720468 * s_;
	const A = 1.9779984951 * l_ - 2.428592205 * m_ + .4505937099 * s_;
	const B = .0259040371 * l_ + .7827717662 * m_ - .808675766 * s_;
	const c = Math.hypot(A, B);
	const h = c < ACHROMATIC_C ? 0 : (Math.atan2(B, A) * 180 / Math.PI + 360) % 360;
	const out = {
		l: L,
		c: c < ACHROMATIC_C ? 0 : c,
		h
	};
	return color.alpha === void 0 ? out : {
		...out,
		alpha: color.alpha
	};
}
/** True when every sRGB channel of the colour is displayable. */
function inGamut(color) {
	const { r, g, b } = oklchToRgb(color);
	return [
		r,
		g,
		b
	].every((x) => x >= -1e-4 && x <= 1.0001);
}
/**
* The colour brought into sRGB by lowering chroma only (lightness and hue are what a designer picks,
* so they stay; CSS Color 4's gamut mapping makes the same choice).
*/
function toGamut(color) {
	const l = clamp01(color.l);
	if (inGamut({
		...color,
		l
	})) return {
		...color,
		l
	};
	let lo = 0;
	let hi = color.c;
	for (let i = 0; i < GAMUT_STEPS; i++) {
		const mid = (lo + hi) / 2;
		if (inGamut({
			...color,
			l,
			c: mid
		})) lo = mid;
		else hi = mid;
	}
	return {
		...color,
		l,
		c: lo
	};
}
/**
* WCAG 2 relative luminance of a colour as a browser paints it on an sRGB screen: out-of-gamut
* channels are clipped and rounded to 8 bits, which is what Chrome and Safari do with an `oklch()` too vivid for sRGB (so a
* ratio here matches the hex a colour picker reads off the page, and the src/styles.css comments).
*/
function luminance(color) {
	const { r, g, b } = oklchToRgb(color);
	return .2126 * toLinear(screenChannel(r)) + .7152 * toLinear(screenChannel(g)) + .0722 * toLinear(screenChannel(b));
}
/** Levels per channel of an 8-bit sRGB surface, the depth browsers composite at and axe / pickers read. */
const CHANNEL_LEVELS = 255;
/**
* A channel clipped to sRGB and rounded to the 8-bit level the screen paints. Without the rounding a
* pair generated at exactly 4.50:1 in floating point reads 4.49:1 in the browser and fails AA.
*/
function screenChannel(v) {
	return Math.round(clamp01(v) * CHANNEL_LEVELS) / CHANNEL_LEVELS;
}
/** A translucent colour painted over an opaque backdrop, as the eye sees it (composited in sRGB like browsers do). */
function composite(color, backdrop) {
	const alpha = color.alpha ?? 1;
	if (alpha >= 1) return color;
	const top = oklchToRgb(color);
	const bottom = oklchToRgb(backdrop);
	const mix = (t, u) => clamp01(t) * alpha + clamp01(u) * (1 - alpha);
	return rgbToOklch({
		r: mix(top.r, bottom.r),
		g: mix(top.g, bottom.g),
		b: mix(top.b, bottom.b)
	});
}
const round = (x, digits) => Number(x.toFixed(digits));
/** CSS `oklch()` text, rounded the way src/styles.css writes it (`oklch(0.47 0.16 162)`, alpha as `/ 35%`). */
function formatOklch(color) {
	const body = `${round(color.l, 3)} ${round(color.c, 3)} ${round(color.c < ACHROMATIC_C ? 0 : color.h, 1)}`;
	const alpha = color.alpha;
	return alpha === void 0 || alpha >= 1 ? `oklch(${body})` : `oklch(${body} / ${round(alpha * 100, 1)}%)`;
}
const hex2 = (x) => Math.round(clamp01(x) * 255).toString(16).padStart(2, "0");
/** `#rrggbb` as an sRGB screen shows it (channels clipped, like {@link luminance}); alpha is dropped. */
function formatHex(color) {
	const { r, g, b } = oklchToRgb(color);
	return `#${hex2(r)}${hex2(g)}${hex2(b)}`;
}
const HEX = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const OKLCH_FN = /^oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+%?))?\s*\)$/i;
const RGB_FN = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+%?))?\s*\)$/i;
/** OKLCH chroma written as a percentage is a share of 0.4 (CSS Color 4). */
const OKLCH_C_PERCENT = .4;
const fraction = (text, percentScale = 1) => text.endsWith("%") ? Number.parseFloat(text) / 100 * percentScale : Number.parseFloat(text);
/** Parses `#rgb`, `#rrggbb(aa)`, `rgb()/rgba()` and `oklch()` text; `null` for anything else. */
function parseColor(input) {
	const text = input.trim();
	const hex = HEX.exec(text);
	if (hex?.[1]) {
		const digits = hex[1].length <= 4 ? [...hex[1]].map((d) => d + d).join("") : hex[1];
		const channel = (i) => Number.parseInt(digits.slice(i * 2, i * 2 + 2), 16) / 255;
		const rgb = {
			r: channel(0),
			g: channel(1),
			b: channel(2)
		};
		return rgbToOklch(digits.length === 8 ? {
			...rgb,
			alpha: channel(3)
		} : rgb);
	}
	const ok = OKLCH_FN.exec(text);
	if (ok?.[1] && ok[2] && ok[3]) {
		const color = {
			l: fraction(ok[1]),
			c: fraction(ok[2], OKLCH_C_PERCENT),
			h: Number.parseFloat(ok[3])
		};
		return ok[4] ? {
			...color,
			alpha: fraction(ok[4])
		} : color;
	}
	const rgb = RGB_FN.exec(text);
	if (rgb?.[1] && rgb[2] && rgb[3]) {
		const color = {
			r: Number.parseFloat(rgb[1]) / 255,
			g: Number.parseFloat(rgb[2]) / 255,
			b: Number.parseFloat(rgb[3]) / 255
		};
		return rgbToOklch(rgb[4] ? {
			...color,
			alpha: fraction(rgb[4])
		} : color);
	}
	return null;
}
/** A copy of `color` with some channels replaced. */
function withChannels(color, patch) {
	return {
		...color,
		...patch
	};
}
//#endregion
export { composite, formatHex, formatOklch, inGamut, luminance, oklchToRgb, parseColor, rgbToOklch, toGamut, withChannels };
