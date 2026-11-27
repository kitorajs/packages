"use client";
import { polarAnchor } from "../core/polar.js";
import { usePolarPlot } from "../react/use-polar.js";
import { LiveRegion, PLOT_FOCUS, TooltipBox } from "./frame.js";
import { createContext, useContext } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/polar.tsx
const PolarContext = /* @__PURE__ */ createContext(null);
/** The plot state for custom marks: the layout (scale, rings, spokes, labels, series shapes), the active index and its readout. */
function usePolarContext() {
	const value = useContext(PolarContext);
	if (!value) throw new Error("Polar parts must sit inside <Polar.Root>.");
	return value;
}
/** The focusable plot: one tab stop; arrow keys / Home / End step categories, Esc clears. `data-active` holds the active index. */
function Root({ chart, layout, label, itemName = "axis", onActiveChange, activeIndex, defaultActiveIndex, onActiveIndexChange, readout: readoutOverride, hitTest, anchor, renderTooltip, className, children }) {
	const plot = usePolarPlot(chart.model, layout, {
		onActiveChange,
		activeIndex,
		defaultActiveIndex,
		onActiveIndexChange,
		readout: readoutOverride,
		hitTest
	});
	const { active, readout } = plot;
	const value = {
		layout,
		active,
		readout,
		anchor: active === null ? null : (anchor ?? polarAnchor)(layout, active),
		tooltipContent: renderTooltip && readout && active !== null ? renderTooltip(readout, active) : void 0,
		handlers: plot.handlers
	};
	return /* @__PURE__ */ jsx(PolarContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx("div", {
			tabIndex: 0,
			role: "group",
			"aria-roledescription": "chart",
			"aria-label": `${label}. Use the arrow keys to read each ${itemName}.`,
			"data-active": active ?? void 0,
			...plot.focusHandlers,
			className: `relative h-full ${PLOT_FOCUS} ${className ?? ""}`,
			children
		})
	});
}
/** The SVG with a group translated to the centre (marks inside are relative to it); owns the pointer handlers. */
function Surface({ className, children }) {
	const { layout, handlers } = usePolarContext();
	return /* @__PURE__ */ jsx("svg", {
		direction: "ltr",
		width: layout.width,
		height: layout.height,
		className: `block touch-pan-y overflow-visible select-none ${className ?? ""}`,
		"aria-hidden": "true",
		...handlers,
		children: /* @__PURE__ */ jsx("g", {
			transform: `translate(${layout.cx},${layout.cy})`,
			children
		})
	});
}
/** The grid: rings (circles or polygons) and spokes; the active category's spoke is emphasised. `stripes` shades every other ring band. */
function Grid({ stripes = false, spokes = true }) {
	const { layout, active } = usePolarContext();
	return /* @__PURE__ */ jsxs("g", {
		"aria-hidden": "true",
		"data-part": "polar-grid",
		children: [
			stripes ? layout.rings.map((ring, i) => i % 2 === 1 ? /* @__PURE__ */ jsx("path", {
				d: `${ring.d}${layout.rings[i - 1]?.d ?? ""}`,
				fill: "var(--dkc-cursor)",
				fillRule: "evenodd"
			}, `stripe-${ring.key}`) : null) : null,
			layout.rings.map((ring) => /* @__PURE__ */ jsx("path", {
				d: ring.d,
				fill: "none",
				stroke: "var(--dkc-grid)"
			}, ring.key)),
			spokes ? layout.spokes.map((spoke) => /* @__PURE__ */ jsx("line", {
				"data-index": spoke.index,
				"data-active": active === spoke.index ? "" : void 0,
				x1: 0,
				y1: 0,
				x2: spoke.x,
				y2: spoke.y,
				stroke: active === spoke.index ? "var(--dkc-axis)" : "var(--dkc-grid)",
				strokeWidth: active === spoke.index ? 1.5 : 1
			}, spoke.key)) : null
		]
	});
}
/** The category labels outside the outer ring; a truncated label carries its full name as a `<title>`. The active one is bold. */
function AngleAxis({ fontSize = 11 }) {
	const { layout, active } = usePolarContext();
	return /* @__PURE__ */ jsx("g", {
		"aria-hidden": "true",
		"data-part": "polar-angle-axis",
		children: layout.angleLabels.map((label) => /* @__PURE__ */ jsxs("text", {
			"data-index": label.index,
			x: label.x,
			y: label.y,
			dy: label.dy,
			textAnchor: label.textAnchor,
			fontSize,
			fontWeight: active === label.index ? 600 : void 0,
			fill: active === label.index ? "var(--dkc-ink)" : "var(--dkc-muted)",
			children: [label.truncated ? /* @__PURE__ */ jsx("title", { children: label.full }) : null, label.text]
		}, label.key))
	});
}
/** The value labels, one per ring, along the first spoke, haloed in the surface colour so they read over the grid. */
function RadiusAxis({ fontSize = 10 }) {
	const { layout } = usePolarContext();
	return /* @__PURE__ */ jsx("g", {
		"aria-hidden": "true",
		"data-part": "polar-radius-axis",
		children: layout.radiusTicks.map((tick) => /* @__PURE__ */ jsx("text", {
			x: tick.x + 3,
			y: tick.y,
			dy: fontSize * .35,
			fontSize,
			fill: "var(--dkc-muted)",
			stroke: "var(--dkc-surface)",
			strokeWidth: 3,
			paintOrder: "stroke",
			children: tick.label
		}, tick.key))
	});
}
/** One closed shape per visible series (the radar): a translucent fill and an outline. Each carries `data-series`. */
function Radar({ fill = true, fillOpacity = .18, className }) {
	const { layout } = usePolarContext();
	return /* @__PURE__ */ jsx("g", {
		"data-part": "polar-radar",
		className: "dkc-pop",
		children: layout.radar.map((mark) => /* @__PURE__ */ jsx("path", {
			"data-series": mark.series,
			d: mark.d,
			fill: fill ? mark.color : "none",
			fillOpacity: fill ? fillOpacity : void 0,
			stroke: mark.color,
			strokeWidth: 2,
			strokeLinejoin: "round",
			className
		}, mark.key))
	});
}
/** A dot on every point of every visible series; a missing value has no dot (it sits at the centre only to keep the shape closed). */
function Dots({ radius = 3 }) {
	const { layout } = usePolarContext();
	return /* @__PURE__ */ jsx("g", {
		"data-part": "polar-dots",
		children: layout.radar.flatMap((mark) => mark.points.map((p, i) => p.missing ? null : /* @__PURE__ */ jsx("circle", {
			"data-series": mark.series,
			cx: p.x,
			cy: p.y,
			r: radius,
			fill: mark.color,
			stroke: "var(--dkc-surface)",
			strokeWidth: 1.5
		}, `${mark.key}-${i}`)))
	});
}
/** Rings each visible series' point on the active axis (highlight by axis). Missing points are not ringed. */
function ActivePoints({ radius = 4.5 }) {
	const { layout, active } = usePolarContext();
	if (active === null) return null;
	return /* @__PURE__ */ jsx("g", {
		"data-part": "polar-active-points",
		"data-export-skip": "",
		children: layout.radar.map((mark) => {
			const p = mark.points[active];
			return p && !p.missing ? /* @__PURE__ */ jsx("circle", {
				"data-series": mark.series,
				"data-active": "",
				cx: p.x,
				cy: p.y,
				r: radius,
				fill: "var(--dkc-surface)",
				stroke: mark.color,
				strokeWidth: 2.5
			}, mark.key) : null;
		})
	});
}
/** The radial bars: a faint full-sweep track behind each bar (unless `track` is off) and the bar itself; others fade while one is active. Each bar carries `data-index`. */
function RadialBars({ track = true, className }) {
	const { layout, active } = usePolarContext();
	return /* @__PURE__ */ jsxs("g", {
		"data-part": "polar-radial-bars",
		children: [track ? layout.bars.map((bar) => /* @__PURE__ */ jsx("path", {
			"data-part": "track",
			d: bar.track,
			fill: `color-mix(in oklab, ${bar.color} 14%, var(--dkc-grid))`
		}, `track-${bar.key}`)) : null, /* @__PURE__ */ jsx("g", {
			className: "dkc-pop",
			children: layout.bars.map((bar) => bar.d ? /* @__PURE__ */ jsx("path", {
				"data-index": bar.index,
				d: bar.d,
				fill: bar.color,
				opacity: active !== null && active !== bar.index ? .55 : 1,
				className: `dkc-tween ${className ?? ""}`
			}, bar.key) : null)
		})]
	});
}
/** Each bar's name at its start, on the side the sweep leaves open; a truncated name carries its full text as a `<title>`. The active one is bold. */
function BarLabels({ fontSize = 11 }) {
	const { layout, active } = usePolarContext();
	return /* @__PURE__ */ jsx("g", {
		"aria-hidden": "true",
		"data-part": "polar-bar-labels",
		children: layout.bars.map((bar) => /* @__PURE__ */ jsxs("text", {
			"data-index": bar.index,
			x: bar.label.x,
			y: bar.label.y,
			textAnchor: bar.label.textAnchor,
			fontSize,
			fontWeight: active === bar.index ? 600 : void 0,
			fill: active === bar.index ? "var(--dkc-ink)" : "var(--dkc-muted)",
			children: [bar.label.truncated ? /* @__PURE__ */ jsx("title", { children: bar.label.full }) : null, bar.label.text]
		}, bar.key))
	});
}
/** A centred note when there is nothing to draw (no categories); renders nothing otherwise. */
function Empty({ children = "No data" }) {
	const { layout } = usePolarContext();
	if (layout.count > 0) return null;
	return /* @__PURE__ */ jsx("text", {
		"data-part": "polar-empty",
		textAnchor: "middle",
		dy: 4,
		fontSize: 12,
		fill: "var(--dkc-muted)",
		children
	});
}
/** The floating tooltip for the active index; `render` replaces its content (else Root's `renderTooltip`, else the readout's rows). */
function Tooltip({ render, className }) {
	const { layout, readout, anchor, active, tooltipContent } = usePolarContext();
	if (!readout || !anchor || active === null) return null;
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
		children: render ? render(readout, active) : tooltipContent
	});
}
/** The live region that reads the active index's sentence ("Speed: Model A 7, Model B 5"). */
function Announcer() {
	const { readout } = usePolarContext();
	return /* @__PURE__ */ jsx(LiveRegion, { text: readout?.text ?? "" });
}
/** The polar parts. Rebuild a radar or radial bar chart from these to change what it draws. */
const Polar = {
	Root,
	Surface,
	Grid,
	AngleAxis,
	RadiusAxis,
	Radar,
	Dots,
	ActivePoints,
	RadialBars,
	BarLabels,
	Empty,
	Tooltip,
	Announcer
};
//#endregion
export { Polar, usePolarContext };
