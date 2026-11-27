"use client";
import { formatBytes, localeFormatters } from "../core/formatters.js";
import { createContext, useContext, useMemo } from "react";
import { useCurrentTime, useDefaultLocale, useDefaultTimeZone } from "@kitora/primitives/react";
import { jsx } from "react/jsx-runtime";
//#region src/react/formatters.tsx
/** The overrides the providers above set (merged per formatter); the defaults fill the rest. */
const FormattersContext = /* @__PURE__ */ createContext({});
/** Overrides some or all formatters for every chat part below; unset ones keep the parent's. */
function ChatFormattersProvider({ formatters, children }) {
	const parent = useContext(FormattersContext);
	const value = useMemo(() => ({
		...parent,
		...formatters
	}), [parent, formatters]);
	return /* @__PURE__ */ jsx(FormattersContext.Provider, {
		value,
		children
	});
}
/**
* The formatters in effect: the nearest provider's overrides over the defaults, which format in the locale and zone in
* effect and measure "now" (when a part passes none) from the clock in effect.
*/
function useChatFormatters() {
	const overrides = useContext(FormattersContext);
	const locale = useDefaultLocale();
	const timeZone = useDefaultTimeZone();
	const nowMs = useCurrentTime();
	return useMemo(() => {
		const base = localeFormatters(locale, timeZone);
		return {
			...base,
			day: (dayStart, now = nowMs) => base.day(dayStart, now),
			relative: (ms, now = nowMs) => base.relative(ms, now),
			bytes: formatBytes,
			...overrides
		};
	}, [
		overrides,
		locale,
		timeZone,
		nowMs
	]);
}
//#endregion
export { ChatFormattersProvider, useChatFormatters };
