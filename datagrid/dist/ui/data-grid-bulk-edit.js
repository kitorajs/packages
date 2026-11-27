"use client";
import { editValueOf, historyLabel } from "../state/edit-history.js";
import { useDataGridUI } from "../ui-provider.js";
import { useDataGrid } from "../provider.js";
import * as React from "react";
import { Input } from "@kitora/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@kitora/ui/select";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Button } from "@kitora/ui/button";
import { AUTOFOCUS_ATTRIBUTE, EnsureOverlayUi, OverlayBody, OverlayFooter, OverlayHeader, PresetOverlay, SpinnerIcon, createOverlayHandle, errorMessage, findMenuTrigger, useOverlay } from "@kitora/overlay";
//#region src/ui/data-grid-bulk-edit.tsx
/**
* <DataGridBulkEditPopover> — opens when `useDataGridUI().bulkEditColumnId`
* is set. Reuses the column's `meta.edit` config + dispatches
* `mutators.bulkUpdate(selectedIds, patch(value))`.
*
* Trigger lives in the column header menu (added when adapter has
* `bulkUpdate` AND there's >0 selection AND col has `meta.edit`).
*
* Drawn by the overlay kit's modal (like `SaveViewDialog`): the body mounts per
* open, so the draft starts empty every time; `bulkUpdate` runs busy (no close
* while it is in flight) and a throw stays in the dialog as an inline error.
*/
/** Shown when `bulkUpdate` threw something that is not an `Error`. */
const BULK_EDIT_FAILED = "Could not update the selected rows. Try again.";
/**
* The "Edit selected" dialog: sets one column to one value on every selected row through `bulkUpdate`, as one undo step. Opened from the column header menu.
*/
function DataGridBulkEditPopover({ columns }) {
	const { mutators, rows, getRowId, history } = useDataGrid();
	const { bulkEditColumnId, setBulkEditColumnId, selectedIds } = useDataGridUI();
	const [handle] = React.useState(() => createOverlayHandle());
	const bulkUpdate = mutators.bulkUpdate;
	const editable = (id) => {
		const col = columns.find((c) => c.id === id);
		return col?.meta?.edit ? {
			col,
			editConfig: col.meta.edit
		} : null;
	};
	const openable = !!bulkUpdate && editable(bulkEditColumnId) !== null;
	React.useEffect(() => {
		if (openable && bulkEditColumnId) {
			const active = document.activeElement;
			const opener = active instanceof HTMLElement && active !== document.body ? findMenuTrigger(active) ?? active : null;
			handle.open(bulkEditColumnId, opener);
		} else handle.close();
	}, [
		openable,
		bulkEditColumnId,
		handle
	]);
	if (!bulkUpdate) return null;
	const renderBody = (columnId) => {
		const found = editable(columnId);
		if (!found) return null;
		const { col, editConfig } = found;
		const label = col.meta?.label ?? (typeof col.header === "string" ? col.header : col.id);
		const apply = async (draft) => {
			const next = editConfig.type === "number" ? draft === "" ? null : Number(draft) : draft;
			const after = editConfig.patch(next);
			const befores = rows.filter((r) => selectedIds.includes(getRowId(r))).map((r) => ({
				rowId: getRowId(r),
				before: editConfig.patch(editValueOf(r, col)),
				after
			}));
			await bulkUpdate(selectedIds, after);
			history?.track(historyLabel.bulkEdit(label, selectedIds.length), befores);
		};
		return /* @__PURE__ */ jsx(BulkEditBody, {
			label,
			count: selectedIds.length,
			editConfig,
			onApply: apply
		});
	};
	return /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(PresetOverlay, {
		kind: "dialog",
		surface: "center",
		presentation: { size: "sm" },
		handle,
		onOpenChange: (next) => {
			if (!next) setBulkEditColumnId(null);
		},
		content: renderBody
	}) });
}
function BulkEditBody({ label, count, editConfig, onApply }) {
	const ctl = useOverlay();
	const [draft, setDraft] = React.useState("");
	const [failed, setFailed] = React.useState(false);
	const errorId = React.useId();
	const fieldLabel = `New ${label}`;
	const submit = () => {
		if (draft === "" || ctl.busy) return;
		setFailed(false);
		ctl.run(() => onApply(draft)).then(() => ctl.resolve(), () => setFailed(true));
	};
	const showError = failed && !ctl.busy;
	const autoFocus = { [AUTOFOCUS_ATTRIBUTE]: "" };
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(OverlayHeader, {
			title: `Bulk edit ${label}`,
			description: /* @__PURE__ */ jsxs(Fragment, { children: [
				"Apply a new value to ",
				count,
				" ",
				count === 1 ? "row" : "rows",
				" via",
				" ",
				/* @__PURE__ */ jsx("code", {
					className: "rounded bg-muted px-1 py-0.5 font-mono text-[11px]",
					children: "mutators.bulkUpdate"
				}),
				"."
			] })
		}),
		/* @__PURE__ */ jsxs(OverlayBody, {
			className: "flex flex-col gap-2",
			children: [editConfig.type === "select" ? /* @__PURE__ */ jsxs(Select, {
				items: editConfig.options,
				value: draft === "" ? null : draft,
				onValueChange: (next) => setDraft(next ?? ""),
				disabled: ctl.busy,
				children: [/* @__PURE__ */ jsx(SelectTrigger, {
					...autoFocus,
					size: "sm",
					"aria-label": fieldLabel,
					"aria-describedby": showError ? errorId : void 0,
					className: "w-full text-xs",
					children: /* @__PURE__ */ jsx(SelectValue, { placeholder: "Choose…" })
				}), /* @__PURE__ */ jsx(SelectContent, {
					alignItemWithTrigger: false,
					className: "text-xs",
					children: editConfig.options.map((o) => /* @__PURE__ */ jsx(SelectItem, {
						value: o.value,
						children: o.label
					}, o.value))
				})]
			}) : /* @__PURE__ */ jsx(Input, {
				...autoFocus,
				value: draft,
				type: editConfig.type === "number" ? "number" : "text",
				placeholder: editConfig.placeholder,
				"aria-label": fieldLabel,
				"aria-describedby": showError ? errorId : void 0,
				disabled: ctl.busy,
				className: "h-7",
				onChange: (e) => setDraft(e.target.value),
				onKeyDown: (e) => {
					if (e.key === "Enter") {
						e.preventDefault();
						submit();
					}
				},
				...editConfig.type === "number" ? {
					min: editConfig.min,
					max: editConfig.max,
					step: editConfig.step
				} : {}
			}), showError ? /* @__PURE__ */ jsx("p", {
				id: errorId,
				role: "alert",
				className: "rounded-md bg-destructive/10 px-2 py-1.5 text-xs text-destructive",
				children: errorMessage(ctl.error, BULK_EDIT_FAILED)
			}) : null]
		}),
		/* @__PURE__ */ jsxs(OverlayFooter, { children: [/* @__PURE__ */ jsx(Button, {
			size: "sm",
			variant: "outline",
			onClick: () => void ctl.close("close-button"),
			disabled: ctl.busy,
			children: "Cancel"
		}), /* @__PURE__ */ jsxs(Button, {
			size: "sm",
			onClick: submit,
			disabled: ctl.busy || draft === "",
			children: [ctl.busy ? /* @__PURE__ */ jsx(SpinnerIcon, {}) : null, ctl.busy ? "Applying…" : `Apply to ${count}`]
		})] })
	] });
}
//#endregion
export { DataGridBulkEditPopover };
