import { cellKey, inRange, keyAddr, rangeSize } from "./address.js";
import { compactFormat, parseLiteral, sheetError } from "./values.js";
import { BUILTIN_FUNCTIONS, collectRefs, evaluate, isFormula, parseFormula } from "./formula.js";
//#region src/core/engine.ts
/** How many referenced cells a formula checks for a format to inherit. */
const MAX_FORMAT_SOURCES = 4;
/** True when a cell has nothing worth storing. */
function isBlank(cell) {
	return !cell || cell.input === "" && !cell.format;
}
/** The function table an engine resolves calls against for `options`, names upper-cased. */
function functionTable(options = {}) {
	const own = Object.fromEntries(Object.entries(options.functions ?? {}).map(([name, fn]) => [name.toUpperCase(), fn]));
	return options.replaceFunctions ? own : {
		...BUILTIN_FUNCTIONS,
		...own
	};
}
/**
* The formula engine behind a sheet: holds every cell's input and format, parses formulas, tracks which cells
* depend on which, and recomputes only the affected values after a write. No DOM, no React.
*/
var SheetEngine = class {
	rows;
	cols;
	functions;
	parseLiteral;
	cells = /* @__PURE__ */ new Map();
	values = /* @__PURE__ */ new Map();
	inferred = /* @__PURE__ */ new Map();
	formulas = /* @__PURE__ */ new Map();
	/** precedent key → formula keys that reference it directly. */
	readers = /* @__PURE__ */ new Map();
	/** column → formula keys with a range covering that column, with those ranges. */
	rangeReaders = /* @__PURE__ */ new Map();
	extentCache = null;
	constructor(rows, cols, options = {}) {
		this.rows = rows;
		this.cols = cols;
		this.functions = functionTable(options);
		this.parseLiteral = options.parseLiteral ?? parseLiteral;
	}
	cell(row, col) {
		return this.cells.get(cellKey(row, col));
	}
	input(row, col) {
		return this.cells.get(cellKey(row, col))?.input ?? "";
	}
	value(row, col) {
		return this.values.get(cellKey(row, col)) ?? null;
	}
	/** The format a cell's input implied (`12%` → percent), used when the cell sets none. */
	inferredFormat(row, col) {
		return this.inferred.get(cellKey(row, col));
	}
	hasData(row, col) {
		return (this.cells.get(cellKey(row, col))?.input ?? "") !== "";
	}
	/** Rows and columns up to the last cell holding input (0 × 0 for an empty sheet). */
	extent() {
		if (this.extentCache) return this.extentCache;
		let rows = 0;
		let cols = 0;
		for (const [key, cell] of this.cells) {
			if (cell.input === "") continue;
			const { row, col } = keyAddr(key);
			if (row + 1 > rows) rows = row + 1;
			if (col + 1 > cols) cols = col + 1;
		}
		this.extentCache = {
			rows,
			cols
		};
		return this.extentCache;
	}
	/** Every stored cell with its address, in no particular order. */
	entries() {
		return [...this.cells].map(([key, cell]) => ({
			...keyAddr(key),
			cell
		}));
	}
	/** Number of stored cells (for devtools and the status bar). */
	get size() {
		return this.cells.size;
	}
	/** Apply writes and recalculate what they affect. Returns the keys whose value may have changed. */
	write(writes) {
		const changed = /* @__PURE__ */ new Set();
		for (const w of writes) {
			if (w.row < 0 || w.col < 0 || w.row >= this.rows || w.col >= this.cols) continue;
			const key = cellKey(w.row, w.col);
			const format = w.cell?.format ? compactFormat(w.cell.format) : void 0;
			const next = w.cell ? {
				input: w.cell.input,
				...format ? { format } : {}
			} : void 0;
			const prevInput = this.cells.get(key)?.input ?? "";
			if (isBlank(next)) this.cells.delete(key);
			else if (next) this.cells.set(key, next);
			if ((next?.input ?? "") !== prevInput) {
				this.unregister(key);
				this.register(key, next?.input ?? "");
				changed.add(key);
			}
		}
		if (changed.size > 0) {
			this.extentCache = null;
			this.recalc(changed);
		}
		return changed;
	}
	unregister(key) {
		const entry = this.formulas.get(key);
		if (!entry) return;
		for (const p of entry.points) this.readers.get(p)?.delete(key);
		for (const r of entry.ranges) for (let c = r.c0; c <= r.c1; c++) this.rangeReaders.get(c)?.delete(key);
		this.formulas.delete(key);
	}
	register(key, input) {
		this.inferred.delete(key);
		if (!isFormula(input)) {
			const lit = this.parseLiteral(input);
			if (lit.value === null) this.values.delete(key);
			else this.values.set(key, lit.value);
			if (lit.inferred) this.inferred.set(key, lit.inferred);
			return;
		}
		const parsed = parseFormula(input);
		if (!parsed.ok) {
			this.formulas.set(key, {
				ast: null,
				error: sheetError(parsed.error),
				points: [],
				ranges: [],
				formatSources: []
			});
			return;
		}
		const refs = collectRefs(parsed.ast);
		const points = refs.points.map((p) => cellKey(p.row, p.col));
		for (const p of points) {
			let set = this.readers.get(p);
			if (!set) this.readers.set(p, set = /* @__PURE__ */ new Set());
			set.add(key);
		}
		for (const r of refs.ranges) for (let c = r.c0; c <= Math.min(r.c1, this.cols - 1); c++) {
			let bucket = this.rangeReaders.get(c);
			if (!bucket) this.rangeReaders.set(c, bucket = /* @__PURE__ */ new Map());
			bucket.set(key, [...bucket.get(key) ?? [], r]);
		}
		const formatSources = (parsed.ast.k === "call" ? parsed.ast.name === "COUNT" : parsed.ast.k === "bin" && [
			"=",
			"<>",
			"<",
			">",
			"<=",
			">="
		].includes(parsed.ast.op)) ? [] : [...points, ...refs.ranges.map((r) => cellKey(r.r0, r.c0))].slice(0, MAX_FORMAT_SOURCES);
		this.formulas.set(key, {
			ast: parsed.ast,
			points,
			ranges: refs.ranges,
			formatSources
		});
	}
	/** Formulas that read `key` directly or through a range. */
	dependentsOf(key, out) {
		const direct = this.readers.get(key);
		if (direct) for (const k of direct) out(k);
		const { row, col } = keyAddr(key);
		const bucket = this.rangeReaders.get(col);
		if (bucket) {
			for (const [k, ranges] of bucket) if (ranges.some((r) => inRange(r, row, col))) out(k);
		}
	}
	/** Recompute every formula downstream of `changed`, in dependency order. */
	recalc(changed) {
		const affected = /* @__PURE__ */ new Set();
		const queue = [];
		for (const k of changed) {
			if (this.formulas.has(k)) affected.add(k);
			queue.push(k);
		}
		while (queue.length > 0) {
			const k = queue.pop();
			if (k === void 0) break;
			this.dependentsOf(k, (d) => {
				if (!affected.has(d)) {
					affected.add(d);
					queue.push(d);
				}
			});
		}
		this.evaluateInOrder(affected);
	}
	/** Recalculate every formula in the sheet (after a bulk load). */
	recalcAll() {
		this.evaluateInOrder(new Set(this.formulas.keys()));
	}
	evaluateInOrder(affected) {
		if (affected.size === 0) return;
		const indegree = /* @__PURE__ */ new Map();
		const next = /* @__PURE__ */ new Map();
		const edge = (from, to) => {
			if (from === to) {
				indegree.set(to, (indegree.get(to) ?? 0) + 1);
				return;
			}
			let list = next.get(from);
			if (!list) next.set(from, list = []);
			list.push(to);
			indegree.set(to, (indegree.get(to) ?? 0) + 1);
		};
		for (const k of affected) {
			indegree.set(k, indegree.get(k) ?? 0);
			const f = this.formulas.get(k);
			if (!f) continue;
			for (const p of new Set(f.points)) if (affected.has(p)) edge(p, k);
			for (const r of f.ranges) if (rangeSize(r) <= affected.size) for (let row = r.r0; row <= r.r1; row++) for (let col = r.c0; col <= r.c1; col++) {
				const p = cellKey(row, col);
				if (affected.has(p)) edge(p, k);
			}
			else for (const p of affected) {
				const a = keyAddr(p);
				if (inRange(r, a.row, a.col)) edge(p, k);
			}
		}
		const ready = [];
		for (const [k, d] of indegree) if (d === 0) ready.push(k);
		const done = /* @__PURE__ */ new Set();
		while (ready.length > 0) {
			const k = ready.pop();
			if (k === void 0) break;
			done.add(k);
			this.evaluateCell(k);
			for (const d of next.get(k) ?? []) {
				const left = (indegree.get(d) ?? 0) - 1;
				indegree.set(d, left);
				if (left === 0) ready.push(d);
			}
		}
		for (const k of affected) if (!done.has(k)) this.values.set(k, sheetError("#CIRC!"));
	}
	evaluateCell(key) {
		const f = this.formulas.get(key);
		if (!f) return;
		const v = f.ast ? evaluate(f.ast, this) : f.error ?? sheetError("#ERROR!");
		if (v === null) this.values.set(key, 0);
		else this.values.set(key, v);
		let source;
		for (const k of f.formatSources) {
			const num = this.cells.get(k)?.format?.num ?? this.inferred.get(k);
			if (num === "currency" || num === "date") {
				source = num;
				break;
			}
		}
		if (typeof v === "number" && source) this.inferred.set(key, source);
		else this.inferred.delete(key);
	}
};
//#endregion
export { SheetEngine, functionTable };
