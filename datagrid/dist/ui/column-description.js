"use client";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { useTruncated } from "@kitora/primitives/react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@kitora/ui/tooltip";
//#region src/ui/column-description.tsx
/** Whether a description has something to show. */
function hasDescription(description) {
	return description != null && description !== false && description !== "";
}
/** Joins `aria-describedby` ids, dropping empty ones. */
function joinIds(...ids) {
	return ids.filter(Boolean).join(" ") || void 0;
}
/** A DOM id for one column's description, from the grid's own id and the column's place (ids may hold spaces). */
function columnDescriptionId(gridId, key) {
	return `${gridId}-desc-${key.replace(/[^\w-]/g, "_")}`;
}
/**
* The column and group descriptions of a grid that has any, from its visible columns and its header-group cells (a
* group split in two by a pin or a reorder is listed once).
*/
function headerDescriptions(gridId, columns, groupCells = []) {
	const out = [];
	const seen = /* @__PURE__ */ new Set();
	for (const cell of groupCells) {
		const group = cell.group;
		if (!group || seen.has(group.id) || !hasDescription(group.description)) continue;
		seen.add(group.id);
		out.push({
			id: columnDescriptionId(gridId, `group-${group.id}`),
			description: group.description
		});
	}
	for (const col of columns) if (hasDescription(col.meta?.description)) out.push({
		id: columnDescriptionId(gridId, col.id),
		description: col.meta?.description
	});
	return out;
}
/**
* The hidden texts the headers name in `aria-describedby`, in one hidden element beside the table rather than in the
* header cells, so a header's text stays its label alone (what a copy, an export or a drag label reads).
*/
function ColumnDescriptions({ items }) {
	if (items.length === 0) return null;
	return /* @__PURE__ */ jsx("div", {
		hidden: true,
		"data-slot": "column-descriptions",
		children: items.map((item) => /* @__PURE__ */ jsx("span", {
			id: item.id,
			"data-slot": "column-description",
			children: item.description
		}, item.id))
	});
}
/** The classes a focusable label takes when the column does not sort (a tab stop only because it has a description). */
const COLUMN_DESCRIPTION_LABEL_CLASS = "rounded-[2px] outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [text-transform:inherit]";
/**
* The header's label as the tooltip's trigger: `render` is the element that takes focus (the sort button, or a span made
* focusable), the children its content. Without a description it renders `render` with the children as it was.
*/
function ColumnDescriptionTip({ description, descriptionId, render, children, className, cut = false }) {
	const measured = useTruncated({ disabled: !cut || !hasDescription(description) });
	if (!hasDescription(description)) return React.cloneElement(render, void 0, children);
	const element = React.cloneElement(render, { "aria-describedby": joinIds(render.props["aria-describedby"], descriptionId) });
	return /* @__PURE__ */ jsxs(Tooltip, { children: [/* @__PURE__ */ jsx(TooltipTrigger, {
		ref: cut ? measured.ref : void 0,
		render: element,
		"data-truncated": measured.truncated ? "" : void 0,
		children
	}), /* @__PURE__ */ jsxs(TooltipContent, {
		side: "top",
		align: "start",
		"aria-hidden": "true",
		"data-slot": "column-description-tooltip",
		className: cn("max-w-xs whitespace-normal text-pretty", className),
		children: [measured.truncated ? /* @__PURE__ */ jsx("span", {
			"data-slot": "column-description-label",
			className: "block font-medium [overflow-wrap:anywhere]",
			children
		}) : null, description]
	})] });
}
//#endregion
export { COLUMN_DESCRIPTION_LABEL_CLASS, ColumnDescriptionTip, ColumnDescriptions, columnDescriptionId, hasDescription, headerDescriptions, joinIds };
