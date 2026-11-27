import { deepEqual, getIn } from "../path.js";
import { FormModelError } from "./types.js";
//#region src/core/model/expr.ts
/** Core operator names (closed set) plus the form extensions. Registered operators may not shadow them. */
const CORE_OPERATORS = [
	"var",
	"==",
	"===",
	"!=",
	"!==",
	"<",
	"<=",
	">",
	">=",
	"and",
	"or",
	"!",
	"!!",
	"if",
	"?:",
	"in",
	"+",
	"-",
	"*",
	"/",
	"%",
	"min",
	"max",
	"cat",
	"substr",
	"map",
	"filter",
	"reduce",
	"all",
	"some",
	"none",
	"merge",
	"empty",
	"filled",
	"count",
	"sum",
	"lookup",
	"active",
	"ctx",
	"lit",
	"$fn",
	"arg"
];
const CORE_SET = /* @__PURE__ */ new Set(CORE_OPERATORS);
/** Operators whose 2nd+ argument is evaluated once per element with `var` bound to it. */
const ELEMENT_OPS = /* @__PURE__ */ new Set([
	"map",
	"filter",
	"reduce",
	"all",
	"some",
	"none",
	"sum",
	"count"
]);
/** The `var` name for the current row index. */
const INDEX_VAR = "$index";
/** `reduce` element names (JSON Logic): the current element and the running accumulator. */
const REDUCE_CUR = "current";
const REDUCE_ACC = "accumulator";
/**
* Dependency prefix of an app-context read: `{ ctx: "plan" }` depends on
* `$ctx.plan`. `$` cannot start a form field name, so it never collides with
* a value path; the store flushes `$ctx.<key>` when that key changes.
*/
const CONTEXT_DEP_PREFIX = "$ctx";
/**
* The app-context key a dependency string names (`"$ctx.propertyId"` → `"propertyId"`),
* or `undefined` for a form path. Effects (`on`) and resource deps use it to tell an
* app-context trigger from a value path (gap C).
*/
function contextKeyOf(dep) {
	return dep.startsWith(`\$ctx.`) ? dep.slice(5) : void 0;
}
/** Wildcard segment in a dependency pattern (one row index); same as `WILDCARD` in compile.ts. */
const WILDCARD_SEGMENT = "*";
/** Is `e` an operation object (exactly one own key)? */
function isOp(e) {
	return typeof e === "object" && e !== null && !Array.isArray(e) && Object.keys(e).length === 1;
}
/** The single key of an operation object. */
function opName(e) {
	return Object.keys(e)[0];
}
function isFnEscape(v) {
	return isRecord(v) && typeof v.call === "function" && Array.isArray(v.deps);
}
/** JSON Logic truthiness: an empty array is falsy, everything else as JS. */
function truthy(v) {
	return Array.isArray(v) ? v.length > 0 : Boolean(v);
}
/** Empty for the `empty`/`filled` operators: null, undefined, "", [] or NaN (NOT false). */
function isEmptyValue(v) {
	return v == null || v === "" || Array.isArray(v) && v.length === 0 || typeof v === "number" && Number.isNaN(v);
}
const num = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
const isNum = (v) => v !== null;
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
/** String entries of an escape's `deps` (a live FnEscape or a JSON `{ deps }` marker). */
function depsOfEscape(raw) {
	if (!isRecord(raw) || !Array.isArray(raw.deps)) return [];
	return raw.deps.filter((d) => typeof d === "string");
}
const nullish = (v) => v === void 0 ? null : v;
/**
* Turn a scope-relative or root-absolute ref into a canonical absolute path.
* `.x` → innermost scope + x; each extra leading dot climbs one scope; `/x` →
* x. Plain names are returned unchanged (callers decide absolute vs element).
*/
function resolveRef(ref, scopes) {
	if (ref.startsWith("/")) return ref.slice(1);
	if (!ref.startsWith(".")) return ref;
	let dots = 0;
	while (ref[dots] === ".") dots++;
	const rest = ref.slice(dots);
	const base = scopes.length - dots >= 0 ? scopes[scopes.length - dots] : "";
	if (!base) return rest;
	return rest ? `${base}.${rest}` : base;
}
/** Is `path` (or an ancestor) inactive? Root is always active. */
function readActive(ctx, path) {
	if (path !== "" && !ctx.isActive(path)) return null;
	return nullish(getIn(ctx.values, path));
}
function evalVar(spec, ctx) {
	const raw = Array.isArray(spec) ? spec[0] : spec;
	const fallback = Array.isArray(spec) && spec.length > 1 ? evalAny(spec[1], ctx) : null;
	const name = raw == null ? "" : String(evalAny(raw, ctx));
	let v;
	if (name === "$index") v = ctx.index ?? null;
	else if (name.startsWith(".") || name.startsWith("/")) v = readActive(ctx, resolveRef(name, ctx.scopes));
	else if (ctx.element) {
		const el = ctx.element;
		if (el.path !== void 0) v = readActive(ctx, name ? `${el.path}.${name}` : el.path);
		else v = nullish(name ? getIn(el.value, name) : el.value);
	} else v = readActive(ctx, name);
	return v == null ? fallback : v;
}
/**
* Evaluate the array argument of an element operator. When it is a plain
* `var` naming a form path, each element also gets its concrete path, so
* element refs go through activity (a hidden row field reads null in `sum`).
*/
function arrayArg(arg, ctx) {
	if (isOp(arg) && opName(arg) === "var" && !ctx.element) {
		const spec = arg.var;
		const name = typeof spec === "string" ? spec : null;
		if (name !== null && name !== "$index") {
			const base = resolveRef(name, ctx.scopes);
			const v = readActive(ctx, base);
			return {
				items: Array.isArray(v) ? v : [],
				base
			};
		}
	}
	const v = evalAny(arg, ctx);
	return { items: Array.isArray(v) ? v : [] };
}
function forEach(arg, ctx) {
	const { items, base } = arrayArg(arg, ctx);
	return items.map((value, i) => ({
		value,
		ctx: {
			...ctx,
			element: {
				value,
				path: base !== void 0 ? `${base}.${i}` : void 0
			}
		}
	}));
}
function ordered(op, x, y) {
	return op === "<" ? x < y : op === "<=" ? x <= y : op === ">" ? x > y : x >= y;
}
/** Ordering compares two numbers or two strings; anything else (null, mixed types) is false. */
function compare(op, a, b) {
	if (typeof a === "number" && typeof b === "number") return ordered(op, a, b);
	if (typeof a === "string" && typeof b === "string") return ordered(op, a, b);
	return false;
}
function arith(op, vals) {
	const n = vals.map(num).filter(isNum);
	if (n.length !== vals.length) return null;
	switch (op) {
		case "+": return n.reduce((s, x) => s + x, 0);
		case "*": return n.reduce((s, x) => s * x, 1);
		case "-": return n.length === 1 ? -n[0] : n[0] - n[1];
		case "/": return n[1] === 0 ? null : n[0] / n[1];
		case "%": return n[1] === 0 ? null : n[0] % n[1];
		case "min": return n.length ? Math.min(...n) : null;
		case "max": return n.length ? Math.max(...n) : null;
	}
	return null;
}
/** Normalise an operator's arguments to a list (JSON Logic allows a bare single argument). */
function argList(args) {
	return Array.isArray(args) ? args : [args];
}
/** Evaluate an expression. Throws {@link FormModelError} on an unknown operator (never a silent false). */
function evaluate(expr, ctx) {
	return evalAny(expr, ctx);
}
/**
* The interpreter proper. Typed over `unknown` because it walks raw JSON: a
* definition loaded by `fromJSON` and one built by the typed builders are the
* same data, and every branch below checks the shape it reads.
*/
function evalAny(expr, ctx) {
	if (Array.isArray(expr)) return expr.map((e) => evalAny(e, ctx));
	if (!isOp(expr)) return expr;
	const op = opName(expr);
	const raw = expr[op];
	if (op === "$fn") {
		if (!isFnEscape(raw)) throw new FormModelError("not serializable", "a `$fn` marker without a function cannot be evaluated; supply the function or a named operator");
		return nullish(raw.call(ctx.values));
	}
	if (op === "lit") return raw;
	if (op === "var") return evalVar(raw, ctx);
	const args = argList(raw);
	const ev = (i) => i < args.length ? evalAny(args[i], ctx) : null;
	switch (op) {
		case "==":
		case "===": return deepEqual(ev(0), ev(1));
		case "!=":
		case "!==": return !deepEqual(ev(0), ev(1));
		case "<":
		case "<=":
		case ">":
		case ">=": {
			const a = ev(0);
			const b = ev(1);
			if (args.length === 3) {
				const c = ev(2);
				return compare(op, a, b) && compare(op, b, c);
			}
			return compare(op, a, b);
		}
		case "and": {
			let last = true;
			for (let i = 0; i < args.length; i++) {
				last = ev(i);
				if (!truthy(last)) return last;
			}
			return last;
		}
		case "or": {
			let last = false;
			for (let i = 0; i < args.length; i++) {
				last = ev(i);
				if (truthy(last)) return last;
			}
			return last;
		}
		case "!": return !truthy(ev(0));
		case "!!": return truthy(ev(0));
		case "if":
		case "?:": {
			let i = 0;
			for (; i + 1 < args.length; i += 2) if (truthy(ev(i))) return ev(i + 1);
			return i < args.length ? ev(i) : null;
		}
		case "in": {
			const needle = ev(0);
			const hay = ev(1);
			if (Array.isArray(hay)) return hay.some((h) => deepEqual(h, needle));
			if (typeof hay === "string" && typeof needle === "string") return hay.includes(needle);
			return false;
		}
		case "+":
		case "-":
		case "*":
		case "/":
		case "%":
		case "min":
		case "max": return arith(op, args.map((_, i) => ev(i)));
		case "cat": return args.map((_, i) => ev(i)).map((v) => v == null ? "" : String(v)).join("");
		case "substr": {
			const s = ev(0);
			if (typeof s !== "string") return null;
			const start = num(ev(1)) ?? 0;
			const len = args.length > 2 ? num(ev(2)) : null;
			const from = start < 0 ? Math.max(0, s.length + start) : start;
			if (len === null) return s.slice(from);
			return len < 0 ? s.slice(from, s.length + len) : s.slice(from, from + len);
		}
		case "merge": return args.map((_, i) => ev(i)).flatMap((v) => Array.isArray(v) ? v : [v]);
		case "map": return forEach(args[0], ctx).map((el) => nullish(evalAny(args[1], el.ctx)));
		case "filter": return forEach(args[0], ctx).filter((el) => truthy(evalAny(args[1], el.ctx))).map((el) => el.value);
		case "reduce": {
			let acc = ev(2);
			for (const el of forEach(args[0], ctx)) acc = evalAny(args[1], {
				...ctx,
				element: { value: {
					current: el.value,
					accumulator: acc
				} }
			});
			return nullish(acc);
		}
		case "all": {
			const els = forEach(args[0], ctx);
			return els.length > 0 && els.every((el) => truthy(evalAny(args[1], el.ctx)));
		}
		case "some": return forEach(args[0], ctx).some((el) => truthy(evalAny(args[1], el.ctx)));
		case "none": return !forEach(args[0], ctx).some((el) => truthy(evalAny(args[1], el.ctx)));
		case "empty": return isEmptyValue(ev(0));
		case "filled": return !isEmptyValue(ev(0));
		case "count": {
			const els = forEach(args[0], ctx);
			return args.length > 1 ? els.filter((el) => truthy(evalAny(args[1], el.ctx))).length : els.length;
		}
		case "sum": {
			let total = 0;
			for (const el of forEach(args[0], ctx)) {
				const v = args.length > 1 ? evalAny(args[1], el.ctx) : el.ctx.element?.path !== void 0 ? readActive(ctx, el.ctx.element.path) : el.value;
				const n = num(v);
				if (n !== null) total += n;
			}
			return total;
		}
		case "lookup": {
			const table = ctx.data[String(ev(0))];
			if (args.length < 2) return nullish(table);
			const key = ev(1);
			if (key == null || !isRecord(table)) return null;
			return nullish(table[String(key)]);
		}
		case "active": {
			const p = ev(0);
			if (typeof p !== "string") return false;
			return ctx.isActive(resolveRef(p, ctx.scopes));
		}
		case "ctx": {
			const key = ev(0);
			const v = typeof key === "string" && key !== "" ? getIn(ctx.context, key) : void 0;
			return v == null ? args.length > 1 ? ev(1) : null : v;
		}
		case "arg": {
			if (ctx.args === void 0) throw new FormModelError("invalid definition", "`arg` is readable only inside a named action's steps");
			const key = ev(0);
			const v = typeof key === "string" && key !== "" ? getIn(ctx.args, key) : void 0;
			return v == null ? args.length > 1 ? ev(1) : null : v;
		}
	}
	const named = ctx.registry.getOperator(op);
	if (!named) throw new FormModelError("unknown operator", `"${op}" is not a core operator and is not registered`);
	return nullish(named.fn(...args.map((_, i) => ev(i))));
}
/**
* Static dependency extraction: every path an expression may read, as written
* (relative refs stay relative; `/x` becomes `x`).
*
* Inside the element expression of map/sum/count/… over a form path `P`, an
* element ref `qty` is recorded as `P.*.qty` (a whole-element ref as `P.*`),
* so editing an unrelated column of a 1,000-row table does not recompute a sum
* over another column. A change that replaces or resizes `P` still overlaps
* those patterns (it is their ancestor). Over a computed array (no path) the
* element refs add nothing: that array's own deps already cover them.
*
* `element` = the wildcard base of the innermost element scope (`null` when
* not inside one, `""` inside one whose array has no form path).
*/
function collectDeps(expr, element = null, out = []) {
	return depsAny(expr, element, out);
}
function depsAny(expr, element, out) {
	if (Array.isArray(expr)) {
		for (const e of expr) depsAny(e, element, out);
		return out;
	}
	if (!isOp(expr)) return out;
	const op = opName(expr);
	const raw = expr[op];
	const push = (p) => {
		if (!out.includes(p)) out.push(p);
	};
	const elementRef = (name) => {
		if (!element) return;
		push(name ? `${element}.${WILDCARD_SEGMENT}.${name}` : `${element}.${WILDCARD_SEGMENT}`);
	};
	if (op === "lit") return out;
	if (op === "$fn") {
		for (const d of depsOfEscape(raw)) push(d);
		return out;
	}
	if (op === "var") {
		const spec = Array.isArray(raw) ? raw[0] : raw;
		if (typeof spec !== "string") {
			if (spec != null) depsAny(spec, element, out);
			return out;
		}
		if (spec === "$index") return out;
		if (spec.startsWith("/")) push(spec.slice(1));
		else if (spec.startsWith(".") || element === null) push(spec);
		else if (spec === REDUCE_ACC || spec.startsWith(`${REDUCE_ACC}.`)) return out;
		else if (spec === REDUCE_CUR || spec.startsWith(`${REDUCE_CUR}.`)) elementRef(spec.slice(7).replace(/^\./, ""));
		else elementRef(spec);
		return out;
	}
	if (op === "ctx") {
		const [key, fallback] = argList(raw);
		push(typeof key === "string" && key !== "" ? `${CONTEXT_DEP_PREFIX}.${key}` : CONTEXT_DEP_PREFIX);
		if (typeof key !== "string") depsAny(key, element, out);
		depsAny(fallback, element, out);
		return out;
	}
	if (op === "active") {
		const p = argList(raw)[0];
		if (typeof p === "string") push(p.startsWith("/") ? p.slice(1) : p);
		return out;
	}
	const args = argList(raw);
	if (ELEMENT_OPS.has(op)) {
		const first = args[0];
		const ref = isOp(first) && opName(first) === "var" && typeof first.var === "string" ? first.var : null;
		const pathRef = ref !== null && ref !== "$index" && (element === null || ref.startsWith(".") || ref.startsWith("/"));
		const base = ref !== null && pathRef ? ref.startsWith("/") ? ref.slice(1) : ref : "";
		if (args.length) {
			if (args.length === 1 || !base) depsAny(first, element, out);
		}
		for (let i = 1; i < args.length; i++) depsAny(args[i], op === "reduce" && i === 2 ? element : base, out);
		return out;
	}
	for (const a of args) depsAny(a, element, out);
	return out;
}
/** Every operator name used in `expr` that is not a core operator (for loud `fromJSON` checks). */
function collectOperators(expr, out = /* @__PURE__ */ new Set()) {
	return operatorsAny(expr, out);
}
function operatorsAny(expr, out) {
	if (Array.isArray(expr)) {
		for (const e of expr) operatorsAny(e, out);
		return out;
	}
	if (!isOp(expr)) return out;
	const op = opName(expr);
	if (op === "lit" || op === "$fn") return out;
	if (!CORE_SET.has(op)) out.add(op);
	for (const a of argList(expr[op])) operatorsAny(a, out);
	return out;
}
//#endregion
export { CONTEXT_DEP_PREFIX, CORE_OPERATORS, INDEX_VAR, collectDeps, collectOperators, contextKeyOf, evaluate, isEmptyValue, isOp, opName, resolveRef, truthy };
