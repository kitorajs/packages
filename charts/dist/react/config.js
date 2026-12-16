"use client";
import { createIntlFormats } from "../core/format.js";
import { DEFAULT_ADAPTERS, resolveAdapters } from "../core/adapters.js";
import { createContext, useContext, useMemo } from "react";
import { useDefaultLocale, useDefaultTimeZone } from "@kitora/primitives/react";
import { jsx } from "react/jsx-runtime";
//#region src/react/config.tsx
const ROOT_LAYER = {
	formats: {},
	palette: DEFAULT_ADAPTERS.palette,
	measure: DEFAULT_ADAPTERS.measure,
	text: void 0,
	locale: void 0,
	timeZone: void 0
};
const ChartConfigContext = /* @__PURE__ */ createContext(ROOT_LAYER);
/** Supplies adapters to every chart inside; nests (an inner provider overrides an outer one per seam). */
function ChartConfigProvider({ formats, palette, measure, text, locale, timeZone, children }) {
	const parent = useContext(ChartConfigContext);
	const value = useMemo(() => ({
		formats: formats ? {
			...parent.formats,
			...formats
		} : parent.formats,
		palette: palette ?? parent.palette,
		measure: measure ?? parent.measure,
		text: text ?? parent.text,
		locale: locale ?? parent.locale,
		timeZone: timeZone ?? parent.timeZone
	}), [
		formats,
		palette,
		measure,
		text,
		locale,
		timeZone,
		parent
	]);
	return /* @__PURE__ */ jsx(ChartConfigContext.Provider, {
		value,
		children
	});
}
/** The adapters in effect here: the default formats in the locale and zone in effect, with the providers' overrides on top. */
function useChartConfig() {
	const layer = useContext(ChartConfigContext);
	const locale = useDefaultLocale(layer.locale);
	const timeZone = useDefaultTimeZone(layer.timeZone);
	return useMemo(() => resolveAdapters(layer, {
		...DEFAULT_ADAPTERS,
		formats: defaultFormats(locale, timeZone)
	}), [
		layer,
		locale,
		timeZone
	]);
}
/** The text component the providers above chose (`ChartConfig.text`), else undefined. */
function useChartText() {
	return useContext(ChartConfigContext).text;
}
/** The default formats per locale and time zone, built once each (every chart on a page shares them). */
const defaultFormatsCache = /* @__PURE__ */ new Map();
function defaultFormats(locale, timeZone) {
	const key = `${locale}\u0000${timeZone}`;
	let formats = defaultFormatsCache.get(key);
	if (!formats) defaultFormatsCache.set(key, formats = createIntlFormats({
		locale,
		timeZone
	}));
	return formats;
}
//#endregion
export { ChartConfigProvider, useChartConfig, useChartText };
