import "react";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/actions/row-action-content.tsx
/**
* The row menus' width limit: 24rem, never wider than the screen minus a 0.5rem gutter each side. Wider than a general
* dropdown's 20rem, because row actions often name the record ("Move to the acme widgets archive"). A `max-w-*` in
* `rowMenuClassNames.content` (on the grid, or on `DataGridUIProvider` for every grid inside it) replaces it.
*/
const ROW_MENU_MAX_WIDTH_CLASS = "max-w-[min(24rem,calc(100vw-1rem))]";
/** The context menu popup's width: as wide as its longest item, at least 10rem, at most `ROW_MENU_MAX_WIDTH_CLASS`. */
const ROW_CONTEXT_MENU_WIDTH_CLASS = `w-max min-w-40 ${ROW_MENU_MAX_WIDTH_CLASS}`;
/**
* The row menu classes a grid uses: the provider's (`DataGridUIProvider rowMenuClassNames`, app or region wide), then
* the grid's own prop, part by part, so a grid's `content` replaces the provider's `content` and keeps its `item`.
*/
function mergeRowMenuClassNames(provider, own) {
	if (!provider) return own;
	if (!own) return provider;
	return {
		...provider,
		...own
	};
}
/** Whether an action has a description line to draw. */
function hasActionDescription(action) {
	return action.description != null && action.description !== false;
}
/** Whether any action of a menu has an icon, so the ones without one keep its space. */
function anyActionIcon(actions) {
	return actions.some((action) => action.icon != null);
}
/** The item's classes beyond its menu's own: one line high at least, taller (never overlapping) with a description. */
function rowActionItemClass(described) {
	return described ? "min-h-7 items-start gap-1.5 px-2 py-1 text-xs" : "min-h-7 items-center gap-1.5 px-2 py-0 text-xs";
}
/**
* The inside of one row action's item: icon (or its space), label and description. `description` renders the second line,
* so the dropdown can use its own `DropdownMenuItemDescription` (which names itself in the item's `aria-describedby`).
*/
function RowActionContent({ action, inset, classNames, description }) {
	const Icon = action.icon;
	const described = hasActionDescription(action);
	const iconClass = cn("size-3 shrink-0", described && "mt-0.5", classNames?.icon);
	const label = /* @__PURE__ */ jsx(TruncatedText, {
		measure: "observe",
		"data-slot": "row-action-label",
		className: cn(described ? "block" : "flex-1", classNames?.label),
		children: action.label
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [Icon ? /* @__PURE__ */ jsx(Icon, { className: iconClass }) : inset ? /* @__PURE__ */ jsx("span", {
		"aria-hidden": true,
		"data-slot": "row-action-icon-space",
		className: iconClass
	}) : null, described ? /* @__PURE__ */ jsxs("span", {
		className: "flex min-w-0 flex-1 flex-col",
		children: [label, description(action.description, cn("max-w-64 whitespace-normal text-pretty", classNames?.description))]
	}) : label] });
}
//#endregion
export { ROW_CONTEXT_MENU_WIDTH_CLASS, ROW_MENU_MAX_WIDTH_CLASS, RowActionContent, anyActionIcon, hasActionDescription, mergeRowMenuClassNames, rowActionItemClass };
