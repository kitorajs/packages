import { COMPOSITE_CONTROLS_BOOLEAN, isCompositeKey } from "../core/model/composite.js";
import { createFormStore } from "../core/store.js";
import { TRUE_TEXTS } from "./decode.js";
//#region src/server/composite.ts
/** A posted control text as the composite's value: a boolean control reads `"true"` / `"on"`…, anything else stays text. */
function coerceControl(raw, type) {
	return COMPOSITE_CONTROLS_BOOLEAN.has(type) ? TRUE_TEXTS.has(raw.trim().toLowerCase()) : raw;
}
/**
* The decoded `values` with every posted composite key applied through its
* `write` steps (in post order). Keys that name no composite of `def` are
* ignored; a post without composite keys returns `values` unchanged.
*/
function applyCompositePosts(def, values, formData, opts = {}) {
	const posted = [];
	for (const [k, v] of formData.entries()) if (typeof v === "string" && isCompositeKey(k)) posted.push([k, v]);
	if (posted.length === 0) return values;
	const store = createFormStore({
		defaultValues: values,
		model: def,
		registry: opts.registry,
		loaders: opts.loaders
	});
	try {
		for (const [key, raw] of posted) {
			const c = store.getComposite(key);
			if (!c || !c.active || c.disabled || c.readOnly) continue;
			store.setComposite(key, coerceControl(raw, c.type));
		}
		return store.getValues();
	} finally {
		store.destroy();
	}
}
//#endregion
export { applyCompositePosts };
