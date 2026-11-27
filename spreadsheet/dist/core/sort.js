import { isError } from "./values.js";
//#region src/core/sort.ts
/** The ways a sort runs: `asc` for A→Z, `desc` for Z→A. */
const SORT_DIRECTIONS = ["asc", "desc"];
const collator = /* @__PURE__ */ new Intl.Collator("en", {
	sensitivity: "base",
	numeric: true
});
function rank(v) {
	if (typeof v === "number") return 0;
	if (typeof v === "string") return v === "" ? 4 : 1;
	if (typeof v === "boolean") return 2;
	if (v !== null && isError(v)) return 3;
	return 4;
}
/** Compare two values ascending; blanks are not handled here (see {@link sortOrder}). */
function compareValues(a, b) {
	const ra = rank(a);
	const rb = rank(b);
	if (ra !== rb) return ra - rb;
	if (typeof a === "number" && typeof b === "number") return a - b;
	if (typeof a === "string" && typeof b === "string") return collator.compare(a, b);
	if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b);
	return 0;
}
/** The order rows should take: `keys[i]` is row i's sort value; returns the old row indices in new order. */
function sortOrder(keys, direction) {
	const blank = (v) => v === null || v === "";
	const sign = direction === "asc" ? 1 : -1;
	return keys.map((v, i) => ({
		v,
		i
	})).toSorted((a, b) => {
		const ab = blank(a.v);
		const bb = blank(b.v);
		if (ab || bb) return ab === bb ? a.i - b.i : ab ? 1 : -1;
		return sign * compareValues(a.v, b.v) || a.i - b.i;
	}).map((x) => x.i);
}
//#endregion
export { SORT_DIRECTIONS, compareValues, sortOrder };
