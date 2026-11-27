"use client";
import { inertOutside } from "../dom/inert-outside.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
//#region src/react/inert-outside.ts
/** `element` is what stays interactive: the popup, or its portal node when siblings of the popup must stay too. */
function useInertOutside(enabled, element, options = {}) {
	const keep = options.keep;
	useIsoLayoutEffect(() => {
		if (!enabled || !element) return void 0;
		return inertOutside(element, { keep });
	}, [
		enabled,
		element,
		keep
	]);
}
//#endregion
export { useInertOutside };
