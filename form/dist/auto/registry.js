import { VALUE_KINDS } from "../core/value-types.js";
//#region src/auto/registry.ts
/**
* Value kind a widget edits (documentation + tooling; composites use it for
* `empty()`, the server decoder coerces posted text by it). The list is the
* core's {@link VALUE_KINDS}: the React-free decoder needs the same vocabulary.
*/
const WIDGET_VALUE_TYPES = VALUE_KINDS;
/** Build a registry from entries. */
function createWidgetRegistry(entries) {
	const map = new Map(entries.map((e) => [e.type, e]));
	return {
		get: (type) => map.get(type),
		types: () => [...map.keys()],
		extend: (more) => createWidgetRegistry([...map.values(), ...more])
	};
}
const MAX_COLS = 6;
const BREAKPOINTS = [
	"base",
	"sm",
	"md",
	"lg",
	"xl"
];
function isColCount(j) {
	return typeof j === "number" && Number.isInteger(j) && j >= 1 && j <= MAX_COLS;
}
function isSpan(j) {
	return j === "full" || isColCount(j);
}
/** Narrow a node's JSON `layout.span` to the grid's typed span; anything malformed is dropped (default span). */
function toSpan(j) {
	if (isSpan(j)) return j;
	if (typeof j !== "object" || j === null || Array.isArray(j)) return void 0;
	const out = {};
	for (const bp of BREAKPOINTS) {
		const v = j[bp];
		if (isSpan(v)) out[bp] = v;
	}
	return Object.keys(out).length ? out : void 0;
}
/** Narrow a JSON column count (section `cols`) to the grid's typed one. */
function toCols(j) {
	if (isColCount(j)) return j;
	if (typeof j !== "object" || j === null || Array.isArray(j)) return void 0;
	const out = {};
	for (const bp of BREAKPOINTS) {
		const v = j[bp];
		if (isColCount(v)) out[bp] = v;
	}
	return Object.keys(out).length ? out : void 0;
}
//#endregion
export { WIDGET_VALUE_TYPES, createWidgetRegistry, toCols, toSpan };
