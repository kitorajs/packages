//#region src/dom/unload.ts
/** Flushes `win` on the window's `pagehide`; returns the unbind (call it once the window settles). */
function flushOnPageHide(target, win) {
	const onHide = () => {
		win.flush();
	};
	target.addEventListener("pagehide", onHide);
	return () => target.removeEventListener("pagehide", onHide);
}
//#endregion
export { flushOnPageHide };
