import { parseLiteral, serialToIso } from "./values.js";
import { isFormula, shiftFormula } from "./formula.js";
//#region src/core/fill.ts
/** Which way the handle was dragged. */
const FILL_DIRECTIONS = [
	"down",
	"up",
	"right",
	"left"
];
const TRAILING_NUMBER = /^(.*?)(\d+)$/;
function laneKind(source) {
	const inputs = source.map((c) => c?.input ?? "");
	if (inputs.length >= 2 && inputs.every((s) => s !== "" && !isFormula(s))) {
		const lits = inputs.map(parseLiteral);
		const nums = lits.map((l) => l.value);
		if (nums.every((n) => typeof n === "number")) {
			const first = Number(nums[0]);
			return {
				kind: "number",
				first,
				step: (Number(nums[nums.length - 1]) - first) / (nums.length - 1),
				date: lits.every((l) => l.inferred === "date")
			};
		}
	}
	if (inputs.length >= 1 && inputs.every((s) => s !== "" && !isFormula(s) && typeof parseLiteral(s).value === "string")) {
		const parts = inputs.map((s) => TRAILING_NUMBER.exec(s));
		const prefix = parts[0]?.[1];
		if (prefix !== void 0 && parts.every((p) => p && p[1] === prefix)) {
			const numbers = parts.map((p) => Number(p?.[2]));
			const first = numbers[0] ?? 0;
			return {
				kind: "text-number",
				prefix,
				first,
				step: numbers.length >= 2 ? ((numbers[numbers.length - 1] ?? first) - first) / (numbers.length - 1) : 1,
				width: parts[0]?.[2]?.length ?? 1
			};
		}
	}
	return { kind: "copy" };
}
/**
* The cells a fill writes for one lane. `offsets` are positions relative to the
* source's first cell (`n, n+1, …` going down or right; `-1, -2, …` going up or left).
* `axis` says how one offset step moves a formula: by rows or by columns.
*/
function fillLane(source, offsets, axis) {
	const n = source.length;
	if (n === 0) return offsets.map(() => void 0);
	const kind = laneKind(source);
	return offsets.map((i) => {
		const srcIndex = (i % n + n) % n;
		const src = source[srcIndex];
		const format = src?.format;
		const withFormat = (input) => format ? {
			input,
			format
		} : { input };
		switch (kind.kind) {
			case "number": {
				const v = kind.first + kind.step * i;
				return withFormat(kind.date ? serialToIso(v) : String(Number(v.toPrecision(12))));
			}
			case "text-number": {
				const v = Math.round(kind.first + kind.step * i);
				const digits = String(Math.abs(v)).padStart(kind.width, "0");
				return withFormat(`${kind.prefix}${v < 0 ? "-" : ""}${digits}`);
			}
			case "copy": {
				if (!src) return void 0;
				const delta = i - srcIndex;
				if (!isFormula(src.input)) return src;
				return withFormat(axis === "row" ? shiftFormula(src.input, delta, 0) : shiftFormula(src.input, 0, delta));
			}
		}
	});
}
//#endregion
export { FILL_DIRECTIONS, fillLane };
