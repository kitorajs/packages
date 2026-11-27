"use client";
import { intlMoneyFormatter } from "../core/money.js";
import { createContext, useContext, useMemo } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/context.tsx
const DEFAULT_SETTINGS = {
	formatter: intlMoneyFormatter("en-US"),
	locale: "en-US",
	now: Date.now
};
const CommerceContext = /* @__PURE__ */ createContext(DEFAULT_SETTINGS);
/** Optional: swap the money formatter, the locale or the clock for every part below. */
function CommerceProvider({ formatter, locale, now, children }) {
	const value = useMemo(() => ({
		formatter: formatter ?? (locale ? intlMoneyFormatter(locale) : DEFAULT_SETTINGS.formatter),
		locale: locale ?? DEFAULT_SETTINGS.locale,
		now: now ?? Date.now
	}), [
		formatter,
		locale,
		now
	]);
	return /* @__PURE__ */ jsx(CommerceContext.Provider, {
		value,
		children
	});
}
/** The settings from the nearest `CommerceProvider`, or the defaults (en-US, `Date.now`) without one. */
function useCommerceSettings() {
	return useContext(CommerceContext);
}
/** `format(money)` with the provider's formatter. */
function useMoneyFormat() {
	const { formatter } = useCommerceSettings();
	return formatter.format;
}
//#endregion
export { CommerceProvider, useCommerceSettings, useMoneyFormat };
