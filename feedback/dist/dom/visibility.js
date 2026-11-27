//#region src/dom/visibility.ts
/** Pause reason the visibility binding uses; distinct so hover and focus pauses stack with it. */
const HIDDEN_PAUSE_REASON = "hidden";
/** Pauses `store` while `doc` is hidden; returns the unbind (which also resumes). */
function pauseWhileHidden(store, doc) {
	const sync = () => doc.hidden ? store.pause(HIDDEN_PAUSE_REASON) : store.resume(HIDDEN_PAUSE_REASON);
	sync();
	doc.addEventListener("visibilitychange", sync);
	return () => {
		doc.removeEventListener("visibilitychange", sync);
		store.resume(HIDDEN_PAUSE_REASON);
	};
}
//#endregion
export { HIDDEN_PAUSE_REASON, pauseWhileHidden };
