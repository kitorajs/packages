//#region src/core/address.ts
/**
* The widest sheet the key scheme supports (column XFD, Excel's limit). Keys are
* `row * MAX_COLS + col`, so they stay unique whatever column count a sheet uses and
* never need rewriting when a sheet grows.
*/
const MAX_COLS = 16384;
/** The map key of one cell. */
function cellKey(row, col) {
	return row * MAX_COLS + col;
}
/** The inverse of {@link cellKey}. */
function keyAddr(key) {
	return {
		row: Math.floor(key / MAX_COLS),
		col: key % MAX_COLS
	};
}
/** Column index → letters: 0 → A, 25 → Z, 26 → AA. */
function colName(col) {
	let n = col + 1;
	let out = "";
	while (n > 0) {
		const rem = (n - 1) % 26;
		out = String.fromCharCode(65 + rem) + out;
		n = Math.floor((n - 1) / 26);
	}
	return out;
}
/** Column letters → index (case-insensitive); -1 for anything that is not letters. */
function colIndex(letters) {
	if (!/^[A-Za-z]+$/.test(letters)) return -1;
	let n = 0;
	for (const ch of letters.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
	return n - 1;
}
/** `{row: 0, col: 0}` → `"A1"`. */
function addrName(addr) {
	return `${colName(addr.col)}${addr.row + 1}`;
}
const A1 = /^\$?([A-Za-z]{1,3})\$?(\d{1,7})$/;
/** `"B3"` / `"$B$3"` → `{row: 2, col: 1}`; null when it is not a reference. */
function parseAddr(text) {
	const m = A1.exec(text.trim());
	if (!m) return null;
	const col = colIndex(m[1] ?? "");
	const row = Number(m[2]) - 1;
	if (col < 0 || row < 0) return null;
	return {
		row,
		col
	};
}
/** `"A1:C3"` or a lone `"B2"` → a normalised range; null otherwise. */
function parseRange(text) {
	const [a, b, extra] = text.split(":");
	if (extra !== void 0 || a === void 0) return null;
	const start = parseAddr(a);
	if (!start) return null;
	const end = b === void 0 ? start : parseAddr(b);
	if (!end) return null;
	return rangeOf(start, end);
}
/** The normalised range spanned by two corners. */
function rangeOf(a, b) {
	return {
		r0: Math.min(a.row, b.row),
		c0: Math.min(a.col, b.col),
		r1: Math.max(a.row, b.row),
		c1: Math.max(a.col, b.col)
	};
}
/** `{r0:0,c0:0,r1:2,c1:2}` → `"A1:C3"`; a single cell prints as `"A1"`. */
function rangeName(range) {
	const start = addrName({
		row: range.r0,
		col: range.c0
	});
	if (range.r0 === range.r1 && range.c0 === range.c1) return start;
	return `${start}:${addrName({
		row: range.r1,
		col: range.c1
	})}`;
}
/** Whether the cell at `row`, `col` lies inside `range` (edges included). */
function inRange(range, row, col) {
	return row >= range.r0 && row <= range.r1 && col >= range.c0 && col <= range.c1;
}
/** How many rows `range` spans. */
function rangeRows(range) {
	return range.r1 - range.r0 + 1;
}
/** How many columns `range` spans. */
function rangeCols(range) {
	return range.c1 - range.c0 + 1;
}
/** How many cells `range` covers (rows × columns). */
function rangeSize(range) {
	return rangeRows(range) * rangeCols(range);
}
/**
* Where a pasted block of `blockRows × blockCols` cells lands on the destination range `dest`: it starts at
* `dest`'s top-left cell, is tiled when `dest` is a whole multiple of the block in that direction (one copy
* otherwise, so a single selected cell takes the whole block), and is clipped to a `rows × cols` sheet. The cell
* at (`row`, `col`) in the result takes the block's cell `[(row - r0) % blockRows][(col - c0) % blockCols]`.
* Null for an empty block. The rule Excel and Sheets follow, shared by the spreadsheet store and the datagrid.
*/
function pasteTarget(dest, blockRows, blockCols, rows, cols) {
	if (blockRows <= 0 || blockCols <= 0) return null;
	const tileRows = rangeRows(dest) % blockRows === 0 ? rangeRows(dest) / blockRows : 1;
	const tileCols = rangeCols(dest) % blockCols === 0 ? rangeCols(dest) / blockCols : 1;
	return {
		r0: dest.r0,
		c0: dest.c0,
		r1: Math.min(rows - 1, dest.r0 + blockRows * tileRows - 1),
		c1: Math.min(cols - 1, dest.c0 + blockCols * tileCols - 1)
	};
}
/** Clamp a position into a `rows × cols` sheet. */
function clampAddr(addr, rows, cols) {
	return {
		row: Math.max(0, Math.min(rows - 1, addr.row)),
		col: Math.max(0, Math.min(cols - 1, addr.col))
	};
}
//#endregion
export { MAX_COLS, addrName, cellKey, clampAddr, colIndex, colName, inRange, keyAddr, parseAddr, parseRange, pasteTarget, rangeCols, rangeName, rangeOf, rangeRows, rangeSize };
