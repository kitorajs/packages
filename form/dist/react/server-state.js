"use client";
import { getIn, setIn } from "../core/path.js";
import { createContext } from "react";
//#region src/react/server-state.ts
/** True inside a `<Form action>`: array Add/Remove render as `$intent` submit buttons (no-JS round trip). */
const ProgressiveFormContext = /* @__PURE__ */ createContext(false);
const waiters = /* @__PURE__ */ new WeakMap();
/** `<Form action>`: the next FormState for `store` settles this submit. */
function awaitServerState(store, waiter) {
	waiters.set(store, waiter);
}
const isPlain = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
/** Posted values over the defaults: objects merge key by key, arrays and leaves are replaced (a post holds every row). */
function mergePosted(defaults, posted) {
	let out = defaults;
	const walk = (prefix, v) => {
		for (const [k, x] of Object.entries(v)) {
			const p = prefix === "" ? k : `${prefix}.${k}`;
			if (isPlain(x) && isPlain(getIn(out, p))) walk(p, x);
			else out = setIn(out, p, x);
		}
	};
	walk("", posted);
	return out;
}
/** Apply a FormState that no submit awaits: values (if any were posted) + the restored outcome. */
function restore(store, state) {
	if (Object.keys(state.values).length > 0) store.applyExternal(mergePosted(store.getValues(), state.values), { origin: "external" });
	if (state.status === "idle") return;
	store.restoreSubmit({
		status: state.status,
		result: state.result,
		error: state.error,
		issues: state.issues
	});
}
/**
* Deliver a FormState to `store`: to the submit waiting for it (JS path), or
* merged in place (no-JS path). Returns which path it took.
*/
function deliverServerState(store, state) {
	const waiter = waiters.get(store);
	if (waiter) {
		waiters.delete(store);
		waiter(state);
		return "awaited";
	}
	restore(store, state);
	return "restored";
}
//#endregion
export { ProgressiveFormContext, awaitServerState, deliverServerState, mergePosted };
