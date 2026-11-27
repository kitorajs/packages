"use client";
import { useIsClient } from "../react/hooks.js";
import { useSyncExternalStore } from "react";
//#region src/fields/color-scheme.ts
/** Colour schemes a third-party surface can be told to use. Canonical list. */
const COLOR_SCHEMES = ["light", "dark"];
/** The class on <html> that switches Tailwind's `dark:` variant on. */
const DARK_CLASS = "dark";
function subscribe(onChange) {
	if (typeof document === "undefined") return () => {};
	const observer = new MutationObserver(onChange);
	observer.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ["class"]
	});
	return () => observer.disconnect();
}
const snapshot = () => document.documentElement.classList.contains("dark") ? "dark" : "light";
/** The server renders light; the client corrects on hydration (the surfaces that read this mount client-side anyway). */
const serverSnapshot = () => "light";
/** The current colour scheme, re-rendering when the `dark` class on <html> toggles. */
function useColorScheme() {
	return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
//#endregion
export { COLOR_SCHEMES, DARK_CLASS, useColorScheme, useIsClient };
