"use client";
import "../core/measure.js";
import { useChartConfig } from "../react/config.js";
import { useControllableState } from "../react/controllable.js";
import { gridStep } from "../react/keys.js";
import { ChartFrame, LiveRegion, PLOT_FOCUS, TooltipBox, frameOptions } from "./frame.js";
import { useMemo } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/heatmap.tsx
const GAP = 2;
const MAX_CELL = 40;
const LEGEND_HEIGHT = 26;
/** A grid of cells shaded by value. */
function Heatmap(props) {
	const { data, x, y, value, title } = props;
	const { formats, palette, measure } = useChartConfig();
	const sequentialColor = palette.sequential;
	const format = props.formatValue ?? formats.number;
	const formatX = props.formatX ?? ((k) => k);
	const formatY = props.formatY ?? ((k) => k);
	const [active, setActive] = useControllableState(props.activeCell, props.defaultActiveCell ?? null, props.onActiveCellChange);
	const { xKeys, yKeys, cells, rowsByCell, lo, hi } = useMemo(() => {
		const xKeys = props.xKeys ?? [...new Set(data.map(x))];
		const yKeys = props.yKeys ?? [...new Set(data.map(y))];
		const cells = /* @__PURE__ */ new Map();
		const rowsByCell = /* @__PURE__ */ new Map();
		for (const row of data) {
			cells.set(`${x(row)}\u0000${y(row)}`, value(row));
			rowsByCell.set(`${x(row)}\u0000${y(row)}`, row);
		}
		const values = [...cells.values()].flatMap((v) => v === null || !Number.isFinite(v) ? [] : [v]);
		const [lo, hi] = props.domain ?? [values.length ? Math.min(...values) : 0, values.length ? Math.max(...values) : 1];
		return {
			xKeys,
			yKeys,
			cells,
			rowsByCell,
			lo,
			hi
		};
	}, [
		data,
		x,
		y,
		value,
		props.xKeys,
		props.yKeys,
		props.domain
	]);
	const cellValue = (col, row) => cells.get(`${xKeys[col]}\u0000${yKeys[row]}`) ?? null;
	const share = (v) => hi === lo ? 1 : (v - lo) / (hi - lo);
	const left = Math.min(120, measure.labelWidth(yKeys.map(formatY)) + 14);
	const top = 18;
	const table = {
		columns: ["", ...xKeys.map(formatX)],
		rows: yKeys.map((yk, r) => [formatY(yk), ...xKeys.map((_, c) => {
			const v = cellValue(c, r);
			return v === null ? "–" : format(v);
		})])
	};
	const summary = props.summary ?? `${title}. ${yKeys.length} rows by ${xKeys.length} columns, values from ${format(lo)} to ${format(hi)}.`;
	return /* @__PURE__ */ jsx(ChartFrame, {
		...frameOptions(props),
		title,
		summary,
		table,
		height: void 0,
		legendPosition: "none",
		children: (width) => {
			const cell = props.cellSize ?? Math.max(6, Math.min(MAX_CELL, Math.floor((width - left) / xKeys.length) - GAP));
			const gridH = yKeys.length * (cell + GAP);
			const onKeyDown = (event) => {
				if (event.key === "Escape") return setActive(null);
				const columns = xKeys.length;
				const next = gridStep(event, active ? active.row * columns + active.col : -1, columns * yKeys.length, columns);
				if (next === null) return;
				event.preventDefault();
				setActive({
					col: next % columns,
					row: Math.floor(next / columns)
				});
			};
			const activeValue = active ? cellValue(active.col, active.row) : null;
			const activeRow = active ? rowsByCell.get(`${xKeys[active.col]}\u0000${yKeys[active.row]}`) : void 0;
			const activeTitle = active ? props.label && activeRow ? props.label(activeRow) : `${formatY(yKeys[active.row])} · ${formatX(xKeys[active.col])}` : "";
			const legendW = Math.min(180, Math.max(100, xKeys.length * (cell + GAP) / 2));
			const valueFont = Math.min(11, cell / 3);
			return /* @__PURE__ */ jsxs("div", {
				tabIndex: 0,
				role: "group",
				"aria-roledescription": "heatmap",
				"aria-label": `${title}. Use the arrow keys to move between cells.`,
				onKeyDown,
				onBlur: () => setActive(null),
				className: `relative h-full ${PLOT_FOCUS}`,
				children: [
					/* @__PURE__ */ jsxs("svg", {
						direction: "ltr",
						width,
						height: top + gridH + LEGEND_HEIGHT,
						"aria-hidden": "true",
						className: "block select-none",
						onPointerLeave: () => setActive(null),
						children: [
							/* @__PURE__ */ jsxs("g", {
								fontSize: 11,
								fill: "var(--dkc-muted)",
								children: [xKeys.map((key, c) => (props.xLabelFilter ? props.xLabelFilter(key, c) : cell >= 18 || c % Math.ceil(28 / (cell + GAP)) === 0) ? /* @__PURE__ */ jsx("text", {
									x: left + c * (cell + GAP),
									y: 11,
									textAnchor: "start",
									children: formatX(key)
								}, key) : null), yKeys.map((key, r) => props.yLabelFilter && !props.yLabelFilter(key, r) ? null : /* @__PURE__ */ jsx("text", {
									x: left - 6,
									y: top + r * (cell + GAP) + cell / 2,
									dy: "0.32em",
									textAnchor: "end",
									children: formatY(key)
								}, key))]
							}),
							/* @__PURE__ */ jsx("g", {
								transform: `translate(${left},${top})`,
								className: "dkc-fade",
								children: yKeys.map((yk, r) => xKeys.map((xk, c) => {
									if (!cells.has(`${xk}\u0000${yk}`)) return null;
									const v = cellValue(c, r);
									const isActive = active?.col === c && active.row === r;
									return /* @__PURE__ */ jsxs("g", {
										onPointerEnter: () => setActive({
											col: c,
											row: r
										}),
										children: [/* @__PURE__ */ jsx("rect", {
											x: c * (cell + GAP),
											y: r * (cell + GAP),
											width: cell,
											height: cell,
											rx: Math.min(4, cell / 4),
											fill: v === null ? "transparent" : sequentialColor(share(v)),
											stroke: v === null ? "var(--dkc-grid)" : isActive ? "var(--dkc-ink)" : "none",
											strokeWidth: isActive ? 1.5 : 1
										}), props.showValues && v !== null && cell >= 26 ? /* @__PURE__ */ jsx("text", {
											x: c * (cell + GAP) + cell / 2,
											y: r * (cell + GAP) + cell / 2,
											dy: "0.32em",
											textAnchor: "middle",
											fontSize: valueFont,
											fill: share(v) > .55 ? "var(--dkc-surface)" : "var(--dkc-ink)",
											style: { fontVariantNumeric: "tabular-nums" },
											children: format(v)
										}) : null]
									}, `${xk}-${yk}`);
								}))
							}),
							/* @__PURE__ */ jsxs("g", {
								transform: `translate(${left},${top + gridH + 8})`,
								fontSize: 11,
								fill: "var(--dkc-muted)",
								children: [
									/* @__PURE__ */ jsx("text", {
										x: 0,
										y: 9,
										children: format(lo)
									}),
									Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ jsx("rect", {
										x: measure.labelWidth([format(lo)]) + 6 + i * legendW / 10,
										y: 1,
										width: legendW / 10 - 1,
										height: 10,
										rx: 2,
										fill: sequentialColor(i / 9)
									}, i)),
									/* @__PURE__ */ jsx("text", {
										x: measure.labelWidth([format(lo)]) + 12 + legendW,
										y: 9,
										children: format(hi)
									})
								]
							})
						]
					}),
					active ? /* @__PURE__ */ jsx(TooltipBox, {
						x: left + active.col * (cell + GAP) + cell / 2,
						y: top + active.row * (cell + GAP) + cell / 2,
						bounds: {
							width,
							height: top + gridH + LEGEND_HEIGHT
						},
						title: activeTitle,
						rows: [{
							key: "v",
							label: "Value",
							value: activeValue === null ? "No data" : format(activeValue),
							color: activeValue === null ? void 0 : sequentialColor(share(activeValue)),
							strong: true
						}]
					}) : null,
					/* @__PURE__ */ jsx(LiveRegion, { text: active ? `${activeTitle}: ${activeValue === null ? "no data" : format(activeValue)}` : "" })
				]
			});
		}
	});
}
//#endregion
export { Heatmap };
