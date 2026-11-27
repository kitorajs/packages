//#region src/core/source.ts
/** The default source: a fixed list, returned whole (views clip to the range). */
function arrayEventSource(events) {
	return { load: () => events };
}
//#endregion
export { arrayEventSource };
