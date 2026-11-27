//#region src/fields/views.ts
/** Default separator of {@link views.commaList}: the wire format the rebuilds store (`"pos,web"`). */
const COMMA_LIST_SEPARATOR = ",";
/**
* A `string[]` control (multi-select, checkbox group) over a separator-joined
* string. Empty / non-string stored values read as `[]`; blanks are dropped on
* read so `"a,,b"` and `"a, b"` both show `["a", "b"]`.
*/
function commaList(separator = ",") {
	return {
		get: (stored) => typeof stored === "string" ? stored.split(separator).map((s) => s.trim()).filter((s) => s !== "") : [],
		set: (control) => Array.isArray(control) ? control.filter((s) => typeof s === "string").join(separator) : ""
	};
}
/**
* A choice control (radio, segmented, select) whose option values are string
* keys over stored values of any type: `choice({ yes: true, no: false })` shows
* `"yes"` for a stored `true` and writes `true` when "yes" is picked. A stored
* value with no key reads as `""` (nothing selected); an unknown key writes nothing.
*/
function choice(map) {
	const entries = Object.entries(map);
	return {
		get: (stored) => entries.find(([, v]) => Object.is(v, stored))?.[0] ?? "",
		set: (control, prev) => typeof control === "string" && Object.prototype.hasOwnProperty.call(map, control) ? map[control] : prev
	};
}
/**
* A switch / checkbox over a non-boolean value: on while the stored value is
* non-empty (not `off`, null, undefined, `""` or `[]`). Turning it off writes
* `off`; turning it on keeps a non-empty previous value, else writes `on`.
*/
function nonEmpty(off, on = true) {
	const isOn = (v) => !(Object.is(v, off) || v === null || v === void 0 || v === "" || Array.isArray(v) && v.length === 0);
	return {
		get: (stored) => isOn(stored),
		set: (control, prev) => control === true ? isOn(prev) ? prev : on : off
	};
}
/** The opt-in view helpers: `view={views.commaList()}`. */
const views = {
	commaList,
	choice,
	nonEmpty
};
//#endregion
export { COMMA_LIST_SEPARATOR, views };
