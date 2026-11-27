"use client";
import { layoutPolar } from "../core/polar.js";
import { usePolarChart } from "../react/use-polar.js";
import { Chart, ChartFrame, frameOptions } from "./frame.js";
import { Polar } from "./polar.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/radar.tsx
/** The default plot height of a radar, px. */
const RADAR_HEIGHT = 280;
/**
* A radar (spider) chart. Hover or arrow keys pick an axis: its spoke is emphasised, each visible series' point on it is
* ringed and the tooltip lists every value on it. Legend entries toggle series.
*/
function RadarChart(props) {
	const chart = usePolarChart(props);
	const { model, adapters } = chart;
	const height = props.height ?? 280;
	const legendPosition = props.legend ?? (props.series.length > 1 ? "top" : "none");
	return /* @__PURE__ */ jsx(ChartFrame, {
		...frameOptions(props),
		title: props.title,
		summary: props.summary ?? model.summary,
		legend: /* @__PURE__ */ jsx(Chart.Legend, {
			items: model.legendItems,
			onToggle: chart.canToggle ? chart.toggle : void 0
		}),
		legendPosition,
		table: model.table,
		height,
		children: (width) => {
			const layout = layoutPolar(model, {
				width,
				height,
				shape: props.shape,
				rings: props.rings
			}, adapters);
			return /* @__PURE__ */ jsxs(Polar.Root, {
				chart,
				layout,
				label: props.title,
				itemName: "axis",
				activeIndex: props.activeIndex,
				defaultActiveIndex: props.defaultActiveIndex,
				onActiveIndexChange: props.onActiveIndexChange,
				onActiveChange: props.onActiveChange,
				renderTooltip: props.renderTooltip,
				children: [
					/* @__PURE__ */ jsxs(Polar.Surface, { children: [
						/* @__PURE__ */ jsx(Polar.Grid, { stripes: props.stripes }),
						/* @__PURE__ */ jsx(Polar.Radar, { fill: props.fill ?? true }),
						props.dots ? /* @__PURE__ */ jsx(Polar.Dots, {}) : null,
						/* @__PURE__ */ jsx(Polar.ActivePoints, {}),
						/* @__PURE__ */ jsx(Polar.RadiusAxis, {}),
						/* @__PURE__ */ jsx(Polar.AngleAxis, {}),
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
export { RADAR_HEIGHT, RadarChart };
