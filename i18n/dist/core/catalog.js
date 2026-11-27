import { isMessageTemplate, isPluralForms } from "./format.js";
//#region src/core/catalog.ts
/**
* Whether a translation must keep each default's kind. `strict` (the default): a plain string
* replaces a plain string, plural forms replace plural forms, so a component may read a plain key
* straight off the catalog. `any`: either kind replaces either, for a namespace read only through a
* translator's `t` (which renders both).
*/
const TEMPLATE_KINDS = ["strict", "any"];
/** The locale used when nothing names one; the defaults are written in it. */
const DEFAULT_LOCALE = "en";
/**
* Declare a kit's namespace. The defaults' shape is the namespace's type: every key a component
* may ask for, and whether it is a plain string or plural forms.
*/
function defineMessages(id, defaults, options = {}) {
	return {
		id,
		defaults,
		kinds: options.kinds ?? "strict",
		translations: options.translations ?? {}
	};
}
/** Type-checked translations for one namespace, ready to merge into a bundle or an override layer. */
function messagesFor(namespace, messages) {
	return { [namespace.id]: messages };
}
/** One locale's bundle from any number of `messagesFor` results (later namespaces' keys win). */
function createBundle(locale, ...parts) {
	return {
		locale,
		messages: mergeOverrides(...parts)
	};
}
/** Merge override layers key by key, later wins; an explicit `undefined` keeps the earlier value. */
function mergeOverrides(...layers) {
	const out = {};
	for (const layer of layers) {
		if (layer === void 0) continue;
		for (const [namespace, catalog] of Object.entries(layer)) {
			if (catalog === void 0) continue;
			const into = out[namespace] ??= {};
			for (const [key, template] of Object.entries(catalog)) if (template !== void 0) into[key] = template;
		}
	}
	return out;
}
/**
* A locale tag and its less specific parents, most specific first: `de-AT` → `de-AT`, `de`;
* `zh-Hant-TW` → `zh-Hant-TW`, `zh-Hant`, `zh`. Underscores are read as hyphens. Empty gives none.
*/
function localeChain(locale) {
	const parts = locale.trim().replaceAll("_", "-").split("-").filter(Boolean);
	return parts.map((_, i) => parts.slice(0, parts.length - i).join("-"));
}
const sameTag = (a, b) => a.replaceAll("_", "-").toLowerCase() === b.toLowerCase();
/** The bundles that apply to `locale`, least specific first, so a more specific bundle wins when merged. */
function bundlesFor(locale, bundles) {
	return localeChain(locale).toReversed().flatMap((tag) => bundles.filter((b) => sameTag(b.locale, tag)));
}
/**
* The first available locale that matches a requested one (exact tag, then a parent of it, then a
* child sharing its language), trying requests in order; `fallback` when none matches. For picking
* a locale from `navigator.languages` or an `Accept-Language` list.
*/
function negotiateLocale(requested, available, fallback = "en") {
	for (const want of requested) {
		for (const tag of localeChain(want)) {
			const hit = available.find((a) => sameTag(a, tag));
			if (hit !== void 0) return hit;
		}
		const language = localeChain(want).at(-1);
		const sibling = language === void 0 ? void 0 : available.find((a) => localeChain(a).at(-1)?.toLowerCase() === language.toLowerCase());
		if (sibling !== void 0) return sibling;
	}
	return fallback;
}
function sameKind(base, next) {
	return typeof base === "string" ? typeof next === "string" : isPluralForms(next);
}
/** Apply one partial catalog to a resolved one: declared keys only, same kind only. */
function applyLayer({ defaults, kinds }, resolved, layer) {
	if (layer === void 0) return resolved;
	let out = null;
	for (const key of Object.keys(defaults)) {
		const next = layer[key];
		const base = defaults[key];
		if (next === void 0 || base === void 0 || !(kinds === "any" ? isMessageTemplate(next) : sameKind(base, next)) || resolved[key] === next) continue;
		out ??= { ...resolved };
		Object.assign(out, { [key]: next });
	}
	return out ?? resolved;
}
/** The namespace's catalog for a locale: defaults, then the kit's own translations and the host's bundles for that locale (host wins), then overrides. */
function resolveCatalog(namespace, { locale = "en", bundles = [], overrides = [] } = {}) {
	let resolved = namespace.defaults;
	const shipped = Object.entries(namespace.translations).map(([tag, catalog]) => createBundle(tag, { [namespace.id]: catalog }));
	for (const bundle of bundlesFor(locale, [...shipped, ...bundles])) resolved = applyLayer(namespace, resolved, bundle.messages[namespace.id]);
	for (const layer of overrides) resolved = applyLayer(namespace, resolved, layer?.[namespace.id]);
	return resolved;
}
//#endregion
export { DEFAULT_LOCALE, TEMPLATE_KINDS, bundlesFor, createBundle, defineMessages, localeChain, mergeOverrides, messagesFor, negotiateLocale, resolveCatalog };
