//#region src/ui/anchored/layers.ts
/** The CSS variable per band and the value used when the theme does not define it. */
const LAYER_VARIABLES = {
	windows: {
		name: "--overlay-layer-windows",
		fallback: 40
	},
	overlay: {
		name: "--overlay-layer-overlay",
		fallback: 50
	},
	toast: {
		name: "--overlay-layer-toast",
		fallback: 100
	},
	tooltip: {
		name: "--overlay-layer-tooltip",
		fallback: 110
	}
};
/** `z-index` for a band: `var(--overlay-layer-<band>, <fallback>)`. */
function layerZIndex(layer) {
	const { name, fallback } = LAYER_VARIABLES[layer];
	return `var(${name}, ${fallback})`;
}
/** Mark an element (a chat widget, a recording indicator) as usable above modals. */
const PERSISTENT_ATTRIBUTE = "data-overlay-persistent";
/** Spread on an element to make it persistent: `<div {...persistentProps}>`. */
const persistentProps = { [PERSISTENT_ATTRIBUTE]: "" };
/** Every persistent region: kit-marked elements (the feedback toaster) and a host's sonner toaster (toasts stay outside the stack). */
const PERSISTENT_SELECTOR = `[${PERSISTENT_ATTRIBUTE}], [data-sonner-toaster]`;
/**
* True when an event target sits inside a persistent element. A renderer
* calls this before mapping the `outside-press` reason to `outside`, so clicking
* a toast never dismisses the modal beneath it (O44).
*/
function isPersistentTarget(target) {
	return typeof Element !== "undefined" && target instanceof Element && target.closest(PERSISTENT_SELECTOR) !== null;
}
//#endregion
export { LAYER_VARIABLES, PERSISTENT_ATTRIBUTE, PERSISTENT_SELECTOR, isPersistentTarget, layerZIndex, persistentProps };
