"use client";
import { useCallback, useState } from "react";
//#region src/react/use-controllable.ts
/** `[value, setValue]` that reads the controlled value when given and keeps its own otherwise. */
function useControllable({ value, defaultValue, onChange, controlled }) {
	const [inner, setInner] = useState(defaultValue);
	const set = useCallback((next) => {
		setInner(next);
		onChange?.(next);
	}, [onChange]);
	return [controlled ?? value !== void 0 ? value : inner, set];
}
//#endregion
export { useControllable };
