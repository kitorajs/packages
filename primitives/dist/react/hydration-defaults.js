"use client";
import { createContext, useContext, useSyncExternalStore } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/hydration-defaults.tsx
const HydrationDefaultsContext = /* @__PURE__ */ createContext(null);
/** Fixes "now", the locale and the time zone for the server render and the hydration pass of everything below. */
function HydrationDefaultsProvider({ now, locale, timeZone, children }) {
	const parent = useContext(HydrationDefaultsContext);
	const value = parent && parent.now === now && parent.locale === locale && parent.timeZone === timeZone ? parent : {
		now,
		locale,
		timeZone
	};
	return /* @__PURE__ */ jsx(HydrationDefaultsContext, {
		value,
		children
	});
}
const subscribeNever = () => () => {};
const isClient = () => true;
const isServer = () => false;
/** False during the server render and the hydration pass, true after (and from the first render of a tree that is not hydrating). */
function useHydrated() {
	return useSyncExternalStore(subscribeNever, isClient, isServer);
}
/**
* The provider's values while the tree hydrates (or renders on the server), else null. With no provider it is always
* null, from the server snapshot on, so a component under no provider never renders twice for it.
*/
function useFixed() {
	const fixed = useContext(HydrationDefaultsContext);
	return useSyncExternalStore(subscribeNever, isClient, fixed ? isServer : isClient) ? null : fixed;
}
/** The runtime's own locale (what `Intl` uses when given none). */
function runtimeLocale() {
	return new Intl.DateTimeFormat().resolvedOptions().locale;
}
/** The runtime's own time zone (the system's). */
function runtimeTimeZone() {
	return new Intl.DateTimeFormat().resolvedOptions().timeZone;
}
/**
* The time to render "now" with, in ms since the epoch: the provider's fixed time on the server and during hydration,
* else the clock read at this render (as `Date.now()` in render always did).
*/
function useCurrentTime() {
	const fixed = useFixed();
	return fixed ? fixed.now : Date.now();
}
/** The page's own "now", read once (see {@link usePageTime}). */
let pageTime = null;
/**
* "Now", fixed for the page: the provider's time in the server render and the hydration pass, then the moment the page
* first rendered after hydration (or without a provider, its first render), the same value for every component until a
* reload. For sample data and labels relative to "now" that must not move on every render: key the state built on it, so
* it starts again from the visitor's time right after hydration.
*/
function usePageTime() {
	const fixed = useFixed();
	if (fixed) return fixed.now;
	pageTime ??= Date.now();
	return pageTime;
}
/** `own` when given, else the provider's locale on the server and during hydration, else the runtime's. */
function useDefaultLocale(own) {
	const fixed = useFixed();
	return own ?? fixed?.locale ?? runtimeLocale();
}
/** `own` when given, else the provider's time zone on the server and during hydration, else the system's. */
function useDefaultTimeZone(own) {
	const fixed = useFixed();
	return own ?? fixed?.timeZone ?? runtimeTimeZone();
}
//#endregion
export { HydrationDefaultsProvider, runtimeLocale, runtimeTimeZone, useCurrentTime, useDefaultLocale, useDefaultTimeZone, useHydrated, usePageTime };
