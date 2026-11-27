"use client";
import { buildFunnelModel, funnelHitIndex, funnelReadout, layoutFunnel } from "../core/funnel.js";
import { elementDirection, localPoint } from "../dom/index.js";
import { useChartConfig } from "../react/config.js";
import { listStep } from "../react/keys.js";
import { useActiveIndex } from "../react/use-cartesian.js";
import { ChartFrame, LiveRegion, PLOT_FOCUS, TooltipBox, frameOptions } from "./frame.js";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/funnel.tsx
/** The default plot height of a funnel, px. */
const FUNNEL_HEIGHT = 260;
/** A conversion funnel. Hover or arrow keys pick a stage; the tooltip shows its value, % of the first and % of the previous step. */
function FunnelChart(props) {
	const adapters = useChartConfig();
	const { data, label, value, color, colorBy, title, formatValue } = props;
	const model = useMemo(() => buildFunnelModel({
		data,
		label,
		value,
		color,
		colorBy,
		title,
		formatValue
	}, adapters), [
		data,
		label,
		value,
		color,
		colorBy,
		title,
		formatValue,
		adapters
	]);
	const height = props.height ?? 260;
	return /* @__PURE__ */ jsx(ChartFrame, {
		...frameOptions(props),
		title,
		summary: props.summary ?? model.summary,
		legendPosition: "none",
		table: model.table,
		height,
		children: (width) => /* @__PURE__ */ jsx(FunnelPlot, {
			model,
			props,
			width,
			height
		})
	});
}
/** The focusable plot: one tab stop, arrow keys / Home / End step stages, Escape clears. */
function FunnelPlot({ model, props, width, height }) {
	const adapters = useChartConfig();
	const ref = useRef(null);
	const [direction, setDirection] = useState("ltr");
	useLayoutEffect(() => {
		if (ref.current) setDirection(elementDirection(ref.current));
	}, []);
	const [active, setActiveRaw] = useActiveIndex(props);
	const count = model.stages.length;
	const current = active !== null && active >= 0 && active < count ? active : null;
	const setActive = (i) => {
		if (i === current) return;
		setActiveRaw(i);
		props.onActiveChange?.(i);
	};
	const layout = layoutFunnel(model, {
		width,
		height,
		orientation: props.orientation,
		shape: props.shape,
		gap: props.gap,
		labels: props.labels,
		percentOf: props.percentOf,
		direction
	}, adapters);
	const readout = current === null ? null : funnelReadout(model, current);
	const onPointerMove = (event) => {
		const p = localPoint(event.currentTarget, event.clientX, event.clientY);
		setActive(funnelHitIndex(layout, p.x, p.y));
	};
	const onKeyDown = (event) => {
		if (event.key === "Escape") return setActive(null);
		const next = listStep(event, current ?? -1, count);
		if (next === null) return;
		event.preventDefault();
		setActive(next);
	};
	const mark = current === null ? null : layout.marks[current];
	const anchor = mark ? layout.horizontal ? {
		x: mark.band.x + mark.band.width / 2,
		y: height / 2
	} : {
		x: width / 2,
		y: mark.band.y + mark.band.height / 2
	} : null;
	return /* @__PURE__ */ jsxs("div", {
		ref,
		tabIndex: 0,
		role: "group",
		"aria-roledescription": "chart",
		"aria-label": `${props.title}. Use the arrow keys to read each stage.`,
		"data-active": current ?? void 0,
		onKeyDown,
		onBlur: () => setActive(null),
		className: `relative h-full ${PLOT_FOCUS}`,
		children: [
			/* @__PURE__ */ jsxs("svg", {
				direction: "ltr",
				width,
				height,
				"aria-hidden": "true",
				className: "block touch-pan-y select-none",
				onPointerMove,
				onPointerLeave: () => setActive(null),
				children: [
					/* @__PURE__ */ jsx("g", {
						"data-part": "funnel-stages",
						className: "dkc-fade",
						children: layout.marks.map((m) => m.d ? /* @__PURE__ */ jsx("path", {
							"data-index": m.index,
							d: m.d,
							fill: m.color,
							opacity: current !== null && current !== m.index ? .55 : 1,
							className: "dkc-tween"
						}, m.key) : null)
					}),
					/* @__PURE__ */ jsx("g", {
						"data-part": "funnel-names",
						fontSize: 11,
						children: layout.marks.map((m) => /* @__PURE__ */ jsxs("text", {
							"data-index": m.index,
							x: m.name.x,
							y: m.name.y,
							textAnchor: m.name.textAnchor,
							fill: current === m.index ? "var(--dkc-ink)" : "var(--dkc-muted)",
							fontWeight: current === m.index ? 600 : void 0,
							children: [m.name.text !== m.name.full ? /* @__PURE__ */ jsx("title", { children: m.name.full }) : null, m.name.text]
						}, m.key))
					}),
					/* @__PURE__ */ jsx("g", {
						"data-part": "funnel-labels",
						fontSize: 11,
						children: layout.marks.map((m) => m.valueLabel ? /* @__PURE__ */ jsxs("g", {
							"data-index": m.index,
							"data-inside": m.valueLabel.inside ? "" : void 0,
							children: [m.valueLabel.inside ? /* @__PURE__ */ jsx("rect", {
								x: m.valueLabel.x - m.valueLabel.width / 2,
								y: m.valueLabel.y - 12,
								width: m.valueLabel.width,
								height: 16,
								rx: 4,
								fill: "var(--dkc-surface)",
								fillOpacity: .92
							}) : null, /* @__PURE__ */ jsx("text", {
								x: m.valueLabel.x,
								y: m.valueLabel.y,
								textAnchor: m.valueLabel.textAnchor,
								fill: "var(--dkc-ink)",
								style: { fontVariantNumeric: "tabular-nums" },
								children: m.valueLabel.text
							})]
						}, m.key) : null)
					}),
					count === 0 ? /* @__PURE__ */ jsx("text", {
						"data-part": "funnel-empty",
						x: width / 2,
						y: height / 2,
						textAnchor: "middle",
						fontSize: 12,
						fill: "var(--dkc-muted)",
						children: "No data"
					}) : null
				]
			}),
			(props.tooltip ?? true) && readout && anchor && current !== null ? /* @__PURE__ */ jsx(TooltipBox, {
				x: anchor.x,
				y: anchor.y,
				bounds: {
					width,
					height
				},
				title: readout.title,
				rows: readout.rows,
				children: props.renderTooltip?.(readout, current)
			}) : null,
			/* @__PURE__ */ jsx(LiveRegion, { text: readout?.text ?? "" })
		]
	});
}
//#endregion
export { FUNNEL_HEIGHT, FunnelChart };
