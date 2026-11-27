//#region src/dom/composition.ts
const trackers = /* @__PURE__ */ new WeakMap();
/** WebKit is the engine that supports the prefixed `-webkit-backdrop-filter`: Base UI's own test. */
function isWebKit(doc) {
	const css = doc.defaultView?.CSS ?? globalThis.CSS;
	return typeof css?.supports === "function" && css.supports("-webkit-backdrop-filter:none");
}
function track(doc) {
	const tracker = {
		composing: false,
		timer: null,
		watchers: 0,
		stop: () => {
			if (tracker.timer !== null) clearTimeout(tracker.timer);
			doc.removeEventListener("compositionstart", onStart, true);
			doc.removeEventListener("compositionend", onEnd, true);
		}
	};
	function onStart() {
		if (tracker.timer !== null) clearTimeout(tracker.timer);
		tracker.timer = null;
		tracker.composing = true;
	}
	function onEnd() {
		if (tracker.timer !== null) clearTimeout(tracker.timer);
		tracker.timer = setTimeout(() => {
			tracker.timer = null;
			tracker.composing = false;
		}, isWebKit(doc) ? 5 : 0);
	}
	doc.addEventListener("compositionstart", onStart, true);
	doc.addEventListener("compositionend", onEnd, true);
	return tracker;
}
/** Starts tracking `doc`'s compositions (shared by every watcher of it). Returns the stop. */
function watchComposition(doc) {
	let tracker = trackers.get(doc);
	if (!tracker) {
		tracker = track(doc);
		trackers.set(doc, tracker);
	}
	tracker.watchers += 1;
	const held = tracker;
	return () => {
		held.watchers -= 1;
		if (held.watchers > 0) return;
		held.stop();
		if (trackers.get(doc) === held) trackers.delete(doc);
	};
}
/** True while a composition is running in `doc`, or ended within the settle delay. Only meaningful while watched. */
function isComposing(doc) {
	return trackers.get(doc)?.composing === true;
}
//#endregion
export { isComposing, watchComposition };
