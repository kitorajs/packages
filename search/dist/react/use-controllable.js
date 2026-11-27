"use client";
import { useCallback, useRef, useState } from "react";
//#region src/react/use-controllable.ts
/** `[value, setValue]` that follows `value` when it is defined, else internal state. `setValue` always calls `onChange`. */
function useControllableState(value, defaultValue, onChange) {
	const [own, setOwn] = useState(defaultValue);
	const controlled = value !== void 0;
	const current = controlled ? value : own;
	const onChangeRef = useRef(onChange);
	onChangeRef.current = onChange;
	return [current, useCallback((next) => {
		if (!controlled) setOwn(next);
		onChangeRef.current?.(next);
	}, [controlled])];
}
//#endregion
export { useControllableState };
