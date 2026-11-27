"use client";
import { useCallback, useRef, useState } from "react";
//#region src/react/use-controllable.ts
/**
* `[value, setValue, getLatest]`: reads `value` when the caller passes one (controlled) and its own
* state otherwise. `setValue` always reports through `onChange`; uncontrolled, it also updates.
* `getLatest` returns the newest value, including one set earlier in the same event before React
* re-rendered (two files added in one drop both see the first).
*/
function useControllable(value, defaultValue, onChange) {
	const [inner, setInner] = useState(defaultValue);
	const controlled = value !== void 0;
	const current = controlled ? value : inner;
	const latest = useRef(current);
	latest.current = current;
	const changeRef = useRef(onChange);
	changeRef.current = onChange;
	return [
		current,
		useCallback((next) => {
			latest.current = next;
			if (!controlled) setInner(next);
			changeRef.current?.(next);
		}, [controlled]),
		useCallback(() => latest.current, [])
	];
}
//#endregion
export { useControllable };
