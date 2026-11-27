"use client";
import { useState } from "react";
//#region src/react/controllable.ts
/** `[value, setValue]` that reads `controlled` when it is defined and keeps its own state otherwise. */
function useControllableState(controlled, defaultValue, onChange) {
	const [own, setOwn] = useState(defaultValue);
	const isControlled = controlled !== void 0;
	const set = (next) => {
		if (!isControlled) setOwn(next);
		onChange?.(next);
	};
	return [isControlled ? controlled : own, set];
}
//#endregion
export { useControllableState };
