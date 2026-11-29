"use client";
import { cn } from "./utils.js";
import { useControlled, useIsoLayoutEffect } from "@kitora/primitives/react";
import * as React from "react";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/table.tsx
const TABLE_SIZE_CLASS = {
	default: "",
	sm: "[&_[data-slot=table-head]]:h-8 [&_[data-slot=table-cell]]:px-2 [&_[data-slot=table-cell]]:py-1"
};
/** Header cells stay at the top while the body scrolls under them, on an opaque fill with the header rule drawn as an inset shadow (a sticky cell's border scrolls away). */
const STICKY_HEADER_CLASS = "[&_[data-slot=table-head]]:sticky [&_[data-slot=table-head]]:top-0 [&_[data-slot=table-head]]:z-10 [&_[data-slot=table-head]]:bg-background [&_[data-slot=table-head]]:shadow-[inset_0_-1px_0_var(--dk-table-divider,var(--border))]";
/** A styled HTML `<table>` in a sideways-scrolling wrapper, with an optional compact `size` and a sticky header. */
function Table({ className, size = "default", stickyHeader = false, containerClassName, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "table-container",
		className: cn("relative w-full overflow-x-auto", containerClassName),
		children: /* @__PURE__ */ jsx("table", {
			"data-slot": "table",
			...size !== "default" ? { "data-size": size } : null,
			...stickyHeader ? { "data-sticky-header": "" } : null,
			className: cn("w-full caption-bottom text-sm", TABLE_SIZE_CLASS[size], stickyHeader && STICKY_HEADER_CLASS, className),
			...props
		})
	});
}
/** The table's `<thead>`, its rows ruled underneath. */
function TableHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("thead", {
		"data-slot": "table-header",
		className: cn("[&_tr]:border-b", className),
		...props
	});
}
/** The table's `<tbody>`; its last row has no rule. */
function TableBody({ className, ...props }) {
	return /* @__PURE__ */ jsx("tbody", {
		"data-slot": "table-body",
		className: cn("[&_tr:last-child]:border-0", className),
		...props
	});
}
/** The table's `<tfoot>`, ruled above on a muted fill in medium weight (totals). */
function TableFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("tfoot", {
		"data-slot": "table-footer",
		className: cn("border-t border-[color:var(--dk-table-divider,var(--border))] bg-muted/50 font-medium [&>tr]:last:border-b-0", className),
		...props
	});
}
/** A `<tr>`, ruled underneath, filled on hover and while `data-state="selected"`, striped where a design language sets a stripe. */
function TableRow({ className, ...props }) {
	return /* @__PURE__ */ jsx("tr", {
		"data-slot": "table-row",
		className: cn("border-b border-[color:var(--dk-table-divider,var(--border))] transition-colors even:not-data-[state=selected]:bg-[image:linear-gradient(var(--dk-table-stripe,transparent),var(--dk-table-stripe,transparent))] hover:bg-[color:var(--dk-table-hover,color-mix(in_oklab,var(--muted)_50%,transparent))] has-aria-expanded:bg-[color:var(--dk-table-hover,color-mix(in_oklab,var(--muted)_50%,transparent))] data-[state=selected]:bg-[color:var(--dk-table-selected,var(--muted))]", className),
		...props
	});
}
/** Lets a `TableSortButton` inside a header cell set that cell's `aria-sort`. */
const TableHeadSortContext = /* @__PURE__ */ React.createContext(null);
/** A header cell (`<th>`); a `TableSortButton` inside sets its `aria-sort`. */
function TableHead({ className, children, ...props }) {
	const [sort, setSort] = React.useState(void 0);
	return /* @__PURE__ */ jsx("th", {
		"data-slot": "table-head",
		"aria-sort": sort,
		className: cn("h-[var(--dk-table-head-h,calc(var(--spacing)*10))] px-2 text-start align-middle font-[weight:var(--dk-table-head-weight,500)] whitespace-nowrap text-foreground [&:has([role=checkbox])]:pe-0", className),
		...props,
		children: /* @__PURE__ */ jsx(TableHeadSortContext.Provider, {
			value: setSort,
			children
		})
	});
}
/** The direction after a press: unsorted, then ascending, then descending, then back to unsorted. */
function nextSortDirection(direction) {
	return direction === "none" ? "ascending" : direction === "ascending" ? "descending" : "none";
}
/**
* The header of a sortable column: a button with the column name and an arrow (up ascending, down descending, a
* muted up-down pair when unsorted). It writes `aria-sort` on its header cell, the WAI-ARIA sortable-table pattern,
* so the state is announced with the column and not repeated in the button's name. Sorting the rows stays yours (or
* the datagrid's); this is the control and its state.
*/
function TableSortButton({ className, children, direction: directionProp, defaultDirection = "none", onDirectionChange, onClick, ...props }) {
	const [direction, setDirection] = useControlled({
		controlled: directionProp,
		default: defaultDirection,
		name: "TableSortButton",
		state: "direction"
	});
	const setHeadSort = React.useContext(TableHeadSortContext);
	useIsoLayoutEffect(() => {
		setHeadSort?.(direction);
		return () => setHeadSort?.(void 0);
	}, [direction, setHeadSort]);
	const Icon = direction === "ascending" ? ArrowUpIcon : direction === "descending" ? ArrowDownIcon : ArrowUpDownIcon;
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		"data-slot": "table-sort-button",
		"data-direction": direction,
		className: cn("-mx-1 inline-flex items-center gap-1 rounded-[calc(var(--radius)*0.75)] px-1 py-0.5 font-[inherit] [text-transform:inherit] outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3.5 [&_svg]:shrink-0", className),
		onClick: (event) => {
			onClick?.(event);
			if (event.defaultPrevented) return;
			const next = nextSortDirection(direction);
			onDirectionChange?.(next);
			setDirection(next);
		},
		...props,
		children: [children, /* @__PURE__ */ jsx(Icon, {
			"aria-hidden": "true",
			className: direction === "none" ? "text-muted-foreground/70" : void 0
		})]
	});
}
/** A body cell (`<td>`), padded and on one line. */
function TableCell({ className, ...props }) {
	return /* @__PURE__ */ jsx("td", {
		"data-slot": "table-cell",
		className: cn("p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pe-0", className),
		...props
	});
}
/** The table's `<caption>`, under the table in muted text; it names the table. */
function TableCaption({ className, ...props }) {
	return /* @__PURE__ */ jsx("caption", {
		"data-slot": "table-caption",
		className: cn("mt-4 text-sm text-muted-foreground", className),
		...props
	});
}
//#endregion
export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow, TableSortButton };
