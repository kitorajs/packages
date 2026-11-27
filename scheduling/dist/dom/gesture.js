import { createAutoScroller } from "@kitora/dnd";
//#region src/dom/gesture.ts
/** Pixels the pointer must travel before a press counts as a drag rather than a click. */
const DRAG_THRESHOLD_PX = 4;
/** Starts tracking from a pointerdown; returns a function that aborts the gesture. */
function startGesture(down, callbacks) {
	const threshold = callbacks.threshold ?? 4;
	let moved = false;
	let last = null;
	let frame = 0;
	const scroller = callbacks.autoScroll === false ? null : createAutoScroller({
		pointer: () => moved && last ? {
			x: last.clientX,
			y: last.clientY
		} : null,
		related: () => []
	});
	const tick = (now) => {
		if (scroller?.frame(now) && last) callbacks.onMove(last);
		frame = window.requestAnimationFrame(tick);
	};
	const cleanup = () => {
		window.cancelAnimationFrame(frame);
		window.removeEventListener("pointermove", move);
		window.removeEventListener("pointerup", up);
		window.removeEventListener("pointercancel", cancel);
		window.removeEventListener("keydown", key, true);
		window.removeEventListener("blur", cancel);
		document.body.style.removeProperty("user-select");
	};
	const move = (e) => {
		if (e.pointerId !== down.pointerId) return;
		if (!moved && Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) < threshold) return;
		if (!moved && scroller) frame = window.requestAnimationFrame(tick);
		moved = true;
		last = e;
		document.body.style.userSelect = "none";
		callbacks.onMove(e);
	};
	const up = (e) => {
		if (e.pointerId !== down.pointerId) return;
		cleanup();
		callbacks.onEnd(e, moved);
	};
	const cancel = () => {
		cleanup();
		callbacks.onCancel?.();
	};
	const key = (e) => {
		if (e.key !== "Escape") return;
		e.preventDefault();
		e.stopPropagation();
		cancel();
	};
	window.addEventListener("pointermove", move);
	window.addEventListener("pointerup", up);
	window.addEventListener("pointercancel", cancel);
	window.addEventListener("keydown", key, true);
	window.addEventListener("blur", cancel);
	return cancel;
}
//#endregion
export { DRAG_THRESHOLD_PX, startGesture };
