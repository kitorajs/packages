//#region src/core/color.ts
/** The light and dark inks an avatar's initials choose between. */
const LIGHT_INK = "#ffffff";
/** The dark ink, used when it reads better than {@link LIGHT_INK} on the background. */
const DARK_INK = "#0f172a";
/** `#rgb` / `#rrggbb` to 0–255 channels, or null for anything else (named colours, `oklch()`…). */
function parseHex(color) {
	const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
	if (!m?.[1]) return null;
	const hex = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
	const channel = (i) => Number.parseInt(hex.slice(i, i + 2), 16);
	return [
		channel(0),
		channel(2),
		channel(4)
	];
}
/** WCAG 2 relative luminance of a hex colour (0 black … 1 white), or null when it is not hex. */
function relativeLuminance(color) {
	const rgb = parseHex(color);
	if (!rgb) return null;
	const linear = (v) => {
		const c = v / 255;
		return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
	};
	return .2126 * linear(rgb[0]) + .7152 * linear(rgb[1]) + .0722 * linear(rgb[2]);
}
/** WCAG 2 contrast ratio between two hex colours (1 … 21), or null when either is not hex. */
function contrastRatio(a, b) {
	const la = relativeLuminance(a);
	const lb = relativeLuminance(b);
	if (la === null || lb === null) return null;
	return (Math.max(la, lb) + .05) / (Math.min(la, lb) + .05);
}
/** The ink ({@link LIGHT_INK} or {@link DARK_INK}) with more contrast on `background`; light for non-hex input. */
function readableInkOn(background) {
	const light = contrastRatio(background, LIGHT_INK);
	const dark = contrastRatio(background, DARK_INK);
	return light === null || dark === null || light >= dark ? LIGHT_INK : DARK_INK;
}
//#endregion
export { DARK_INK, LIGHT_INK, contrastRatio, parseHex, readableInkOn, relativeLuminance };
