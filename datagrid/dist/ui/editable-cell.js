"use client";
import { historyLabel } from "../state/edit-history.js";
import { useDataGrid } from "../provider.js";
import { joinIds } from "./column-description.js";
import { useEditHintDisplayProps, useEditHintId } from "./edit-hint.js";
import * as React from "react";
import { Input } from "@kitora/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@kitora/ui/select";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/editable-cell.tsx
/**
* Default `meta.edit.read`: the row's own `[key]` property as an editor value.
* Strings and numbers pass through, `null` / `undefined` stay empty, anything
* else is stringified; a non-object row or a missing key reads as empty.
*/
function readOwnField(row, key) {
	if (typeof row !== "object" || row === null || !Object.hasOwn(row, key)) return void 0;
	const value = Reflect.get(row, key);
	if (typeof value === "string" || typeof value === "number") return value;
	return value == null ? null : String(value);
}
/**
* Whether a cell of `col` in `row` can be edited: the column has `meta.edit`, the adapter can `updateRow`, and
* `meta.canRead` / `meta.canEdit` allow it for the row. What `EditableCell` draws an editor for, and what a grid with
* `cellSelection` names the edit hint on.
*/
function canEditCell(row, col, canUpdate) {
	if (!col.meta?.edit || !canUpdate) return false;
	if (col.meta.canRead && !col.meta.canRead(row)) return false;
	return col.meta.canEdit ? col.meta.canEdit(row) : true;
}
/**
* `meta.align` as classes for the cell's own controls. The `<td>` already sets
* `text-*`, but the display button is an `inline-flex` (its content packs to the
* start whatever the text alignment) and the editor input carries its own
* `text-align`, so both need the column's alignment stated again, or a
* right-aligned number column jumps left when it is hovered or edited.
*/
const ALIGN_CLASSES = {
	left: {
		box: "justify-[left]",
		text: "text-left"
	},
	center: {
		box: "justify-center",
		text: "text-center"
	},
	right: {
		box: "justify-[right]",
		text: "text-right"
	},
	start: {
		box: "justify-start",
		text: "text-start"
	},
	end: {
		box: "justify-end",
		text: "text-end"
	}
};
/**
* Wraps a cell in a click-to-edit control when `col.meta.edit` is set.
* Enter commits via `mutators.updateRow`. Esc cancels. Blur commits.
*/
function EditableCell({ row, rowIndex, rowId, col, editing: editingProp, onEditingChange, tabIndex, "aria-describedby": describedBy }) {
	const editConfig = col.meta?.edit;
	const { mutators, history } = useDataGrid();
	const hintId = useEditHintId();
	const hintDisplay = useEditHintDisplayProps();
	const [ownEditing, setOwnEditing] = React.useState(false);
	const [typed, setTyped] = React.useState(null);
	const [saving, setSaving] = React.useState(false);
	const editing = editingProp ?? ownEditing;
	const setEditing = (next) => {
		setOwnEditing(next);
		if (!next) setTyped(null);
		onEditingChange?.(next);
	};
	if (col.meta?.canRead && !col.meta.canRead(row)) return /* @__PURE__ */ jsx("span", {
		className: "text-muted-foreground/40",
		children: "—"
	});
	if (!(!!editConfig && !!mutators.updateRow && (col.meta?.canEdit ? col.meta.canEdit(row) : true))) return /* @__PURE__ */ jsx(Fragment, { children: col.cell(row, rowIndex) });
	const align = ALIGN_CLASSES[col.meta?.align ?? "start"];
	const read = editConfig.read ?? ((r) => readOwnField(r, col.id));
	const current = read(row);
	const draft = typed ?? (current == null ? "" : String(current));
	const setDraft = (next) => setTyped(next);
	const enter = (e) => {
		if (saving) return;
		e.stopPropagation();
		setTyped(null);
		setEditing(true);
	};
	const onDisplayKey = (e) => {
		if (tabIndex === -1 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
		if (e.key !== "Enter" && e.key !== "F2") return;
		e.preventDefault();
		enter(e);
	};
	const commit = async (value = draft) => {
		const original = read(row);
		const next = editConfig.type === "number" ? value === "" ? null : Number(value) : value;
		if (String(next) === String(original)) {
			setEditing(false);
			return;
		}
		setSaving(true);
		try {
			const after = editConfig.patch(next);
			await mutators.updateRow(rowId, after);
			history?.track(historyLabel.edit(col.meta?.label ?? (typeof col.header === "string" ? col.header : col.id)), [{
				rowId,
				before: editConfig.patch(original ?? null),
				after
			}]);
		} finally {
			setSaving(false);
			setEditing(false);
		}
	};
	const cancel = () => setEditing(false);
	if (!editing) return /* @__PURE__ */ jsx("button", {
		type: "button",
		onDoubleClick: enter,
		onClick: (e) => e.stopPropagation(),
		onKeyDown: onDisplayKey,
		tabIndex,
		"aria-describedby": joinIds(describedBy, tabIndex === -1 ? void 0 : hintId ?? void 0),
		"data-dg-edit-display": "",
		...hintDisplay,
		className: cn("group/edit relative -mx-1 inline-flex w-full items-center rounded px-1 py-0.5 [text-transform:inherit]", align.box, align.text, "hover:ring-1 hover:ring-border-strong", saving && "opacity-60"),
		children: col.cell(row, rowIndex)
	});
	if (editConfig.type === "select") {
		const options = editConfig.options;
		const keep = (e) => e.stopPropagation();
		return /* @__PURE__ */ jsxs(Select, {
			items: options,
			defaultOpen: true,
			value: draft,
			onValueChange: (next) => {
				if (next === null) return;
				setDraft(next);
				commit(next);
			},
			onOpenChange: (open) => {
				if (!open) cancel();
			},
			children: [/* @__PURE__ */ jsx(SelectTrigger, {
				autoFocus: true,
				size: "sm",
				onClick: keep,
				className: cn("w-full text-[12.5px]", align.text),
				children: /* @__PURE__ */ jsx(SelectValue, {})
			}), /* @__PURE__ */ jsx(SelectContent, {
				alignItemWithTrigger: false,
				onClick: keep,
				onContextMenu: keep,
				className: "text-[12.5px]",
				children: options.map((o) => /* @__PURE__ */ jsx(SelectItem, {
					value: o.value,
					children: o.label
				}, o.value))
			})]
		});
	}
	return /* @__PURE__ */ jsx(Input, {
		autoFocus: true,
		value: draft,
		type: editConfig.type === "number" ? "number" : "text",
		placeholder: editConfig.placeholder,
		onChange: (e) => setDraft(e.target.value),
		onBlur: () => void commit(),
		onKeyDown: (e) => {
			if (e.key === "Enter") {
				e.preventDefault();
				commit();
			} else if (e.key === "Escape") {
				e.preventDefault();
				cancel();
			}
		},
		onClick: (e) => e.stopPropagation(),
		className: cn("h-7 px-2 text-[12.5px]", align.text),
		...editConfig.type === "number" ? {
			min: editConfig.min,
			max: editConfig.max,
			step: editConfig.step
		} : {}
	});
}
//#endregion
export { EditableCell, canEditCell, readOwnField };
