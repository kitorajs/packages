"use client";
import * as React from "react";
//#region src/keyboard/use-rubber-band.ts
/**
* `useDataGridRubberBand` — drag-rectangle (marquee) selection.
*
* Pointerdown on a non-row area of `hostRef` (OR Shift/Cmd/Ctrl-down
* on a row, with HTML5 drag suppressed) → drag a marquee → every
* element matching `selector` whose bounding box intersects the
* marquee fires `onSelect`.
*
* Layout-agnostic: pass `selector` for the elements you want to be
* selectable (default `'[data-row-id]'`) and `getRowId` to extract
* the id from a matched element (default `el.dataset.rowId`).
*
*   - 5px movement threshold so plain clicks still work
*   - Touch is ignored (long-press is the touch entry)
*   - Shift = additive selection; without shift = replace
*/
const DEFAULT_SELECTOR = "[data-row-id]";
/**
* Drag-rectangle (marquee) selection inside a host element: every matching row the rectangle touches is selected on release; returns the live rectangle for painting.
*/
function useDataGridRubberBand({ enabled, hostRef, selector = DEFAULT_SELECTOR, getRowId = (el) => el.dataset.rowId ?? null, onSelect, onChange }) {
	const dragRef = React.useRef(null);
	const [rect, setRect] = React.useState(null);
	React.useEffect(() => {
		onChange?.(rect);
	}, [rect, onChange]);
	React.useEffect(() => {
		if (!enabled) return;
		const host = hostRef.current;
		if (!host) return;
		const onPointerDown = (e) => {
			if (e.pointerType === "touch") return;
			if (e.button !== 0) return;
			const startedOnRow = !!e.target?.closest(selector);
			const withModifier = e.shiftKey || e.metaKey || e.ctrlKey;
			if (startedOnRow && !withModifier) return;
			if (startedOnRow && withModifier) e.preventDefault();
			dragRef.current = {
				startX: e.clientX,
				startY: e.clientY,
				pointerId: e.pointerId,
				shift: e.shiftKey,
				active: false
			};
		};
		const onPointerMove = (e) => {
			const d = dragRef.current;
			if (!d || d.pointerId !== e.pointerId) return;
			if (!d.active) {
				const dx = e.clientX - d.startX;
				const dy = e.clientY - d.startY;
				if (dx * dx + dy * dy < 25) return;
				d.active = true;
				host.setPointerCapture?.(e.pointerId);
			}
			setRect(rectFromTwoPoints(d.startX, d.startY, e.clientX, e.clientY));
		};
		const finish = (commit) => {
			const d = dragRef.current;
			dragRef.current = null;
			if (!commit || !d?.active) {
				setRect(null);
				return;
			}
			const els = host.querySelectorAll(selector);
			const ids = [];
			const marquee = rect;
			if (marquee) els.forEach((el) => {
				const r = el.getBoundingClientRect();
				if (intersects(marquee, r)) {
					const id = getRowId(el);
					if (id) ids.push(id);
				}
			});
			onSelect(ids, { additive: d.shift });
			setRect(null);
		};
		const onPointerUp = (e) => {
			if (dragRef.current && dragRef.current.pointerId === e.pointerId) finish(true);
		};
		const onPointerCancel = () => finish(false);
		const onKey = (e) => {
			if (e.key === "Escape") finish(false);
		};
		host.addEventListener("pointerdown", onPointerDown);
		window.addEventListener("pointermove", onPointerMove);
		window.addEventListener("pointerup", onPointerUp);
		window.addEventListener("pointercancel", onPointerCancel);
		window.addEventListener("keydown", onKey);
		return () => {
			host.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("pointermove", onPointerMove);
			window.removeEventListener("pointerup", onPointerUp);
			window.removeEventListener("pointercancel", onPointerCancel);
			window.removeEventListener("keydown", onKey);
		};
	}, [
		enabled,
		hostRef,
		selector,
		getRowId,
		onSelect,
		rect
	]);
	return rect;
}
function rectFromTwoPoints(x1, y1, x2, y2) {
	const x = Math.min(x1, x2);
	const y = Math.min(y1, y2);
	const w = Math.abs(x2 - x1);
	const h = Math.abs(y2 - y1);
	return new DOMRect(x, y, w, h);
}
function intersects(a, b) {
	return !(b.right < a.left || b.left > a.right || b.bottom < a.top || b.top > a.bottom);
}
//#endregion
export { useDataGridRubberBand };
