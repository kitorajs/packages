"use client";
import { observeScrollMetrics } from "../dom/scroll-metrics.js";
import * as React from "react";
//#region src/react/useScrollMetrics.ts
/** Reads `element`'s scrollTop and clientHeight on scroll and on resize; `enabled: false` stops listening. */
function useScrollMetrics(element, enabled = true) {
	const [scroll, setScroll] = React.useState({
		top: 0,
		height: 0
	});
	React.useEffect(() => {
		if (!element || !enabled) return void 0;
		return observeScrollMetrics(element, ({ top, height }) => setScroll((previous) => previous.top === top && previous.height === height ? previous : {
			top,
			height
		}));
	}, [element, enabled]);
	return scroll;
}
//#endregion
export { useScrollMetrics };
