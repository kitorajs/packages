//#region src/dom/input.ts
/** A client point relative to an element's top-left. */
function localPoint(el, e) {
	const r = el?.getBoundingClientRect();
	return {
		x: e.clientX - (r?.left ?? 0),
		y: e.clientY - (r?.top ?? 0)
	};
}
//#endregion
export { localPoint };
