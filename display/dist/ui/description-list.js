"use client";
import { CopyButton } from "./copy.js";
import { createContext, useContext } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Info } from "lucide-react";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
//#region src/ui/description-list.tsx
/** The description list layouts: `inline` (term left, value right), `stacked` (term over value) and `grid` (columns of stacked pairs). */
const DESCRIPTION_LAYOUTS = [
	"inline",
	"stacked",
	"grid"
];
const GRID_COLS = {
	2: "sm:grid-cols-2",
	3: "sm:grid-cols-3",
	4: "sm:grid-cols-2 lg:grid-cols-4"
};
const LayoutContext = /* @__PURE__ */ createContext({
	layout: "inline",
	termWidth: "9rem"
});
function DescriptionListRoot({ children, layout = "inline", columns = 3, termWidth = "9rem", divided = true, className }) {
	return /* @__PURE__ */ jsx(LayoutContext.Provider, {
		value: {
			layout,
			termWidth
		},
		children: /* @__PURE__ */ jsx("dl", {
			className: cn("text-[13px]", layout === "grid" && cn("grid grid-cols-1 gap-x-6 gap-y-3", GRID_COLS[columns]), layout !== "grid" && divided && "divide-y", className),
			"data-layout": layout,
			children
		})
	});
}
/** One term–value row; `wide` spans every column in `grid`. */
function DescriptionListItem({ children, wide = false, className }) {
	const { layout, termWidth } = useContext(LayoutContext);
	if (layout === "inline") return /* @__PURE__ */ jsx("div", {
		className: cn("group/row grid items-start gap-3", className),
		style: { gridTemplateColumns: `${termWidth} minmax(0, 1fr)` },
		children
	});
	return /* @__PURE__ */ jsx("div", {
		className: cn("group/row flex min-w-0 flex-col gap-0.5", layout === "stacked" && "py-2", layout === "grid" && wide && "sm:col-span-full", className),
		children
	});
}
function DescriptionListTerm({ children, hint, className }) {
	const { layout } = useContext(LayoutContext);
	return /* @__PURE__ */ jsxs("dt", {
		className: cn("text-muted-foreground", layout === "inline" ? "py-1.5" : "text-[12px]", className),
		children: [/* @__PURE__ */ jsxs("span", {
			className: "inline-flex items-center gap-1",
			children: [children, hint && layout !== "inline" ? /* @__PURE__ */ jsx(IconName, {
				label: hint,
				hint: true,
				children: /* @__PURE__ */ jsxs("span", {
					className: "text-muted-foreground/70",
					children: [/* @__PURE__ */ jsx(Info, {
						className: "size-3",
						"aria-hidden": true
					}), /* @__PURE__ */ jsx("span", {
						className: "sr-only",
						children: hint
					})]
				})
			}) : null]
		}), hint && layout === "inline" ? /* @__PURE__ */ jsx("span", {
			className: "block text-[11.5px] text-muted-foreground",
			children: hint
		}) : null]
	});
}
function DescriptionListDetails({ children, mono = false, copy, copyLabel = "Copy value", className }) {
	const { layout } = useContext(LayoutContext);
	return /* @__PURE__ */ jsxs("dd", {
		className: cn("flex min-w-0 items-center gap-1", mono && "font-mono text-[12px]", layout === "inline" && "py-1.5", className),
		children: [/* @__PURE__ */ jsx("span", {
			className: cn("min-w-0 break-words", mono && "[overflow-wrap:anywhere]"),
			children
		}), copy ? /* @__PURE__ */ jsx(CopyButton, {
			value: copy,
			label: copyLabel,
			className: "size-6 justify-center px-0 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100"
		}) : null]
	});
}
/** The preset: Root › Item (Term, Details) per entry. Built only from the public parts. */
function DescriptionListPreset({ items, empty = "—", className, classNames, ...root }) {
	return /* @__PURE__ */ jsx(DescriptionListRoot, {
		...root,
		className: cn(className, classNames?.root),
		children: items.map((item, i) => /* @__PURE__ */ jsxs(DescriptionListItem, {
			wide: item.wide,
			className: classNames?.item,
			children: [/* @__PURE__ */ jsx(DescriptionListTerm, {
				hint: item.hint,
				className: classNames?.term,
				children: item.term
			}), /* @__PURE__ */ jsx(DescriptionListDetails, {
				mono: item.mono,
				copy: item.copy,
				copyLabel: `Copy ${typeof item.term === "string" ? item.term : "value"}`,
				className: classNames?.value,
				children: item.value ?? /* @__PURE__ */ jsx("span", {
					className: "text-muted-foreground",
					children: empty
				})
			})]
		}, item.id ?? (typeof item.term === "string" ? item.term : String(i))))
	});
}
/** A key–value list (`<dl>`) in an inline, stacked or grid layout, with copyable, monospace or hinted rows. Compose your own from `DescriptionList.Root`, `Item`, `Term` and `Details`. */
const DescriptionList = /* @__PURE__ */ Object.assign(DescriptionListPreset, {
	Root: DescriptionListRoot,
	Item: DescriptionListItem,
	Term: DescriptionListTerm,
	Details: DescriptionListDetails
});
//#endregion
export { DESCRIPTION_LAYOUTS, DescriptionList };
