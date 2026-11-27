"use client";
import { buildPolarModel, polarHitIndex, polarReadout } from "../core/polar.js";
import { localPoint } from "../dom/index.js";
import { useChartConfig } from "./config.js";
import { listStep } from "./keys.js";
import { useActiveIndex, useSeriesVisibility } from "./use-cartesian.js";
import { useMemo } from "react";
//#region src/react/use-polar.ts
/** The chart-level polar state: the hidden set, the model and the legend toggle. */
function usePolarChart(options) {
	const adapters = useChartConfig();
	const keys = useMemo(() => options.series.map((s) => s.key), [options.series]);
	const visibility = useSeriesVisibility(keys, options);
	const { data, axis, series, title, domain, formatValue } = options;
	return {
		/** The built model: categories, series values, the table, the summary and the legend. */
		model: useMemo(() => buildPolarModel({
			data,
			axis,
			series,
			title,
			domain,
			formatValue
		}, visibility.hidden, adapters), [
			data,
			axis,
			series,
			title,
			domain,
			formatValue,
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
/** The plot-level polar state at one layout: the active category, its readout, and the pointer and key handlers. */
function usePolarPlot(model, layout, plot = {}) {
	const [active, setActiveRaw] = useActiveIndex(plot);
	const count = model.categories.length;
	const setActive = (i) => {
		if (i === active) return;
		setActiveRaw(i);
		plot.onActiveChange?.(i);
	};
	const current = active !== null && active >= 0 && active < count ? active : null;
	const readout = current === null ? null : plot.readout ? plot.readout(current) : polarReadout(model, current);
	const onPointerMove = (event) => {
		const p = localPoint(event.currentTarget, event.clientX, event.clientY);
		setActive((plot.hitTest ?? polarHitIndex)(layout, p.x, p.y));
	};
	const onPointerLeave = () => setActive(null);
	const onKeyDown = (event) => {
		if (event.key === "Escape") return setActive(null);
		const next = listStep(event, current ?? -1, count);
		if (next === null) return;
		event.preventDefault();
		setActive(next);
	};
	return {
		active: current,
		setActive,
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
export { usePolarChart, usePolarPlot };
