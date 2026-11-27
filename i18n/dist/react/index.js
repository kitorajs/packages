"use client";
import { resolveCatalog } from "../core/catalog.js";
import { translatorFor } from "../core/translator.js";
import { applyDocumentLocale } from "../dom/index.js";
import { createContext, useContext, useEffect, useMemo } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/index.tsx
const ROOT_FRAME = {
	locale: null,
	bundles: [],
	overrides: []
};
const I18nContext = /* @__PURE__ */ createContext(ROOT_FRAME);
/** Set the locale and add translations or overrides for every kit below. */
function I18nProvider({ locale, bundles, messages, documentLang = false, children }) {
	const parent = useContext(I18nContext);
	const frame = useMemo(() => ({
		locale: locale ?? parent.locale,
		bundles: bundles === void 0 ? parent.bundles : [...parent.bundles, ...bundles],
		overrides: messages === void 0 ? parent.overrides : [...parent.overrides, messages]
	}), [
		locale,
		bundles,
		messages,
		parent
	]);
	const resolvedLocale = frame.locale ?? "en";
	useEffect(() => documentLang ? applyDocumentLocale(resolvedLocale) : void 0, [documentLang, resolvedLocale]);
	return /* @__PURE__ */ jsx(I18nContext, {
		value: frame,
		children
	});
}
/** The providers' accumulated frame, for a host bridging it into another system. */
function useI18nFrame() {
	return useContext(I18nContext);
}
/** True when some `I18nProvider` is above; a kit with its own legacy catalog can then defer to it. */
function useHasI18nProvider() {
	return useContext(I18nContext) !== ROOT_FRAME;
}
/** The locale in effect (the nearest provider's, else `en`). */
function useLocale() {
	return useContext(I18nContext).locale ?? "en";
}
/**
* A namespace's catalog here: defaults, the locale's bundles, the providers' overrides, then
* `local` (a component's own props) on top. Stable while its inputs are, so it is safe in deps.
*/
function useMessages(namespace, local) {
	const frame = useContext(I18nContext);
	const locale = frame.locale ?? "en";
	return useMemo(() => resolveCatalog(namespace, {
		locale,
		bundles: frame.bundles,
		overrides: local === void 0 ? frame.overrides : [...frame.overrides, { [namespace.id]: local }]
	}), [
		namespace,
		locale,
		frame,
		local
	]);
}
/** A translator for a namespace here (see {@link useMessages}): `t(key, params)` with plurals in the current locale. */
function useTranslator(namespace, local) {
	const catalog = useMessages(namespace, local);
	const locale = useLocale();
	return useMemo(() => translatorFor(catalog, locale), [catalog, locale]);
}
//#endregion
export { I18nProvider, useHasI18nProvider, useI18nFrame, useLocale, useMessages, useTranslator };
