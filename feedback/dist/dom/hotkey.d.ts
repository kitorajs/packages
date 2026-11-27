//#region src/dom/hotkey.d.ts
/** Default key that moves focus into the toasts. */
export declare const TOAST_HOTKEY = "F8";
/** Selector of a focusable toast inside a region (hidden peeking toasts are skipped). */
export declare const FOCUSABLE_TOAST_SELECTOR = "[data-toast]:not([data-hidden])";
/** The first visible toast inside the first region, or undefined when no region shows one. */
export declare function firstFocusableToast(regions: readonly HTMLElement[]): HTMLElement | undefined;
/** Focuses {@link firstFocusableToast}; true when something took focus. */
export declare function focusFirstToast(regions: readonly HTMLElement[]): boolean;
//#endregion