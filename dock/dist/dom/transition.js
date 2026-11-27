//#region src/dom/transition.ts
/** True when a commit in `doc` should animate: the API exists and the user has not asked for reduced motion. */
function canAnimateCommit(doc) {
	const view = doc.defaultView;
	if (!view || typeof doc.startViewTransition !== "function") return false;
	return !view.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
/** Runs `update` inside a view transition when `canAnimateCommit`, else at once. */
function commitWithTransition(doc, update) {
	if (!canAnimateCommit(doc)) {
		update();
		return;
	}
	doc.startViewTransition(update);
}
//#endregion
export { canAnimateCommit, commitWithTransition };
