"use client";
import { useCallback, useRef, useState } from "react";
//#region src/react/controllable.ts
/** `[value, set]` where `value` is `controlled` when given, else the component's own state. */
function useControllable(controlled, defaultValue, onChange) {
	const [own, setOwn] = useState(defaultValue);
	const latest = useRef(onChange);
	latest.current = onChange;
	const set = useCallback((next) => {
		setOwn(next);
		latest.current?.(next);
	}, []);
	return [controlled === void 0 ? own : controlled, set];
}
//#endregion
export { useControllable };
