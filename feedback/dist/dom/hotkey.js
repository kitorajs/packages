//#region src/dom/hotkey.ts
/** Default key that moves focus into the toasts. */
const TOAST_HOTKEY = "F8";
/** Selector of a focusable toast inside a region (hidden peeking toasts are skipped). */
const FOCUSABLE_TOAST_SELECTOR = "[data-toast]:not([data-hidden])";
/** The first visible toast inside the first region, or undefined when no region shows one. */
function firstFocusableToast(regions) {
	for (const region of regions) {
		const toast = region.querySelector(FOCUSABLE_TOAST_SELECTOR);
		if (toast) return toast;
	}
}
/** Focuses {@link firstFocusableToast}; true when something took focus. */
function focusFirstToast(regions) {
	const target = firstFocusableToast(regions);
	target?.focus();
	return target !== void 0;
}
//#endregion
export { FOCUSABLE_TOAST_SELECTOR, TOAST_HOTKEY, firstFocusableToast, focusFirstToast };
