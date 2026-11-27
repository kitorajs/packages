"use client";
import { useState } from "react";
//#region src/react/use-controllable-state.ts
/** `[value, setValue]` that reads `value` when controlled and its own state otherwise, and always reports through `onChange`. */
function useControllableState({ value, defaultValue, onChange }) {
	const [own, setOwn] = useState(defaultValue);
	const controlled = value !== void 0;
	const current = controlled ? value : own;
	const set = (next) => {
		if (!controlled) setOwn(next);
		onChange?.(next);
	};
	return [current, set];
}
//#endregion
export { useControllableState };
