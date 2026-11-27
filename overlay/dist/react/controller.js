"use client";
import { EntryContext, useProviderValue } from "./context.js";
import { useContext, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
//#region src/react/controller.ts
/**
* The controller of the nearest enclosing overlay. `R` is declared by the
* caller, like any context value; it must match the opener's result type
* (`<Overlay onResult>` / `useOverlayScope().open<R>`). Throws outside an overlay.
*/
function useOverlay() {
	const ctx = useContext(EntryContext);
	if (!ctx) throw new Error("overlay: useOverlay() must be called inside an overlay's content");
	const { stack, id, ticket } = ctx;
	const entry = useSyncExternalStore(stack.subscribe, () => stack.get(id), () => stack.get(id));
	return useMemo(() => ({
		id,
		status: entry?.status ?? "closed",
		busy: entry?.busy ?? false,
		error: entry?.error,
		resolve: (value) => ticket.resolve(value),
		close: (reason = "close-button") => stack.requestClose(id, reason),
		run: (fn) => stack.run(id, fn),
		setBusy: (busy) => {
			if (stack.get(id)) stack.setBusy(id, busy);
		}
	}), [
		stack,
		id,
		ticket,
		entry
	]);
}
/**
* Registers `guard` on the nearest overlay while mounted. Pass a new
* object every render freely: the latest one is read at check time, and the
* registration only changes when the guard switches between set and null.
*/
function useCloseGuard(guard) {
	const ctx = useContext(EntryContext);
	if (!ctx) throw new Error("overlay: useCloseGuard() must be called inside an overlay's content");
	const { stack, id } = ctx;
	const latest = useRef(guard);
	useEffect(() => {
		latest.current = guard;
	});
	const enabled = guard !== null;
	useEffect(() => {
		if (!enabled || !stack.get(id)) return void 0;
		return stack.addGuard(id, {
			dirty: () => latest.current?.dirty() ?? false,
			check: (attempt) => latest.current?.check(attempt) ?? "allow"
		});
	}, [
		stack,
		id,
		enabled
	]);
}
/**
* What an outside press does on an entry opened with `dismiss={{ outside:
* "resolve" }}` (O12): usually `() => ctl.resolve(draft)`, so clicking away
* saves. The latest function is called; registered while mounted.
*/
function useOutsideCommit(commit) {
	const ctx = useContext(EntryContext);
	if (!ctx) throw new Error("overlay: useOutsideCommit() must be called inside an overlay's content");
	const { stack, id } = ctx;
	const latest = useRef(commit);
	useEffect(() => {
		latest.current = commit;
	});
	useEffect(() => stack.get(id) ? stack.addOutsideCommit(id, () => latest.current()) : void 0, [stack, id]);
}
/**
* The common guard: dirty while `isDirty()` says so, and then asks the user
* (copy from `spec`, gaps from the `overlay.*` catalog) before any close.
*/
function dirtyGuard(isDirty, spec = {}) {
	return {
		dirty: isDirty,
		check: () => ({ confirm: spec })
	};
}
/** Every entry in the provider's stack, in paint order (devtools, a "n open" badge, tests). */
function useOverlayEntries() {
	const { stack } = useProviderValue().runtime;
	return useSyncExternalStore(stack.subscribe, stack.getSnapshot, stack.getSnapshot);
}
//#endregion
export { dirtyGuard, useCloseGuard, useOutsideCommit, useOverlay, useOverlayEntries };
