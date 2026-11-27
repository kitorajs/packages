//#region src/core/math.ts
/** `value` limited to `[min, max]`. */
function clamp(value, min, max) {
	return Math.min(Math.max(value, min), max);
}
const formatters = /* @__PURE__ */ new Map();
/** `value` formatted for `locale` with `Intl.NumberFormat` options. The one number formatter (formatters are cached by locale and options). */
function formatNumber(value, locale, options) {
	const key = JSON.stringify([locale, options]);
	let formatter = formatters.get(key);
	if (!formatter) {
		formatter = new Intl.NumberFormat(locale, options);
		formatters.set(key, formatter);
	}
	return formatter.format(value);
}
//#endregion
export { clamp, formatNumber };
