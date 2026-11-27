//#region src/dom/rtl.ts
/** True when `el` (or the document) lays out right-to-left; false during SSR. */
function isRtl(el) {
	const target = el ?? (typeof document === "undefined" ? null : document.documentElement);
	return target ? getComputedStyle(target).direction === "rtl" : false;
}
//#endregion
export { isRtl };
