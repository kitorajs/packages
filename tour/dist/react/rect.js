"use client";
import { observeRect, viewportSize } from "../dom/target.js";
import { useEffect, useState } from "react";
//#region src/react/rect.ts
/** The element's live viewport rect, following scroll, resize and layout shifts; null when there is no element. */
function useTargetRect(el) {
	const [rect, setRect] = useState(null);
	useEffect(() => {
		if (!el) {
			setRect(null);
			return;
		}
		return observeRect(el, setRect);
	}, [el]);
	return el ? rect : null;
}
/** The window's inner size, updated on resize; zero until mounted. */
function useViewportSize() {
	const [size, setSize] = useState({
		width: 0,
		height: 0
	});
	useEffect(() => {
		const update = () => setSize(viewportSize());
		update();
		window.addEventListener("resize", update);
		return () => window.removeEventListener("resize", update);
	}, []);
	return size;
}
//#endregion
export { useTargetRect, useViewportSize };
