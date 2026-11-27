//#region src/core/conditions.ts
/** Operators the panel offers; the label is what the menu shows. */
const CONDITION_OPS = {
	eq: "is",
	neq: "is not",
	gt: "is greater than",
	lt: "is less than",
	filled: "is filled",
	empty: "is empty"
};
/** Operators that compare against a value (the others take none). */
const VALUE_OPS = /* @__PURE__ */ new Set([
	"eq",
	"neq",
	"gt",
	"lt"
]);
const ENGINE_OP = {
	eq: "==",
	neq: "!=",
	gt: ">",
	lt: "<"
};
/** The JSON Logic expression for a simple condition. */
function toExpr(c) {
	const ref = { var: c.field };
	switch (c.op) {
		case "filled": return { filled: ref };
		case "empty": return { empty: ref };
		default: return { [ENGINE_OP[c.op]]: [ref, c.value ?? ""] };
	}
}
function isPlainObject(v) {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}
/** The field a `{var: name}` reads, else null. */
function varName(e) {
	if (!isPlainObject(e)) return null;
	const keys = Object.keys(e);
	return keys.length === 1 && keys[0] === "var" && typeof e.var === "string" ? e.var : null;
}
function isScalar(v) {
	return typeof v === "string" || typeof v === "number" || typeof v === "boolean";
}
/** Read an expression back as a simple condition; null when it is anything richer. */
function parseCondition(expr) {
	if (!isPlainObject(expr)) return null;
	const keys = Object.keys(expr);
	if (keys.length !== 1) return null;
	const op = keys[0];
	const arg = expr[op];
	if (op === "filled" || op === "empty") {
		const field = varName(arg);
		return field === null ? null : {
			field,
			op
		};
	}
	const simple = Object.keys(ENGINE_OP).find((k) => ENGINE_OP[k] === op);
	if (simple === void 0 || !Array.isArray(arg) || arg.length !== 2) return null;
	const field = varName(arg[0]);
	const value = arg[1];
	if (field === null || !isScalar(value)) return null;
	return {
		field,
		op: simple,
		value
	};
}
/** One-line reading of a condition for the canvas ("when plan is pro"). */
function describeCondition(expr) {
	if (expr === void 0) return "";
	const c = parseCondition(expr);
	if (!c) return "a custom expression";
	return VALUE_OPS.has(c.op) ? `${c.field} ${CONDITION_OPS[c.op]} ${JSON.stringify(c.value ?? "")}` : `${c.field} ${CONDITION_OPS[c.op]}`;
}
/** Coerce the text a user typed into the value a condition on a field of `type` should compare. */
function coerceConditionValue(text, type) {
	if (type === "number" || type === "slider" || type === "stepper") {
		const n = Number(text);
		return text.trim() !== "" && Number.isFinite(n) ? n : text;
	}
	if (type === "checkbox" || type === "switch") return text === "true";
	return text;
}
//#endregion
export { CONDITION_OPS, VALUE_OPS, coerceConditionValue, describeCondition, parseCondition, toExpr };
