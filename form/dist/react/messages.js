"use client";
import { EN_TRANSLATOR, FORM_MESSAGES, createTranslator } from "../core/messages.js";
import { FormContext } from "./context.js";
import { createContext, useContext, useMemo } from "react";
import { useHasI18nProvider, useLocale, useMessages } from "@kitora/i18n/react";
import { jsx } from "react/jsx-runtime";
//#region src/react/messages.tsx
const MessagesContext = /* @__PURE__ */ createContext({
	translator: null,
	overrides: null
});
/** Set the locale and/or override single catalog keys for every form and field below. */
function MessagesProvider({ translator, messages, children }) {
	const parent = useContext(MessagesContext);
	const frame = useMemo(() => ({
		translator: translator ?? parent.translator,
		overrides: messages === void 0 ? parent.overrides : {
			...parent.overrides,
			...messages
		}
	}), [
		translator,
		messages,
		parent
	]);
	return /* @__PURE__ */ jsx(MessagesContext.Provider, {
		value: frame,
		children
	});
}
/**
* Layer 4: the shared catalog's `form` namespace as a translator when an
* `I18nProvider` is above, else English. The namespace ships the form's
* built-in locales, so `<I18nProvider locale="de">` alone gives its German.
*/
function useSharedTranslator() {
	const shared = useHasI18nProvider();
	const locale = useLocale();
	const catalog = useMessages(FORM_MESSAGES);
	return useMemo(() => shared ? createTranslator({
		locale,
		catalog
	}) : EN_TRANSLATOR, [
		shared,
		locale,
		catalog
	]);
}
/**
* The translator the provider tree hands a new store (`useForm` uses it when its
* config has no `messages`), overrides included, so the store's validation
* issues use the same wording as the chrome. Undefined with no provider.
*/
function useProvidedTranslator() {
	const { translator, overrides } = useContext(MessagesContext);
	const shared = useSharedTranslator();
	const hasShared = useHasI18nProvider();
	return useMemo(() => {
		if (translator === null && overrides === null && !hasShared) return void 0;
		const base = translator ?? shared;
		return overrides === null ? base : base.with(overrides);
	}, [
		translator,
		overrides,
		shared,
		hasShared
	]);
}
/** The translator for built-in texts here: the form's locale (or the provider's, or the shared catalog's, or English) with the provider overrides on top. */
function useMessages$1() {
	const form = useContext(FormContext);
	const { translator, overrides } = useContext(MessagesContext);
	const shared = useSharedTranslator();
	const base = form ? form.messages() : translator ?? shared;
	return useMemo(() => overrides === null ? base : base.with(overrides), [base, overrides]);
}
//#endregion
export { MessagesProvider, useMessages$1 as useMessages, useProvidedTranslator };
