"use client";
import { buildBarsListModel } from "../core/bars-list.js";
import { useChartConfig, useChartText } from "../react/config.js";
import { Chart } from "./frame.js";
import { useMemo } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/bars-list.tsx
/** The smallest pointer target for an interactive row, px. */
const TARGET = 44;
/** A ranked list of horizontal bars in HTML: names and values as text over bars sized by share of the largest. */
function BarsList(props) {
	const adapters = useChartConfig();
	const { data, label, value, color, title, sort, max, limit, formatValue } = props;
	const model = useMemo(() => buildBarsListModel({
		data,
		label,
		value,
		color,
		title,
		sort,
		max,
		limit,
		formatValue
	}, adapters), [
		data,
		label,
		value,
		color,
		title,
		sort,
		max,
		limit,
		formatValue,
		adapters
	]);
	const interactive = Boolean(props.href || props.onSelect);
	const height = Math.max(interactive ? TARGET : 0, props.barHeight ?? 28);
	const minBar = Math.max(0, props.minBarSize ?? 4);
	const asTable = Boolean(props.barsLabel || props.valueLabel);
	const row = (r) => /* @__PURE__ */ jsx(BarsListRowContent, {
		item: r,
		height,
		minBar,
		props
	}, r.key);
	return /* @__PURE__ */ jsxs(Chart.Root, {
		title,
		summary: props.summary ?? model.summary,
		table: model.table,
		animate: props.animate,
		className: props.className,
		classNames: props.classNames,
		children: [
			!props.hideTitle || props.actions ? /* @__PURE__ */ jsxs(Chart.Header, { children: [/* @__PURE__ */ jsx(Chart.Title, {
				hidden: props.hideTitle,
				description: props.description
			}), props.actions ? /* @__PURE__ */ jsx(Chart.Actions, { children: props.actions }) : null] }) : /* @__PURE__ */ jsx(Chart.Header, {
				className: "sr-only",
				children: /* @__PURE__ */ jsx(Chart.Title, {})
			}),
			model.rows.length === 0 ? /* @__PURE__ */ jsx("p", {
				"data-part": "bars-list-empty",
				className: "py-6 text-center text-[12px] text-muted-foreground",
				children: "No data"
			}) : asTable ? /* @__PURE__ */ jsxs("table", {
				"data-part": "bars-list",
				className: "w-full border-separate border-spacing-y-1 text-[13px]",
				children: [
					/* @__PURE__ */ jsx("caption", {
						className: "sr-only",
						children: title
					}),
					/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
						className: "text-[12px] text-muted-foreground",
						children: [/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "px-2 text-start font-medium",
							children: props.barsLabel
						}), /* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "w-px px-2 text-end font-medium whitespace-nowrap",
							children: props.valueLabel
						})]
					}) }),
					/* @__PURE__ */ jsx("tbody", { children: model.rows.map((r) => /* @__PURE__ */ jsx("tr", {
						"data-part": "bars-list-row",
						children: /* @__PURE__ */ jsx("td", {
							colSpan: 2,
							className: "p-0",
							children: row(r)
						})
					}, r.key)) })
				]
			}) : /* @__PURE__ */ jsx("ul", {
				"data-part": "bars-list",
				"aria-label": title,
				className: "flex flex-col gap-1 text-[13px]",
				children: model.rows.map((r) => /* @__PURE__ */ jsx("li", {
					"data-part": "bars-list-row",
					children: row(r)
				}, r.key))
			}),
			model.leftOut > 0 ? /* @__PURE__ */ jsxs("p", {
				"data-part": "bars-list-more",
				className: "mt-1.5 ps-2 text-[12px] text-muted-foreground",
				children: [model.leftOut, " more not shown"]
			}) : null
		]
	});
}
/** One row: the decorative bar, then the name and the value as text; inside a link or a button when interactive. */
function BarsListRowContent({ item, height, minBar, props }) {
	const Text = useChartText();
	const inner = /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			"data-part": "bar",
			className: "absolute inset-y-0 start-0 rounded-md",
			style: {
				width: `${(item.share * 100).toFixed(2)}%`,
				minWidth: minBar,
				background: `color-mix(in oklab, ${item.color} 24%, var(--dkc-surface))`
			}
		}),
		/* @__PURE__ */ jsxs("span", {
			className: "relative flex min-w-0 flex-1 items-center gap-2 ps-2",
			children: [props.renderLabel ? /* @__PURE__ */ jsx("span", {
				className: "flex shrink-0 items-center",
				children: props.renderLabel(item.row)
			}) : null, Text ? /* @__PURE__ */ jsx(Text, {
				className: "min-w-0",
				children: item.label
			}) : /* @__PURE__ */ jsx("span", {
				className: "truncate",
				title: item.label,
				children: item.label
			})]
		}),
		/* @__PURE__ */ jsx("span", {
			"data-part": "value",
			className: "relative shrink-0 pe-2 text-end tabular-nums",
			children: item.text
		})
	] });
	const base = "relative flex w-full items-center gap-3 rounded-md text-start text-foreground";
	const focus = "outline-none hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring";
	if (props.href) return /* @__PURE__ */ jsx("a", {
		href: props.href(item.row),
		className: `${base} ${focus}`,
		style: { minHeight: height },
		children: inner
	});
	if (props.onSelect) {
		const select = props.onSelect;
		return /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: () => select(item.row),
			className: `${base} ${focus}`,
			style: { minHeight: height },
			children: inner
		});
	}
	return /* @__PURE__ */ jsx("div", {
		className: base,
		style: { minHeight: height },
		children: inner
	});
}
//#endregion
export { BarsList };
