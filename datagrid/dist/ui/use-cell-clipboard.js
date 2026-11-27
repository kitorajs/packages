"use client";
import { useDataGridUI } from "../ui-provider.js";
import { useDataGrid } from "../provider.js";
import { copyBlock, describeCopy, describePaste, encodeCopy, planPaste } from "./cell-clipboard.js";
import { tsvCodec } from "@kitora/spreadsheet/core";
import * as React from "react";
import { useAnnounce } from "@kitora/keyboard";
import { ClipboardPaste, Copy, Heading, Rows3 } from "lucide-react";
import { bindClipboard } from "@kitora/spreadsheet/dom";
//#region src/ui/use-cell-clipboard.ts
/**
* `useDataGridCellClipboard` — copy and paste for a grid with `cellSelection`, on the spreadsheet kit's
* clipboard binding (`bindClipboard`, routing the document's copy / cut / paste events while a cell of this
* grid has focus) and codec (`tsvCodec` by default). What is copied and written is planned by the pure
* functions in `cell-clipboard.ts`, from the provider's rows, never the DOM, so a virtual grid copies and
* pastes rows outside its window too.
*
* Copy (Mod+C, or the context menu's "Copy cells", "Copy rows", "Copy with headers"): the range when it spans
* more than one cell, else the selected rows, else the focused cell. A cut copies and leaves the cells as they
* are (cut is not part of this kit yet).
*
* Paste (Mod+V, or the context menu's "Paste", which reads `navigator.clipboard.readText()`): the block lands
* from the range's top-left cell (the focused cell without a range), tiled and clipped by the spreadsheet
* kit's rule; only editable cells whose row passes `canEdit` are written, one merged patch per row through the
* provider's optimistic `updateRow`; the result goes to `onPaste`, and the grid says "Pasted 12 cells, skipped
* 2". Without `updateRow` a paste does nothing and the event is left to the browser.
*/
/** Copy and paste for a grid with `cellSelection`: copies the range, selected rows or focused cell, and pastes into editable cells through `updateRow`. */
function useDataGridCellClipboard({ enabled, rows, columns, range, focus, tableRef, copyHeaders = false, codec = tsvCodec, onPaste, writePaste, onPasted }) {
	const { mutators } = useDataGrid();
	const { selectedIds } = useDataGridUI();
	const announce = useAnnounce();
	const focusIndex = React.useMemo(() => {
		if (!focus) return null;
		const row = rows.findIndex((r) => r.id === focus.rowId);
		const col = columns.findIndex((c) => c.id === focus.columnId);
		return row < 0 || col < 0 ? null : {
			row,
			col
		};
	}, [
		focus,
		rows,
		columns
	]);
	const copyText = (headers, source) => {
		const result = copyBlock({
			rows,
			columns,
			range,
			selectedIds,
			focus: focusIndex,
			headers,
			...source ? { source } : {}
		});
		if (!result) return null;
		announce(describeCopy(result));
		return encodeCopy(result, codec);
	};
	/** Plans and writes a paste; false when nothing was taken (no `updateRow`, nowhere to land, an empty clipboard). */
	const paste = (text) => {
		if (!mutators.updateRow) return false;
		const dest = range ?? (focusIndex ? {
			r0: focusIndex.row,
			c0: focusIndex.col,
			r1: focusIndex.row,
			c1: focusIndex.col
		} : null);
		if (!dest) return false;
		const plan = planPaste({
			text,
			codec,
			rows,
			columns,
			dest
		});
		if (!plan) return false;
		const update = mutators.updateRow;
		(writePaste ?? ((p) => Promise.all(p.writes.map((w) => update(w.rowId, w.patch))).then(() => void 0)))(plan).catch(() => void 0);
		onPasted?.(plan.target);
		announce(describePaste(plan.result));
		onPaste?.(plan.result);
		return true;
	};
	const latest = React.useRef({
		copyText,
		paste,
		copyHeaders
	});
	latest.current = {
		copyText,
		paste,
		copyHeaders
	};
	React.useEffect(() => {
		if (!enabled || typeof document === "undefined") return void 0;
		const owns = () => {
			const active = document.activeElement;
			return !!active && !!tableRef.current?.contains(active) && !active.matches("input, textarea, select, [contenteditable=\"true\"]");
		};
		return bindClipboard(document, {
			copy: () => latest.current.copyText(latest.current.copyHeaders),
			paste: (text) => latest.current.paste(text)
		}, owns);
	}, [enabled, tableRef]);
	const writeClipboard = (text) => {
		if (text === null || typeof navigator === "undefined" || !navigator.clipboard) return;
		navigator.clipboard.writeText(text).catch(() => announce("Copy failed: the browser refused the clipboard"));
	};
	const readClipboard = () => {
		if (typeof navigator === "undefined" || !navigator.clipboard?.readText) {
			announce("Paste failed: this browser does not let the page read the clipboard");
			return;
		}
		navigator.clipboard.readText().then((text) => {
			if (!latest.current.paste(text)) announce("Nothing to paste");
		}, () => announce("Paste failed: the browser refused to read the clipboard"));
	};
	return { menuActions: !enabled ? [] : [
		{
			label: "Copy cells",
			icon: Copy,
			onAction: () => writeClipboard(copyText(copyHeaders, "range"))
		},
		{
			label: "Copy rows",
			icon: Rows3,
			onAction: () => writeClipboard(copyText(copyHeaders, "rows")),
			disabled: selectedIds.length === 0
		},
		{
			label: "Copy with headers",
			icon: Heading,
			onAction: () => writeClipboard(copyText(true))
		},
		...mutators.updateRow ? [{
			label: "Paste",
			icon: ClipboardPaste,
			onAction: readClipboard
		}] : []
	] };
}
//#endregion
export { useDataGridCellClipboard };
