"use client";
import { chartFileName, downloadBlob, exportChartPng, exportChartSvg } from "../dom/export.js";
import { useChartText } from "../react/config.js";
import { useControllableState } from "../react/controllable.js";
import { useWidth } from "../react/use-width.js";
import { ChartStyles } from "./styles.js";
import { createContext, useContext, useId, useLayoutEffect, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/frame.tsx
const ChartContext = /* @__PURE__ */ createContext(null);
/** The frame's state for custom parts (title id, table, table view). Throws outside `Chart.Root`. */
function useChartFrame() {
	const value = useContext(ChartContext);
	if (!value) throw new Error("Chart parts must sit inside <Chart.Root>.");
	return value;
}
const cx = (...parts) => parts.filter(Boolean).join(" ");
/** The figure: provides the frame state, mounts the chart styles. `data-view` is `chart` or `table`. */
function Root({ title, summary, table, animate = true, className, classNames = {}, showTable: controlled, defaultShowTable = false, onShowTableChange, children }) {
	const titleId = useId();
	const figureRef = useRef(null);
	const [showTable, setShowTable] = useControllableState(controlled, defaultShowTable, onShowTableChange);
	return /* @__PURE__ */ jsx(ChartContext.Provider, {
		value: {
			titleId,
			title,
			summary,
			table,
			showTable,
			setShowTable,
			classNames,
			figureRef
		},
		children: /* @__PURE__ */ jsxs("figure", {
			ref: figureRef,
			"data-view": showTable ? "table" : "chart",
			className: cx("dkc-root", animate && "dkc-animate", "m-0 min-w-0 text-[13px] text-foreground", classNames.root, className),
			"aria-labelledby": titleId,
			children: [/* @__PURE__ */ jsx(ChartStyles, {}), children]
		})
	});
}
/** The caption row: title block on the left, actions on the right. */
function Header({ className, children }) {
	const { classNames } = useChartFrame();
	return /* @__PURE__ */ jsx("figcaption", {
		className: cx("mb-1.5 flex min-h-7 flex-wrap items-start gap-x-3 gap-y-1", classNames.header, className),
		children
	});
}
/** The title (and an optional description under it); `hidden` keeps it for screen readers only. */
function Title({ hidden, description, className }) {
	const { titleId, title, classNames } = useChartFrame();
	const Text = useChartText();
	return /* @__PURE__ */ jsxs("div", {
		className: hidden ? "sr-only" : "min-w-0 flex-1",
		children: [Text ? /* @__PURE__ */ jsx("div", {
			className: "flex min-w-0 items-center",
			children: /* @__PURE__ */ jsx(Text, {
				id: titleId,
				lines: 1,
				"data-part": "chart-title",
				className: cx("block min-w-0 py-1 text-[13px] font-medium leading-5", classNames.title, className),
				children: title
			})
		}) : /* @__PURE__ */ jsx("div", {
			id: titleId,
			"data-part": "chart-title",
			className: cx("py-1 text-[13px] font-medium leading-5 [overflow-wrap:anywhere]", classNames.title, className),
			children: title
		}), description ? /* @__PURE__ */ jsx(Description, { children: description }) : null]
	});
}
/** A muted line under the title. */
function Description({ className, children }) {
	const { classNames } = useChartFrame();
	return /* @__PURE__ */ jsx("div", {
		className: cx("-mt-1 text-[12px] text-muted-foreground", classNames.description, className),
		children
	});
}
/** The header's control strip (a range picker, a mode switch, the Table toggle). */
function Actions({ className, children }) {
	const { classNames } = useChartFrame();
	return /* @__PURE__ */ jsx("div", {
		className: cx("ms-auto flex max-w-full shrink-0 flex-wrap items-center gap-1", classNames.actions, className),
		children
	});
}
/** Swaps the plot for the data table. `aria-pressed` and `data-state` (`on` / `off`) show the view. */
function TableToggle({ className, children }) {
	const { showTable, setShowTable, classNames } = useChartFrame();
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"aria-pressed": showTable,
		"data-state": showTable ? "on" : "off",
		onClick: () => setShowTable(!showTable),
		className: cx("inline-flex h-7 items-center gap-1 rounded-md px-2 text-[12px] text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-accent aria-pressed:text-foreground", classNames.tableToggle, className),
		children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(TableGlyph, {}), "Table"] })
	});
}
/** The format names a download button reads out. */
const FORMAT_NAME = {
	svg: "SVG",
	png: "PNG"
};
/**
* Downloads the chart as an SVG or PNG file (`exportChartSvg` / `exportChartPng`), named from the title. A plain button
* like `Chart.TableToggle`, named "Download <title> as PNG"; hidden while the table view shows. A refused PNG (a tainted
* canvas, a content security policy) is announced in a polite live region; the SVG keeps working.
*/
function Export({ format, fileName, options, className, children, onClick: onClickProp, ref, ...rest }) {
	const { showTable, title, classNames, figureRef } = useChartFrame();
	const [status, setStatus] = useState("");
	if (showTable) return null;
	const name = FORMAT_NAME[format];
	const onClick = async (event) => {
		onClickProp?.(event);
		const figure = figureRef.current;
		if (!figure || event.defaultPrevented) return;
		const file = fileName ?? chartFileName(title, format);
		setStatus("");
		try {
			const blob = format === "svg" ? new Blob([exportChartSvg(figure, options)], { type: "image/svg+xml" }) : await exportChartPng(figure, options);
			downloadBlob(blob, file, figure.ownerDocument);
		} catch (error) {
			setStatus(`Could not download ${title} as ${name}: ${error instanceof Error ? error.message : String(error)}`);
		}
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("button", {
		type: "button",
		"aria-label": `Download ${title} as ${name}`,
		...rest,
		ref,
		"data-format": format,
		onClick,
		className: cx("inline-flex h-7 items-center gap-1 rounded-md px-2 text-[12px] text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring", classNames.export, className),
		children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(DownloadGlyph, {}), name] })
	}), /* @__PURE__ */ jsx("span", {
		"data-part": "export-status",
		className: "sr-only",
		"aria-live": "polite",
		"aria-atomic": "true",
		children: status
	})] });
}
/** The plot box: measures its width and calls `children(width)`, or shows the table in table view. */
function Plot({ height, className, children }) {
	const { showTable, table, title, classNames } = useChartFrame();
	const [ref, width] = useWidth();
	return /* @__PURE__ */ jsx("div", {
		ref,
		"data-part": "chart-plot",
		className: cx("relative min-w-0 [&_svg]:max-w-full", classNames.plot, className),
		style: showTable || height === void 0 ? void 0 : { height },
		children: showTable ? /* @__PURE__ */ jsx("div", {
			className: cx("overflow-auto rounded-md border", classNames.table),
			style: { maxHeight: Math.max(height ?? 320, 160) },
			children: /* @__PURE__ */ jsx(ChartDataTable, {
				table,
				caption: title
			})
		}) : width > 0 ? children(width) : null
	});
}
/** The summary sentence and the full table, visually hidden, while the plot is showing. */
function ScreenReaderTable() {
	const { showTable, summary, table, title } = useChartFrame();
	if (showTable) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "sr-only",
		children: [summary ? /* @__PURE__ */ jsx("p", {
			"data-part": "chart-summary",
			children: summary
		}) : null, /* @__PURE__ */ jsx(ChartDataTable, {
			table,
			caption: title
		})]
	});
}
/** The frame's legend part: `Legend` with the frame's `legend` class. */
function FrameLegend(props) {
	const { classNames } = useChartFrame();
	return /* @__PURE__ */ jsx(Legend, {
		...props,
		className: cx(classNames.legend, props.className)
	});
}
/** The frame parts. Rebuild `ChartFrame` (or a chart's chrome) from these to change its layout. */
const Chart = {
	Root,
	Header,
	Title,
	Description,
	Actions,
	TableToggle,
	Export,
	Legend: FrameLegend,
	Plot,
	ScreenReaderTable
};
/** Picks the frame options out of a chart's props, so each chart forwards the same set. */
function frameOptions(props) {
	const { hideTitle, description, summary, tableToggle, animate, className, classNames, actions, exportFormats, showTable, defaultShowTable, onShowTableChange } = props;
	return {
		hideTitle,
		description,
		summary,
		tableToggle,
		animate,
		className,
		classNames,
		actions,
		exportFormats,
		showTable,
		defaultShowTable,
		onShowTableChange
	};
}
/** The preset figure: header (title, actions, Table toggle), legend, plot or table, and the hidden table. Built only from `Chart.*`. */
function ChartFrame({ title, hideTitle, description, summary, legend, legendPosition = "top", table, tableToggle = true, animate, className, classNames, children, height, actions, exportFormats = [], showTable, defaultShowTable, onShowTableChange }) {
	const showHeader = !hideTitle || tableToggle || actions || exportFormats.length > 0;
	const legendNode = legend && legendPosition !== "none" ? legend : null;
	return /* @__PURE__ */ jsxs(Chart.Root, {
		title,
		summary,
		table,
		animate,
		className,
		classNames,
		showTable,
		defaultShowTable,
		onShowTableChange,
		children: [
			showHeader ? /* @__PURE__ */ jsxs(Chart.Header, { children: [/* @__PURE__ */ jsx(Chart.Title, {
				hidden: hideTitle,
				description
			}), actions || tableToggle || exportFormats.length ? /* @__PURE__ */ jsxs(Chart.Actions, { children: [
				actions,
				exportFormats.map((format) => /* @__PURE__ */ jsx(Chart.Export, { format }, format)),
				tableToggle ? /* @__PURE__ */ jsx(Chart.TableToggle, {}) : null
			] }) : null] }) : /* @__PURE__ */ jsx(Chart.Header, {
				className: "sr-only",
				children: /* @__PURE__ */ jsx(Chart.Title, {})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: legendPosition === "right" && legendNode ? "flex items-start gap-4" : void 0,
				children: [/* @__PURE__ */ jsxs("div", {
					className: "min-w-0 flex-1",
					children: [
						legendPosition === "top" && legendNode ? /* @__PURE__ */ jsx("div", {
							className: "mb-2",
							children: legendNode
						}) : null,
						/* @__PURE__ */ jsx(Chart.Plot, {
							height,
							children
						}),
						legendPosition === "bottom" && legendNode ? /* @__PURE__ */ jsx("div", {
							className: "mt-2",
							children: legendNode
						}) : null
					]
				}), legendPosition === "right" && legendNode ? /* @__PURE__ */ jsx("div", {
					className: "shrink-0 pt-1",
					children: legendNode
				}) : null]
			}),
			/* @__PURE__ */ jsx(Chart.ScreenReaderTable, {})
		]
	});
}
function DownloadGlyph() {
	return /* @__PURE__ */ jsx("svg", {
		viewBox: "0 0 16 16",
		width: "13",
		height: "13",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: "1.4",
		strokeLinecap: "round",
		strokeLinejoin: "round",
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("path", { d: "M8 2.5v7.5M4.8 7 8 10.2 11.2 7M3 12.5h10" })
	});
}
function TableGlyph() {
	return /* @__PURE__ */ jsxs("svg", {
		viewBox: "0 0 16 16",
		width: "13",
		height: "13",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: "1.4",
		"aria-hidden": "true",
		children: [/* @__PURE__ */ jsx("rect", {
			x: "2",
			y: "3",
			width: "12",
			height: "10",
			rx: "1.5"
		}), /* @__PURE__ */ jsx("path", { d: "M2 6.5h12M2 9.8h12M6.5 6.5V13" })]
	});
}
/** A compact table of the chart's numbers; numeric cells right-aligned in tabular figures. */
function ChartDataTable({ table, caption, className }) {
	return /* @__PURE__ */ jsxs("table", {
		className: cx("w-full border-collapse text-[12px] tabular-nums", className),
		children: [
			caption ? /* @__PURE__ */ jsx("caption", {
				className: "sr-only",
				children: caption
			}) : null,
			/* @__PURE__ */ jsx("thead", {
				className: "sticky top-0 bg-muted/80 backdrop-blur",
				children: /* @__PURE__ */ jsx("tr", { children: table.columns.map((column, i) => /* @__PURE__ */ jsx("th", {
					scope: "col",
					className: `h-7 px-2 font-medium text-muted-foreground ${i === 0 ? "text-start" : "text-end"}`,
					children: column
				}, `${i}-${column}`)) })
			}),
			/* @__PURE__ */ jsx("tbody", { children: table.rows.map((row, r) => /* @__PURE__ */ jsx("tr", {
				className: "border-t border-border/60",
				children: row.map((cell, i) => i === 0 ? /* @__PURE__ */ jsx("th", {
					scope: "row",
					className: "h-6 px-2 text-start font-normal",
					children: cell
				}, `h-${i}`) : /* @__PURE__ */ jsx("td", {
					className: "h-6 px-2 text-end",
					children: cell
				}, `c-${i}`))
			}, `${r}-${row[0]}`)) })
		]
	});
}
/** The legend: one button per entry when `onToggle` is set, plain items otherwise. Entries carry `data-hidden`. */
function Legend({ items, onToggle, layout = "row", className, renderItem }) {
	return /* @__PURE__ */ jsx("ul", {
		className: cx(layout === "row" ? "flex flex-wrap items-center gap-x-3 gap-y-1" : "flex flex-col gap-0.5", className),
		"aria-label": "Legend",
		children: items.map((item) => {
			const content = renderItem ? renderItem(item) : /* @__PURE__ */ jsxs(Fragment, { children: [
				item.hidden ? /* @__PURE__ */ jsx("span", {
					"aria-hidden": "true",
					className: "inline-flex opacity-40",
					children: /* @__PURE__ */ jsx(Swatch, {
						color: item.color,
						mark: item.mark
					})
				}) : /* @__PURE__ */ jsx(Swatch, {
					color: item.color,
					mark: item.mark
				}),
				/* @__PURE__ */ jsx("span", {
					className: item.hidden ? "text-muted-foreground line-through decoration-muted-foreground/60" : "text-foreground",
					children: item.label
				}),
				item.detail ? /* @__PURE__ */ jsx("span", {
					className: "ms-auto ps-3 tabular-nums text-muted-foreground",
					children: item.detail
				}) : null
			] });
			return /* @__PURE__ */ jsx("li", {
				"data-series": item.key,
				"data-color": item.color,
				"data-label": item.label,
				"data-hidden": item.hidden ? "" : void 0,
				className: layout === "column" ? "min-w-40" : void 0,
				children: onToggle ? /* @__PURE__ */ jsx("button", {
					type: "button",
					"aria-pressed": !item.hidden,
					onClick: () => onToggle(item.key),
					className: "inline-flex h-6 w-full items-center gap-1.5 rounded px-1 text-[12px] outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
					children: content
				}) : /* @__PURE__ */ jsx("span", {
					className: "inline-flex h-6 w-full items-center gap-1.5 px-1 text-[12px]",
					children: content
				})
			}, item.key);
		})
	});
}
/** A series' colour chip, shaped like its mark. */
function Swatch({ color, mark = "square" }) {
	if (mark === "line" || mark === "dashed") return /* @__PURE__ */ jsx("svg", {
		width: "14",
		height: "8",
		"aria-hidden": "true",
		className: "shrink-0",
		children: /* @__PURE__ */ jsx("path", {
			d: "M1 4h12",
			stroke: color,
			strokeWidth: "2.5",
			strokeLinecap: "round",
			strokeDasharray: mark === "dashed" ? "3 3" : void 0
		})
	});
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		className: `inline-block size-2.5 shrink-0 ${mark === "dot" ? "rounded-full" : "rounded-[3px]"}`,
		style: { background: color }
	});
}
/** The default tooltip content: an optional title over swatch / label / value rows. */
function TooltipContent({ title, rows }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [title ? /* @__PURE__ */ jsx("div", {
		className: "mb-1 font-medium",
		children: title
	}) : null, /* @__PURE__ */ jsx("div", {
		className: "flex flex-col gap-0.5",
		children: rows.map((row) => /* @__PURE__ */ jsxs("div", {
			className: `flex items-center gap-1.5 ${row.strong ? "font-medium" : ""}`,
			children: [
				row.color ? /* @__PURE__ */ jsx(Swatch, {
					color: row.color,
					mark: row.mark
				}) : /* @__PURE__ */ jsx("span", { className: "inline-block w-2.5" }),
				/* @__PURE__ */ jsx("span", {
					className: row.strong ? "" : "text-muted-foreground",
					children: row.label
				}),
				/* @__PURE__ */ jsx("span", {
					className: "ms-auto ps-4 tabular-nums",
					children: row.value
				})
			]
		}, row.key))
	})] });
}
/**
* The floating box, positioned inside the plot at `(x, y)` and flipped to stay within `bounds`
* (it sits right of the anchor unless that would overflow, then left). `children` replaces the content.
*/
function TooltipBox({ x, y, bounds, title, rows, className, children }) {
	const ref = useRef(null);
	const [size, setSize] = useState({
		width: 160,
		height: 60
	});
	useLayoutEffect(() => {
		const el = ref.current;
		if (el && (el.offsetWidth !== size.width || el.offsetHeight !== size.height)) setSize({
			width: el.offsetWidth,
			height: el.offsetHeight
		});
	}, [
		title,
		rows,
		children,
		className,
		size.width,
		size.height
	]);
	const gap = 12;
	const left = x + gap + size.width > bounds.width ? Math.max(0, x - gap - size.width) : x + gap;
	const top = Math.min(Math.max(0, y - size.height / 2), Math.max(0, bounds.height - size.height));
	return /* @__PURE__ */ jsx("div", {
		ref,
		"aria-hidden": "true",
		className: cx("dkc-tooltip pointer-events-none absolute top-0 left-0 z-10 min-w-32 rounded-md border bg-popover/95 px-2 py-1.5 text-[12px] text-popover-foreground shadow-md backdrop-blur-sm", className),
		style: { transform: `translate(${Math.round(left)}px, ${Math.round(top)}px)` },
		children: children ?? /* @__PURE__ */ jsx(TooltipContent, {
			title,
			rows
		})
	});
}
/** Visually hidden, politely announced text: what a keyboard reader hears as they move through the data. */
function LiveRegion({ text }) {
	return /* @__PURE__ */ jsx("div", {
		className: "sr-only",
		"aria-live": "polite",
		"aria-atomic": "true",
		children: text
	});
}
/** The focus ring shared by every interactive plot surface. */
const PLOT_FOCUS = "rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background";
//#endregion
export { Chart, ChartDataTable, ChartFrame, Legend, LiveRegion, PLOT_FOCUS, Swatch, TooltipBox, TooltipContent, frameOptions, useChartFrame };
