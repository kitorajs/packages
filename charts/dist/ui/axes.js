import "../core/measure.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/axes.tsx
/** Horizontal or vertical hairlines across the plot at each tick. */
function GridLines({ ticks, orientation, length }) {
	return /* @__PURE__ */ jsx("g", {
		"aria-hidden": "true",
		children: ticks.map((tick) => orientation === "horizontal" ? /* @__PURE__ */ jsx("line", {
			x1: 0,
			x2: length,
			y1: tick.position,
			y2: tick.position,
			stroke: "var(--dkc-grid)",
			shapeRendering: "crispEdges"
		}, tick.key) : /* @__PURE__ */ jsx("line", {
			y1: 0,
			y2: length,
			x1: tick.position,
			x2: tick.position,
			stroke: "var(--dkc-grid)",
			shapeRendering: "crispEdges"
		}, tick.key))
	});
}
/** Labels along the bottom edge (at `y`), centred on their ticks; `baseline` draws the axis line. */
function AxisBottom({ ticks, y, width, baseline = true, title }) {
	return /* @__PURE__ */ jsxs("g", {
		"aria-hidden": "true",
		fontSize: 11,
		fill: "var(--dkc-muted)",
		children: [
			baseline ? /* @__PURE__ */ jsx("line", {
				x1: 0,
				x2: width,
				y1: y,
				y2: y,
				stroke: "var(--dkc-axis)",
				shapeRendering: "crispEdges"
			}) : null,
			ticks.map((tick) => /* @__PURE__ */ jsx("text", {
				x: tick.position,
				y: y + 15,
				textAnchor: tick.position < 12 ? "start" : tick.position > width - 12 ? "end" : "middle",
				children: tick.label
			}, tick.key)),
			title ? /* @__PURE__ */ jsx("text", {
				x: width,
				y: y + 30,
				textAnchor: "end",
				fontWeight: 500,
				children: title
			}) : null
		]
	});
}
/** Labels along the left edge, right-aligned against the plot, vertically centred on their ticks. */
function AxisLeft({ ticks, title, baseline = false, height = 0 }) {
	return /* @__PURE__ */ jsxs("g", {
		"aria-hidden": "true",
		fontSize: 11,
		fill: "var(--dkc-muted)",
		children: [
			baseline ? /* @__PURE__ */ jsx("line", {
				x1: 0,
				x2: 0,
				y1: 0,
				y2: height,
				stroke: "var(--dkc-axis)",
				shapeRendering: "crispEdges"
			}) : null,
			ticks.map((tick) => /* @__PURE__ */ jsx("text", {
				x: -8,
				y: tick.position,
				dy: "0.32em",
				textAnchor: "end",
				children: tick.label
			}, tick.key)),
			title ? /* @__PURE__ */ jsx("text", {
				x: 0,
				y: -10,
				textAnchor: "start",
				fontWeight: 500,
				children: title
			}) : null
		]
	});
}
//#endregion
export { AxisBottom, AxisLeft, GridLines };
