//#region src/core/when.ts
const COMPARE_OPS = [
	"==",
	"!=",
	"<=",
	">=",
	"<",
	">"
];
/** A `when` string that does not parse; `position` is the character offset of the problem. */
var WhenParseError = class extends Error {
	input;
	position;
	constructor(input, position, reason) {
		super(`keyboard: when "${input}" at ${position}: ${reason}`);
		this.name = "WhenParseError";
		this.input = input;
		this.position = position;
	}
};
const WORD = /[A-Za-z_$][\w.$:-]*/y;
const NUMBER = /-?\d+(?:\.\d+)?/y;
const OPERATORS = [
	"&&",
	"||",
	"==",
	"!=",
	"=~",
	"<=",
	">=",
	"<",
	">",
	"!",
	"(",
	")"
];
function tokenize(input) {
	const tokens = [];
	let at = 0;
	while (at < input.length) {
		const ch = input.charAt(at);
		if (/\s/.test(ch)) {
			at++;
			continue;
		}
		if (ch === "'" || ch === "\"") {
			const end = input.indexOf(ch, at + 1);
			if (end < 0) throw new WhenParseError(input, at, "unterminated string");
			tokens.push({
				kind: "string",
				text: input.slice(at + 1, end),
				at
			});
			at = end + 1;
			continue;
		}
		const previous = tokens.at(-1);
		if (ch === "/" && previous?.kind === "op" && previous.text === "=~") {
			const match = /\/((?:\\.|[^/\\])+)\/([a-z]*)/y;
			match.lastIndex = at;
			const found = match.exec(input);
			if (!found?.[1]) throw new WhenParseError(input, at, "bad regular expression");
			try {
				tokens.push({
					kind: "regex",
					pattern: new RegExp(found[1], found[2]),
					at
				});
			} catch {
				throw new WhenParseError(input, at, "bad regular expression");
			}
			at = match.lastIndex;
			continue;
		}
		const op = OPERATORS.find((candidate) => input.startsWith(candidate, at));
		if (op !== void 0) {
			tokens.push({
				kind: "op",
				text: op,
				at
			});
			at += op.length;
			continue;
		}
		NUMBER.lastIndex = at;
		const number = NUMBER.exec(input);
		if (number) {
			tokens.push({
				kind: "number",
				value: Number(number[0]),
				at
			});
			at = NUMBER.lastIndex;
			continue;
		}
		WORD.lastIndex = at;
		const word = WORD.exec(input);
		if (word) {
			tokens.push({
				kind: "word",
				text: word[0],
				at
			});
			at = WORD.lastIndex;
			continue;
		}
		throw new WhenParseError(input, at, `unexpected "${ch}"`);
	}
	return tokens;
}
function isCompareOp(text) {
	return COMPARE_OPS.some((op) => op === text);
}
/** Parses a `when` string into its tree. Throws `WhenParseError`. */
function parseWhen(input) {
	const tokens = tokenize(input);
	let index = 0;
	const peek = () => tokens[index];
	const fail = (reason) => {
		throw new WhenParseError(input, peek()?.at ?? input.length, reason);
	};
	const isOp = (text) => {
		const token = peek();
		return token?.kind === "op" && token.text === text;
	};
	const isWord = (text) => {
		const token = peek();
		return token?.kind === "word" && token.text === text;
	};
	const parseValue = () => {
		const token = peek();
		index++;
		if (token?.kind === "string") return token.text;
		if (token?.kind === "number") return token.value;
		if (token?.kind === "word") return token.text === "true" ? true : token.text === "false" ? false : token.text;
		return fail("expected a value");
	};
	const parsePrimary = () => {
		const token = peek();
		if (isOp("(")) {
			index++;
			const inner = parseOr();
			if (!isOp(")")) fail("expected )");
			index++;
			return inner;
		}
		if (token?.kind !== "word") return fail("expected a context key");
		index++;
		if (token.text === "true" || token.text === "false") return {
			type: "literal",
			value: token.text === "true"
		};
		const key = token.text;
		const next = peek();
		if (next?.kind === "op" && isCompareOp(next.text)) {
			index++;
			return {
				type: "compare",
				key,
				op: next.text,
				value: parseValue()
			};
		}
		if (next?.kind === "op" && next.text === "=~") {
			index++;
			const regex = peek();
			if (regex?.kind !== "regex") return fail("expected /regex/ after =~");
			index++;
			return {
				type: "regex",
				key,
				pattern: regex.pattern
			};
		}
		const negated = isWord("not");
		if (negated) index++;
		if (isWord("in")) {
			index++;
			const list = peek();
			if (list?.kind !== "word") return fail("expected a context key after in");
			index++;
			return {
				type: "in",
				key,
				list: list.text,
				negated
			};
		}
		if (negated) fail("expected \"in\" after \"not\"");
		return {
			type: "key",
			key
		};
	};
	const parseUnary = () => {
		if (isOp("!")) {
			index++;
			return {
				type: "not",
				operand: parseUnary()
			};
		}
		return parsePrimary();
	};
	const parseChain = (op, type, next) => {
		const operands = [next()];
		while (isOp(op)) {
			index++;
			operands.push(next());
		}
		return operands.length === 1 && operands[0] ? operands[0] : {
			type,
			operands
		};
	};
	const parseAnd = () => parseChain("&&", "and", parseUnary);
	const parseOr = () => parseChain("||", "or", parseAnd);
	if (tokens.length === 0) fail("empty expression");
	const tree = parseOr();
	if (index < tokens.length) fail("unexpected token");
	return tree;
}
/** Truthiness of a context value: non-empty string, non-zero number, `true`, non-empty list. */
function isTruthy(value) {
	if (Array.isArray(value)) return value.length > 0;
	return Boolean(value);
}
function compare(value, op, literal) {
	if (op === "==" || op === "!=") {
		const equal = value === literal || value !== void 0 && value !== null && !Array.isArray(value) && String(value) === String(literal);
		return op === "==" ? equal : !equal;
	}
	const left = typeof value === "number" ? value : Number(value);
	const right = typeof literal === "number" ? literal : Number(literal);
	if (Number.isNaN(left) || Number.isNaN(right)) return false;
	if (op === "<") return left < right;
	if (op === "<=") return left <= right;
	if (op === ">") return left > right;
	return left >= right;
}
/** Evaluates a parsed tree against context keys. */
function evaluateNode(node, ctx) {
	switch (node.type) {
		case "key": return isTruthy(ctx.get(node.key));
		case "literal": return node.value;
		case "not": return !evaluateNode(node.operand, ctx);
		case "and": return node.operands.every((operand) => evaluateNode(operand, ctx));
		case "or": return node.operands.some((operand) => evaluateNode(operand, ctx));
		case "compare": return compare(ctx.get(node.key), node.op, node.value);
		case "regex": {
			const value = ctx.get(node.key);
			node.pattern.lastIndex = 0;
			return typeof value === "string" && node.pattern.test(value);
		}
		case "in": {
			const list = ctx.get(node.list);
			const value = ctx.get(node.key);
			const found = Array.isArray(list) && typeof value === "string" && list.includes(value);
			return node.negated ? !found : found;
		}
	}
}
/** Parsed strings, so a keymap of hundreds of rules parses each clause once. */
const COMPILED = /* @__PURE__ */ new Map();
/** The parsed tree of a `when` string, cached. Throws `WhenParseError`. */
function compileWhen(input) {
	const cached = COMPILED.get(input);
	if (cached) return cached;
	const tree = parseWhen(input);
	COMPILED.set(input, tree);
	return tree;
}
/** True when `when` holds for `ctx`; an absent clause always holds. */
function evaluateWhen(when, ctx) {
	if (when === void 0) return true;
	if (typeof when === "function") return when(ctx);
	return evaluateNode(compileWhen(when), ctx);
}
/** Several clauses that must all hold (`undefined` entries are skipped). */
function whenAll(...clauses) {
	return (ctx) => clauses.every((clause) => evaluateWhen(clause, ctx));
}
/** The clause as a conjunction of simple atoms, or `null` when it is not one (an `||`, a regex, a function). */
function conjunction(when) {
	if (when === void 0) return [];
	if (typeof when === "function") return null;
	let tree;
	try {
		tree = compileWhen(when);
	} catch {
		return null;
	}
	const atoms = [];
	const visit = (node) => {
		if (node.type === "and") return node.operands.every(visit);
		if (node.type === "key") atoms.push({
			key: node.key,
			kind: "truthy"
		});
		else if (node.type === "not" && node.operand.type === "key") atoms.push({
			key: node.operand.key,
			kind: "falsy"
		});
		else if (node.type === "compare" && (node.op === "==" || node.op === "!=")) atoms.push({
			key: node.key,
			kind: node.op === "==" ? "eq" : "ne",
			value: String(node.value)
		});
		else if (node.type !== "literal" || !node.value) return false;
		return true;
	};
	return visit(tree) ? atoms : null;
}
function contradicts(a, b) {
	if (a.key !== b.key) return false;
	if (a.kind === "truthy" && b.kind === "falsy" || a.kind === "falsy" && b.kind === "truthy") return true;
	if (a.kind === "eq" && b.kind === "eq") return a.value !== b.value;
	if (a.kind === "eq" && b.kind === "ne") return a.value === b.value;
	if (a.kind === "ne" && b.kind === "eq") return a.value === b.value;
	return false;
}
/**
* False only when the two clauses provably cannot hold together (`listFocus`
* vs `!listFocus`, `view == 'grid'` vs `view == 'list'`). Anything it cannot
* reason about (functions, `||`, regexes) counts as overlapping, so the
* conflict detector errs towards reporting.
*/
function whensMayOverlap(a, b) {
	const left = conjunction(a);
	const right = conjunction(b);
	if (left === null || right === null) return true;
	return !left.some((atom) => right.some((other) => contradicts(atom, other)));
}
/** The context keys a `when` clause reads, in first-seen order; `[]` for a function clause or one that does not parse (devtools list them next to their values). */
function whenKeys(when) {
	if (typeof when !== "string") return [];
	let node;
	try {
		node = compileWhen(when);
	} catch {
		return [];
	}
	const keys = /* @__PURE__ */ new Set();
	const walk = (current) => {
		switch (current.type) {
			case "literal": return;
			case "not":
				walk(current.operand);
				return;
			case "and":
			case "or":
				for (const operand of current.operands) walk(operand);
				return;
			case "key":
			case "compare":
			case "regex":
				keys.add(current.key);
				return;
			case "in":
				keys.add(current.key);
				keys.add(current.list);
				return;
		}
	};
	walk(node);
	return [...keys];
}
//#endregion
export { WhenParseError, compileWhen, evaluateNode, evaluateWhen, isTruthy, parseWhen, whenAll, whenKeys, whensMayOverlap };
