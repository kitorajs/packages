import { escapeTarget, outsidePressTarget } from "../core/dismiss-layers.js";
import { createCloseWatcher } from "./close-watcher.js";
import { isComposing, watchComposition } from "./composition.js";
import { afterCapture } from "./event-phase.js";
import { isFocusGuard } from "./focus-guards.js";
import { composedContains } from "./tabbable.js";
import { eventTargetElement } from "./node-type.js";
//#region src/dom/dismiss-layers-dom.ts
const registries = /* @__PURE__ */ new WeakMap();
const listening = /* @__PURE__ */ new WeakMap();
function registryOf(layers) {
	let registry = registries.get(layers);
	if (!registry) {
		registry = /* @__PURE__ */ new Map();
		registries.set(layers, registry);
	}
	return registry;
}
/**
* The innermost element an event came from, looking into open shadow roots (`event.target` is retargeted to the host).
* A node-type check, not `instanceof`: the nodes of an iframe container are another realm's, and `instanceof Node` is false for them.
*/
function eventTarget(event) {
	return eventTargetElement(event);
}
/** True when the press landed on the document's own scrollbar (the root element, past its client box): dragging a scrollbar is not an outside press. */
function onRootScrollbar(doc, target, event) {
	const root = doc.documentElement;
	return target === root && (event.clientX >= root.clientWidth || event.clientY >= root.clientHeight);
}
/**
* True when the press landed on a scrollbar of `target` itself (an overflow container drawn at its own scroll
* extent, such as a dialog's scrolling viewport): dragging a scrollbar is not an outside press. `offsetX` and
* `offsetY` are relative to the target's padding edge, so a press past `clientWidth` or `clientHeight` is in the
* gutter (on the left in right-to-left text). An element that cannot scroll, or an engine with no layout, has no gutter.
*/
function onElementScrollbar(target, event) {
	if (typeof event.offsetX !== "number" || typeof event.offsetY !== "number") return false;
	const canScrollY = target.clientHeight > 0 && target.scrollHeight > target.clientHeight;
	const canScrollX = target.clientWidth > 0 && target.scrollWidth > target.clientWidth;
	if (canScrollY) {
		if (target.ownerDocument.defaultView?.getComputedStyle(target).direction === "rtl" ? event.offsetX <= target.offsetWidth - target.clientWidth : event.offsetX > target.clientWidth) return true;
	}
	return canScrollX && event.offsetY > target.clientHeight;
}
/** Does the layer's own registered region hold `target`? */
function insideOwnRegion(registry, id, target) {
	const reg = registry.get(id);
	return reg ? reg.regions().some((region) => region != null && composedContains(region, target)) : false;
}
/**
* Is `target` inside layer `id`: in its own regions or in the regions of any layer nested in it? This is
* the "inside this layer?" decision, public so a part can ask it for its own events (a focus-out, a
* pointer-up) with the same rule the press listener uses.
*/
function isInsideLayer(layers, id, target) {
	if (!target || target.nodeType !== 1) return false;
	const registry = registryOf(layers);
	return layers.subtree(id).some((lid) => insideOwnRegion(registry, lid, target));
}
/** Did `event` pass through the popup of layer `id` or of a layer nested in it, in the React tree? (After React's capture handlers ran: see `afterCapture`.) */
function isEventInsideLayer(layers, id, event) {
	const registry = registryOf(layers);
	return layers.subtree(id).some((lid) => registry.get(lid)?.insideReactTree?.(event) === true);
}
function listen(layers, doc) {
	const registry = registryOf(layers);
	let touchPress = false;
	let pressing = false;
	/** The layer a gesture on `target` goes to as an outside gesture, or null when it is inside the top layer (its region or its React tree) or ignored. */
	function outsideTarget(target, event) {
		const id = outsidePressTarget(layers, (lid) => insideOwnRegion(registry, lid, target) || registry.get(lid)?.insideReactTree?.(event) === true);
		if (id === null) return null;
		return registry.get(id)?.ignoreOutside?.(target) ? null : id;
	}
	function onKeyDown(event) {
		if (event.key !== "Escape" || event.isComposing || isComposing(doc)) return;
		const id = escapeTarget(layers);
		if (id !== null) registry.get(id)?.onEscape?.(event);
	}
	function decide(event) {
		const target = eventTarget(event);
		if (!target || !target.isConnected || onRootScrollbar(doc, target, event) || onElementScrollbar(target, event)) return;
		afterCapture(event, () => {
			if (!target.isConnected) return;
			const id = outsideTarget(target, event);
			if (id !== null) registry.get(id)?.onOutsidePress?.(event);
		});
	}
	function onPointerDown(event) {
		pressing = true;
		setTimeout(() => {
			pressing = false;
		}, 0);
		touchPress = event.pointerType === "touch";
		if (!touchPress) decide(event);
	}
	function onFocusIn(event) {
		if (pressing) return;
		const target = eventTarget(event);
		if (!target || isFocusGuard(target)) return;
		afterCapture(event, () => {
			const id = outsideTarget(target, event);
			if (id !== null) registry.get(id)?.onFocusOut?.(event);
		});
	}
	function onClick(event) {
		if (!touchPress) return;
		touchPress = false;
		decide(event);
	}
	const closeTarget = () => layers.top((lid) => {
		const reg = registry.get(lid);
		return reg?.onCloseRequest !== void 0 && (reg.document ?? document) === doc;
	});
	let destroyWatcher = null;
	let watcherTarget = null;
	function sync() {
		const target = closeTarget();
		if (target === null) {
			destroyWatcher?.();
			destroyWatcher = null;
			watcherTarget = null;
			return;
		}
		if (destroyWatcher && watcherTarget === target) return;
		destroyWatcher?.();
		watcherTarget = target;
		destroyWatcher = createCloseWatcher(doc.defaultView ?? window, (event) => {
			destroyWatcher = null;
			const id = watcherTarget;
			watcherTarget = null;
			if (id !== null && layers.isActive(id)) registry.get(id)?.onCloseRequest?.(event);
			sync();
		});
	}
	const stopLayers = layers.subscribe(sync);
	const win = doc.defaultView ?? window;
	const stopComposition = watchComposition(doc);
	win.addEventListener("keydown", onKeyDown);
	doc.addEventListener("pointerdown", onPointerDown, true);
	doc.addEventListener("click", onClick, true);
	doc.addEventListener("focusin", onFocusIn, true);
	return {
		doc,
		count: 0,
		sync,
		stop: () => {
			stopLayers();
			destroyWatcher?.();
			destroyWatcher = null;
			watcherTarget = null;
			stopComposition();
			win.removeEventListener("keydown", onKeyDown);
			doc.removeEventListener("pointerdown", onPointerDown, true);
			doc.removeEventListener("click", onClick, true);
			doc.removeEventListener("focusin", onFocusIn, true);
		}
	};
}
/**
* Wires one layer of `layers` (which must already hold it) to the DOM: its regions, its handlers and the
* shared document listeners. Returns the unregister. Does not add the layer to the model: whoever owns
* the layer does (the overlay stack for its entries, `useDismissLayer` for a standalone part).
*/
function attachLayerDom(layers, id, registration) {
	const doc = registration.document ?? document;
	registryOf(layers).set(id, registration);
	let perDoc = listening.get(layers);
	if (!perDoc) {
		perDoc = /* @__PURE__ */ new Map();
		listening.set(layers, perDoc);
	}
	let entry = perDoc.get(doc);
	if (!entry) {
		entry = listen(layers, doc);
		perDoc.set(doc, entry);
	}
	entry.count += 1;
	entry.sync();
	const held = entry;
	const documents = perDoc;
	return () => {
		const registry = registryOf(layers);
		if (registry.get(id) === registration) registry.delete(id);
		held.count -= 1;
		if (held.count > 0) held.sync();
		if (held.count === 0) {
			held.stop();
			documents.delete(doc);
		}
	};
}
//#endregion
export { attachLayerDom, isEventInsideLayer, isInsideLayer };
