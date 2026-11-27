"use client";
import { createStickToBottom } from "../dom/stick-to-bottom.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import * as React from "react";
//#region src/react/use-stick-to-bottom.ts
/** Keeps a scroller pinned to its newest content while the reader is at the bottom; `away` drives a jump-to-latest button. */
function useStickToBottom(options = {}) {
	const { threshold, stuck: stuckProp, defaultStuck = true, onStuckChange, preserveOnPrepend, itemAttribute } = typeof options === "number" ? { threshold: options } : options;
	const scrollerRef = React.useRef(null);
	const contentRef = React.useRef(null);
	const engine = React.useRef(null);
	const [away, setAway] = React.useState(false);
	const [ownStuck, setOwnStuck] = React.useState(stuckProp ?? defaultStuck);
	const controlled = stuckProp !== void 0;
	const stuck = controlled ? stuckProp : ownStuck;
	const onStuckChangeRef = React.useRef(onStuckChange);
	useIsoLayoutEffect(() => {
		onStuckChangeRef.current = onStuckChange;
	});
	const stuckRef = React.useRef(stuck);
	useIsoLayoutEffect(() => {
		stuckRef.current = stuck;
	});
	React.useEffect(() => {
		const scroller = scrollerRef.current;
		const content = contentRef.current;
		if (!scroller || !content) return void 0;
		const e = createStickToBottom(scroller, content, {
			...threshold !== void 0 ? { threshold } : {},
			...preserveOnPrepend !== void 0 ? { preserveOnPrepend } : {},
			...itemAttribute !== void 0 ? { itemAttribute } : {},
			defaultStuck: stuckRef.current,
			onAwayChange: setAway,
			onStuckChange: (next) => {
				setOwnStuck(next);
				onStuckChangeRef.current?.(next);
			}
		});
		engine.current = e;
		return () => {
			e.destroy();
			engine.current = null;
		};
	}, [
		threshold,
		preserveOnPrepend,
		itemAttribute
	]);
	useIsoLayoutEffect(() => {
		const e = engine.current;
		if (controlled && e && e.isStuck() !== stuckProp) e.setStuck(stuckProp);
	});
	return {
		scrollerRef,
		contentRef,
		away,
		stuck,
		toBottom: React.useCallback((smooth = false) => engine.current?.toBottom(smooth), []),
		stick: React.useCallback(() => engine.current?.stick(), []),
		scrollToItem: React.useCallback((id, itemOptions) => engine.current?.scrollToItem(id, itemOptions) ?? false, []),
		isStuck: React.useCallback(() => engine.current?.isStuck() ?? stuckRef.current, [])
	};
}
//#endregion
export { useStickToBottom };
