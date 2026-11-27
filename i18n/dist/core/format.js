//#region src/core/format.ts
/** CLDR plural categories (`Intl.PluralRules#select` results). */
const PLURAL_CATEGORIES = [
	"zero",
	"one",
	"two",
	"few",
	"many",
	"other"
];
/** The param that selects a plural form. */
const PLURAL_PARAM = "n";
/** Whether `value` is valid plural forms: an object with a string `other` and only CLDR category keys with string values. */
function isPluralForms(value) {
	if (typeof value !== "object" || value === null || !("other" in value) || typeof value.other !== "string") return false;
	return Object.entries(value).every(([key, form]) => PLURAL_CATEGORIES.some((c) => c === key) && typeof form === "string");
}
/** Whether `value` is a catalog entry: a plain string or valid plural forms. */
function isMessageTemplate(value) {
	return typeof value === "string" || isPluralForms(value);
}
/** Fill `{name}` placeholders. Unknown names stay as written, so a typo is visible instead of silently blank. */
function interpolate(template, params = {}) {
	return template.replace(/\{(\w+)\}/g, (whole, name) => Object.hasOwn(params, name) ? String(params[name]) : whole);
}
/**
* The plural selector for a locale. An unknown or malformed locale tag falls back to a selector
* that always answers `other`, so a bad tag degrades to the `other` form instead of throwing.
*/
function pluralSelector(locale) {
	try {
		const rules = new Intl.PluralRules(locale);
		return (n) => rules.select(n);
	} catch {
		return () => "other";
	}
}
/** Render one template: pick the plural form by `params.n` (via `select`), then fill the placeholders. */
function renderTemplate(template, params = {}, select = () => "other") {
	if (typeof template === "string") return interpolate(template, params);
	const n = params["n"];
	return interpolate(typeof n === "number" ? template[select(n)] ?? template.other : template.other, params);
}
/** One-off rendering in a locale (builds plural rules each call; a translator caches them). */
function formatMessage(template, params = {}, locale = "en") {
	return renderTemplate(template, params, typeof template === "string" ? void 0 : pluralSelector(locale));
}
//#endregion
export { PLURAL_CATEGORIES, PLURAL_PARAM, formatMessage, interpolate, isMessageTemplate, isPluralForms, pluralSelector, renderTemplate };
