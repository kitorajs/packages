"use client";
import { builtinHighlighter, hueAvatarPalette, intlFormatters } from "../core/adapters.js";
import { navigatorClipboard } from "../dom/clipboard.js";
import { createContext, useContext, useMemo } from "react";
import { useDefaultLocale, useDefaultTimeZone } from "@kitora/primitives/react";
import { jsx } from "react/jsx-runtime";
//#region src/react/adapters.tsx
/** The defaults: the built-in highlighter, the async Clipboard API, `Intl` in the runtime locale, a hue per name. */
const DEFAULT_DISPLAY_ADAPTERS = {
	highlighter: builtinHighlighter,
	clipboard: navigatorClipboard,
	formatters: intlFormatters(),
	avatarPalette: hueAvatarPalette
};
const AdaptersContext = /* @__PURE__ */ createContext(DEFAULT_DISPLAY_ADAPTERS);
/**
* A provider's locale shorthand (`DisplayProvider locale`), kept apart from the formatters so `useDisplayAdapters` builds
* them with the time zone in effect: undefined = no provider chose one (the runtime's, or a HydrationDefaultsProvider's).
*/
const LocaleContext = /* @__PURE__ */ createContext(void 0);
/** Swaps display adapters (or just the locale) for every display component below it; keys it does not name come from the parent provider or the defaults. */
function DisplayProvider({ adapters, locale, children }) {
	const parent = useContext(AdaptersContext);
	const parentLocale = useContext(LocaleContext);
	const { highlighter, clipboard, formatters, avatarPalette } = adapters ?? {};
	const value = useMemo(() => ({
		highlighter: highlighter ?? parent.highlighter,
		clipboard: clipboard ?? parent.clipboard,
		formatters: formatters ?? (locale === void 0 ? parent.formatters : DEFAULT_DISPLAY_ADAPTERS.formatters),
		avatarPalette: avatarPalette ?? parent.avatarPalette
	}), [
		parent,
		highlighter,
		clipboard,
		formatters,
		avatarPalette,
		locale
	]);
	return /* @__PURE__ */ jsx(AdaptersContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx(LocaleContext, {
			value: formatters ? void 0 : locale ?? parentLocale,
			children
		})
	});
}
/**
* The adapters in effect here (the defaults when there is no provider). The default formatters format in the locale a
* `DisplayProvider` chose, else the runtime's, and in the system's time zone; under a `HydrationDefaultsProvider` the
* server render and the hydration pass use its locale and time zone instead, so a prerendered page matches.
*/
function useDisplayAdapters() {
	const adapters = useContext(AdaptersContext);
	const chosen = useContext(LocaleContext);
	const locale = useDefaultLocale(chosen);
	const timeZone = useDefaultTimeZone();
	const own = adapters.formatters !== DEFAULT_DISPLAY_ADAPTERS.formatters;
	return useMemo(() => own ? adapters : {
		...adapters,
		formatters: defaultFormatters(locale, timeZone)
	}, [
		own,
		adapters,
		locale,
		timeZone
	]);
}
/** The default formatters per locale and time zone, built once each (every display component on a page shares them). */
const defaultFormattersCache = /* @__PURE__ */ new Map();
function defaultFormatters(locale, timeZone) {
	const key = `${locale}\u0000${timeZone}`;
	let formatters = defaultFormattersCache.get(key);
	if (!formatters) defaultFormattersCache.set(key, formatters = intlFormatters(locale, { timeZone }));
	return formatters;
}
/** Sets the highlighter for every code display below it, in every kit (shorthand for `DisplayProvider adapters={{ highlighter }}`). */
function HighlighterProvider({ highlighter, children }) {
	return /* @__PURE__ */ jsx(DisplayProvider, {
		adapters: { highlighter },
		children
	});
}
/** The highlighter in scope: the nearest provider's, else the built-in highlighter. */
function useHighlighter() {
	return useContext(AdaptersContext).highlighter;
}
//#endregion
export { DEFAULT_DISPLAY_ADAPTERS, DisplayProvider, HighlighterProvider, useDisplayAdapters, useHighlighter };
