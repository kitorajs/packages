"use client";
import { buildRadialBarModel, layoutRadialBars, radialBarReadout } from "../core/polar.js";
import { useChartConfig } from "../react/config.js";
import { Chart, ChartFrame, frameOptions } from "./frame.js";
import { Polar } from "./polar.js";
import { useMemo } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/radial-bar.tsx
/** The default plot height of a radial bar chart, px. */
const RADIAL_BAR_HEIGHT = 260;
const DEG = Math.PI / 180;
/**
* Concentric bars against a common full sweep: goals, quotas, storage per kind. Hover a ring or step with the arrow keys
* to read a bar ("Storage: 72 of 100, 72%"); the others fade.
*/
function RadialBarChart(props) {
	const adapters = useChartConfig();
	const { data, label, value, color, title, max, sort, formatValue } = props;
	const model = useMemo(() => buildRadialBarModel({
		data,
		label,
		value,
		color,
		title,
		max,
		sort,
		formatValue
	}, adapters), [
		data,
		label,
		value,
		color,
		title,
		max,
		sort,
		formatValue,
		adapters
	]);
	const chart = useMemo(() => ({
		model,
		adapters
	}), [model, adapters]);
	const labels = props.labels ?? true;
	const legendPosition = props.legend ?? (labels ? "none" : "bottom");
	const height = props.height ?? 260;
	const readout = (index) => radialBarReadout(model, index);
	return /* @__PURE__ */ jsx(ChartFrame, {
		...frameOptions(props),
		title,
		summary: props.summary ?? model.summary,
		legend: /* @__PURE__ */ jsx(Chart.Legend, { items: model.legendItems }),
		legendPosition,
		table: model.table,
		height,
		children: (width) => {
			const layout = layoutRadialBars(model, {
				width,
				height,
				startAngle: (props.startAngle ?? 0) * DEG,
				endAngle: (props.endAngle ?? 270) * DEG,
				barSize: props.barSize,
				gap: props.gap
			}, adapters);
			return /* @__PURE__ */ jsxs(Polar.Root, {
				chart,
				layout,
				label: title,
				itemName: "bar",
				readout,
				activeIndex: props.activeIndex,
				defaultActiveIndex: props.defaultActiveIndex,
				onActiveIndexChange: props.onActiveIndexChange,
				onActiveChange: props.onActiveChange,
				renderTooltip: props.renderTooltip,
				children: [
					/* @__PURE__ */ jsxs(Polar.Surface, { children: [
						/* @__PURE__ */ jsx(Polar.RadialBars, { track: props.track ?? true }),
						labels ? /* @__PURE__ */ jsx(Polar.BarLabels, {}) : null,
						/* @__PURE__ */ jsx(Polar.Empty, {})
					] }),
					props.tooltip ?? true ? /* @__PURE__ */ jsx(Polar.Tooltip, {}) : null,
					/* @__PURE__ */ jsx(Polar.Announcer, {})
				]
			});
		}
	});
}
//#endregion
export { RADIAL_BAR_HEIGHT, RadialBarChart };
