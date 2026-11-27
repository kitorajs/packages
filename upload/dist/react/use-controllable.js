"use client";
import { useCallback, useRef, useState } from "react";
//#region src/react/use-controllable.ts
/** A function argument is an updater: the kit never stores functions as state. */
function isUpdater(next) {
	return typeof next === "function";
}
/** `[value, setValue]` that defers to `value` when it is given. */
function useControllableState({ value, defaultValue, onChange }) {
	const [inner, setInner] = useState(defaultValue);
	const controlled = value !== void 0;
	const current = controlled ? value : inner;
	const latest = useRef(current);
	latest.current = current;
	const onChangeRef = useRef(onChange);
	onChangeRef.current = onChange;
	return [current, useCallback((next) => {
		const resolved = isUpdater(next) ? next(latest.current) : next;
		if (Object.is(resolved, latest.current)) return;
		latest.current = resolved;
		if (!controlled) setInner(resolved);
		onChangeRef.current?.(resolved);
	}, [controlled])];
}
//#endregion
export { useControllableState };
