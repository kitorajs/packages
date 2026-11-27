"use client";
import { useCallback, useRef, useState } from "react";
//#region src/react/controllable.ts
/** An updater function rather than a value; the kit's state values (objects, numbers) are never functions. */
function isUpdater(next) {
	return typeof next === "function";
}
/** Controlled-or-uncontrolled state: uses `value` when defined, else its own state seeded by `defaultValue`; the setter calls `onChange` in both modes. */
function useControllable(value, defaultValue, onChange) {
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
export { useControllable };
