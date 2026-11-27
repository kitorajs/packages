"use client";
import { activePoints, tooltipAnchor } from "../core/cartesian.js";
import { useCartesianChart, useCartesianPlot } from "../react/use-cartesian.js";
import { Chart, ChartFrame, LiveRegion, PLOT_FOCUS, TooltipBox, frameOptions } from "./frame.js";
import { AxisBottom, AxisLeft, GridLines } from "./axes.js";
import { createContext, useContext, useId, useMemo } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/cartesian.tsx
const CartesianContext = /* @__PURE__ */ createContext(null);
/** The plot state for custom marks: model, layout (scales, ticks, geometry), the active row and its readout. */
function useCartesianContext() {
	const value = useContext(CartesianContext);
	if (!value) throw new Error("Cartesian parts must sit inside <Cartesian.Root>.");
	return value;
}
/** The focusable plot: arrow keys / Home / End read rows, Esc clears. `data-active` holds the active row index. */
function Root({ chart, options, width, onActiveChange, activeIndex, defaultActiveIndex, onActiveIndexChange, renderTooltip, className, children }) {
	const plot = useCartesianPlot(chart.model, options, width, chart.adapters, {
		onActiveChange,
		activeIndex,
		defaultActiveIndex,
		onActiveIndexChange
	});
	const gradientId = useId();
	const { model } = chart;
	const { active, layout, readout } = plot;
	const row = active === null ? void 0 : model.rows[active];
	const value = {
		layout,
		adapters: chart.adapters,
		active,
		pointer: plot.pointer,
		readout,
		activeMarks: active === null ? [] : activePoints(model, layout, active),
		anchor: active === null ? null : tooltipAnchor(model, layout, active, plot.pointer),
		tooltipContent: renderTooltip && readout && row !== void 0 ? renderTooltip(readout, row) : void 0,
		gradientId,
		handlers: plot.handlers
	};
	return /* @__PURE__ */ jsx(CartesianContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx("div", {
			tabIndex: 0,
			role: "group",
			"aria-roledescription": "chart",
			"aria-label": `${options.title}. Use the arrow keys to read each point.`,
			"data-active": plot.active ?? void 0,
			...plot.focusHandlers,
			className: `relative h-full ${PLOT_FOCUS} ${className ?? ""}`,
			children
		})
	});
}
/** The SVG and its plot-area group (marks inside are in plot pixels); owns the pointer handlers and area gradients. */
function Surface({ className, children }) {
	const { layout, gradientId, handlers } = useCartesianContext();
	return /* @__PURE__ */ jsxs("svg", {
		direction: "ltr",
		width: layout.width,
		height: layout.height,
		className: `block touch-pan-y overflow-visible select-none ${className ?? ""}`,
		"aria-hidden": "true",
		...handlers,
		children: [/* @__PURE__ */ jsx("defs", { children: layout.areas.filter((a) => a.gradient).map((a) => /* @__PURE__ */ jsxs("linearGradient", {
			id: `${gradientId}-${a.series}`,
			x1: "0",
			x2: "0",
			y1: "0",
			y2: "1",
			children: [/* @__PURE__ */ jsx("stop", {
				offset: "0%",
				stopColor: a.color,
				stopOpacity: .32
			}), /* @__PURE__ */ jsx("stop", {
				offset: "100%",
				stopColor: a.color,
				stopOpacity: .03
			})]
		}, a.series)) }), /* @__PURE__ */ jsx("g", {
			transform: `translate(${layout.margin.left},${layout.margin.top})`,
			children
		})]
	});
}
/** Hairlines at the value ticks. */
function Grid() {
	const { layout } = useCartesianContext();
	return /* @__PURE__ */ jsx(GridLines, {
		ticks: layout.valueTicks,
		orientation: layout.horizontal ? "vertical" : "horizontal",
		length: layout.horizontal ? layout.plotH : layout.plotW
	});
}
/** The soft band behind the active category on bar charts. */
function BandCursor() {
	const { layout, active } = useCartesianContext();
	if (active === null || !layout.anyBar) return null;
	const { band, horizontal, plotW, plotH } = layout;
	const start = band(String(active)) - (band.step - band.bandwidth) / 2;
	return horizontal ? /* @__PURE__ */ jsx("rect", {
		"data-export-skip": "",
		x: 0,
		width: plotW,
		y: start,
		height: band.step,
		fill: "var(--dkc-cursor)",
		rx: 4
	}) : /* @__PURE__ */ jsx("rect", {
		"data-export-skip": "",
		y: 0,
		height: plotH,
		x: start,
		width: band.step,
		fill: "var(--dkc-cursor)",
		rx: 4
	});
}
/** The filled areas of area series, under the lines. Each carries `data-series`. */
function Areas({ className }) {
	const { layout, gradientId } = useCartesianContext();
	return /* @__PURE__ */ jsx(Fragment, { children: layout.areas.map((a) => /* @__PURE__ */ jsx("path", {
		"data-series": a.series,
		d: a.d,
		fill: a.gradient ? `url(#${gradientId}-${a.series})` : a.color,
		fillOpacity: a.gradient ? 1 : .82,
		className: `dkc-fade ${className ?? ""}`
	}, a.key)) });
}
/** Bars and stacked segments; inactive rows dim while one is active. Each carries `data-series` and `data-index`. */
function Bars({ className }) {
	const { layout, active } = useCartesianContext();
	return /* @__PURE__ */ jsx(Fragment, { children: layout.bars.map((b) => /* @__PURE__ */ jsx("path", {
		"data-series": b.series,
		"data-index": b.index,
		d: b.d,
		fill: b.color,
		className: `${b.grow} dkc-tween ${className ?? ""}`,
		opacity: active !== null && active !== b.index ? .55 : 1,
		style: layout.dense ? void 0 : { animationDelay: `${Math.min(b.index * 18, 360)}ms` }
	}, b.key)) });
}
/** Dashed rules at reference values, with their labels. */
function References() {
	const { layout } = useCartesianContext();
	return /* @__PURE__ */ jsx(Fragment, { children: layout.references.map((ref) => layout.horizontal ? /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("line", {
		x1: ref.position,
		x2: ref.position,
		y1: 0,
		y2: layout.plotH,
		stroke: "var(--dkc-ink)",
		strokeOpacity: .55,
		strokeDasharray: "3 3"
	}), ref.label ? /* @__PURE__ */ jsx("text", {
		x: ref.position + 4,
		y: 10,
		fontSize: 11,
		fill: "var(--dkc-muted)",
		children: ref.label
	}) : null] }, ref.key) : /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("line", {
		x1: 0,
		x2: layout.plotW,
		y1: ref.position,
		y2: ref.position,
		stroke: "var(--dkc-ink)",
		strokeOpacity: .55,
		strokeDasharray: "3 3"
	}), ref.label ? /* @__PURE__ */ jsx("text", {
		x: 4,
		y: ref.position - 5,
		fontSize: 11,
		fill: "var(--dkc-muted)",
		stroke: "var(--dkc-surface)",
		strokeWidth: 3,
		paintOrder: "stroke",
		children: ref.label
	}) : null] }, ref.key)) });
}
/** The lines of line and area series; dashed series fade in, solid ones draw on. Each carries `data-series`. */
function Lines({ className }) {
	const { layout } = useCartesianContext();
	return /* @__PURE__ */ jsx(Fragment, { children: layout.lines.map((l) => /* @__PURE__ */ jsx("path", {
		"data-series": l.series,
		d: l.d,
		fill: "none",
		stroke: l.stroke,
		strokeWidth: l.width,
		strokeLinejoin: "round",
		strokeLinecap: "round",
		strokeDasharray: l.dashed ? "5 4" : void 0,
		pathLength: l.dashed ? void 0 : 1,
		className: `${l.dashed ? "dkc-fade" : "dkc-draw"} ${className ?? ""}`
	}, l.key)) });
}
/** Per-point dots on series with `dots` (dropped on dense data). */
function Dots({ radius = 3 }) {
	const { layout } = useCartesianContext();
	return /* @__PURE__ */ jsx(Fragment, { children: layout.dots.map((d) => /* @__PURE__ */ jsx("circle", {
		"data-series": d.series,
		cx: d.x,
		cy: d.y,
		r: radius,
		fill: d.color,
		stroke: "var(--dkc-surface)",
		strokeWidth: 1.5,
		className: "dkc-fade"
	}, d.key)) });
}
/** The vertical hairline at the active row (lines and areas only; bars get the band cursor). */
function Crosshair() {
	const { layout, active } = useCartesianContext();
	if (active === null || layout.anyBar) return null;
	const p = layout.positions[active];
	return /* @__PURE__ */ jsx("line", {
		"data-export-skip": "",
		x1: p,
		x2: p,
		y1: 0,
		y2: layout.plotH,
		stroke: "var(--dkc-ink)",
		strokeOpacity: .35,
		shapeRendering: "crispEdges"
	});
}
/** A ringed dot on each line at the active row. */
function ActivePoints({ radius = 4.5 }) {
	const { activeMarks } = useCartesianContext();
	return /* @__PURE__ */ jsx(Fragment, { children: activeMarks.map((p) => /* @__PURE__ */ jsx("circle", {
		"data-export-skip": "",
		"data-series": p.series,
		cx: p.x,
		cy: p.y,
		r: radius,
		fill: p.color,
		stroke: "var(--dkc-surface)",
		strokeWidth: 2
	}, p.key)) });
}
/** Both axes (and the zero line when the domain crosses zero). */
function Axes({ xLabel, valueLabel }) {
	const { layout } = useCartesianContext();
	const { horizontal, categoryTicks, valueTicks, plotH, plotW, domain, baseline } = layout;
	return horizontal ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(AxisLeft, {
		ticks: categoryTicks,
		baseline: true,
		height: plotH
	}), /* @__PURE__ */ jsx(AxisBottom, {
		ticks: valueTicks,
		y: plotH,
		width: plotW,
		baseline: false,
		title: valueLabel
	})] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(AxisLeft, {
			ticks: valueTicks,
			title: valueLabel
		}),
		/* @__PURE__ */ jsx(AxisBottom, {
			ticks: categoryTicks,
			y: plotH,
			width: plotW,
			title: xLabel
		}),
		domain[0] < 0 && domain[1] > 0 ? /* @__PURE__ */ jsx("line", {
			x1: 0,
			x2: plotW,
			y1: baseline,
			y2: baseline,
			stroke: "var(--dkc-axis)",
			shapeRendering: "crispEdges"
		}) : null
	] });
}
/** Direct labels at each line's last point (with `endLabels`). */
function EndLabels() {
	const { layout } = useCartesianContext();
	return /* @__PURE__ */ jsx(Fragment, { children: layout.endLabels.map((l) => /* @__PURE__ */ jsx("text", {
		fontSize: 11,
		x: layout.plotW + 8,
		y: l.y,
		dy: "0.32em",
		fill: "var(--dkc-ink)",
		children: l.label
	}, `end-${l.key}`)) });
}
/** The floating tooltip for the active row; `render` replaces its content (else Root's `renderTooltip`, else the default rows). */
function Tooltip({ render, className }) {
	const { layout, anchor, readout, tooltipContent } = useCartesianContext();
	if (!anchor || !readout) return null;
	return /* @__PURE__ */ jsx(TooltipBox, {
		x: anchor.x,
		y: anchor.y,
		bounds: {
			width: layout.width,
			height: layout.height
		},
		title: readout.title,
		rows: readout.rows,
		className,
		children: render ? render(readout) : tooltipContent
	});
}
/** The polite live region announcing the active row. */
function Announcer() {
	const { readout } = useCartesianContext();
	return /* @__PURE__ */ jsx(LiveRegion, { text: readout?.text ?? "" });
}
/** The cartesian parts. `CartesianPlot` shows the default arrangement; compose your own from these. */
const Cartesian = {
	Root,
	Surface,
	Grid,
	BandCursor,
	Areas,
	Bars,
	References,
	Lines,
	Dots,
	Crosshair,
	ActivePoints,
	Axes,
	EndLabels,
	Tooltip,
	Announcer
};
/** The default plot arrangement, built only from `Cartesian.*`. */
function CartesianPlot({ chart, props, width }) {
	return /* @__PURE__ */ jsxs(Cartesian.Root, {
		chart,
		options: props,
		width,
		renderTooltip: props.renderTooltip,
		onActiveChange: props.onActiveChange,
		activeIndex: props.activeIndex,
		defaultActiveIndex: props.defaultActiveIndex,
		onActiveIndexChange: props.onActiveIndexChange,
		children: [
			/* @__PURE__ */ jsxs(Cartesian.Surface, { children: [
				props.grid ?? true ? /* @__PURE__ */ jsx(Cartesian.Grid, {}) : null,
				/* @__PURE__ */ jsx(Cartesian.BandCursor, {}),
				/* @__PURE__ */ jsx(Cartesian.Areas, {}),
				/* @__PURE__ */ jsx(Cartesian.Bars, {}),
				/* @__PURE__ */ jsx(Cartesian.References, {}),
				/* @__PURE__ */ jsx(Cartesian.Lines, {}),
				/* @__PURE__ */ jsx(Cartesian.Dots, {}),
				/* @__PURE__ */ jsx(Cartesian.Crosshair, {}),
				/* @__PURE__ */ jsx(Cartesian.ActivePoints, {}),
				/* @__PURE__ */ jsx(Cartesian.Axes, {
					xLabel: props.xLabel,
					valueLabel: props.valueLabel
				}),
				/* @__PURE__ */ jsx(Cartesian.EndLabels, {})
			] }),
			props.tooltip ?? true ? /* @__PURE__ */ jsx(Cartesian.Tooltip, {}) : null,
			/* @__PURE__ */ jsx(Cartesian.Announcer, {})
		]
	});
}
/**
* The general chart: mix line, area and bar series on one value axis (a "combo" chart: bars for volume
* with a line for the target or the moving average). See the presets for the common shapes.
*/
function CartesianChart(props) {
	const chart = useCartesianChart(props);
	const legendPosition = props.legend ?? (props.series.length > 1 ? "top" : "none");
	return /* @__PURE__ */ jsx(ChartFrame, {
		...frameOptions(props),
		title: props.title,
		summary: props.summary ?? chart.model.summary,
		legend: /* @__PURE__ */ jsx(Chart.Legend, {
			items: chart.model.legendItems,
			onToggle: chart.canToggle ? chart.toggle : void 0
		}),
		legendPosition,
		table: chart.model.table,
		height: props.height ?? 240,
		children: (width) => /* @__PURE__ */ jsx(CartesianPlot, {
			chart,
			props,
			width
		})
	});
}
/** Lines over time or categories; series default to `line`. */
function LineChart(props) {
	return /* @__PURE__ */ jsx(CartesianChart, {
		...props,
		defaultType: "line"
	});
}
/** Filled areas; `stacked` stacks every series without its own stack id, `normalise` makes it a 100% stack. */
function AreaChart({ stacked, series, ...props }) {
	const resolved = useMemo(() => stacked ? series.map((s) => s.stack === void 0 ? {
		...s,
		stack: "area"
	} : s) : series, [series, stacked]);
	return /* @__PURE__ */ jsx(CartesianChart, {
		...props,
		series: resolved,
		defaultType: "area"
	});
}
/** Bars; `layout` groups, stacks or 100%-stacks the series, `orientation="horizontal"` lays them sideways. */
function BarChart({ layout = "grouped", series, ...props }) {
	const resolved = useMemo(() => layout === "grouped" ? series : series.map((s) => s.stack === void 0 ? {
		...s,
		stack: "bar"
	} : s), [series, layout]);
	return /* @__PURE__ */ jsx(CartesianChart, {
		...props,
		series: resolved,
		defaultType: "bar",
		normalise: layout === "percent"
	});
}
/** Bars and lines (and areas) together on one value axis: volume with its target, actuals with a moving average. Give each series its `type`. */
function ComboChart(props) {
	return /* @__PURE__ */ jsx(CartesianChart, {
		...props,
		defaultType: "bar"
	});
}
//#endregion
export { AreaChart, BarChart, Cartesian, CartesianChart, CartesianPlot, ComboChart, LineChart, useCartesianContext };
