import { ROOT_ID, isContainer } from "./types.js";
import { canPlace, childrenOf, findItem } from "./tree.js";
import { entryFor } from "./catalog.js";
//#region src/core/dnd.ts
/** The palette's dnd container; drops never land here. */
const PALETTE_CONTAINER = "fb:palette";
const PALETTE_PREFIX = "fb:palette:";
const CONTAINER_PREFIX = "fb:in:";
/** The dnd id of a palette entry's drag source. */
const paletteDragId = (type) => `${PALETTE_PREFIX}${type}`;
/** The palette type a dnd id names, else null. */
const paletteTypeOf = (dndId) => dndId.startsWith(PALETTE_PREFIX) ? dndId.slice(11) : null;
/** The dnd id of a builder container (`ROOT_ID` or a section / step id). */
const containerDndId = (containerId) => `${CONTAINER_PREFIX}${containerId}`;
/** The builder container a dnd container id names, else null. */
const containerOf = (dndId) => dndId.startsWith(CONTAINER_PREFIX) ? dndId.slice(6) : null;
/** The item kind a palette entry makes. */
function entryKind(palette, type) {
	const entry = entryFor(palette, type);
	return entry.type === "$section" ? "section" : entry.type === "$step" ? "step" : "field";
}
/** What kind of item a drag source (by dnd id) would place: a palette entry's, or the dragged item's own. */
function sourceKind(doc, palette, sourceId) {
	const type = paletteTypeOf(sourceId);
	if (type !== null) return entryKind(palette, type);
	return findItem(doc, sourceId)?.item.kind ?? null;
}
/** May the drag source `sourceId` drop into the builder container `containerId`? */
function acceptsDrop(doc, palette, containerId, sourceId) {
	const kind = sourceKind(doc, palette, sourceId);
	if (kind === null) return false;
	const fromPalette = paletteTypeOf(sourceId) !== null;
	if (fromPalette && kind === "step" && containerId === "root") return true;
	return canPlace(doc, kind, containerId, fromPalette ? void 0 : sourceId);
}
/** Where a drop lands in `containerId`: before / after the item `targetId`, or at the end. Null for an unknown container. */
function dropIndex(doc, containerId, targetId, position) {
	const list = childrenOf(doc, containerId);
	if (list === null) return null;
	if (targetId === null) return list.length;
	const at = list.findIndex((i) => i.id === targetId);
	if (at < 0) return list.length;
	return position === "after" ? at + 1 : at;
}
/**
* Where a clicked (not dragged) palette entry lands: into the selected section /
* step when one is selected, else right after the selected item when it may sit
* there, else at the end of the form (or of the last step of a wizard). Null
* when nowhere takes it.
*/
function clickPlacement(doc, palette, selectedId, entryType) {
	const kind = entryKind(palette, entryType);
	const sel = selectedId === null ? null : findItem(doc, selectedId);
	const candidates = [];
	if (sel && isContainer(sel.item) && kind === "field") candidates.push({
		containerId: sel.item.id,
		index: sel.item.children.length
	});
	if (sel) candidates.push({
		containerId: sel.parentId,
		index: sel.index + 1
	});
	const lastStep = doc.items.findLast((i) => i.kind === "step");
	if (lastStep && isContainer(lastStep) && kind !== "step") candidates.push({
		containerId: lastStep.id,
		index: lastStep.children.length
	});
	candidates.push({
		containerId: ROOT_ID,
		index: doc.items.length
	});
	const target = candidates.find((c) => canPlace(doc, kind, c.containerId) || kind === "step" && c.containerId === "root") ?? null;
	return target && childrenOf(doc, target.containerId) !== null ? target : null;
}
//#endregion
export { PALETTE_CONTAINER, acceptsDrop, clickPlacement, containerDndId, containerOf, dropIndex, entryKind, paletteDragId, paletteTypeOf, sourceKind };
