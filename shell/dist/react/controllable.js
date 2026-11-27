"use client";
import { useCallback, useState } from "react";
//#region src/react/controllable.ts
/** `[value, setValue]` that respects a controlled `value`. */
function useControllableState({ value, defaultValue, onChange }) {
	const [own, setOwn] = useState(defaultValue);
	const controlled = value !== void 0;
	const set = useCallback((next) => {
		if (!controlled) setOwn(next);
		onChange?.(next);
	}, [controlled, onChange]);
	return [controlled ? value : own, set];
}
//#endregion
export { useControllableState };
