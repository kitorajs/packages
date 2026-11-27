import { pluralSelector, renderTemplate } from "./format.js";
import { resolveCatalog } from "./catalog.js";
//#region src/core/translator.ts
/** Build a translator from an already resolved catalog. Plural rules are built once, on first use. */
function translatorFor(catalog, locale = "en") {
	let select = null;
	return {
		locale,
		catalog,
		t(key, params) {
			const template = catalog[key];
			if (template === void 0) return key;
			if (typeof template !== "string") select ??= pluralSelector(locale);
			return renderTemplate(template, params, select ?? void 0);
		}
	};
}
/** Resolve a namespace for a locale (bundles, overrides) and wrap it in a translator. */
function createTranslator(namespace, options = {}) {
	return translatorFor(resolveCatalog(namespace, options), options.locale ?? "en");
}
//#endregion
export { createTranslator, translatorFor };
