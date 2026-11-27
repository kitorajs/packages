//#region src/core/sub-form.ts
/**
* The scratch store's starting values: the parent's value at `scope` now, or
* `fallback` when the parent has none there yet (a first-time setup).
*/
function subFormSeed(parent, scope, fallback) {
	const current = parent.getValue(scope);
	return isObjectOf(current, fallback) ? current : fallback;
}
/**
* {@link subFormSeed} for a slice addressed at runtime (a repeater row the
* dialog was opened from, where the path carries a row index the types cannot
* know): `current` when it is an object, else `fallback`.
*/
function subFormSeedFrom(current, fallback) {
	return isObjectOf(current, fallback) ? current : fallback;
}
/** `current` is an object value for the slice (the parent's own value at that path, typed by the store's contract). */
function isObjectOf(current, _shape) {
	return typeof current === "object" && current !== null;
}
/** Write `p` with its own typed value (the union member keeps path and value correlated). */
function writeOne(parent, w) {
	parent.setValue(w.path, w.value, { origin: "user" });
}
/**
* Write a finished sub-form into the parent: the slice at `scope` plus every
* `also` write, as one user batch (one undo step, one change event).
*/
function commitSubForm(parent, scope, values, also = []) {
	parent.batch(() => {
		parent.setValue(scope, values, { origin: "user" });
		for (const w of also) writeOne(parent, w);
	}, { origin: "user" });
}
/** Refuse a dotted (nested) key: the scratch store is flat by contract. */
function assertTopLevel(keys) {
	const nested = keys.find((k) => k.includes("."));
	if (nested !== void 0) throw new Error(`form-core: sub-form pick takes top-level keys only, got "${nested}" (use \`scope\` for a nested slice)`);
}
/** True when the parent's value tree holds `key` (a key it never had is not created by a commit). */
function parentHas(parent, key) {
	return Object.prototype.hasOwnProperty.call(parent.getValues(), key);
}
/**
* The scratch store's starting values for a pick sub-form: each picked key's
* current parent value, or its `fallback` value when the parent has none there.
*/
function subFormSeedPick(parent, keys, fallback) {
	assertTopLevel(keys);
	const seed = { ...fallback };
	for (const k of keys) {
		const current = parent.getValue(k);
		if (parentHas(parent, k) && current !== void 0) seed[k] = current;
	}
	return seed;
}
/**
* Write a finished pick sub-form into the parent: every picked key the parent
* holds, plus every `also` write, as ONE user batch (one undo step, one change
* event listing each written path). A picked key the parent does not hold is
* skipped, never created.
*/
function commitSubFormPick(parent, keys, values, also = []) {
	assertTopLevel(keys);
	parent.batch(() => {
		for (const k of keys) if (parentHas(parent, k)) parent.setValue(k, values[k], { origin: "user" });
		for (const w of also) writeOne(parent, w);
	}, { origin: "user" });
}
//#endregion
export { commitSubForm, commitSubFormPick, subFormSeed, subFormSeedFrom, subFormSeedPick };
