"use client";
import { useCallback, useRef, useState } from "react";
//#region src/react/controllable.ts
/** `value` wins when given; otherwise the component keeps its own state seeded by `initial`. */
function useControllable(value, initial, onChange) {
	const [own, setOwn] = useState(initial);
	const controlled = value !== void 0;
	const current = controlled ? value : own;
	const latest = useRef(onChange);
	latest.current = onChange;
	return [current, useCallback((next) => {
		if (!controlled) setOwn(next);
		latest.current?.(next);
	}, [controlled])];
}
//#endregion
export { useControllable };
