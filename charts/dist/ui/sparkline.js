"use client";
import { linearScale } from "../core/scale.js";
import { areaPath, barPath, linePath } from "../core/shape.js";
import { useChartConfig } from "../react/config.js";
import { useWidth } from "../react/use-width.js";
import { ChartStyles } from "./styles.js";
import { useId, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/sparkline.tsx
/** A tiny line, area or bar chart sized like a word. */
function Sparkline(props) {
	const { formats, palette } = useChartConfig();
	const { values, label, type = "line", height = 24, baseline = 0, formatValue = formats.number } = props;
	const [ref, measured] = useWidth(props.width ?? 96);
	const width = props.width ?? measured;
	const gradientId = useId();
	const [active, setActive] = useState(null);
	const color = props.color ?? palette.series(0);
	const finite = values.flatMap((v) => v === null || !Number.isFinite(v) ? [] : [v]);
	const lo = Math.min(...finite, type === "bar" ? baseline : Number.POSITIVE_INFINITY);
	const hi = Math.max(...finite, type === "bar" ? baseline : Number.NEGATIVE_INFINITY);
	const pad = type === "bar" ? 0 : 2.5;
	const sy = linearScale([lo, hi], [height - pad, pad]);
	const step = values.length > 1 ? (width - pad * 2) / (values.length - 1) : 0;
	const sx = (i) => values.length > 1 ? pad + i * step : width / 2;
	const points = values.map((v, i) => v === null || !Number.isFinite(v) ? null : {
		x: sx(i),
		y: sy(v)
	});
	const lastIndex = values.reduce((last, v, i) => v === null || !Number.isFinite(v) ? last : i, -1);
	const minIndex = values.indexOf(lo);
	const maxIndex = values.indexOf(hi);
	const last = lastIndex >= 0 ? values[lastIndex] : null;
	const summary = finite.length ? `${label}: ${finite.length} values from ${formatValue(lo)} to ${formatValue(hi)}${last !== null ? `, latest ${formatValue(last)}` : ""}.` : `${label}: no data.`;
	const onPointerMove = (event) => {
		const box = event.currentTarget.getBoundingClientRect();
		const i = values.length > 1 ? Math.round((event.clientX - box.left - pad) / step) : 0;
		setActive(Math.max(0, Math.min(values.length - 1, i)));
	};
	const activeValue = active !== null ? values[active] : null;
	const barWidth = values.length ? Math.max(1, width / values.length - 1.5) : 0;
	return /* @__PURE__ */ jsxs("span", {
		ref,
		className: `dkc-root relative inline-block align-middle ${props.width ? "" : "w-full"} ${props.className ?? ""}`,
		style: {
			height,
			width: props.width
		},
		children: [
			/* @__PURE__ */ jsx(ChartStyles, {}),
			/* @__PURE__ */ jsx("svg", {
				direction: "ltr",
				role: "img",
				"aria-label": summary,
				width,
				height,
				className: "block max-w-full overflow-visible",
				onPointerMove,
				onPointerLeave: () => setActive(null),
				children: type === "bar" ? values.map((v, i) => {
					if (v === null || !Number.isFinite(v)) return null;
					const y0 = sy(baseline);
					const y1 = sy(v);
					const x = i * (width / values.length) + .75;
					return /* @__PURE__ */ jsx("path", {
						d: barPath(x, Math.min(y0, y1), barWidth, Math.max(1, Math.abs(y1 - y0)), 1.5, v >= baseline ? "top" : "bottom"),
						fill: v >= baseline ? color : "var(--dkc-neg)",
						opacity: active !== null && active !== i ? .5 : 1
					}, i);
				}) : /* @__PURE__ */ jsxs(Fragment, { children: [
					type === "area" ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", {
						id: gradientId,
						x1: "0",
						x2: "0",
						y1: "0",
						y2: "1",
						children: [/* @__PURE__ */ jsx("stop", {
							offset: "0%",
							stopColor: color,
							stopOpacity: .3
						}), /* @__PURE__ */ jsx("stop", {
							offset: "100%",
							stopColor: color,
							stopOpacity: .02
						})]
					}) }), /* @__PURE__ */ jsx("path", {
						d: areaPath(points, points.map((p) => p ? {
							x: p.x,
							y: height
						} : null), "monotone"),
						fill: `url(#${gradientId})`
					})] }) : null,
					/* @__PURE__ */ jsx("path", {
						d: linePath(points, "monotone"),
						fill: "none",
						stroke: color,
						strokeWidth: 1.5,
						strokeLinejoin: "round",
						strokeLinecap: "round"
					}),
					props.showExtremes && minIndex >= 0 && maxIndex >= 0 ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("circle", {
						cx: sx(minIndex),
						cy: sy(lo),
						r: 2,
						fill: "var(--dkc-muted)"
					}), /* @__PURE__ */ jsx("circle", {
						cx: sx(maxIndex),
						cy: sy(hi),
						r: 2,
						fill: "var(--dkc-muted)"
					})] }) : null,
					(props.showLast ?? true) && last !== null && active === null ? /* @__PURE__ */ jsx("circle", {
						cx: sx(lastIndex),
						cy: sy(last),
						r: 2.5,
						fill: color
					}) : null,
					active !== null && activeValue !== null && Number.isFinite(activeValue) ? /* @__PURE__ */ jsx("circle", {
						cx: sx(active),
						cy: sy(activeValue),
						r: 3,
						fill: color,
						stroke: "var(--dkc-surface)",
						strokeWidth: 1.5
					}) : null
				] })
			}),
			active !== null ? /* @__PURE__ */ jsxs("span", {
				"aria-hidden": "true",
				className: "pointer-events-none absolute -top-6 left-1/2 z-10 -translate-x-1/2 rounded border bg-popover px-1.5 py-0.5 text-[11px] whitespace-nowrap text-popover-foreground tabular-nums shadow-sm",
				children: [props.labels?.[active] ? `${props.labels[active]} · ` : "", activeValue === null ? "–" : formatValue(activeValue)]
			}) : null
		]
	});
}
//#endregion
export { Sparkline };
