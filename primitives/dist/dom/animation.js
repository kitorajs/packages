//#region src/dom/animation.ts
/** True for an animation that will finish by itself. */
function isFinite(animation) {
	return animation.effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY;
}
/**
* Run `callback` once the animations and transitions running on `element` itself (and, with `subtree`, on
* what it contains) have finished: at the next frame, so a state change made just before the call (a data
* attribute that starts a transition) has been seen by style, and then right away when there are none (an engine
* without the Web Animations API has none). An animation cancelled under us (a property it depends on changed)
* is looked for again at the next frame, for the ones that replaced it. Returns a cancel function; after it
* `callback` never runs.
*
* This is the ONE wait for animations: presence (popups, dialogs, tab panels, the avatar image), a
* collapsible panel and a scroll area all ask here.
*/
function runAfterAnimations(element, callback, { subtree = false } = {}) {
	let cancelled = false;
	let frame = 0;
	const finiteAnimations = () => typeof element.getAnimations === "function" ? element.getAnimations({ subtree }).filter(isFinite) : [];
	const look = () => {
		if (cancelled) return;
		const animations = finiteAnimations();
		if (animations.length === 0) callback();
		else wait(animations);
	};
	const wait = (animations) => {
		Promise.all(animations.map((animation) => animation.finished)).then(() => {
			if (!cancelled) callback();
		}, () => {
			if (!cancelled) frame = requestAnimationFrame(look);
		});
	};
	frame = requestAnimationFrame(look);
	return () => {
		cancelled = true;
		cancelAnimationFrame(frame);
	};
}
/** Run `callback` at the next animation frame (the "starting style" frame of an enter); returns the cancel. */
function afterNextFrame(callback) {
	const frame = requestAnimationFrame(callback);
	return () => cancelAnimationFrame(frame);
}
/**
* Read which kind of motion `element` is styled with, from its computed style: a named animation wins when
* both are present would be ambiguous, so a panel using both is read as an animation.
*/
function panelAnimationKind(element) {
	const style = getComputedStyle(element);
	const hasAnimation = style.animationName !== "none" && style.animationName !== "";
	const hasTransition = style.transitionDuration !== "0s" && style.transitionDuration !== "";
	if (hasAnimation) return "animation";
	return hasTransition ? "transition" : "none";
}
/** Schedule `callback` two frames from now (the first frame paints the state just committed, the second starts the change). Returns a cancel function. */
function afterNextPaint(callback) {
	let second = -1;
	const first = requestAnimationFrame(() => {
		second = requestAnimationFrame(callback);
	});
	return () => {
		cancelAnimationFrame(first);
		if (second !== -1) cancelAnimationFrame(second);
	};
}
//#endregion
export { afterNextFrame, afterNextPaint, panelAnimationKind, runAfterAnimations };
