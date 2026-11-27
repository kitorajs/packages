"use client";
import { layoutGauge } from "../core/gauge.js";
import { useChartConfig } from "../react/config.js";
import { Chart, ChartFrame, frameOptions, useChartFrame } from "./frame.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/gauge.tsx
const DEG = Math.PI / 180;
/** The default dial size, px. */
const GAUGE_SIZE = 160;
/** The value text's font size for a dial `size` px wide. */
const valueFont = (size) => Math.max(14, Math.round(size * .16));
/** The caption's font size. */
const CAPTION_FONT = 11;
/** The plot height a dial of `size` needs: the arc's extent, and room under the centre for the value and its caption. */
function dialHeight(size, thickness, startAngle, endAngle, caption) {
	const g = layoutGauge({
		value: 0,
		min: 0,
		max: 1,
		startAngle,
		endAngle,
		size,
		thickness
	});
	const belowCentre = valueFont(size) * .45 + (caption ? 19 : 0);
	return Math.ceil(Math.max(g.offsetY + g.height, g.arc.cy + belowCentre) - g.offsetY);
}
/**
* A single value on a dial: `value` between `min` and `max`, optional coloured `segments`, the formatted value in the
* centre. A change of value animates the arc (none under reduced motion).
*/
function GaugeChart(props) {
	const { formats, palette } = useChartConfig();
	const { value, title, segments, centerLabel } = props;
	const min = props.min ?? 0;
	const max = props.max ?? 100;
	const format = props.format ?? formats.number;
	const size = props.size ?? 160;
	const thickness = props.thickness ?? Math.max(4, Math.round(size / 10));
	const startAngle = (props.startAngle ?? -120) * DEG;
	const endAngle = (props.endAngle ?? 120) * DEG;
	const caption = Boolean(centerLabel) && props.children === void 0;
	const height = dialHeight(size, thickness, startAngle, endAngle, caption);
	const full = layoutGauge({
		value,
		min,
		max,
		startAngle,
		endAngle,
		size,
		thickness,
		segments
	});
	const band = full.bandIndex >= 0 ? full.bands[full.bandIndex] : void 0;
	const valueText = `${format(value)}${band?.label ? `, ${band.label}` : ""}`;
	const table = {
		columns: ["", title],
		rows: [
			["Value", format(value)],
			["Minimum", format(min)],
			["Maximum", format(max)],
			...band ? [["Band", band.label ?? `up to ${format(band.to)}`]] : []
		]
	};
	const legendItems = full.bands.map((b) => ({
		key: b.key,
		label: b.label ?? `up to ${format(b.to)}`,
		color: b.color,
		detail: `${format(b.from)}–${format(b.to)}`
	}));
	const summary = props.summary ?? `${title}: ${format(value)}, on a scale from ${format(min)} to ${format(max)}${band?.label ? `, in the ${band.label} band` : ""}.`;
	const legendPosition = props.legend ?? (full.bands.length ? "bottom" : "none");
	const color = props.color ?? band?.color ?? palette.series(0);
	return /* @__PURE__ */ jsx(ChartFrame, {
		...frameOptions(props),
		title,
		summary,
		legend: /* @__PURE__ */ jsx(Chart.Legend, {
			items: legendItems,
			layout: "row"
		}),
		legendPosition,
		table,
		height,
		children: (width) => /* @__PURE__ */ jsx(GaugeDial, {
			size: Math.max(0, Math.min(size, width)),
			thickness,
			value,
			min,
			max,
			startAngle,
			endAngle,
			segments,
			color,
			valueText,
			display: format(value),
			centerLabel: caption ? centerLabel : void 0,
			height,
			children: props.children
		})
	});
}
/** The dial inside the frame: the meter root, the SVG (track, bands, value arc, centre text) and the optional HTML centre. */
function GaugeDial({ size, thickness, value, min, max, startAngle, endAngle, segments, color, valueText, display, centerLabel, height, children }) {
	const { titleId } = useChartFrame();
	const g = layoutGauge({
		value,
		min,
		max,
		startAngle,
		endAngle,
		size,
		thickness,
		segments
	});
	const { arc } = g;
	const font = valueFont(size);
	const centreY = arc.cy - g.offsetY;
	return /* @__PURE__ */ jsxs("div", {
		role: "meter",
		"aria-labelledby": titleId,
		"aria-valuenow": g.clamped,
		"aria-valuemin": min,
		"aria-valuemax": max,
		"aria-valuetext": valueText,
		"data-part": "gauge",
		className: "relative flex h-full justify-center",
		children: [/* @__PURE__ */ jsxs("svg", {
			direction: "ltr",
			width: size,
			height,
			viewBox: `0 ${g.offsetY} ${size} ${height}`,
			"aria-hidden": "true",
			className: "block select-none",
			children: [
				/* @__PURE__ */ jsx("path", {
					"data-part": "track",
					d: arc.d,
					fill: "none",
					stroke: "var(--dkc-grid)",
					strokeWidth: arc.strokeWidth,
					strokeLinecap: "round"
				}),
				g.bands.map((b) => /* @__PURE__ */ jsx("path", {
					"data-part": "band",
					d: b.d,
					fill: "none",
					stroke: b.color,
					strokeOpacity: .3,
					strokeWidth: arc.strokeWidth
				}, b.key)),
				g.fraction > 0 ? /* @__PURE__ */ jsx("path", {
					"data-part": "value",
					d: arc.d,
					fill: "none",
					stroke: color,
					strokeWidth: arc.strokeWidth,
					...arc.dash,
					className: "dkc-dash"
				}) : null,
				children === void 0 ? /* @__PURE__ */ jsxs("g", {
					textAnchor: "middle",
					children: [/* @__PURE__ */ jsx("text", {
						"data-part": "gauge-value",
						x: arc.cx,
						y: arc.cy,
						dy: font * .35,
						fontSize: font,
						fontWeight: 600,
						fill: "var(--dkc-ink)",
						children: display
					}), centerLabel ? /* @__PURE__ */ jsx("text", {
						"data-part": "gauge-caption",
						x: arc.cx,
						y: arc.cy,
						dy: font * .35 + CAPTION_FONT + 6,
						fontSize: CAPTION_FONT,
						fill: "var(--dkc-muted)",
						children: centerLabel
					}) : null]
				}) : null
			]
		}), children !== void 0 ? /* @__PURE__ */ jsx("div", {
			"data-part": "gauge-center",
			className: "pointer-events-none absolute inset-x-0 flex -translate-y-1/2 justify-center text-center",
			style: { top: centreY },
			children
		}) : null]
	});
}
//#endregion
export { GAUGE_SIZE, GaugeChart };
