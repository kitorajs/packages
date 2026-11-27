//#region src/core/form-data.ts
/** Separator between path segments in a posted key (the canonical path spelling, `items.0.qty`). */
const FORM_KEY_SEPARATOR = ".";
/** The text a `true` boolean posts (what a checked checkbox's hidden input carries). */
const FORM_TRUE = "true";
const isBlob = (v) => typeof Blob !== "undefined" && v instanceof Blob;
function join(prefix, key) {
	return prefix === "" ? String(key) : `${prefix}.${key}`;
}
/**
* The entries `value` posts under `name` (see the module comment for the rules).
* `name` is a canonical dot path; `""` spreads an object's keys at the top level.
*/
function formEntries(name, value) {
	const out = [];
	const walk = (key, v) => {
		if (v === void 0 || v === null || v === false) return;
		if (v === true) {
			out.push([key, FORM_TRUE]);
			return;
		}
		if (typeof v === "number") {
			if (Number.isFinite(v)) out.push([key, String(v)]);
			return;
		}
		if (typeof v === "string") {
			out.push([key, v]);
			return;
		}
		if (typeof v === "bigint") {
			out.push([key, v.toString()]);
			return;
		}
		if (v instanceof Date) {
			if (!Number.isNaN(v.getTime())) out.push([key, v.toISOString()]);
			return;
		}
		if (isBlob(v)) {
			out.push([key, v]);
			return;
		}
		if (Array.isArray(v)) {
			v.forEach((item, i) => walk(join(key, i), item));
			return;
		}
		if (typeof v === "object") for (const [k, item] of Object.entries(v)) walk(join(key, k), item);
	};
	walk(name, value);
	return out;
}
/** Append every entry of `values` to `target` (a new `FormData` by default) and return it. */
function toFormData(values, target = new FormData()) {
	for (const [k, v] of formEntries("", values)) target.append(k, v);
	return target;
}
//#endregion
export { FORM_KEY_SEPARATOR, FORM_TRUE, formEntries, toFormData };
