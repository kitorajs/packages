"use client";
import { cn } from "./utils.js";
import { useUIDefaults } from "./defaults.js";
import { IconName } from "./icon-name.js";
import { Toolbar as Toolbar$1, ToolbarButton } from "./toolbar.js";
import { useMergedRefs, usePresence } from "@kitora/primitives/react";
import * as React from "react";
import { X } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/bulk-action-bar.tsx
/** The bar's English strings, the defaults `labels` overrides. */
const BULK_ACTION_BAR_LABELS = {
	toolbar: "Bulk actions",
	selected: (_count, total) => `selected${total ? ` of ${total}` : ""}`,
	announcement: (count, total) => total ? `${count} of ${total} selected` : `${count} selected`,
	cleared: "Selection cleared",
	clear: "Clear selection",
	selectAll: (total) => `Select all ${total}`
};
/** The floating toolbar shown while items are selected: the count, optional "Select all", the caller's actions and a clear button, with the count announced politely. */
function BulkActionBar({ count, onClear, children, className, total, onSelectAll, labels: labelsProp, onKeyDown, ref, ...props }) {
	const defaults = useUIDefaults("bulkActionBar");
	const labels = {
		...BULK_ACTION_BAR_LABELS,
		...defaults.labels,
		...labelsProp
	};
	const open = count > 0;
	const presence = usePresence(open);
	const mergedRef = useMergedRefs(ref, presence.ref);
	const [shownCount, setShownCount] = React.useState(count);
	if (open && count !== shownCount) setShownCount(count);
	if (!presence.mounted) return null;
	const ending = presence.state === "ending";
	const canSelectAll = onSelectAll !== void 0 && total !== void 0 && total > 0 && shownCount < total;
	const handleKeyDown = (event) => {
		onKeyDown?.(event);
		if (event.key !== "Escape" || event.defaultPrevented || !(event.target instanceof Node) || !event.currentTarget.contains(event.target)) return;
		event.preventDefault();
		onClear();
	};
	return /* @__PURE__ */ jsxs(Toolbar$1, {
		ref: mergedRef,
		"aria-label": labels.toolbar,
		...props,
		...presence.props,
		inert: ending || void 0,
		onKeyDown: handleKeyDown,
		className: cn("sticky bottom-4 z-30 mx-auto flex w-fit items-center gap-2 rounded-full border border-border bg-card/90 px-2 py-1.5 shadow-lg backdrop-blur-md", "animate-in fade-in slide-in-from-bottom-2 duration-200 motion-reduce:animate-none", "transition-[opacity,translate] data-ending-style:translate-y-2 data-ending-style:opacity-0 motion-reduce:transition-none", className),
		children: [
			/* @__PURE__ */ jsxs("span", {
				className: "ms-1 inline-flex items-center gap-1.5 px-1 text-[12px]",
				children: [/* @__PURE__ */ jsx("span", {
					className: "grid h-5 min-w-5 place-items-center rounded bg-primary px-1 text-[10px] font-semibold tabular-nums text-primary-foreground",
					children: shownCount
				}), /* @__PURE__ */ jsx("span", {
					className: "text-muted-foreground",
					children: labels.selected(shownCount, total)
				})]
			}),
			/* @__PURE__ */ jsx("span", {
				role: "status",
				"aria-live": "polite",
				"aria-atomic": "true",
				className: "sr-only",
				children: ending ? labels.cleared : labels.announcement(shownCount, total)
			}),
			canSelectAll ? /* @__PURE__ */ jsx(ToolbarButton, {
				variant: "ghost",
				size: "xs",
				onClick: onSelectAll,
				children: labels.selectAll(total)
			}) : null,
			/* @__PURE__ */ jsx("span", { className: "h-4 w-px bg-border" }),
			/* @__PURE__ */ jsx("div", {
				className: "flex items-center gap-1",
				children
			}),
			/* @__PURE__ */ jsx("span", { className: "h-4 w-px bg-border" }),
			/* @__PURE__ */ jsx(IconName, {
				label: labels.clear,
				children: /* @__PURE__ */ jsx(ToolbarButton, {
					variant: "ghost",
					size: "icon-xs",
					onClick: onClear,
					"aria-label": labels.clear,
					children: /* @__PURE__ */ jsx(X, {})
				})
			})
		]
	});
}
//#endregion
export { BULK_ACTION_BAR_LABELS, BulkActionBar };
