"use client";
import { linearScale, niceDomain } from "../core/scale.js";
import { nearestPoint } from "../core/nearest.js";
import { linearRegression } from "../core/regression.js";
import { useChartConfig } from "../react/config.js";
import { listStep } from "../react/keys.js";
import { useActiveIndex, useSeriesVisibility } from "../react/use-cartesian.js";
import { Chart, ChartFrame, LiveRegion, PLOT_FOCUS, TooltipBox, frameOptions } from "./frame.js";
import { AxisBottom, AxisLeft, GridLines } from "./axes.js";
import { useId, useMemo, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/scatter.tsx
/** Dot radius without a size measure (8px across, the smallest marker that stays legible). */
const DOT_RADIUS = 4.5;
/** Space kept between the outermost dots and the plot edge, as a share of the data span, so edge dots are never cut. */
const DOMAIN_PADDING = .05;
/** Bubble radii range, in pixels; the area (not the radius) is proportional to the value. */
const BUBBLE_RADIUS = [3, 18];
/** How far from a dot the pointer may be and still pick it. */
const HIT_RADIUS = 28;
/** The data extent widened by DOMAIN_PADDING on both sides (and to zero when asked). */
function padded(values, zero) {
	if (!values.length) return [0, 1];
	const lo = Math.min(...values);
	const hi = Math.max(...values);
	const pad = (hi - lo || Math.abs(hi) || 1) * DOMAIN_PADDING;
	return [zero ? lo >= 0 ? 0 : lo - pad : lo - pad, zero ? hi <= 0 ? 0 : hi + pad : hi + pad];
}
/** A scatter plot; with `size` a bubble chart. Hover picks the nearest dot; arrow keys walk dots left to right. */
function ScatterChart(props) {
	const { data, x, y, size, group, title } = props;
	const height = props.height ?? 260;
	const { formats, palette, measure } = useChartConfig();
	const [active, setActive] = useActiveIndex(props);
	const svgRef = useRef(null);
	const clipId = useId();
	const formatX = props.formatX ?? formats.number;
	const formatY = props.formatY ?? formats.number;
	const formatSize = props.formatSize ?? formats.number;
	const groupNames = useMemo(() => props.groups ?? (group ? [...new Set(data.map(group))] : []), [
		data,
		group,
		props.groups
	]);
	const { hidden, toggle } = useSeriesVisibility(groupNames, props);
	const points = useMemo(() => data.map((row) => ({
		row,
		x: x(row),
		y: y(row),
		size: size ? size(row) : 0,
		group: group ? group(row) : ""
	})).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && !hidden.has(p.group)).toSorted((a, b) => a.x - b.x || a.y - b.y), [
		data,
		x,
		y,
		size,
		group,
		hidden
	]);
	const colorOf = (name) => palette.series(group ? Math.max(0, groupNames.indexOf(name)) : 0);
	const items = groupNames.map((name) => ({
		key: name,
		label: name,
		color: colorOf(name),
		hidden: hidden.has(name),
		mark: "dot"
	}));
	const table = {
		columns: [
			props.label ? "" : "#",
			props.xLabel ?? "x",
			props.yLabel ?? "y",
			...size ? [props.sizeLabel ?? "Size"] : [],
			...group ? ["Group"] : []
		],
		rows: data.map((row, i) => [
			props.label ? props.label(row) : String(i + 1),
			formatX(x(row)),
			formatY(y(row)),
			...size ? [formatSize(size(row))] : [],
			...group ? [group(row)] : []
		])
	};
	const fits = groupNames.length ? groupNames.filter((g) => !hidden.has(g)).map((g) => ({
		g,
		fit: linearRegression(points.filter((p) => p.group === g))
	})) : [{
		g: "",
		fit: linearRegression(points)
	}];
	const summary = props.summary ?? `${title}. ${points.length} points.${fits.map(({ g, fit }) => fit ? ` ${g ? `${g}: ` : ""}${fit.slope >= 0 ? "rising" : "falling"} trend.` : "").join("")}`;
	return /* @__PURE__ */ jsx(ChartFrame, {
		...frameOptions(props),
		title,
		summary,
		legend: /* @__PURE__ */ jsx(Chart.Legend, {
			items,
			onToggle: groupNames.length > 1 ? toggle : void 0
		}),
		legendPosition: props.legend ?? (groupNames.length > 1 ? "top" : "none"),
		table,
		height,
		children: (width) => {
			const xs = points.map((p) => p.x);
			const ys = points.map((p) => p.y);
			const yTickCount = Math.max(2, Math.round(height / 48));
			const xTickCount = Math.max(2, Math.round(width / 90));
			const yDomain = niceDomain(...padded(ys, props.zero), yTickCount);
			const xDomain = niceDomain(...padded(xs, props.zero), xTickCount);
			const yTickValues = linearScale(yDomain, [0, 1]).ticks(yTickCount);
			const yLabels = yTickValues.map(props.formatY ?? formats.axis(yTickValues));
			const margin = {
				top: props.yLabel ? 22 : 10,
				right: 14,
				bottom: 22 + (props.xLabel ? 14 : 0),
				left: Math.max(24, measure.labelWidth(yLabels) + 10)
			};
			const plotW = Math.max(10, width - margin.left - margin.right);
			const plotH = Math.max(10, height - margin.top - margin.bottom);
			const sx = linearScale(xDomain, [0, plotW]);
			const sy = linearScale(yDomain, [plotH, 0]);
			const sizes = points.map((p) => p.size);
			const maxSize = Math.max(1, ...sizes);
			const radius = (v) => size ? BUBBLE_RADIUS[0] + Math.sqrt(Math.max(0, v) / maxSize) * (BUBBLE_RADIUS[1] - BUBBLE_RADIUS[0]) : DOT_RADIUS;
			const pixels = points.map((p) => ({
				x: sx(p.x),
				y: sy(p.y),
				r: radius(p.size)
			}));
			const yTicks = yTickValues.map((v, i) => ({
				position: sy(v),
				label: yLabels[i],
				key: `y${v}`
			}));
			const xTickValues = sx.ticks(xTickCount);
			const formatXTick = props.formatX ?? formats.axis(xTickValues);
			const xTicks = xTickValues.map((v) => ({
				position: sx(v),
				label: formatXTick(v),
				key: `x${v}`
			}));
			const onPointerMove = (event) => {
				const box = svgRef.current?.getBoundingClientRect();
				if (!box) return;
				const hit = nearestPoint(pixels, event.clientX - box.left - margin.left, event.clientY - box.top - margin.top, HIT_RADIUS);
				setActive(hit < 0 ? null : hit);
			};
			const onKeyDown = (event) => {
				if (event.key === "Escape") return setActive(null);
				const next = listStep(event, active ?? -1, points.length);
				if (next === null) return;
				event.preventDefault();
				setActive(next);
			};
			const current = active !== null ? points[active] : void 0;
			const currentPx = active !== null ? pixels[active] : void 0;
			const rows = current ? [
				...group ? [{
					key: "g",
					label: current.group,
					value: "",
					color: colorOf(current.group),
					mark: "dot",
					strong: true
				}] : [],
				{
					key: "x",
					label: props.xLabel ?? "x",
					value: formatX(current.x)
				},
				{
					key: "y",
					label: props.yLabel ?? "y",
					value: formatY(current.y)
				},
				...size ? [{
					key: "s",
					label: props.sizeLabel ?? "Size",
					value: formatSize(current.size)
				}] : []
			] : [];
			const order = points.map((_, i) => i).toSorted((a, b) => pixels[b].r - pixels[a].r);
			return /* @__PURE__ */ jsxs("div", {
				tabIndex: 0,
				role: "group",
				"aria-roledescription": "chart",
				"aria-label": `${title}. Use the arrow keys to read each point.`,
				onKeyDown,
				onBlur: () => setActive(null),
				className: `relative h-full ${PLOT_FOCUS}`,
				children: [
					/* @__PURE__ */ jsx("svg", {
						direction: "ltr",
						ref: svgRef,
						width,
						height,
						"aria-hidden": "true",
						className: "block select-none",
						onPointerMove,
						onPointerLeave: () => setActive(null),
						children: /* @__PURE__ */ jsxs("g", {
							transform: `translate(${margin.left},${margin.top})`,
							children: [
								/* @__PURE__ */ jsx(GridLines, {
									ticks: yTicks,
									orientation: "horizontal",
									length: plotW
								}),
								/* @__PURE__ */ jsx(GridLines, {
									ticks: xTicks,
									orientation: "vertical",
									length: plotH
								}),
								currentPx ? /* @__PURE__ */ jsxs("g", {
									stroke: "var(--dkc-ink)",
									strokeOpacity: .35,
									strokeDasharray: "2 3",
									children: [/* @__PURE__ */ jsx("line", {
										x1: currentPx.x,
										x2: currentPx.x,
										y1: currentPx.y,
										y2: plotH
									}), /* @__PURE__ */ jsx("line", {
										x1: 0,
										x2: currentPx.x,
										y1: currentPx.y,
										y2: currentPx.y
									})]
								}) : null,
								order.map((i) => {
									const p = pixels[i];
									return /* @__PURE__ */ jsx("circle", {
										cx: p.x,
										cy: p.y,
										r: active === i ? p.r + 1.5 : p.r,
										fill: colorOf(points[i].group),
										fillOpacity: size ? .55 : .85,
										stroke: "var(--dkc-surface)",
										strokeWidth: 1.5,
										className: "dkc-fade",
										opacity: active !== null && active !== i ? .5 : 1
									}, i);
								}),
								/* @__PURE__ */ jsx("clipPath", {
									id: clipId,
									children: /* @__PURE__ */ jsx("rect", {
										width: plotW,
										height: plotH
									})
								}),
								props.trend ? fits.map(({ g, fit }) => {
									const groupXs = points.filter((p) => !g || p.group === g).map((p) => p.x);
									if (!fit || groupXs.length < 2) return null;
									const x0 = Math.min(...groupXs);
									const x1 = Math.max(...groupXs);
									return /* @__PURE__ */ jsx("line", {
										x1: sx(x0),
										x2: sx(x1),
										y1: sy(fit.intercept + fit.slope * x0),
										y2: sy(fit.intercept + fit.slope * x1),
										stroke: g ? colorOf(g) : "var(--dkc-ink)",
										strokeWidth: 1.5,
										strokeDasharray: "6 4",
										clipPath: `url(#${clipId})`
									}, `trend-${g}`);
								}) : null,
								/* @__PURE__ */ jsx(AxisLeft, {
									ticks: yTicks,
									title: props.yLabel
								}),
								/* @__PURE__ */ jsx(AxisBottom, {
									ticks: xTicks,
									y: plotH,
									width: plotW,
									title: props.xLabel
								})
							]
						})
					}),
					current && currentPx ? /* @__PURE__ */ jsx(TooltipBox, {
						x: margin.left + currentPx.x,
						y: margin.top + currentPx.y,
						bounds: {
							width,
							height
						},
						title: props.label ? props.label(current.row) : void 0,
						rows
					}) : null,
					/* @__PURE__ */ jsx(LiveRegion, { text: current ? `${props.label ? `${props.label(current.row)}: ` : ""}${rows.map((r) => `${r.label} ${r.value}`).join(", ")}` : "" })
				]
			});
		}
	});
}
//#endregion
export { ScatterChart };
