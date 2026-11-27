"use client";
import { toggleHidden } from "../core/chart.js";
import { buildCartesianModel, cartesianReadout, layoutCartesian, pointerRow } from "../core/cartesian.js";
import { localPoint } from "../dom/index.js";
import { useChartConfig } from "./config.js";
import { useControllableState } from "./controllable.js";
import { listStep } from "./keys.js";
import { useMemo } from "react";
//#region src/react/use-cartesian.ts
/** Hidden-series state with the last-visible guard; `keys` are every series key in order. */
function useSeriesVisibility(keys, options = {}) {
	const [hidden, setHidden] = useControllableState(options.hidden, () => new Set(options.defaultHidden ?? []), options.onHiddenChange);
	return {
		hidden,
		setHidden,
		toggle: (key) => setHidden(toggleHidden(hidden, key, keys))
	};
}
/** The active index, controlled or not. */
function useActiveIndex(options = {}) {
	return useControllableState(options.activeIndex, options.defaultActiveIndex ?? null, options.onActiveIndexChange);
}
/** The chart-level state: the hidden set, the model and the legend toggle (the frame and the legend use these). */
function useCartesianChart(options) {
	const adapters = useChartConfig();
	const visibility = useSeriesVisibility(useMemo(() => options.series.map((s) => s.key), [options.series]), options);
	const { data, x, series, normalise, defaultType, formatX, formatValue, xLabel, title } = options;
	return {
		/** The built model: sorted rows, stacked series, the table, the summary and the legend. */
		model: useMemo(() => buildCartesianModel({
			data,
			x,
			series,
			normalise,
			defaultType,
			formatX,
			formatValue,
			xLabel,
			title
		}, visibility.hidden, adapters), [
			data,
			x,
			series,
			normalise,
			defaultType,
			formatX,
			formatValue,
			xLabel,
			title,
			visibility.hidden,
			adapters
		]),
		/** The adapters in effect (formats, palette, text measure). */
		adapters,
		/** The keys of the hidden series. */
		hidden: visibility.hidden,
		/** Shows or hides one series by key; the last visible series stays shown. */
		toggle: visibility.toggle,
		/** Replaces the set of hidden series keys. */
		setHidden: visibility.setHidden,
		/** Whether the legend may toggle series (there is more than one). */
		canToggle: series.length > 1
	};
}
/** The plot-level state at one width: the layout, the active row, its readout, and the pointer and key handlers. */
function useCartesianPlot(model, options, width, adapters, plot = {}) {
	const layout = layoutCartesian(model, options, width, adapters);
	const [active, setActiveRaw] = useActiveIndex(plot);
	const [pointer, setPointer] = useControllableState(void 0, null);
	const setActive = (i) => {
		if (i === active) return;
		setActiveRaw(i);
		plot.onActiveChange?.(i === null ? null : model.rows[i] ?? null);
	};
	const readout = active === null ? null : cartesianReadout(model, active, adapters.formats);
	const onPointerMove = (event) => {
		const p = localPoint(event.currentTarget, event.clientX, event.clientY, layout.margin);
		const i = pointerRow(model, layout, p.x, p.y);
		setActive(i);
		if (i !== null) setPointer(layout.horizontal ? p.x : p.y);
	};
	const onPointerLeave = () => setActive(null);
	const onKeyDown = (event) => {
		if (event.key === "Escape") return setActive(null);
		const next = listStep(event, active ?? -1, model.rows.length);
		if (next === null) return;
		event.preventDefault();
		setPointer(null);
		setActive(next);
	};
	return {
		layout,
		active,
		setActive,
		pointer,
		readout,
		handlers: {
			onPointerMove,
			onPointerLeave
		},
		focusHandlers: {
			onKeyDown,
			onBlur: onPointerLeave
		}
	};
}
//#endregion
export { useActiveIndex, useCartesianChart, useCartesianPlot, useSeriesVisibility };
