"use client";
import { BUSY_STATUSES } from "../core/types.js";
import { normalizePath } from "../core/path.js";
import { FormContext, useResolvedName } from "./context.js";
import { useCallback, useContext, useEffect, useRef, useSyncExternalStore } from "react";
//#region src/react/observe.ts
const isEventSource = (x) => typeof x === "object" && x !== null && !Array.isArray(x) && "onEvent" in x && typeof x.onEvent === "function";
/** Narrow an event to the subscribed types. */
function isEventOf(e, types) {
	return types.includes(e.type);
}
/** The store from context, or a loud error when there is none and none was passed. */
function useStoreOr(store, hook) {
	const ctx = useContext(FormContext);
	const out = store ?? ctx;
	if (!out) throw new Error(`form-react: ${hook} needs a store argument or a <Form> around it.`);
	return out;
}
function useFormEvent(a, b, c) {
	const explicit = isEventSource(a) ? a : void 0;
	const typeArg = isEventSource(a) ? b : a;
	const handler = isEventSource(a) ? c : typeof b === "function" ? b : void 0;
	const store = useStoreOr(explicit, "useFormEvent");
	const latest = useRef(handler);
	latest.current = handler;
	const types = typeof typeArg === "string" ? [typeArg] : Array.isArray(typeArg) ? typeArg : [];
	const typesKey = types.join(",");
	const latestTypes = useRef(types);
	latestTypes.current = types;
	useEffect(() => {
		const list = typesKey.split(",");
		return store.onEvent((e) => {
			if (!list.includes(e.type)) return;
			if (isEventOf(e, latestTypes.current)) latest.current?.(e);
		});
	}, [store, typesKey]);
}
/** Event types after which a form-level aggregate may have changed (focus never changes one). */
const AGGREGATE_EVENTS = /* @__PURE__ */ new Set([
	"change",
	"validate",
	"status",
	"reset",
	"commit",
	"errors",
	"blur",
	"step",
	"context",
	"messages"
]);
/**
* Select a derived snapshot of the form: `useFormSnapshot(form, (f) => f.serialize({ redact: true }), deepEqual)`.
* The result is cached by `isEqual`, so an object selector neither tears nor
* loops. With `paths`, it re-runs only when one of those paths changes (a spy
* on the selector proves keystrokes elsewhere do not run it); without, on
* form-level aggregate events.
*/
function useFormSnapshot(store, selector, isEqual = Object.is, opts) {
	const latest = useRef(selector);
	latest.current = selector;
	const eq = useRef(isEqual);
	eq.current = isEqual;
	const cache = useRef(null);
	const stale = useRef(true);
	const pathsKey = opts?.paths?.join("\0") ?? null;
	const subscribe = useCallback((cb) => {
		const notify = () => {
			stale.current = true;
			cb();
		};
		stale.current = true;
		if (pathsKey === null) return store.onEvent((e) => AGGREGATE_EVENTS.has(e.type) && notify());
		const offs = pathsKey.split("\0").map((p) => store.subscribe(p, notify));
		return () => {
			for (const off of offs) off();
		};
	}, [store, pathsKey]);
	const getSnapshot = useCallback(() => {
		const prev = cache.current;
		if (prev && prev.store === store && !stale.current) return prev.value;
		stale.current = false;
		const next = latest.current(store);
		if (prev && prev.store === store && eq.current(prev.value, next)) return prev.value;
		cache.current = {
			value: next,
			store
		};
		return next;
	}, [store]);
	return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
/** One value of a store, typed: `useFormValue(form, "total")` → `FieldValue<T, "total">`. Re-renders only when that path changes. */
function useFormValue(store, path) {
	const canonical = normalizePath(path);
	const subscribe = useCallback((cb) => store.subscribe(canonical, cb), [store, canonical]);
	const getSnapshot = useCallback(() => store.getState(path).value, [store, path]);
	return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
const metaEqual = (a, b) => a.valid === b.valid && a.dirty === b.dirty && a.submitting === b.submitting && a.status === b.status;
/** `{ valid, dirty, submitting, status }`, shallow-equal, so it re-renders only when one of them flips. */
function useFormMeta(store) {
	return useFormSnapshot(useStoreOr(store, "useFormMeta"), (f) => ({
		valid: f.getIssues().length === 0,
		dirty: f.isDirty(),
		submitting: BUSY_STATUSES.has(f.getStatus()),
		status: f.getStatus()
	}), metaEqual);
}
const scopeEqual = (a, b) => a.filled === b.filled && a.total === b.total && a.required === b.required && a.requiredFilled === b.requiredFilled && a.valid === b.valid && a.dirty === b.dirty && a.complete === b.complete;
function useScopeStatus(a, b) {
	const explicit = typeof a === "string" ? void 0 : a;
	const scope = useResolvedName(typeof a === "string" ? a : b ?? "");
	return useFormSnapshot(useStoreOr(explicit, "useScopeStatus"), (f) => f.scopeStatus(scope), scopeEqual);
}
/**
* Bind a form to a host-owned value (as in the
* editor-embedded demo). Host changes apply with origin `"external"` and
* are never written back (no echo loop); only USER edits call `set`. Host-owned
* undo just pushes a new value in. Returns the unbind function.
*/
function bindExternal(store, source) {
	const pull = () => {
		const next = source.get();
		if (next !== store.getValues()) store.applyExternal(next, { origin: "external" });
	};
	const offHost = source.subscribe(pull);
	const offForm = store.onEvent((e) => {
		if (e.type === "change" && e.origin === "user") source.set(store.getValues());
	});
	return () => {
		offHost();
		offForm();
	};
}
//#endregion
export { bindExternal, useFormEvent, useFormMeta, useFormSnapshot, useFormValue, useScopeStatus };
