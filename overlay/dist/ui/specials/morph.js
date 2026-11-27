//#region src/ui/specials/morph.ts
/** The one view-transition name the morph uses; held by exactly one element at a time. */
const MORPH_NAME = "overlay-lightbox-morph";
/** Marks the lightbox's current image: the element the thumbnail morphs into. */
const MORPH_TARGET_ATTRIBUTE = "data-lightbox-image";
/** How long the update waits for the lightbox image (and its pixels) before letting the transition run anyway. */
const MORPH_WAIT_MS = 600;
const POLL_MS = 16;
/** Whether the browser has the View Transitions API (`document.startViewTransition`); without it the lightbox only fades. */
function supportsViewTransitions() {
	return typeof document !== "undefined" && typeof document.startViewTransition === "function";
}
function reducedMotion() {
	return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function setName(el, name) {
	if (el instanceof HTMLElement || el instanceof SVGElement) el.style.viewTransitionName = name;
}
/** Polls (macrotasks, which run while rendering is held for the transition) until `find` returns an element or time runs out. */
async function waitFor(find, ms) {
	const deadline = Date.now() + ms;
	for (;;) {
		const el = find();
		if (el || Date.now() >= deadline) return el;
		await new Promise((resolve) => setTimeout(resolve, POLL_MS));
	}
}
async function imageReady(el, ms) {
	if (!(el instanceof HTMLImageElement) || el.complete) return;
	await Promise.race([el.decode().catch(() => void 0), new Promise((resolve) => setTimeout(resolve, ms))]);
}
/**
* Run `update` (open the lightbox at the clicked item) as a morph from `from`
* (the thumbnail) into the lightbox image. Resolves when the transition (or the
* plain update) is done. Never throws for an unsupported browser: it degrades.
*/
async function morphOpen(from, update) {
	if (!from || !supportsViewTransitions() || reducedMotion()) {
		update();
		return;
	}
	setName(from, MORPH_NAME);
	let target = null;
	await document.startViewTransition(async () => {
		update();
		setName(from, "");
		target = await waitFor(() => document.querySelector(`[${MORPH_TARGET_ATTRIBUTE}]`), 600);
		if (target) {
			await imageReady(target, 600);
			setName(target, MORPH_NAME);
		}
	}).finished.catch(() => void 0);
	setName(from, "");
	setName(target, "");
}
//#endregion
export { MORPH_NAME, MORPH_TARGET_ATTRIBUTE, MORPH_WAIT_MS, morphOpen, supportsViewTransitions };
