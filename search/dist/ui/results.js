"use client";
import { pageWindow } from "../core/search.js";
import { MiniSelect } from "./parts.js";
import { ChevronLeftIcon, ChevronsLeftIcon, ChevronsRightIcon } from "./icons.js";
import { useId, useState } from "react";
import { ChevronDownIcon, ChevronRightIcon, XIcon } from "@kitora/collections";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { Button } from "@kitora/ui/button";
import { TruncatedText } from "@kitora/ui/truncate";
import { Checkbox } from "@kitora/ui/checkbox";
import { Input } from "@kitora/ui/input";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from "@kitora/ui/pagination";
//#region src/ui/results.tsx
function FacetSection({ facet, onToggle, valueLabel, limit, filterAbove, hideEmpty }) {
	const [open, setOpen] = useState(true);
	const [expanded, setExpanded] = useState(false);
	const [filter, setFilter] = useState("");
	const id = useId();
	const label = (value) => valueLabel?.(facet.id, value) ?? value;
	const visible = facet.values.filter((v) => (!hideEmpty || v.count > 0 || v.selected) && (!filter || label(v.value).toLowerCase().includes(filter.toLowerCase())));
	const shown = expanded || filter ? visible : visible.slice(0, limit);
	const selected = facet.values.filter((v) => v.selected).length;
	return /* @__PURE__ */ jsxs("section", {
		className: "border-b py-2 last:border-b-0",
		children: [/* @__PURE__ */ jsxs("button", {
			type: "button",
			"aria-expanded": open,
			"aria-controls": id,
			onClick: () => setOpen(!open),
			className: "flex h-6 w-full items-center gap-1 rounded text-left text-[12px] font-semibold hover:text-foreground",
			children: [
				/* @__PURE__ */ jsx(ChevronDownIcon, { className: cn("size-3 text-muted-foreground transition-transform", !open && "-rotate-90") }),
				/* @__PURE__ */ jsx("span", {
					className: "flex-1",
					children: facet.label
				}),
				selected > 0 ? /* @__PURE__ */ jsx("span", {
					className: "rounded bg-primary/10 px-1 text-[11px] font-medium text-primary tabular-nums",
					children: selected
				}) : null
			]
		}), open ? /* @__PURE__ */ jsxs("div", {
			id,
			className: "mt-1 space-y-px",
			children: [
				facet.values.length > filterAbove ? /* @__PURE__ */ jsx(Input, {
					value: filter,
					onChange: (e) => setFilter(e.target.value),
					placeholder: `Filter ${facet.label.toLowerCase()}…`,
					"aria-label": `Filter ${facet.label}`,
					className: "mb-1 h-6 rounded-md px-2 text-[12px] md:text-[12px]"
				}) : null,
				shown.map((value) => /* @__PURE__ */ jsxs("label", {
					className: "flex h-6 cursor-pointer items-center gap-2 rounded px-1 text-[13px] hover:bg-muted/60",
					children: [
						/* @__PURE__ */ jsx(Checkbox, {
							checked: value.selected,
							onCheckedChange: () => onToggle(facet.id, value.value),
							className: "size-3.5"
						}),
						/* @__PURE__ */ jsx(TruncatedText, {
							measure: "rest",
							className: cn("flex-1", value.count === 0 && "text-muted-foreground"),
							children: label(value.value)
						}),
						/* @__PURE__ */ jsx("span", {
							className: "text-[11px] text-muted-foreground tabular-nums",
							children: value.count.toLocaleString()
						})
					]
				}, value.value)),
				shown.length === 0 ? /* @__PURE__ */ jsx("p", {
					className: "px-1 py-1 text-[12px] text-muted-foreground",
					children: "No matches"
				}) : null,
				!filter && visible.length > limit ? /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => setExpanded(!expanded),
					className: "px-1 text-[12px] text-primary hover:underline",
					children: expanded ? "Show less" : `Show ${visible.length - limit} more`
				}) : null
			]
		}) : null]
	});
}
/** The facets sidebar. Counts are disjunctive (see `facetCounts`), so picking one value never hides its siblings. */
function FacetPanel({ facets, onToggle, onClear, valueLabel, limit = 5, filterAbove = 8, hideEmpty = true, className }) {
	const anySelected = facets.some((facet) => facet.values.some((v) => v.selected));
	return /* @__PURE__ */ jsxs("nav", {
		"aria-label": "Filters",
		className: cn("text-[13px]", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex h-6 items-center justify-between",
			children: [/* @__PURE__ */ jsx("span", {
				className: "text-[11px] font-medium tracking-wide text-muted-foreground uppercase",
				children: "Filters"
			}), onClear && anySelected ? /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onClear,
				className: "text-[12px] text-muted-foreground hover:text-foreground",
				children: "Clear all"
			}) : null]
		}), facets.map((facet) => /* @__PURE__ */ jsx(FacetSection, {
			facet,
			onToggle,
			valueLabel,
			limit,
			filterAbove,
			hideEmpty
		}, facet.id))]
	});
}
/** The selected facet values as removable chips, with Clear all. Renders nothing when no filter is on. */
function ActiveFilters({ selection, facets, onToggle, onClear, valueLabel, className }) {
	const chips = Object.entries(selection).flatMap(([facetId, values]) => values.map((value) => ({
		facetId,
		value
	})));
	if (chips.length === 0) return null;
	const facetLabel = (id) => facets.find((f) => f.id === id)?.label ?? id;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-wrap items-center gap-1", className),
		children: [chips.map(({ facetId, value }) => /* @__PURE__ */ jsxs("span", {
			className: "inline-flex h-6 items-center gap-1 rounded-md border bg-muted/50 pr-0.5 pl-2 text-[12px]",
			children: [
				/* @__PURE__ */ jsxs("span", {
					className: "text-muted-foreground",
					children: [facetLabel(facetId), ":"]
				}),
				/* @__PURE__ */ jsx("span", {
					className: "font-medium",
					children: valueLabel?.(facetId, value) ?? value
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "ghost",
					size: "icon-xs",
					"aria-label": `Remove ${facetLabel(facetId)} ${valueLabel?.(facetId, value) ?? value}`,
					onClick: () => onToggle(facetId, value),
					className: "size-4.5 text-muted-foreground",
					children: /* @__PURE__ */ jsx(XIcon, { className: "size-3" })
				})
			]
		}, `${facetId}:${value}`)), onClear ? /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: onClear,
			className: "h-6 px-1.5 text-[12px] text-muted-foreground hover:text-foreground",
			children: "Clear all"
		}) : null]
	});
}
/** Default page-size choices. */
const PAGE_SIZES = [
	10,
	25,
	50,
	100
];
/**
* The strip is the `@kitora/ui` pagination parts (nav › list › items, shared ellipsis); the pager
* buttons inside are ui ghost buttons, not the parts' anchors, because pages here are state with no
* URL. The current page takes the primary fill. The window maths stays in core `pageWindow`.
*/
const pagerButton = "min-w-7 px-1.5 tabular-nums text-foreground/80 aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground aria-[current=page]:font-medium aria-[current=page]:hover:bg-primary";
const localeNumber = (value) => value.toLocaleString();
/**
* The page strip: "1–10 of 240", page size, and first / prev / numbered pages / next / last. Below 24rem (a phone) the
* First and Last buttons are left out so the strip fits: the numbered window always shows page 1 and the last page.
*/
function ResultsPagination({ page, onPage, onPageSize, pageSizes = PAGE_SIZES, siblings = 1, noun = "results", formatNumber = localeNumber, className }) {
	const tokens = pageWindow(page.page, page.pageCount, siblings);
	const sizeOptions = pageSizes.map((size) => ({
		value: String(size),
		label: `${size} / page`
	}));
	return /* @__PURE__ */ jsxs("div", {
		className: cn("@container/pager flex flex-wrap items-center justify-between gap-2 text-[13px]", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-2 text-muted-foreground",
			children: [/* @__PURE__ */ jsx("span", {
				className: "tabular-nums",
				"aria-live": "polite",
				children: page.total === 0 ? `0 ${noun}` : `${formatNumber(page.from)}–${formatNumber(page.to)} of ${formatNumber(page.total)} ${noun}`
			}), onPageSize ? /* @__PURE__ */ jsx(MiniSelect, {
				label: "Page size",
				value: String(page.pageSize),
				options: sizeOptions,
				onChange: (v) => onPageSize(Number(v))
			}) : null]
		}), /* @__PURE__ */ jsx(Pagination, {
			"aria-label": "Pagination",
			className: "mx-0 w-auto",
			children: /* @__PURE__ */ jsxs(PaginationContent, { children: [
				/* @__PURE__ */ jsx(PaginationItem, {
					className: "@max-sm/pager:hidden",
					children: /* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "ghost",
						size: "icon-sm",
						className: pagerButton,
						"aria-label": "First page",
						disabled: page.page <= 1,
						onClick: () => onPage(1),
						children: /* @__PURE__ */ jsx(ChevronsLeftIcon, { className: "size-3.5" })
					})
				}),
				/* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "ghost",
					size: "icon-sm",
					className: pagerButton,
					"aria-label": "Previous page",
					disabled: page.page <= 1,
					onClick: () => onPage(page.page - 1),
					children: /* @__PURE__ */ jsx(ChevronLeftIcon, { className: "size-3.5" })
				}) }),
				tokens.map((token, i) => token === "gap" ? /* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(PaginationEllipsis, { className: "h-7 w-5 text-muted-foreground [&_svg]:size-3.5" }) }, `gap-${i < tokens.length / 2 ? "start" : "end"}`) : /* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "ghost",
					size: "icon-sm",
					className: pagerButton,
					"aria-label": `Page ${token}`,
					"aria-current": token === page.page ? "page" : void 0,
					onClick: () => onPage(token),
					children: token
				}) }, token)),
				/* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "ghost",
					size: "icon-sm",
					className: pagerButton,
					"aria-label": "Next page",
					disabled: page.page >= page.pageCount,
					onClick: () => onPage(page.page + 1),
					children: /* @__PURE__ */ jsx(ChevronRightIcon, { className: "size-3.5" })
				}) }),
				/* @__PURE__ */ jsx(PaginationItem, {
					className: "@max-sm/pager:hidden",
					children: /* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "ghost",
						size: "icon-sm",
						className: pagerButton,
						"aria-label": "Last page",
						disabled: page.page >= page.pageCount,
						onClick: () => onPage(page.pageCount),
						children: /* @__PURE__ */ jsx(ChevronsRightIcon, { className: "size-3.5" })
					})
				})
			] })
		})]
	});
}
/** "Sort: Relevance ▾" over a list of sort options. */
function SortSelect({ value, options, onChange, className }) {
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex items-center gap-1.5 text-[13px]", className),
		children: [/* @__PURE__ */ jsx("span", {
			className: "text-muted-foreground",
			children: "Sort"
		}), /* @__PURE__ */ jsx(MiniSelect, {
			label: "Sort results",
			value,
			options,
			onChange
		})]
	});
}
//#endregion
export { ActiveFilters, FacetPanel, PAGE_SIZES, ResultsPagination, SortSelect };
