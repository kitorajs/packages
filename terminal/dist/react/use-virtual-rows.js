"use client";
import { virtualWindow } from "../core/virtual.js";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
//#region src/react/use-virtual-rows.ts
/** A conservative first-paint viewport so SSR and the first client render show some rows. */
const INITIAL_VIEWPORT_PX = 600;
/** Tracks a scroll element and returns which fixed-height rows to render, re-rendering only when that band changes. */
function useVirtualRows({ count, rowHeight, overscan }) {
	const [element, setElement] = useState(null);
	const [metrics, setMetrics] = useState({
		scrollTop: 0,
		viewportHeight: INITIAL_VIEWPORT_PX
	});
	const frame = useRef(0);
	const ref = useCallback((el) => setElement(el), []);
	useLayoutEffect(() => {
		if (!element) return;
		const read = () => {
			frame.current = 0;
			setMetrics((prev) => prev.scrollTop === element.scrollTop && prev.viewportHeight === element.clientHeight ? prev : {
				scrollTop: element.scrollTop,
				viewportHeight: element.clientHeight
			});
		};
		read();
		const onScroll = () => {
			if (frame.current === 0) frame.current = requestAnimationFrame(read);
		};
		element.addEventListener("scroll", onScroll, { passive: true });
		const observer = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(read);
		observer?.observe(element);
		return () => {
			element.removeEventListener("scroll", onScroll);
			observer?.disconnect();
			if (frame.current !== 0) cancelAnimationFrame(frame.current);
			frame.current = 0;
		};
	}, [element]);
	return {
		...virtualWindow({
			count,
			rowHeight,
			scrollTop: metrics.scrollTop,
			viewportHeight: metrics.viewportHeight,
			overscan
		}),
		ref,
		element
	};
}
//#endregion
export { useVirtualRows };
