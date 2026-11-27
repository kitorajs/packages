import { localeChain } from "../core/catalog.js";
//#region src/dom/index.ts
/** The `lang` of an element, or of `<html>` by default; null when unset or with no document. */
function readDocumentLocale(element = typeof document === "undefined" ? null : document.documentElement) {
	const lang = element?.getAttribute("lang")?.trim();
	return lang ? lang : null;
}
/**
* Set `lang` on an element (`<html>` by default) and return a function that restores the previous
* value, for a provider that owns the page's language for its lifetime. A no-op with no document.
*/
function applyDocumentLocale(locale, element = typeof document === "undefined" ? null : document.documentElement) {
	if (element === null) return () => {};
	const previous = element.getAttribute("lang");
	element.setAttribute("lang", locale);
	return () => {
		if (previous === null) element.removeAttribute("lang");
		else element.setAttribute("lang", previous);
	};
}
/** The browser's preferred locales, most preferred first (`navigator.languages`); empty on a server. */
function browserLocales(nav = typeof navigator === "undefined" ? null : navigator) {
	if (nav === null) return [];
	return (nav.languages.length > 0 ? nav.languages : [nav.language]).filter((tag) => localeChain(tag).length > 0);
}
//#endregion
export { applyDocumentLocale, browserLocales, readDocumentLocale };
