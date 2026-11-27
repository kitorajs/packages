"use client";
import { observeWidth } from "../dom/index.js";
import { useLayoutEffect, useRef, useState } from "react";
//#region src/react/use-width.ts
/**
* Tracks an element's content width with a ResizeObserver. Starts at `fallback` so server render and
* the first client paint lay out at a sensible size before the real width arrives.
*/
function useWidth(fallback = 600) {
	const ref = useRef(null);
	const [width, setWidth] = useState(fallback);
	useLayoutEffect(() => {
		const el = ref.current;
		return el ? observeWidth(el, setWidth) : void 0;
	}, []);
	return [ref, width];
}
//#endregion
export { useWidth };
