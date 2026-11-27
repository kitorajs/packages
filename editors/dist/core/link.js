//#region src/core/link.ts
/** Schemes a link may carry. Relative and fragment links have no scheme and are allowed separately. */
const SAFE_LINK_SCHEMES = [
	"http:",
	"https:",
	"mailto:",
	"tel:"
];
/** A bare host such as `example.com` or `docs.example.com/path`: gets `https://` in front. */
const BARE_HOST = /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?([/?#].*)?$/i;
/** An explicit scheme at the start (`javascript:`, `https:`); a port after a host does not count. */
const SCHEME = /^([a-z][a-z0-9+.-]*):/i;
/** The highest C0 control code point, and DEL; both are dropped from a typed link. */
const LAST_C0 = 31;
const DEL = 127;
/** `text` without C0 control characters and DEL. */
function stripControl(text) {
	let out = "";
	for (const char of text) {
		const code = char.codePointAt(0) ?? 0;
		if (code > LAST_C0 && code !== DEL) out += char;
	}
	return out;
}
/**
* The href to store for what the user typed, or `null` when it must not become a link.
* `""` (cleared) is also `null`, which callers read as "remove the link".
*/
function safeHref(input) {
	const value = stripControl(input.trim());
	if (value === "") return null;
	if (value.startsWith("/") || value.startsWith("#") || value.startsWith("./") || value.startsWith("../") || value.startsWith("?")) return value;
	if (!SCHEME.test(value) && /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(value)) return `mailto:${value}`;
	const scheme = SCHEME.exec(value);
	if (scheme && !BARE_HOST.test(value)) {
		const name = `${scheme[1].toLowerCase()}:`;
		return SAFE_LINK_SCHEMES.some((s) => s === name) ? value : null;
	}
	if (BARE_HOST.test(value)) return `https://${value}`;
	return null;
}
/** Whether a stored href may be rendered as a clickable link (the read-side twin of {@link safeHref}). */
function isSafeHref(href) {
	return safeHref(href) === href;
}
//#endregion
export { SAFE_LINK_SCHEMES, isSafeHref, safeHref };
