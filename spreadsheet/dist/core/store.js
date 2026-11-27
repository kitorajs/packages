import { addrName, cellKey, clampAddr, inRange, keyAddr, parseAddr, parseRange, pasteTarget, rangeCols, rangeOf, rangeRows } from "./address.js";
import { DEFAULT_DECIMALS, compactFormat, defaultAlign, defaultValueFormatter, isError } from "./values.js";
import { isFormula, shiftFormula } from "./formula.js";
import { SheetEngine } from "./engine.js";
import { tsvCodec } from "./tsv.js";
import { fillLane } from "./fill.js";
import { sortOrder } from "./sort.js";
//#region src/core/store.ts
/** `enter`: typing replaced the cell and arrows commit and move. `edit` (F2, double-click): arrows move the caret. */
const EDIT_MODES = ["enter", "edit"];
/** Where the edit is typed: in the cell or in the formula bar. */
const EDIT_ORIGINS = ["cell", "bar"];
/** Directions a commit or a keyboard move goes. */
const MOVE_DIRECTIONS = [
	"down",
	"up",
	"right",
	"left"
];
const DELTA = {
	down: [1, 0],
	up: [-1, 0],
	right: [0, 1],
	left: [0, -1]
};
/** Defaults a sheet starts with when the host passes nothing. */
const SHEET_DEFAULTS = {
	rows: 1e3,
	cols: 26,
	rowHeight: 24,
	colWidth: 100,
	minColWidth: 28,
	maxColWidth: 800
};
/** How many steps undo remembers; older steps fall off. */
const HISTORY_LIMIT = 200;
/** What started a data change: a user action, history, or a host `load`. */
const CHANGE_SOURCES = [
	"edit",
	"undo",
	"redo",
	"load"
];
/** A boolean format flag the toolbar toggles. */
const FORMAT_FLAGS = ["bold", "italic"];
/** The range a fill drag covers, or null while the pointer is still inside the source. */
function fillTarget(source, hover) {
	const dRow = hover.row > source.r1 ? hover.row - source.r1 : hover.row < source.r0 ? hover.row - source.r0 : 0;
	const dCol = hover.col > source.c1 ? hover.col - source.c1 : hover.col < source.c0 ? hover.col - source.c0 : 0;
	if (dRow === 0 && dCol === 0) return null;
	if (Math.abs(dRow) >= Math.abs(dCol)) return dRow > 0 ? {
		direction: "down",
		range: {
			...source,
			r1: hover.row
		}
	} : {
		direction: "up",
		range: {
			...source,
			r0: hover.row
		}
	};
	return dCol > 0 ? {
		direction: "right",
		range: {
			...source,
			c1: hover.col
		}
	} : {
		direction: "left",
		range: {
			...source,
			c0: hover.col
		}
	};
}
function singleSelection(addr) {
	return {
		ranges: [rangeOf(addr, addr)],
		active: addr,
		focus: addr
	};
}
function cellWrites(cells) {
	const writes = [];
	for (const [name, v] of Object.entries(cells ?? {})) {
		const addr = parseAddr(name);
		if (addr) writes.push({
			...addr,
			cell: typeof v === "string" ? { input: v } : v
		});
	}
	return writes;
}
/**
* A sheet's state machine: cells and values (through its `SheetEngine`), selection, the edit in progress, column
* widths, frozen panes, clipboard and undo/redo. Every user action is a method; React reads it through
* `subscribe` / `getState`.
*/
var SpreadsheetStore = class {
	engine;
	formatter;
	clipboard;
	state;
	listeners = /* @__PURE__ */ new Set();
	changeListeners = /* @__PURE__ */ new Set();
	undoStack = [];
	redoStack = [];
	clip = null;
	constructor(init = {}) {
		const rows = init.rows ?? SHEET_DEFAULTS.rows;
		const cols = init.cols ?? SHEET_DEFAULTS.cols;
		this.engine = new SheetEngine(rows, cols, init);
		this.formatter = init.formatter ?? defaultValueFormatter;
		this.clipboard = init.clipboard ?? tsvCodec;
		const width = init.defaultColWidth ?? SHEET_DEFAULTS.colWidth;
		const colWidths = Array.from({ length: cols }, (_, c) => init.colWidths?.[c] ?? width);
		const writes = [];
		init.grid?.forEach((line, row) => line.forEach((v, col) => {
			if (v === null) return;
			const format = init.columnFormats?.[col];
			writes.push({
				row,
				col,
				cell: format ? {
					input: String(v),
					format
				} : { input: String(v) }
			});
		}));
		writes.push(...cellWrites(init.cells));
		this.engine.write(writes);
		const origin = {
			row: 0,
			col: 0
		};
		this.state = {
			rows,
			cols,
			rowHeight: init.rowHeight ?? SHEET_DEFAULTS.rowHeight,
			colWidths,
			freeze: init.freeze ?? {
				rows: 0,
				cols: 0
			},
			selection: singleSelection(origin),
			edit: null,
			clipRange: null,
			version: 0,
			canUndo: false,
			canRedo: false
		};
	}
	getState = () => this.state;
	subscribe = (listener) => {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	};
	/**
	* Listen to data changes only (not selection or layout): the seam a host persists or
	* syncs through, and what makes the cells controllable (see `toCells` / `load`).
	*/
	subscribeChanges = (listener) => {
		this.changeListeners.add(listener);
		return () => this.changeListeners.delete(listener);
	};
	emitChange(writes, source) {
		for (const l of this.changeListeners) l({
			writes,
			source
		});
	}
	/** Every stored cell by A1 address (inputs and formats; values are derived). */
	toCells() {
		const out = {};
		for (const { row, col, cell } of this.engine.entries()) out[addrName({
			row,
			col
		})] = cell;
		return out;
	}
	/**
	* Replace every cell with `cells` (a controlled host pushing its state in). Not an undo
	* step: history is cleared, since it described cells that are gone. Emits a `load` change.
	*/
	load(cells) {
		const writes = this.engine.entries().map(({ row, col }) => ({
			row,
			col,
			cell: void 0
		}));
		writes.push(...cellWrites(cells));
		this.engine.write(writes);
		this.undoStack = [];
		this.redoStack = [];
		this.clip = null;
		this.set({
			edit: null,
			clipRange: null,
			version: this.state.version + 1,
			canUndo: false,
			canRedo: false
		});
		this.emitChange(writes, "load");
	}
	set(patch) {
		this.state = {
			...this.state,
			...patch
		};
		for (const l of this.listeners) l();
	}
	/** The current range (the last one clicked or extended). */
	currentRange() {
		const { ranges, active } = this.state.selection;
		return ranges[ranges.length - 1] ?? rangeOf(active, active);
	}
	/** What a cell shows, with the presentation flags the grid draws. */
	display(row, col) {
		const cell = this.engine.cell(row, col);
		const value = this.engine.value(row, col);
		const format = cell?.format;
		return {
			text: this.formatter.format(value, format, this.engine.inferredFormat(row, col)),
			align: format?.align ?? defaultAlign(value),
			bold: format?.bold === true,
			italic: format?.italic === true,
			error: value !== null && isError(value)
		};
	}
	/** The format the toolbar reflects: the active cell's, merged with what its input implied. */
	activeFormat() {
		const { active } = this.state.selection;
		const format = this.engine.cell(active.row, active.col)?.format ?? {};
		const inferred = this.engine.inferredFormat(active.row, active.col);
		return format.num || !inferred ? format : {
			...format,
			num: inferred
		};
	}
	/** The active cell's address, or the current range's (`"B2"`, `"A1:C4"`). */
	nameBoxText() {
		const range = this.currentRange();
		if (rangeRows(range) === 1 && rangeCols(range) === 1) return addrName(this.state.selection.active);
		return `${addrName({
			row: range.r0,
			col: range.c0
		})}:${addrName({
			row: range.r1,
			col: range.c1
		})}`;
	}
	/** Sum, average and count of the numbers in the selection, for the status bar. Skips work above `limit` cells. */
	selectionStats(limit = 2e5) {
		let count = 0;
		let numbers = 0;
		let sum = 0;
		let cells = 0;
		for (const r of this.state.selection.ranges) {
			cells += rangeRows(r) * rangeCols(r);
			if (cells > limit) return null;
			for (let row = r.r0; row <= r.r1; row++) for (let col = r.c0; col <= r.c1; col++) {
				const v = this.engine.value(row, col);
				if (v === null) continue;
				count++;
				if (typeof v === "number") {
					numbers++;
					sum += v;
				}
			}
		}
		return {
			count,
			numbers,
			sum
		};
	}
	/** Click: select one cell; `extend` (Shift) grows the current range; `add` (Ctrl/Cmd) starts another range. */
	select(addr, opts = {}) {
		const at = clampAddr(addr, this.state.rows, this.state.cols);
		const sel = this.state.selection;
		if (opts.extend) {
			const ranges = [...sel.ranges.slice(0, -1), rangeOf(sel.active, at)];
			this.set({ selection: {
				ranges,
				active: sel.active,
				focus: at
			} });
			return;
		}
		if (opts.add) {
			this.set({ selection: {
				ranges: [...sel.ranges, rangeOf(at, at)],
				active: at,
				focus: at
			} });
			return;
		}
		this.set({ selection: singleSelection(at) });
	}
	/** Select a whole range with its top-left cell active; `add` keeps the other ranges. */
	selectRange(range, opts = {}) {
		const active = opts.active ?? {
			row: range.r0,
			col: range.c0
		};
		const focus = {
			row: active.row === range.r0 ? range.r1 : range.r0,
			col: active.col === range.c0 ? range.c1 : range.c0
		};
		const ranges = opts.add ? [...this.state.selection.ranges, range] : [range];
		this.set({ selection: {
			ranges,
			active,
			focus
		} });
	}
	selectAll() {
		this.selectRange({
			r0: 0,
			c0: 0,
			r1: this.state.rows - 1,
			c1: this.state.cols - 1
		}, { active: this.state.selection.active });
	}
	/** Header click: whole rows `from`..`to`. */
	selectRows(from, to, opts = {}) {
		const range = {
			r0: Math.min(from, to),
			r1: Math.max(from, to),
			c0: 0,
			c1: this.state.cols - 1
		};
		this.selectRange(range, {
			add: opts.add,
			active: {
				row: from,
				col: this.state.selection.active.col
			}
		});
	}
	/** Header click: whole columns `from`..`to`. */
	selectCols(from, to, opts = {}) {
		const range = {
			r0: 0,
			r1: this.state.rows - 1,
			c0: Math.min(from, to),
			c1: Math.max(from, to)
		};
		this.selectRange(range, {
			add: opts.add,
			active: {
				row: this.state.selection.active.row,
				col: from
			}
		});
	}
	/**
	* Keyboard move by `dRow`/`dCol`. `extend` moves the range's far corner instead of the
	* active cell; `jump` (Ctrl/Cmd) goes to the edge of the data block, like Excel.
	*/
	move(dRow, dCol, opts = {}) {
		const sel = this.state.selection;
		const from = opts.extend ? sel.focus : sel.active;
		const to = opts.jump ? this.jumpTarget(from, Math.sign(dRow), Math.sign(dCol)) : clampAddr({
			row: from.row + dRow,
			col: from.col + dCol
		}, this.state.rows, this.state.cols);
		if (opts.extend) this.select(to, { extend: true });
		else this.set({ selection: singleSelection(to) });
	}
	/** Where Ctrl+Arrow lands: the end of the current data run, the start of the next one, or the sheet edge. */
	jumpTarget(from, dRow, dCol) {
		const { rows, cols } = this.state;
		const inside = (r, c) => r >= 0 && c >= 0 && r < rows && c < cols;
		const has = (r, c) => this.engine.hasData(r, c);
		let r = from.row;
		let c = from.col;
		if (!inside(r + dRow, c + dCol)) return from;
		if (has(r, c) && has(r + dRow, c + dCol)) {
			while (inside(r + dRow, c + dCol) && has(r + dRow, c + dCol)) {
				r += dRow;
				c += dCol;
			}
			return {
				row: r,
				col: c
			};
		}
		r += dRow;
		c += dCol;
		while (inside(r, c) && !has(r, c)) {
			if (!inside(r + dRow, c + dCol)) return {
				row: r,
				col: c
			};
			r += dRow;
			c += dCol;
		}
		return {
			row: r,
			col: c
		};
	}
	/** Name box: jump to `"B20"` or select `"A1:C5"`. Returns false when the text is not an address. */
	goTo(text) {
		const range = parseRange(text);
		if (!range || range.r1 >= this.state.rows || range.c1 >= this.state.cols) return false;
		this.selectRange(range);
		return true;
	}
	/** Start editing the active cell. `draft` replaces its content (typing); without it the current input is kept (F2). */
	startEdit(mode, draft, origin = "cell") {
		const { active } = this.state.selection;
		this.set({
			edit: {
				draft: draft ?? this.engine.input(active.row, active.col),
				mode,
				origin
			},
			clipRange: null
		});
	}
	setDraft(draft, origin) {
		const edit = this.state.edit;
		if (!edit) {
			this.startEdit("edit", draft, origin ?? "bar");
			return;
		}
		this.set({ edit: {
			...edit,
			draft,
			origin: origin ?? edit.origin
		} });
	}
	cancelEdit() {
		if (this.state.edit) this.set({ edit: null });
	}
	/** While a formula is being typed and ends in an operator, a click inserts a reference instead of moving. */
	wantsReference() {
		const draft = this.state.edit?.draft;
		return draft !== void 0 && isFormula(`${draft}x`) && /[=(,+\-*/^&<>:]\s*$/.test(draft);
	}
	/** Append a reference (`B3` or `B3:C9`) to the formula being typed. */
	insertReference(range) {
		const edit = this.state.edit;
		if (!edit) return;
		const ref = range.r0 === range.r1 && range.c0 === range.c1 ? addrName({
			row: range.r0,
			col: range.c0
		}) : `${addrName({
			row: range.r0,
			col: range.c0
		})}:${addrName({
			row: range.r1,
			col: range.c1
		})}`;
		this.set({ edit: {
			...edit,
			draft: edit.draft + ref
		} });
	}
	/**
	* Write the draft to the active cell (or, with `fillSelection`, to every selected cell,
	* Ctrl+Enter), then move the active cell. The cell keeps its format.
	*/
	commitEdit(direction = "down", opts = {}) {
		const edit = this.state.edit;
		if (!edit) return;
		const { active } = this.state.selection;
		const targets = [];
		if (opts.fillSelection) for (const r of this.state.selection.ranges) for (let row = r.r0; row <= r.r1; row++) for (let col = r.c0; col <= r.c1; col++) targets.push({
			row,
			col
		});
		else targets.push(active);
		this.set({ edit: null });
		this.transact((write, read) => {
			for (const t of targets) {
				const input = isFormula(edit.draft) && opts.fillSelection ? shiftFormula(edit.draft, t.row - active.row, t.col - active.col) : edit.draft;
				const format = read(t.row, t.col)?.format;
				write(t.row, t.col, input === "" && !format ? void 0 : {
					input,
					...format ? { format } : {}
				});
			}
		});
		if (direction && !opts.fillSelection) {
			const [dr, dc] = DELTA[direction];
			this.move(dr, dc);
		}
	}
	/** Set one cell's input from code (an API for hosts and tests). */
	setInput(row, col, input) {
		this.transact((write, read) => {
			const format = read(row, col)?.format;
			write(row, col, {
				input,
				...format ? { format } : {}
			});
		});
	}
	/** Delete / Backspace: empty every selected cell, keeping formats. */
	clearContents() {
		this.transact((write, read) => {
			this.forEachSelected((row, col) => {
				const cell = read(row, col);
				if (cell && cell.input !== "") write(row, col, cell.format ? {
					input: "",
					format: cell.format
				} : void 0);
			});
		});
	}
	/** Rewrite the format of every selected cell (empty cells included, so a typed value picks it up). */
	updateFormat(fn) {
		this.transact((write, read) => {
			this.forEachSelected((row, col) => {
				const cell = read(row, col);
				const format = compactFormat(fn(cell?.format ?? {}));
				write(row, col, {
					input: cell?.input ?? "",
					...format ? { format } : {}
				});
			});
		});
	}
	/** Bold / italic: on for all when the active cell lacks it, off for all otherwise. */
	toggleFlag(flag) {
		const on = !this.activeFormat()[flag];
		this.updateFormat((f) => ({
			...f,
			[flag]: on
		}));
	}
	setAlign(align) {
		this.updateFormat((f) => ({
			...f,
			align
		}));
	}
	setNumberFormat(num) {
		this.updateFormat((f) => ({
			...f,
			num,
			decimals: void 0
		}));
	}
	/** The decimals buttons: one more or one fewer fraction digit, from the format's current count. */
	stepDecimals(delta) {
		const base = this.activeFormat();
		const kind = base.num && base.num !== "general" && base.num !== "date" ? base.num : "number";
		const current = base.decimals ?? DEFAULT_DECIMALS[kind];
		const decimals = Math.max(0, Math.min(10, current + delta));
		this.updateFormat((f) => ({
			...f,
			num: f.num && f.num !== "general" && f.num !== "date" ? f.num : kind,
			decimals
		}));
	}
	/** Copy (or cut) the current range: returns the TSV for the system clipboard and remembers formulas for an internal paste. */
	copy(cut = false) {
		const range = this.currentRange();
		const cells = [];
		const lines = [];
		for (let row = range.r0; row <= range.r1; row++) {
			const cellRow = [];
			const line = [];
			for (let col = range.c0; col <= range.c1; col++) {
				cellRow.push(this.engine.cell(row, col));
				line.push(this.display(row, col).text);
			}
			cells.push(cellRow);
			lines.push(line);
		}
		const text = this.clipboard.encode(lines);
		this.clip = {
			text,
			range,
			cells,
			cut
		};
		this.set({ clipRange: range });
		return text;
	}
	/**
	* Paste at the current range. Text this sheet copied pastes its formulas (shifted) and
	* formats; any other text pastes as typed input. A selection that is a whole multiple of
	* the copied block is tiled with it. A cut's source is cleared, once.
	*/
	paste(text) {
		const clip = this.clip && this.clip.text === text ? this.clip : null;
		const block = clip ? clip.cells.map((r) => [...r]) : this.clipboard.decode(text).map((line) => line.map((input) => ({ input })));
		const h = block.length;
		const w = Math.max(0, ...block.map((r) => r.length));
		const target = pasteTarget(this.currentRange(), h, w, this.state.rows, this.state.cols);
		if (!target) return;
		this.transact((write, read) => {
			if (clip?.cut) {
				for (let row = clip.range.r0; row <= clip.range.r1; row++) for (let col = clip.range.c0; col <= clip.range.c1; col++) if (!inRange(target, row, col)) write(row, col, void 0);
			}
			for (let row = target.r0; row <= target.r1; row++) for (let col = target.c0; col <= target.c1; col++) {
				const src = block[(row - target.r0) % h]?.[(col - target.c0) % w];
				if (clip) {
					const srcRow = clip.range.r0 + (row - target.r0) % h;
					const srcCol = clip.range.c0 + (col - target.c0) % w;
					const input = src && !clip.cut ? shiftFormula(src.input, row - srcRow, col - srcCol) : src?.input;
					write(row, col, src && input !== void 0 ? {
						...src,
						input
					} : void 0);
				} else {
					const format = read(row, col)?.format;
					const input = src?.input ?? "";
					write(row, col, input === "" && !format ? void 0 : {
						input,
						...format ? { format } : {}
					});
				}
			}
		}, {
			ranges: [target],
			active: {
				row: target.r0,
				col: target.c0
			},
			focus: {
				row: target.r1,
				col: target.c1
			}
		});
		if (clip?.cut) this.clip = null;
		this.set({ clipRange: null });
	}
	/** Esc after a copy: drop the dashed outline. */
	clearClipMark() {
		if (this.state.clipRange) this.set({ clipRange: null });
	}
	/** Fill-handle release: extend the current range to `target` with series, shifted formulas or copies. */
	fill(target, direction) {
		const src = this.currentRange();
		const vertical = direction === "down" || direction === "up";
		this.transact((write, read) => {
			if (vertical) for (let col = src.c0; col <= src.c1; col++) {
				const lane = Array.from({ length: rangeRows(src) }, (_, i) => read(src.r0 + i, col));
				const rows = [];
				for (let row = target.r0; row <= target.r1; row++) if (row < src.r0 || row > src.r1) rows.push(row);
				const out = fillLane(lane, rows.map((r) => r - src.r0), "row");
				rows.forEach((row, i) => write(row, col, out[i]));
			}
			else for (let row = src.r0; row <= src.r1; row++) {
				const lane = Array.from({ length: rangeCols(src) }, (_, i) => read(row, src.c0 + i));
				const cols = [];
				for (let col = target.c0; col <= target.c1; col++) if (col < src.c0 || col > src.c1) cols.push(col);
				const out = fillLane(lane, cols.map((c) => c - src.c0), "col");
				cols.forEach((col, i) => write(row, col, out[i]));
			}
		}, {
			ranges: [target],
			active: this.state.selection.active,
			focus: {
				row: target.r0 === src.r0 ? target.r1 : target.r0,
				col: target.c0 === src.c0 ? target.c1 : target.c0
			}
		});
	}
	/**
	* Sort rows by the active column. A multi-cell selection sorts just that block; a single
	* cell sorts the whole data region below the frozen header rows. Formulas move with their
	* row, references shifted like a copy.
	*/
	sort(direction) {
		const { active } = this.state.selection;
		const cur = this.currentRange();
		const extent = this.engine.extent();
		const range = rangeRows(cur) > 1 ? {
			...cur,
			r1: Math.min(cur.r1, Math.max(cur.r0, extent.rows - 1))
		} : {
			r0: this.state.freeze.rows,
			c0: 0,
			r1: extent.rows - 1,
			c1: Math.max(0, extent.cols - 1)
		};
		if (range.r1 <= range.r0) return;
		const sortCol = Math.max(range.c0, Math.min(range.c1, active.col));
		const keys = Array.from({ length: rangeRows(range) }, (_, i) => this.engine.value(range.r0 + i, sortCol));
		const order = sortOrder(keys, direction);
		if (order.every((from, i) => from === i)) return;
		this.transact((write, read) => {
			const snapshot = order.map((from) => Array.from({ length: rangeCols(range) }, (_, j) => read(range.r0 + from, range.c0 + j)));
			order.forEach((from, i) => {
				const row = range.r0 + i;
				snapshot[i]?.forEach((cell, j) => {
					const col = range.c0 + j;
					write(row, col, cell ? {
						...cell,
						input: shiftFormula(cell.input, i - from, 0)
					} : void 0);
				});
			});
		});
	}
	resizeColumn(col, width) {
		const w = Math.round(Math.max(SHEET_DEFAULTS.minColWidth, Math.min(SHEET_DEFAULTS.maxColWidth, width)));
		if (this.state.colWidths[col] === w) return;
		const colWidths = [...this.state.colWidths];
		colWidths[col] = w;
		this.set({ colWidths });
	}
	setFreeze(freeze) {
		this.set({ freeze: {
			rows: Math.max(0, Math.min(this.state.rows - 1, freeze.rows)),
			cols: Math.max(0, Math.min(this.state.cols - 1, freeze.cols))
		} });
	}
	undo() {
		const entry = this.undoStack.pop();
		if (!entry) return;
		const writes = [...entry.before].map(([k, cell]) => ({
			...keyAddr(k),
			cell
		}));
		this.engine.write(writes);
		this.redoStack.push(entry);
		this.set({
			selection: entry.selBefore,
			edit: null,
			clipRange: null,
			version: this.state.version + 1,
			canUndo: this.undoStack.length > 0,
			canRedo: true
		});
		this.emitChange(writes, "undo");
	}
	redo() {
		const entry = this.redoStack.pop();
		if (!entry) return;
		const writes = [...entry.after].map(([k, cell]) => ({
			...keyAddr(k),
			cell
		}));
		this.engine.write(writes);
		this.undoStack.push(entry);
		this.set({
			selection: entry.selAfter,
			edit: null,
			clipRange: null,
			version: this.state.version + 1,
			canUndo: true,
			canRedo: this.redoStack.length > 0
		});
		this.emitChange(writes, "redo");
	}
	forEachSelected(fn) {
		const seen = /* @__PURE__ */ new Set();
		for (const r of this.state.selection.ranges) {
			const extent = this.engine.extent();
			const r1 = r.r1 - r.r0 + 1 === this.state.rows ? Math.max(r.r0, Math.min(r.r1, extent.rows - 1)) : r.r1;
			const c1 = r.c1 - r.c0 + 1 === this.state.cols ? Math.max(r.c0, Math.min(r.c1, extent.cols - 1)) : r.c1;
			for (let row = r.r0; row <= r1; row++) for (let col = r.c0; col <= c1; col++) {
				const k = cellKey(row, col);
				if (seen.has(k)) continue;
				seen.add(k);
				fn(row, col);
			}
		}
	}
	/**
	* One undoable step. `write` stages a cell (reads inside the step see staged cells);
	* nothing touches the engine until the step ends, then all writes land in one
	* recalculation. A step that changes nothing leaves no history.
	*/
	transact(body, selAfter) {
		const before = /* @__PURE__ */ new Map();
		const after = /* @__PURE__ */ new Map();
		const read = (row, col) => {
			const k = cellKey(row, col);
			return after.has(k) ? after.get(k) : this.engine.cell(row, col);
		};
		const write = (row, col, cell) => {
			if (row < 0 || col < 0 || row >= this.state.rows || col >= this.state.cols) return;
			const k = cellKey(row, col);
			if (!before.has(k)) before.set(k, this.engine.cell(row, col));
			after.set(k, cell);
		};
		const selBefore = this.state.selection;
		body(write, read);
		for (const [k, cell] of after) {
			const prev = before.get(k);
			if (prev?.input === cell?.input && JSON.stringify(compactFormat(prev?.format ?? {})) === JSON.stringify(compactFormat(cell?.format ?? {}))) {
				before.delete(k);
				after.delete(k);
			}
		}
		const selection = selAfter ?? this.state.selection;
		if (after.size === 0) {
			if (selAfter) this.set({ selection });
			return;
		}
		const writes = [...after].map(([k, cell]) => ({
			...keyAddr(k),
			cell
		}));
		this.engine.write(writes);
		this.undoStack.push({
			before,
			after,
			selBefore,
			selAfter: selection
		});
		if (this.undoStack.length > 200) this.undoStack.shift();
		this.redoStack = [];
		this.set({
			selection,
			version: this.state.version + 1,
			canUndo: true,
			canRedo: false,
			clipRange: null
		});
		this.emitChange(writes, "edit");
	}
};
//#endregion
export { CHANGE_SOURCES, EDIT_MODES, EDIT_ORIGINS, FORMAT_FLAGS, HISTORY_LIMIT, MOVE_DIRECTIONS, SHEET_DEFAULTS, SpreadsheetStore, fillTarget };
