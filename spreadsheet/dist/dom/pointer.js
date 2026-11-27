//#region src/dom/pointer.ts
/** Call `move` on every pointer move and `up` once on release, on the window. Returns a function that stops tracking early. */
function trackPointer(move, up) {
	const onMove = (e) => move(e);
	const stop = () => {
		window.removeEventListener("pointermove", onMove);
		window.removeEventListener("pointerup", onUp);
		window.removeEventListener("pointercancel", onUp);
	};
	const onUp = (e) => {
		stop();
		up?.(e);
	};
	window.addEventListener("pointermove", onMove);
	window.addEventListener("pointerup", onUp);
	window.addEventListener("pointercancel", onUp);
	return stop;
}
//#endregion
export { trackPointer };
