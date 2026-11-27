//#region src/dom/event-phase.ts
/** Runs `run` once `event` has finished its capture phase (at its target). Immediately when the listener is already at the target. */
function afterCapture(event, run) {
	const target = event.composedPath()[0] ?? event.target;
	if (!target || typeof target.addEventListener !== "function" || target === event.currentTarget) {
		run();
		return;
	}
	const settled = () => {
		target.removeEventListener(event.type, onTarget);
		clearTimeout(expire);
	};
	const onTarget = (reached) => {
		if (reached !== event) return;
		settled();
		run();
	};
	const expire = setTimeout(settled, 0);
	target.addEventListener(event.type, onTarget);
}
//#endregion
export { afterCapture };
