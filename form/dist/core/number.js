//#region src/core/number.ts
/** How an empty number input is stored. Canonical list for UIs and docs. */
const NUMBER_EMPTY = ["undefined", "null"];
/**
* Parse the raw text of a number input. Blank, partial (`"-"`, `"1e"`) or
* non-finite input yields the empty value of `policy` (`undefined` by default,
* or `null`); anything else is a finite number.
*/
function parseNumberInput(raw, policy = "undefined") {
	const empty = policy === "null" ? null : void 0;
	const text = raw.trim();
	if (text === "") return empty;
	const n = Number(text);
	return Number.isFinite(n) ? n : empty;
}
//#endregion
export { NUMBER_EMPTY, parseNumberInput };
