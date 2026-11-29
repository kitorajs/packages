//#region src/core/intl.ts
/** How many formatters of one kind are kept before the cache starts again. */
const MAX_FORMATTERS = 512;
/** A bounded map: cleared when it reaches `MAX_FORMATTERS` (simpler than LRU, and a page never needs that many at once). */
function boundedCache() {
	const map = /* @__PURE__ */ new Map();
	return (key, make) => {
		let v = map.get(key);
		if (v === void 0) {
			if (map.size >= 512) map.clear();
			v = make();
			map.set(key, v);
		}
		return v;
	};
}
/** The options as a stable key: own keys in a fixed order, `undefined` values left out (they mean "not set" to Intl). */
function optionsKey(options) {
	if (options === void 0) return "";
	const rec = options;
	let key = "";
	for (const k of Object.keys(rec).toSorted()) {
		const v = rec[k];
		if (v !== void 0) key += `${k}=${String(v)};`;
	}
	return key;
}
/** The locale part of a key: a list joins its tags, `undefined` is the host's default. */
function localeKey(locale) {
	return locale === void 0 ? "" : typeof locale === "string" ? locale : locale.join(",");
}
const dateFormatters = boundedCache();
const numberFormatters = boundedCache();
const pluralRulesCache = boundedCache();
/** A shared `Intl.DateTimeFormat` for `locale` and `options`, made once. Use it in place of `new Intl.DateTimeFormat(...)`. */
function dateFormatter(locale, options) {
	return dateFormatters(`${localeKey(locale)}|${optionsKey(options)}`, () => new Intl.DateTimeFormat(locale, options));
}
/** A shared `Intl.NumberFormat` for `locale` and `options`, made once. */
function numberFormatter(locale, options) {
	return numberFormatters(`${localeKey(locale)}|${optionsKey(options)}`, () => new Intl.NumberFormat(locale, options));
}
/** Shared `Intl.PluralRules` for `locale` and `options`, made once. */
function pluralRules(locale, options) {
	return pluralRulesCache(`${localeKey(locale)}|${optionsKey(options)}`, () => new Intl.PluralRules(locale, options));
}
//#endregion
export { MAX_FORMATTERS, dateFormatter, numberFormatter, pluralRules };
