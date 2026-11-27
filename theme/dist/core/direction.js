//#region src/core/direction.ts
/** The resolved reading directions (`auto` is resolved by the browser, never stored). */
const DIRECTIONS = ["ltr", "rtl"];
/** Used when nothing says otherwise: HTML's own default. */
const DEFAULT_DIRECTION = "ltr";
/** Whether `value` is a {@link Direction}; use it to read an untrusted attribute or stored choice. */
function isDirection(value) {
	return typeof value === "string" && DIRECTIONS.some((d) => d === value);
}
/**
* The first candidate that is a direction, compared case-insensitively
* (attributes are written `RTL` too); anything else, `auto` included, is
* skipped; none at all gives `ltr`. Pass the most specific source first:
* `resolveDirection(props.dir, element.dir, documentDir)`.
*/
function resolveDirection(...candidates) {
	for (const candidate of candidates) {
		const lower = candidate?.trim().toLowerCase();
		if (isDirection(lower)) return lower;
	}
	return "ltr";
}
/** The other direction. */
function flipDirection(dir) {
	return dir === "rtl" ? "ltr" : "rtl";
}
/**
* Primary language subtags written right to left (Arabic, Aramaic, Dhivehi,
* Persian, Hebrew and its old `iw` code, N'Ko, Pashto, Sindhi, Syriac, Uyghur,
* Urdu, Yiddish, Sorani Kurdish). A script subtag overrides it either way
* (`az-Arab` is rtl, `ku-Latn` is ltr), see {@link directionForLocale}.
*/
const RTL_LANGUAGES = /* @__PURE__ */ new Set([
	"ar",
	"arc",
	"ckb",
	"dv",
	"fa",
	"he",
	"iw",
	"nqo",
	"ps",
	"sd",
	"syr",
	"ug",
	"ur",
	"yi"
]);
/** Script subtags written right to left. */
const RTL_SCRIPTS = /* @__PURE__ */ new Set([
	"arab",
	"hebr",
	"nkoo",
	"syrc",
	"thaa",
	"adlm",
	"rohg"
]);
/** The direction a BCP 47 locale is written in: `ar-EG` → rtl, `en-US` → ltr, `az-Arab` → rtl. */
function directionForLocale(locale) {
	const [language = "", ...rest] = locale.toLowerCase().split(/[-_]/);
	const script = rest.find((subtag) => subtag.length === 4);
	if (script !== void 0) return RTL_SCRIPTS.has(script) ? "rtl" : "ltr";
	return RTL_LANGUAGES.has(language) ? "rtl" : "ltr";
}
//#endregion
export { DEFAULT_DIRECTION, DIRECTIONS, RTL_LANGUAGES, RTL_SCRIPTS, directionForLocale, flipDirection, isDirection, resolveDirection };
