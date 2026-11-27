//#region src/core/catalog/color.ts
/** Canonical colour value: `#rrggbb`, lowercase. */
const HEX_COLOR_RE = /^#[0-9a-f]{6}$/;
/** WCAG 2.x AA minimum contrast for normal text — the threshold the field warns below. */
const WCAG_AA_NORMAL = 4.5;
/** WCAG 2.x AA minimum for large text (≥ 24px, or ≥ 18.66px bold). */
const WCAG_AA_LARGE = 3;
/** Black and white, the two text colours {@link readableTextOn} chooses between. */
const BLACK = "#000000";
/** White as a hex colour, the light text colour {@link readableTextOn} picks on dark backgrounds. */
const WHITE = "#ffffff";
const CHANNEL_MAX = 255;
const clampChannel = (n) => Math.min(CHANNEL_MAX, Math.max(0, Math.round(n)));
/**
* Parse what a person may type or paste into canonical `#rrggbb`:
* `#rgb`, `#rrggbb`, `rrggbb` (no hash), `rgb(r, g, b)` and `rgb(r g b)`
* (channels 0–255). Case and surrounding space are ignored. `null` when the
* text is none of these — the field keeps the draft and shows the error.
*/
function parseColor(input) {
	if (typeof input !== "string") return null;
	const s = input.trim().toLowerCase();
	const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/.exec(s);
	if (hex) return `#${hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1]}`;
	const rgb = /^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*\)$/.exec(s);
	if (rgb) {
		const [r, g, b] = [
			rgb[1],
			rgb[2],
			rgb[3]
		].map(Number);
		if ([
			r,
			g,
			b
		].some((c) => c > CHANNEL_MAX)) return null;
		return rgbToHex({
			r,
			g,
			b
		});
	}
	return null;
}
/** `#rrggbb` → channels; `null` for a non-canonical string. */
function hexToRgb(hex) {
	const canonical = parseColor(hex);
	if (!canonical) return null;
	const n = Number.parseInt(canonical.slice(1), 16);
	return {
		r: n >> 16 & CHANNEL_MAX,
		g: n >> 8 & CHANNEL_MAX,
		b: n & CHANNEL_MAX
	};
}
/** Channels → canonical `#rrggbb` (channels are rounded and clamped to 0–255). */
function rgbToHex({ r, g, b }) {
	return `#${[
		r,
		g,
		b
	].map((c) => clampChannel(c).toString(16).padStart(2, "0")).join("")}`;
}
/** `rgb(r g b)` text for display next to the hex value. */
function formatRgb(hex) {
	const c = hexToRgb(hex);
	return c ? `rgb(${c.r} ${c.g} ${c.b})` : "";
}
/** WCAG relative luminance of a colour (0 black – 1 white); `null` when unparseable. */
function relativeLuminance(hex) {
	const c = hexToRgb(hex);
	if (!c) return null;
	const lin = (v) => {
		const s = v / CHANNEL_MAX;
		return s <= .03928 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
	};
	return .2126 * lin(c.r) + .7152 * lin(c.g) + .0722 * lin(c.b);
}
/** WCAG contrast ratio of two colours (1–21); `null` when either is unparseable. */
function contrastRatio(a, b) {
	const la = relativeLuminance(a);
	const lb = relativeLuminance(b);
	if (la === null || lb === null) return null;
	const [hi, lo] = la > lb ? [la, lb] : [lb, la];
	return (hi + .05) / (lo + .05);
}
/** Black or white, whichever contrasts more with `background` — the preview's text colour. */
function readableTextOn(background) {
	return (contrastRatio(background, "#000000") ?? 0) >= (contrastRatio(background, "#ffffff") ?? 0) ? BLACK : WHITE;
}
//#endregion
export { BLACK, HEX_COLOR_RE, WCAG_AA_LARGE, WCAG_AA_NORMAL, WHITE, contrastRatio, formatRgb, hexToRgb, parseColor, readableTextOn, relativeLuminance, rgbToHex };
