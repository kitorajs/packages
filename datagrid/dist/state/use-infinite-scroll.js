"use client";
import * as React from "react";
//#region src/state/use-infinite-scroll.ts
/**
* useDataGridInfiniteScrollSentinel — IntersectionObserver sentinel.
*
* Layout-agnostic. Mount one sentinel div (returned ref) at the natural
* "end" of your scroll content — below the tbody for a table, below the
* grid for a media-grid, inside a virtualizer's footer for `<DataGridVirtual>`.
* When the sentinel enters the viewport (or `rootRef`'s scroll port) AND
* `enabled === true` AND `loading === false`, `onTrigger()` fires.
*
* Internally throttled by the observer itself — re-fires only when the
* sentinel goes out of view and comes back in. So if you `setRows`
* synchronously after `onTrigger`, the sentinel moves down (off-screen)
* and won't fire again until the user scrolls further.
*
* No layout assumptions: works for vertical scroll (table / media-grid /
* card lists) and for any scroll container.
*/
/** Returns a ref for a sentinel element at the end of the scroll content; `onTrigger` fires when it scrolls into view. */
function useDataGridInfiniteScrollSentinel({ enabled, onTrigger, rootRef, rootMargin = "200px" }) {
	const sentinelRef = React.useRef(null);
	const onTriggerRef = React.useRef(onTrigger);
	React.useEffect(() => {
		onTriggerRef.current = onTrigger;
	}, [onTrigger]);
	React.useEffect(() => {
		const target = sentinelRef.current;
		if (!target || !enabled) return;
		const root = rootRef?.current ?? null;
		const observer = new IntersectionObserver((entries) => {
			for (const e of entries) if (e.isIntersecting) onTriggerRef.current();
		}, {
			root,
			rootMargin,
			threshold: 0
		});
		observer.observe(target);
		return () => observer.disconnect();
	}, [
		enabled,
		rootMargin,
		rootRef
	]);
	return sentinelRef;
}
//#endregion
export { useDataGridInfiniteScrollSentinel };
