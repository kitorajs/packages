//#region src/core/text.ts
/** The words a text shows when nothing translates it: a plain string, or a keyed text's `default`. */
function textDefault(text) {
	return text === void 0 ? "" : typeof text === "string" ? text : text.default ?? "";
}
/** A keyed text's key, or `""` for a plain string or no text. */
function textKey(text) {
	return text === void 0 || typeof text === "string" ? "" : text.t;
}
/** A text from its two halves: a key makes it `{ t, default }` (no `default` when empty); without one, the plain words. */
function makeText(defaultText, key) {
	const k = key.trim();
	if (k !== "") return defaultText === "" ? { t: k } : {
		t: k,
		default: defaultText
	};
	return defaultText === "" ? void 0 : defaultText;
}
/** `text` with new default words, its key kept. */
function withTextDefault(text, defaultText) {
	return makeText(defaultText, textKey(text));
}
/** `text` with a new key (empty: back to a plain string), its default words kept. */
function withTextKey(text, key) {
	return makeText(textDefault(text), key);
}
/** What a keyed text resolves to in `locale`: the entry, or `null` when `translate` has none (the default shows). */
function textEntry(text, translate, locale) {
	if (text === void 0 || typeof text === "string") return null;
	const resolved = translate(text.t, text.default ?? text.t, locale);
	return typeof resolved === "string" ? resolved : null;
}
/** A text as the preview shows it in `locale`: its entry, else its default, else its key (what the engine's `textOf` gives). */
function textIn(text, translate, locale) {
	if (text === void 0) return "";
	if (typeof text === "string") return text;
	return (translate === void 0 ? null : textEntry(text, translate, locale)) ?? text.default ?? text.t;
}
//#endregion
export { makeText, textDefault, textEntry, textIn, textKey, withTextDefault, withTextKey };
