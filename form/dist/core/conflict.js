import { deepEqual, getIn, setIn } from "./path.js";
//#region src/core/conflict.ts
/** How a differing path came to differ (see the file header). */
const CONFLICT_KINDS = {
	mine: "mine",
	theirs: "theirs",
	both: "both"
};
/** Which side a true conflict keeps. */
const CONFLICT_PICKS = {
	mine: "mine",
	theirs: "theirs"
};
const isPlainObject = (x) => typeof x === "object" && x !== null && !Array.isArray(x) && Object.getPrototypeOf(x) === Object.prototype;
/** Leaf paths of the union of the three trees (objects recurse; anything else is a leaf). */
function leafPaths(trees, prefix, out) {
	const objects = trees.filter(isPlainObject);
	if (objects.length === 0 || objects.length !== trees.filter((t) => t !== void 0).length) {
		if (prefix) out.add(prefix);
		return;
	}
	const keys = /* @__PURE__ */ new Set();
	for (const o of objects) for (const k of Object.keys(o)) keys.add(k);
	for (const k of keys) leafPaths(trees.map((t) => isPlainObject(t) ? t[k] : void 0), prefix ? `${prefix}.${k}` : k, out);
}
/** Every path where `mine` and `theirs` differ, classified against `base`. Pure. */
function diffConflict(args) {
	const { base, mine, theirs } = args;
	const paths = /* @__PURE__ */ new Set();
	leafPaths([
		base,
		mine,
		theirs
	], "", paths);
	const rows = [];
	for (const path of paths) {
		const b = getIn(base, path);
		const m = getIn(mine, path);
		const t = getIn(theirs, path);
		if (deepEqual(m, t)) continue;
		const mineChanged = !deepEqual(m, b);
		const theirsChanged = !deepEqual(t, b);
		const kind = mineChanged && theirsChanged ? CONFLICT_KINDS.both : mineChanged ? CONFLICT_KINDS.mine : CONFLICT_KINDS.theirs;
		rows.push({
			path,
			kind,
			base: b,
			mine: m,
			theirs: t
		});
	}
	return rows;
}
/**
* The merged values: start from `theirs`, keep every `mine` row, and for each
* `both` row take `picks[path]` (default {@link CONFLICT_PICKS.mine}).
*/
function mergeConflict(theirs, rows, picks = {}) {
	let out = theirs;
	for (const r of rows) if (r.kind === CONFLICT_KINDS.mine || r.kind === CONFLICT_KINDS.both && (picks[r.path] ?? CONFLICT_PICKS.mine) === CONFLICT_PICKS.mine) out = setIn(out, r.path, r.mine);
	return out;
}
/**
* Accept the server's record as the new baseline (so the next submit carries
* ITS lock token) and keep this tab's kept changes as unsaved edits on top:
* `theirs` → baseline, merged values → current values (dirty where they differ).
* Then the user reviews and submits again. Returns the rows it resolved.
*/
function resolveConflict(store, theirs, picks = {}) {
	const rows = diffConflict({
		base: store.baseline(),
		mine: store.getValues(),
		theirs
	});
	const merged = mergeConflict(theirs, rows, picks);
	store.rebase(theirs);
	store.reset(merged, { keepBaseline: true });
	return rows;
}
//#endregion
export { CONFLICT_KINDS, CONFLICT_PICKS, diffConflict, mergeConflict, resolveConflict };
