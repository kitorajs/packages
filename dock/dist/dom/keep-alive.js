//#region src/dom/keep-alive.ts
/** The attribute every panel element carries, valued with the panel id. */
const PANEL_ATTR = "data-dock-panel";
/** True when this document can move a node without reloading its iframes (`Element.prototype.moveBefore`, DK85). */
function supportsStatePreservingMove(doc) {
	const view = doc.defaultView;
	return view !== null && typeof Reflect.get(view.Element.prototype, "moveBefore") === "function";
}
/** `moveBefore` where the browser has it (state-preserving moves), else `insertBefore`. */
function place(container, el) {
	if (el.parentElement === container) return;
	const move = Reflect.get(container, "moveBefore");
	if (typeof move === "function" && el.isConnected && container.isConnected) try {
		Reflect.apply(move, container, [el, null]);
		return;
	} catch {}
	container.insertBefore(el, null);
}
/** A host for one dock, creating elements in `doc` (the opener's document by default). */
function createPanelHost(doc) {
	const elements = /* @__PURE__ */ new Map();
	let parking = null;
	return {
		elementFor(panel) {
			let el = elements.get(panel);
			if (!el) {
				el = doc.createElement("div");
				el.setAttribute(PANEL_ATTR, panel);
				elements.set(panel, el);
			}
			return el;
		},
		attach(panel, container) {
			place(container, this.elementFor(panel));
		},
		release(panel) {
			elements.get(panel)?.remove();
			elements.delete(panel);
		},
		ids: () => [...elements.keys()],
		park(panel) {
			const el = elements.get(panel);
			if (el && parking && el.isConnected) place(parking, el);
		},
		setParking(el) {
			parking = el;
		}
	};
}
//#endregion
export { PANEL_ATTR, createPanelHost, supportsStatePreservingMove };
