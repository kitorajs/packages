"use client";
import { lockScroll } from "../dom/scroll-lock.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
//#region src/react/scroll-lock.ts
/** `reference` picks the document (an element inside an iframe locks that frame); default the global one. */
function useScrollLock(enabled, reference) {
	useIsoLayoutEffect(() => {
		if (!enabled) return void 0;
		return lockScroll(reference ?? void 0);
	}, [enabled, reference]);
}
//#endregion
export { useScrollLock };
