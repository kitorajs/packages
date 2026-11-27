import { readOwnField } from "./editable-cell.js";
import { pasteTarget, rangeSize } from "@kitora/spreadsheet/core";
//#region src/ui/cell-clipboard.ts
/**
* The text one cell copies as: `meta.copyValue(row)`; else, for an editable column, `meta.edit.read(row)` (or
* the row's own `[col.id]` field when the column has no `read`); else the row's own `[col.id]` field; else
* `meta.searchValue(row)`; else empty. A cell hidden by `meta.canRead(row) === false` copies as empty.
*/
function cellCopyText(row, col) {
	const meta = col.meta;
	if (meta?.canRead && !meta.canRead(row)) return "";
	if (meta?.copyValue) return meta.copyValue(row);
	if (meta?.edit) {
		const value = meta.edit.read ? meta.edit.read(row) : readOwnField(row, col.id);
		return value == null ? "" : String(value);
	}
	const own = readOwnField(row, col.id);
	if (own !== void 0) return own == null ? "" : String(own);
	return meta?.searchValue ? meta.searchValue(row) : "";
}
/** The header label a copy with headers writes: `meta.label`, else a string header, else the column id. */
function columnLabel(col) {
	return col.meta?.label ?? (typeof col.header === "string" ? col.header : col.id);
}
/** Which cells a copy takes and their texts; null when there is nothing to copy. */
function copyBlock({ rows, columns, range, selectedIds, focus, headers, source }) {
	const pick = (rowSlice, cols, from) => ({
		source: from,
		lines: [...headers ? [cols.map(columnLabel)] : [], ...rowSlice.map(({ row }) => cols.map((col) => cellCopyText(row, col)))],
		rows: rowSlice.length,
		cols: cols.length
	});
	const fromRange = (r) => pick(rows.slice(r.r0, r.r1 + 1), columns.slice(r.c0, r.c1 + 1), "range");
	const selected = new Set(selectedIds);
	const selectedRows = rows.filter((r) => selected.has(r.id));
	const fromRows = () => selectedRows.length > 0 ? pick(selectedRows, columns, "rows") : null;
	const fromCell = () => {
		const cell = focus ?? (range ? {
			row: range.r0,
			col: range.c0
		} : null);
		const row = cell ? rows[cell.row] : void 0;
		const col = cell ? columns[cell.col] : void 0;
		return row && col ? pick([row], [col], "cell") : null;
	};
	if (source === "range") return range ? fromRange(range) : fromCell();
	if (source === "rows") return fromRows();
	if (source === "cell") return fromCell();
	if (range && rangeSize(range) > 1) return fromRange(range);
	return fromRows() ?? fromCell();
}
/** A copy result as clipboard text through the codec (the spreadsheet kit's TSV by default). */
function encodeCopy(result, codec) {
	return codec.encode(result.lines);
}
/** "Copied 3 rows by 2 columns" (or "Copied 1 cell"). */
function describeCopy(result) {
	if (result.rows === 1 && result.cols === 1) return "Copied 1 cell";
	return `Copied ${result.rows} ${result.rows === 1 ? "row" : "rows"} by ${result.cols} ${result.cols === 1 ? "column" : "columns"}`;
}
/** Why a pasted cell was not written: no `meta.edit` on its column, `canEdit` / `canRead` false for its row, or a value its editor does not accept. */
const PASTE_SKIP_REASONS = [
	"not-editable",
	"read-only",
	"invalid"
];
/**
* One pasted text as the column's editor value, coerced as the editor would: `text` as is; `number` through
* the number editor's parsing (`Number`, empty to `null`, anything that is not a finite number refused);
* `select` matched to an option's `value`, then to its `label` ignoring case, else refused.
*/
function coercePasted(text, edit) {
	switch (edit.type) {
		case "number": {
			const trimmed = text.trim();
			if (trimmed === "") return {
				ok: true,
				value: null
			};
			const n = Number(trimmed);
			return Number.isFinite(n) ? {
				ok: true,
				value: n
			} : { ok: false };
		}
		case "select": {
			const byValue = edit.options.find((o) => o.value === text);
			if (byValue) return {
				ok: true,
				value: byValue.value
			};
			const lower = text.trim().toLowerCase();
			const byLabel = edit.options.find((o) => o.label.toLowerCase() === lower);
			return byLabel ? {
				ok: true,
				value: byLabel.value
			} : { ok: false };
		}
		default: return {
			ok: true,
			value: text
		};
	}
}
/**
* Plans a paste without writing anything: the block decoded by the codec lands from `dest`'s top-left cell,
* tiled when `dest` is a whole multiple of it and clipped at the last visible row and column (the spreadsheet
* kit's `pasteTarget`; no new rows). A cell is written only when its column has `meta.edit`, its row passes
* `meta.canEdit` (and `meta.canRead`), and its text coerces; each row's cells become one patch, the merge of
* the columns' `meta.edit.patch(value)`. Null for an empty clipboard.
*/
function planPaste({ text, codec, rows, columns, dest }) {
	if (text === "") return null;
	const block = codec.decode(text);
	const h = block.length;
	const w = Math.max(0, ...block.map((line) => line.length));
	const target = pasteTarget(dest, h, w, rows.length, columns.length);
	if (!target) return null;
	const writes = [];
	const skipped = [];
	let applied = 0;
	for (let r = target.r0; r <= target.r1; r++) {
		const entry = rows[r];
		if (!entry) continue;
		const patches = [];
		const columnIds = [];
		for (let c = target.c0; c <= target.c1; c++) {
			const col = columns[c];
			if (!col) continue;
			const skip = (reason) => skipped.push({
				rowId: entry.id,
				columnId: col.id,
				reason
			});
			const edit = col.meta?.edit;
			if (!edit) {
				skip("not-editable");
				continue;
			}
			if (col.meta?.canEdit && !col.meta.canEdit(entry.row) || col.meta?.canRead && !col.meta.canRead(entry.row)) {
				skip("read-only");
				continue;
			}
			const coerced = coercePasted(block[(r - target.r0) % h]?.[(c - target.c0) % w] ?? "", edit);
			if (!coerced.ok) {
				skip("invalid");
				continue;
			}
			patches.push(edit.patch(coerced.value));
			columnIds.push(col.id);
			applied++;
		}
		if (patches.length > 0) writes.push({
			rowId: entry.id,
			row: entry.row,
			patch: patches.reduce((acc, part) => ({
				...acc,
				...part
			}), {}),
			columnIds
		});
	}
	return {
		target,
		writes,
		result: {
			applied,
			skipped
		}
	};
}
/** "Pasted 12 cells, skipped 2" (or "Pasted 1 cell"). */
function describePaste(result) {
	const cells = `${result.applied} ${result.applied === 1 ? "cell" : "cells"}`;
	return result.skipped.length > 0 ? `Pasted ${cells}, skipped ${result.skipped.length}` : `Pasted ${cells}`;
}
//#endregion
export { PASTE_SKIP_REASONS, cellCopyText, coercePasted, columnLabel, copyBlock, describeCopy, describePaste, encodeCopy, planPaste };
