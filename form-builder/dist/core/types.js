//#region src/core/types.ts
/** The id the top level answers to as a drop container. */
const ROOT_ID = "root";
/** An empty document. */
const EMPTY_DOC = {
	items: [],
	extras: {}
};
/** Random short ids (`f_x1y2z3`); collision-safe enough for one document. */
const randomId = () => `f_${Math.random().toString(36).slice(2, 10)}`;
/** Whether `item` holds children (a section or a step). */
function isContainer(item) {
	return item.kind === "section" || item.kind === "step";
}
//#endregion
export { EMPTY_DOC, ROOT_ID, isContainer, randomId };
