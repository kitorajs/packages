"use client";
import { cn } from "./utils.js";
import { Button } from "./button.js";
import { useUIDefaults, withDefaults } from "./defaults.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu.js";
import { useMergedRefs } from "@kitora/primitives/react";
import * as React from "react";
import { Filter, Plus, X } from "lucide-react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/filter-bar.tsx
/** The bar's English strings, the defaults `labels` overrides. */
const FILTER_BAR_LABELS = {
	group: "Filters",
	add: "Filter",
	clearAll: "Clear all",
	remove: (chip) => `Remove ${chip.label} filter`,
	count: (count) => count === 0 ? "No filters applied" : count === 1 ? "1 filter applied" : `${count} filters applied`
};
const REMOVE_CLASS = "ms-0.5 size-4 rounded text-muted-foreground after:absolute after:-inset-1 hover:bg-muted hover:text-foreground";
const CLEAR_CLASS = "relative rounded-sm text-[12px] text-muted-foreground transition-colors outline-none after:absolute after:inset-x-0 after:-inset-y-1 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";
/** The row of applied filter chips above a list, with keyboard removal, an add menu, Clear all, a trailing slot and a polite count announcement. */
function FilterBar(inProps) {
	const d = useUIDefaults("filterBar");
	const { filters, onRemove, onClear, available, onAdd, onEdit, renderChip, className, trailing, labels: labelsProp, onKeyDown, ref, ...props } = withDefaults(d, inProps);
	const labels = {
		...FILTER_BAR_LABELS,
		...labelsProp
	};
	const rootRef = React.useRef(null);
	const mergedRef = useMergedRefs(ref, rootRef);
	const pendingFocus = React.useRef(null);
	React.useLayoutEffect(() => {
		const index = pendingFocus.current;
		const root = rootRef.current;
		if (index === null || root === null) return;
		pendingFocus.current = null;
		const chips = root.querySelectorAll("[data-slot=\"filter-chip\"]");
		(chips[Math.min(index, chips.length - 1)]?.querySelector("button, [tabindex]:not([tabindex=\"-1\"]), a[href]") ?? root).focus();
	}, [filters]);
	const removeAt = (chip, index) => {
		pendingFocus.current = index;
		onRemove(chip.id);
	};
	const clearAll = () => {
		pendingFocus.current = 0;
		onClear?.();
	};
	const onGroupKeyDown = (event) => {
		onKeyDown?.(event);
		if (event.key !== "Delete" && event.key !== "Backspace" || event.defaultPrevented) return;
		const target = event.target;
		if (!(target instanceof HTMLElement)) return;
		if (target.isContentEditable || target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
		const index = Number(target.closest("[data-slot=\"filter-chip\"]")?.dataset.index);
		const chip = filters[index];
		if (chip === void 0) return;
		event.preventDefault();
		removeAt(chip, index);
	};
	return /* @__PURE__ */ jsxs("div", {
		ref: mergedRef,
		"data-slot": "filter-bar",
		role: "group",
		"aria-label": labels.group,
		tabIndex: -1,
		className: cn("flex flex-wrap items-center gap-1.5 outline-none", className),
		...props,
		onKeyDown: onGroupKeyDown,
		children: [
			available && onAdd ? /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
				asChild: true,
				children: /* @__PURE__ */ jsxs(Button, {
					variant: "outline",
					size: "sm",
					children: [/* @__PURE__ */ jsx(Filter, {}), labels.add]
				})
			}), /* @__PURE__ */ jsx(DropdownMenuContent, {
				align: "start",
				children: available.map((a) => /* @__PURE__ */ jsxs(DropdownMenuItem, {
					onClick: () => onAdd(a.id),
					children: [/* @__PURE__ */ jsx(Plus, {}), a.label]
				}, a.id))
			})] }) : null,
			filters.map((f, index) => {
				const remove = () => removeAt(f, index);
				const edit = onEdit ? () => onEdit(f.id) : void 0;
				const removeLabel = labels.remove(f);
				if (renderChip) return /* @__PURE__ */ jsx("span", {
					"data-slot": "filter-chip",
					"data-index": index,
					className: "contents",
					children: renderChip(f, {
						remove,
						edit,
						removeLabel,
						index
					})
				}, f.id);
				const text = /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("span", {
					className: "text-muted-foreground",
					children: [f.label, ":"]
				}), /* @__PURE__ */ jsx("span", {
					className: "font-medium text-foreground",
					children: f.value
				})] });
				return /* @__PURE__ */ jsxs("span", {
					"data-slot": "filter-chip",
					"data-index": index,
					className: "inline-flex items-center gap-1.5 rounded-[var(--dk-chip-radius,var(--radius))] border border-border bg-card py-0.5 ps-2 pe-0.5 text-[12px]",
					children: [edit ? /* @__PURE__ */ jsx("button", {
						type: "button",
						"data-slot": "filter-chip-edit",
						onClick: edit,
						className: "inline-flex items-center gap-1.5 rounded-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring",
						children: text
					}) : text, /* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "ghost",
						size: "icon-xs",
						onClick: remove,
						"aria-label": removeLabel,
						className: REMOVE_CLASS,
						children: /* @__PURE__ */ jsx(X, { className: "size-2.5" })
					})]
				}, f.id);
			}),
			filters.length > 0 && onClear ? /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: clearAll,
				className: CLEAR_CLASS,
				children: labels.clearAll
			}) : null,
			trailing ? /* @__PURE__ */ jsx("div", {
				className: "ms-auto",
				children: trailing
			}) : null,
			/* @__PURE__ */ jsx("span", {
				role: "status",
				"aria-live": "polite",
				"aria-atomic": "true",
				className: "sr-only",
				children: labels.count(filters.length)
			})
		]
	});
}
//#endregion
export { FILTER_BAR_LABELS, FilterBar };
