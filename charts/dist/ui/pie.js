"use client";
import { arcPath, pieLayout, polar } from "../core/shape.js";
import { useChartConfig } from "../react/config.js";
import { listStep } from "../react/keys.js";
import { useActiveIndex } from "../react/use-cartesian.js";
import { Chart, ChartFrame, LiveRegion, PLOT_FOCUS, TooltipBox, frameOptions } from "./frame.js";
import { useMemo } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/pie.tsx
/** The pixels a slice moves outward while active. */
const ACTIVE_OFFSET = 5;
const PAD_ANGLE = .012;
/** A pie (or, with `innerRadius`, a donut). Hover or arrow keys pick a slice; the legend lists shares. */
function PieChart(props) {
	const { formats, palette } = useChartConfig();
	const { data, label, value, color, sort = true, maxSlices = palette.slots, title } = props;
	const format = props.formatValue ?? formats.number;
	const formatPercent = formats.percent;
	const height = props.height ?? 220;
	const [active, setActive] = useActiveIndex(props);
	const slices = useMemo(() => {
		const all = data.map((row, i) => ({
			key: `${label(row)}-${i}`,
			label: label(row),
			value: Math.max(0, value(row) || 0),
			color: color ? color(row, i) : palette.series(i),
			order: i
		}));
		const ordered = sort ? all.toSorted((a, b) => b.value - a.value) : all;
		if (ordered.length <= maxSlices) return ordered;
		const keep = ordered.slice(0, maxSlices - 1);
		const rest = ordered.slice(maxSlices - 1);
		return [...keep, {
			key: "__other",
			label: `Other (${rest.length})`,
			value: rest.reduce((s, r) => s + r.value, 0),
			color: palette.other,
			order: Number.MAX_SAFE_INTEGER
		}];
	}, [
		data,
		label,
		value,
		color,
		sort,
		maxSlices,
		palette
	]);
	const total = slices.reduce((s, x) => s + x.value, 0);
	const layout = pieLayout(slices.map((s) => s.value), PAD_ANGLE);
	const items = slices.map((s) => ({
		key: s.key,
		label: s.label,
		color: s.color,
		detail: `${format(s.value)} · ${total ? formatPercent(s.value / total) : "–"}`
	}));
	const legendPosition = props.legend ?? "right";
	const table = {
		columns: [
			"",
			"Value",
			"Share"
		],
		rows: slices.map((s) => [
			s.label,
			format(s.value),
			total ? formatPercent(s.value / total) : "–"
		])
	};
	const summary = props.summary ?? `${title}. Total ${format(total)}. ${slices.slice(0, 4).map((s) => `${s.label} ${total ? formatPercent(s.value / total) : "–"}`).join(", ")}${slices.length > 4 ? ", and more" : ""}.`;
	return /* @__PURE__ */ jsx(ChartFrame, {
		...frameOptions(props),
		title,
		summary,
		legend: /* @__PURE__ */ jsx(Chart.Legend, {
			items,
			layout: legendPosition === "right" ? "column" : "row"
		}),
		legendPosition,
		table,
		height,
		children: (width) => {
			const outer = Math.min(width, height) / 2 - ACTIVE_OFFSET - 1;
			const inner = outer * Math.min(.9, Math.max(0, props.innerRadius ?? 0));
			const cx = width / 2;
			const cy = height / 2;
			const onPointerMove = (event) => {
				const box = event.currentTarget.getBoundingClientRect();
				const dx = event.clientX - box.left - cx;
				const dy = event.clientY - box.top - cy;
				const r = Math.hypot(dx, dy);
				if (r < inner || r > outer + ACTIVE_OFFSET) {
					setActive(null);
					return;
				}
				const angle = (Math.atan2(dx, -dy) + Math.PI * 2) % (Math.PI * 2);
				const hit = layout.findIndex((s) => angle >= s.startAngle && angle <= s.endAngle + PAD_ANGLE);
				setActive(hit < 0 ? null : hit);
			};
			const onKeyDown = (event) => {
				if (event.key === "Escape") return setActive(null);
				const next = listStep(event, active ?? -1, slices.length);
				if (next === null) return;
				event.preventDefault();
				setActive(next);
			};
			const current = active !== null ? slices[active] : null;
			const currentArc = active !== null ? layout[active] : null;
			const [tx, ty] = currentArc ? polar(outer * .75 + inner * .25, (currentArc.startAngle + currentArc.endAngle) / 2) : [0, 0];
			const center = props.center === void 0 ? inner > 24 ? format(total) : null : props.center;
			return /* @__PURE__ */ jsxs("div", {
				tabIndex: 0,
				role: "group",
				"aria-roledescription": "chart",
				"aria-label": `${title}. Use the arrow keys to read each slice.`,
				onKeyDown,
				onBlur: () => setActive(null),
				className: `relative h-full ${PLOT_FOCUS}`,
				children: [
					/* @__PURE__ */ jsx("svg", {
						direction: "ltr",
						width,
						height,
						"aria-hidden": "true",
						className: "block select-none",
						onPointerMove,
						onPointerLeave: () => setActive(null),
						children: /* @__PURE__ */ jsx("g", {
							transform: `translate(${cx},${cy})`,
							children: /* @__PURE__ */ jsxs("g", {
								className: "dkc-pop",
								children: [layout.map((arc, i) => {
									const [ox, oy] = active === i ? polar(ACTIVE_OFFSET, (arc.startAngle + arc.endAngle) / 2) : [0, 0];
									return /* @__PURE__ */ jsx("path", {
										d: arcPath(inner, outer, arc.startAngle, arc.endAngle),
										fill: slices[i].color,
										stroke: inner > 0 ? void 0 : "var(--dkc-surface)",
										strokeWidth: inner > 0 ? void 0 : 1.5,
										className: "dkc-tween",
										opacity: active !== null && active !== i ? .6 : 1,
										style: { transform: `translate(${ox}px, ${oy}px)` }
									}, slices[i].key);
								}), center !== null && inner > 0 ? /* @__PURE__ */ jsxs("g", {
									textAnchor: "middle",
									children: [/* @__PURE__ */ jsx("text", {
										y: -2,
										fontSize: Math.max(13, Math.min(22, inner / 2.6)),
										fontWeight: 600,
										fill: "var(--dkc-ink)",
										style: { fontVariantNumeric: "tabular-nums" },
										children: current ? formatPercent(total ? current.value / total : 0) : center
									}), /* @__PURE__ */ jsx("text", {
										y: 14,
										fontSize: 11,
										fill: "var(--dkc-muted)",
										children: current ? current.label : props.centerLabel ?? "Total"
									})]
								}) : null]
							})
						})
					}),
					(props.tooltip ?? true) && current ? /* @__PURE__ */ jsx(TooltipBox, {
						x: cx + tx,
						y: cy + ty,
						bounds: {
							width,
							height
						},
						rows: [{
							key: current.key,
							label: current.label,
							value: format(current.value),
							color: current.color,
							strong: true
						}, {
							key: "share",
							label: "Share",
							value: total ? formatPercent(current.value / total) : "–"
						}]
					}) : null,
					/* @__PURE__ */ jsx(LiveRegion, { text: current ? `${current.label}: ${format(current.value)}, ${total ? formatPercent(current.value / total) : "–"}` : "" })
				]
			});
		}
	});
}
/** A donut: a pie with a hole that shows the total (or the active slice's share). */
function DonutChart(props) {
	return /* @__PURE__ */ jsx(PieChart, {
		innerRadius: .62,
		...props
	});
}
//#endregion
export { DonutChart, PieChart };
