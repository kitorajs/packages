"use client";
import { useCallback, useRef, useState } from "react";
//#region src/react/controllable.ts
/**
* `[value, setValue]` that follows `value` when it is defined and keeps local state otherwise.
* `setValue` takes a value or an updater; it calls `onChange` either way and updates local state
* only when uncontrolled, so a controlled parent that ignores the change keeps the old value.
*/
function useControllableState({ value, defaultValue, onChange }) {
	const [local, setLocal] = useState(defaultValue);
	const controlled = value !== void 0;
	const current = controlled ? value : local;
	const latest = useRef(current);
	latest.current = current;
	const onChangeRef = useRef(onChange);
	onChangeRef.current = onChange;
	return [current, useCallback((next) => {
		const resolved = isUpdater(next) ? next(latest.current) : next;
		if (Object.is(resolved, latest.current)) return;
		latest.current = resolved;
		if (!controlled) setLocal(resolved);
		onChangeRef.current?.(resolved);
	}, [controlled])];
}
/** Whether a `setValue` argument is an updater. A state that is itself a function must be wrapped (`() => fn`). */
function isUpdater(next) {
	return typeof next === "function";
}
//#endregion
export { useControllableState };
