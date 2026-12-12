"use client";
import { useEffect, useRef } from "react";
//#region src/ui/keep-current-in-view.ts
/** A ref for the scrolling row; after each render the `aria-current="page"` link inside it is scrolled into view, centred, when the row overflows and the link is outside it. */
function useKeepCurrentInView() {
	const ref = useRef(null);
	useEffect(() => {
		const row = ref.current;
		if (!row || row.scrollWidth <= row.clientWidth) return;
		const current = row.querySelector("[aria-current=\"page\"]");
		if (!current) return;
		const r = row.getBoundingClientRect();
		const c = current.getBoundingClientRect();
		if (c.left >= r.left && c.right <= r.right) return;
		row.scrollLeft += c.left - r.left - (r.width - c.width) / 2;
	});
	return ref;
}
//#endregion
export { useKeepCurrentInView };
