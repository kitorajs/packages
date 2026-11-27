//#region src/dom/focus.ts
/** The element under `container` whose `attr` equals `value`, or null. */
function findByData(container, attr, value) {
	return container?.querySelector(`[${attr}="${CSS.escape(value)}"]`) ?? null;
}
//#endregion
export { findByData };
