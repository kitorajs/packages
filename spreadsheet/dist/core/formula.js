import { colIndex, colName } from "./address.js";
import { isError, sheetError } from "./values.js";
//#region src/core/formula.ts
const REF_TEXT = /^(\$?)([A-Za-z]{1,3})(\$?)(\d{1,7})$/;
const TWO_CHAR_OPS = /* @__PURE__ */ new Set([
	"<>",
	"<=",
	">="
]);
const ONE_CHAR_OPS = /* @__PURE__ */ new Set([
	"+",
	"-",
	"*",
	"/",
	"^",
	"&",
	"=",
	"<",
	">",
	"%",
	"(",
	")",
	",",
	":"
]);
var FormulaSyntaxError = class extends Error {};
function readRef(text) {
	const m = REF_TEXT.exec(text);
	if (!m) return null;
	const col = colIndex(m[2] ?? "");
	const row = Number(m[4]) - 1;
	if (col < 0 || row < 0) return null;
	return {
		row,
		col,
		absCol: m[1] === "$",
		absRow: m[3] === "$"
	};
}
/** Tokenise a formula body (the text after `=`). Throws on a character it does not know. */
function lex(src) {
	const out = [];
	let i = 0;
	while (i < src.length) {
		const ch = src.charAt(i);
		if (ch === " " || ch === "	" || ch === "\n") {
			i++;
			continue;
		}
		if (/[0-9.]/.test(ch)) {
			const m = /^(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?/.exec(src.slice(i));
			if (!m) throw new FormulaSyntaxError(`bad number at ${i}`);
			out.push({
				t: "num",
				v: Number(m[0]),
				s: i,
				e: i + m[0].length
			});
			i += m[0].length;
			continue;
		}
		if (ch === "\"") {
			let j = i + 1;
			let v = "";
			for (;;) {
				if (j >= src.length) throw new FormulaSyntaxError("unclosed string");
				const c = src.charAt(j);
				if (c === "\"") {
					if (src.charAt(j + 1) === "\"") {
						v += "\"";
						j += 2;
						continue;
					}
					break;
				}
				v += c;
				j++;
			}
			out.push({
				t: "str",
				v,
				s: i,
				e: j + 1
			});
			i = j + 1;
			continue;
		}
		if (/[A-Za-z_$]/.test(ch)) {
			const word = /^[A-Za-z_$][A-Za-z0-9_.$]*/.exec(src.slice(i))?.[0] ?? ch;
			const ref = src.charAt(i + word.length) === "(" ? null : readRef(word);
			out.push(ref ? {
				t: "ref",
				ref,
				s: i,
				e: i + word.length
			} : {
				t: "ident",
				v: word.toUpperCase(),
				s: i,
				e: i + word.length
			});
			i += word.length;
			continue;
		}
		const two = src.slice(i, i + 2);
		if (TWO_CHAR_OPS.has(two)) {
			out.push({
				t: "op",
				v: two,
				s: i,
				e: i + 2
			});
			i += 2;
			continue;
		}
		if (ONE_CHAR_OPS.has(ch)) {
			out.push({
				t: "op",
				v: ch,
				s: i,
				e: i + 1
			});
			i++;
			continue;
		}
		throw new FormulaSyntaxError(`unexpected "${ch}"`);
	}
	return out;
}
/** Binding power per binary operator; higher binds tighter. `^` is right-associative. */
const BINARY_POWER = {
	"=": 1,
	"<>": 1,
	"<": 1,
	">": 1,
	"<=": 1,
	">=": 1,
	"&": 2,
	"+": 3,
	"-": 3,
	"*": 4,
	"/": 4,
	"^": 5
};
var Parser = class {
	tokens;
	i = 0;
	constructor(tokens) {
		this.tokens = tokens;
	}
	parse() {
		const node = this.expr(0);
		if (this.i < this.tokens.length) throw new FormulaSyntaxError("unexpected trailing input");
		return node;
	}
	peek() {
		return this.tokens[this.i];
	}
	isOp(v) {
		const t = this.peek();
		return t?.t === "op" && t.v === v;
	}
	expect(v) {
		if (!this.isOp(v)) throw new FormulaSyntaxError(`expected "${v}"`);
		this.i++;
	}
	expr(minPower) {
		let left = this.unary();
		for (;;) {
			const t = this.peek();
			if (t?.t !== "op") break;
			const power = BINARY_POWER[t.v];
			if (power === void 0 || power <= minPower) break;
			this.i++;
			const right = this.expr(t.v === "^" ? power - 1 : power);
			left = {
				k: "bin",
				op: t.v,
				l: left,
				r: right
			};
		}
		return left;
	}
	unary() {
		if (this.isOp("-")) {
			this.i++;
			return {
				k: "neg",
				arg: this.unary()
			};
		}
		if (this.isOp("+")) {
			this.i++;
			return this.unary();
		}
		let node = this.primary();
		while (this.isOp("%")) {
			this.i++;
			node = {
				k: "pct",
				arg: node
			};
		}
		return node;
	}
	primary() {
		const t = this.peek();
		if (!t) throw new FormulaSyntaxError("unexpected end");
		this.i++;
		switch (t.t) {
			case "num": return {
				k: "num",
				v: t.v
			};
			case "str": return {
				k: "str",
				v: t.v
			};
			case "ref":
				if (this.isOp(":")) {
					this.i++;
					const end = this.peek();
					if (end?.t !== "ref") throw new FormulaSyntaxError("expected a reference after ':'");
					this.i++;
					return {
						k: "range",
						a: t.ref,
						b: end.ref
					};
				}
				return {
					k: "ref",
					ref: t.ref
				};
			case "ident":
				if (this.isOp("(")) {
					this.i++;
					const args = [];
					if (!this.isOp(")")) for (;;) {
						args.push(this.expr(0));
						if (this.isOp(",")) {
							this.i++;
							continue;
						}
						break;
					}
					this.expect(")");
					return {
						k: "call",
						name: t.v,
						args
					};
				}
				if (t.v === "TRUE" || t.v === "FALSE") return {
					k: "bool",
					v: t.v === "TRUE"
				};
				throw new FormulaSyntaxError(`unknown name ${t.v}`);
			case "op":
				if (t.v === "(") {
					const inner = this.expr(0);
					this.expect(")");
					return inner;
				}
				throw new FormulaSyntaxError(`unexpected "${t.v}"`);
		}
	}
};
/** True when cell input is a formula (`=` followed by something). */
function isFormula(input) {
	return input.length > 1 && input.startsWith("=");
}
/** Parse cell input that starts with `=`. */
function parseFormula(input) {
	try {
		return {
			ok: true,
			ast: new Parser(lex(input.slice(1))).parse()
		};
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		return {
			ok: false,
			error: message.startsWith("unknown name") ? "#NAME?" : "#ERROR!",
			message
		};
	}
}
/** Every cell and range a parsed formula reads, for dependency tracking. */
function collectRefs(ast) {
	const points = [];
	const ranges = [];
	const walk = (n) => {
		switch (n.k) {
			case "ref":
				points.push({
					row: n.ref.row,
					col: n.ref.col
				});
				return;
			case "range":
				ranges.push({
					r0: Math.min(n.a.row, n.b.row),
					c0: Math.min(n.a.col, n.b.col),
					r1: Math.max(n.a.row, n.b.row),
					c1: Math.max(n.a.col, n.b.col)
				});
				return;
			case "neg":
			case "pct":
				walk(n.arg);
				return;
			case "bin":
				walk(n.l);
				walk(n.r);
				return;
			case "call":
				n.args.forEach(walk);
				return;
			default: return;
		}
	};
	walk(ast);
	return {
		points,
		ranges
	};
}
/** The references in a formula's text with their offsets (offsets count the leading `=`). Empty when it does not lex. */
function refSpans(input) {
	if (!input.startsWith("=")) return [];
	try {
		return lex(input.slice(1)).flatMap((t) => t.t === "ref" ? [{
			start: t.s + 1,
			end: t.e + 1,
			ref: t.ref
		}] : []);
	} catch {
		return [];
	}
}
function refText(ref) {
	return `${ref.absCol ? "$" : ""}${colName(ref.col)}${ref.absRow ? "$" : ""}${ref.row + 1}`;
}
/**
* Move a formula by `dRow` / `dCol` the way copying it does: relative parts shift,
* `$` parts stay. A reference pushed off the sheet's top or left edge becomes `#REF!`.
* Text that does not lex is returned unchanged.
*/
function shiftFormula(input, dRow, dCol) {
	if (!isFormula(input) || dRow === 0 && dCol === 0) return input;
	let tokens;
	try {
		tokens = lex(input.slice(1));
	} catch {
		return input;
	}
	const body = input.slice(1);
	let out = "";
	let last = 0;
	for (const t of tokens) {
		if (t.t !== "ref") continue;
		const row = t.ref.absRow ? t.ref.row : t.ref.row + dRow;
		const col = t.ref.absCol ? t.ref.col : t.ref.col + dCol;
		out += body.slice(last, t.s) + (row < 0 || col < 0 ? "#REF!" : refText({
			...t.ref,
			row,
			col
		}));
		last = t.e;
	}
	return `=${out}${body.slice(last)}`;
}
/** Whether a function argument is a range (its values flattened) rather than a single value. */
function isRangeArg(a) {
	return typeof a === "object" && a !== null && "range" in a;
}
/** Coerce a value to a number as arithmetic does: blank is 0, TRUE is 1, numeric text parses, other text is `#VALUE!`. */
function toNumber(v) {
	if (v === null) return 0;
	if (typeof v === "number") return v;
	if (typeof v === "boolean") return v ? 1 : 0;
	if (typeof v === "string") {
		const n = Number(v.trim());
		return v.trim() !== "" && Number.isFinite(n) ? n : sheetError("#VALUE!");
	}
	return v;
}
/** Coerce a value to a boolean as `IF`/`AND` do: numbers are truthy when non-zero, "TRUE"/"FALSE" text parses. */
function toBool(v) {
	if (isError(v)) return v;
	if (typeof v === "string") {
		const up = v.toUpperCase();
		if (up === "TRUE" || up === "FALSE") return up === "TRUE";
		return v === "" ? false : sheetError("#VALUE!");
	}
	return Boolean(v);
}
/** Coerce a value to text as `&` does (numbers print with 15 significant digits). */
function toText(v) {
	if (isError(v)) return v;
	if (v === null) return "";
	if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
	if (typeof v === "number") return String(Number(v.toPrecision(15)));
	return v;
}
/**
* Numbers an aggregate reads: ranges contribute their numbers only (text, booleans
* and blanks are skipped, as in Excel); a direct argument is coerced. Returns the
* first error met.
*/
function numbersOf(args) {
	const out = [];
	for (const a of args) {
		if (isRangeArg(a)) {
			for (const v of a.range) {
				if (isError(v)) return v;
				if (typeof v === "number") out.push(v);
			}
			continue;
		}
		const n = toNumber(a);
		if (typeof n !== "number") return n;
		out.push(n);
	}
	return out;
}
/** A direct (non-range) argument's value; a range where one value is expected is `#VALUE!`, a missing one is blank. */
function scalar(a) {
	if (a === void 0) return null;
	if (isRangeArg(a)) return sheetError("#VALUE!");
	return a;
}
/** Build an aggregate (SUM-like) function from what it does with the numbers its arguments hold. */
const aggregate = (fn) => (args) => {
	const nums = numbersOf(args);
	return Array.isArray(nums) ? fn(nums) : nums;
};
/** The built-in functions, by upper-case name. Spread it into your own table to extend or override it. */
const BUILTIN_FUNCTIONS = {
	SUM: aggregate((n) => n.reduce((a, b) => a + b, 0)),
	AVERAGE: aggregate((n) => n.length === 0 ? sheetError("#DIV/0!") : n.reduce((a, b) => a + b, 0) / n.length),
	AVG: aggregate((n) => n.length === 0 ? sheetError("#DIV/0!") : n.reduce((a, b) => a + b, 0) / n.length),
	MIN: aggregate((n) => n.length === 0 ? 0 : Math.min(...n)),
	MAX: aggregate((n) => n.length === 0 ? 0 : Math.max(...n)),
	COUNT: aggregate((n) => n.length),
	ABS: (args) => {
		const n = toNumber(scalar(args[0]));
		return typeof n === "number" ? Math.abs(n) : n;
	},
	ROUND: (args) => {
		const n = toNumber(scalar(args[0]));
		const d = toNumber(scalar(args[1]));
		if (typeof n !== "number") return n;
		if (typeof d !== "number") return d;
		const f = 10 ** Math.trunc(d);
		return Math.round(n * f) / f;
	},
	AND: (args) => {
		for (const a of args.flatMap((x) => isRangeArg(x) ? x.range : [x])) {
			const b = toBool(a);
			if (typeof b !== "boolean") return b;
			if (!b) return false;
		}
		return true;
	},
	OR: (args) => {
		for (const a of args.flatMap((x) => isRangeArg(x) ? x.range : [x])) {
			const b = toBool(a);
			if (typeof b !== "boolean") return b;
			if (b) return true;
		}
		return false;
	},
	NOT: (args) => {
		const b = toBool(scalar(args[0]));
		return typeof b === "boolean" ? !b : b;
	},
	CONCAT: (args) => {
		let out = "";
		for (const a of args.flatMap((x) => isRangeArg(x) ? x.range : [x])) {
			const s = toText(a);
			if (typeof s !== "string") return s;
			out += s;
		}
		return out;
	}
};
/** The functions the engine knows, for autocomplete and docs. `IF` is evaluated lazily, so it is not in the table. */
const FUNCTION_NAMES = ["IF", ...Object.keys(BUILTIN_FUNCTIONS)].toSorted();
function compare(op, l, r) {
	const ln = l === null ? 0 : l;
	const rn = r === null ? 0 : r;
	let c;
	if (typeof ln === "number" && typeof rn === "number") c = ln - rn;
	else if (typeof ln === "boolean" && typeof rn === "boolean") c = Number(ln) - Number(rn);
	else {
		const ls = l === null ? "" : String(l).toLowerCase();
		const rs = r === null ? "" : String(r).toLowerCase();
		c = ls < rs ? -1 : ls > rs ? 1 : 0;
	}
	switch (op) {
		case "=": return c === 0;
		case "<>": return c !== 0;
		case "<": return c < 0;
		case ">": return c > 0;
		case "<=": return c <= 0;
		default: return c >= 0;
	}
}
function inSheet(ctx, ref) {
	return ref.row < ctx.rows && ref.col < ctx.cols;
}
function evalArg(n, ctx) {
	if (n.k !== "range") return evaluate(n, ctx);
	if (!inSheet(ctx, n.a) || !inSheet(ctx, n.b)) return sheetError("#REF!");
	const r0 = Math.min(n.a.row, n.b.row);
	const r1 = Math.max(n.a.row, n.b.row);
	const c0 = Math.min(n.a.col, n.b.col);
	const c1 = Math.max(n.a.col, n.b.col);
	const range = [];
	for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) range.push(ctx.value(r, c));
	return { range };
}
/** Evaluate a parsed formula against the sheet. Never throws; problems come back as error values. */
function evaluate(n, ctx) {
	switch (n.k) {
		case "num": return n.v;
		case "str": return n.v;
		case "bool": return n.v;
		case "ref": return inSheet(ctx, n.ref) ? ctx.value(n.ref.row, n.ref.col) : sheetError("#REF!");
		case "range": return sheetError("#VALUE!");
		case "neg": {
			const v = toNumber(evaluate(n.arg, ctx));
			return typeof v === "number" ? -v : v;
		}
		case "pct": {
			const v = toNumber(evaluate(n.arg, ctx));
			return typeof v === "number" ? v / 100 : v;
		}
		case "bin": {
			const l = evaluate(n.l, ctx);
			if (isError(l)) return l;
			const r = evaluate(n.r, ctx);
			if (isError(r)) return r;
			if (n.op === "&") {
				const ls = toText(l);
				const rs = toText(r);
				if (typeof ls !== "string") return ls;
				if (typeof rs !== "string") return rs;
				return ls + rs;
			}
			if (n.op in BINARY_POWER && BINARY_POWER[n.op] === 1) return compare(n.op, l, r);
			const a = toNumber(l);
			const b = toNumber(r);
			if (typeof a !== "number") return a;
			if (typeof b !== "number") return b;
			switch (n.op) {
				case "+": return a + b;
				case "-": return a - b;
				case "*": return a * b;
				case "/": return b === 0 ? sheetError("#DIV/0!") : a / b;
				default: {
					const p = a ** b;
					return Number.isFinite(p) ? p : sheetError("#VALUE!");
				}
			}
		}
		case "call": {
			if (n.name === "IF") {
				const [cond, yes, no] = n.args;
				if (!cond) return sheetError("#VALUE!");
				const b = toBool(evaluate(cond, ctx));
				if (typeof b !== "boolean") return b;
				const branch = b ? yes : no;
				return branch ? evaluate(branch, ctx) : b;
			}
			const fn = (ctx.functions ?? BUILTIN_FUNCTIONS)[n.name];
			if (!fn) return sheetError("#NAME?");
			return fn(n.args.map((a) => evalArg(a, ctx)));
		}
	}
}
//#endregion
export { BUILTIN_FUNCTIONS, FUNCTION_NAMES, aggregate, collectRefs, evaluate, isFormula, isRangeArg, numbersOf, parseFormula, refSpans, scalar, shiftFormula, toBool, toNumber, toText };
