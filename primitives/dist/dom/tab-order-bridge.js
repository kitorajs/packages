import { adjacentTabbable, composedContains, tabbables } from "./tabbable.js";
import { deepActiveElement } from "./focus.js";
//#region src/dom/tab-order-bridge.ts
/** The bridges that are live, so a bridge can tell that focus is inside a bridged region nested in its own. */
const liveRegions = /* @__PURE__ */ new Set();
/**
* Starts bridging; returns the stop. `marker` is where the portal sits in the React tree, `portal` the node its content lives in. A bridge
* stands down while focus is inside a bridged region nested in its own: that region's own bridge decides (the innermost one acts).
*/
function bridgeTabOrder(marker, portal, options = {}) {
	const doc = marker.ownerDocument;
	const inPortal = (el) => portal.contains(el);
	liveRegions.add(portal);
	function onKeyDown(event) {
		if (event.key !== "Tab" || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
		const active = deepActiveElement(doc);
		if (!active) return;
		const stops = tabbables(portal);
		if (stops.length === 0) return;
		const backwards = event.shiftKey;
		const before = () => adjacentTabbable(marker, true, inPortal, false);
		const after = () => adjacentTabbable(marker, false, inPortal, false);
		let target = null;
		if (composedContains(portal, active)) {
			for (const other of liveRegions) if (other !== portal && portal.contains(other) && composedContains(other, active)) return;
			const at = stops.indexOf(active);
			if (!backwards && at === stops.length - 1) target = after();
			else if (backwards && at === 0) target = before();
		} else if (!backwards && active === before()) target = stops[0] ?? null;
		else if (backwards && active === after()) target = stops.at(-1) ?? null;
		else if (options.skipFromOutside) {
			const natural = adjacentTabbable(active, backwards, () => false, false);
			if (natural && inPortal(natural)) target = adjacentTabbable(backwards ? stops[0] : stops.at(-1), backwards, inPortal, false);
		}
		if (!target) return;
		event.preventDefault();
		target.focus();
	}
	doc.addEventListener("keydown", onKeyDown);
	return () => {
		doc.removeEventListener("keydown", onKeyDown);
		liveRegions.delete(portal);
	};
}
//#endregion
export { bridgeTabOrder };
