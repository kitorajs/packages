"use client";
import { nextBottomNavScroll } from "../core/bottom-nav.js";
import { useEffect, useRef, useState } from "react";
//#region src/react/hide-on-scroll.ts
/** The default scroll container of a bar: its shell's main region, else the window. */
function defaultTarget(bar) {
	return bar?.closest("[data-shell]")?.querySelector("[data-shell-main]") ?? (typeof window === "undefined" ? null : window);
}
function offsets(target) {
	if (target instanceof Window) {
		const doc = target.document.documentElement;
		return {
			top: target.scrollY,
			maxTop: doc.scrollHeight - target.innerHeight
		};
	}
	return {
		top: target.scrollTop,
		maxTop: target.scrollHeight - target.clientHeight
	};
}
/** Whether the bar is hidden now; false whenever `enabled` is false. */
function useHideOnScroll({ enabled, barRef, target }) {
	const [hidden, setHidden] = useState(false);
	const targetRef = useRef(target);
	useEffect(() => {
		targetRef.current = target;
	});
	useEffect(() => {
		if (!enabled) {
			setHidden(false);
			return;
		}
		const bar = barRef.current;
		const scroller = targetRef.current?.() ?? defaultTarget(bar);
		if (!scroller) return;
		let state = {
			hidden: false,
			anchor: offsets(scroller).top
		};
		const focused = () => bar !== null && bar.contains(bar.ownerDocument.activeElement);
		const step = () => {
			state = nextBottomNavScroll({
				...state,
				...offsets(scroller),
				focused: focused()
			});
			setHidden(state.hidden);
		};
		const onFocusIn = () => step();
		scroller.addEventListener("scroll", step, { passive: true });
		bar?.addEventListener("focusin", onFocusIn);
		return () => {
			scroller.removeEventListener("scroll", step);
			bar?.removeEventListener("focusin", onFocusIn);
		};
	}, [enabled, barRef]);
	return enabled && hidden;
}
//#endregion
export { useHideOnScroll };
