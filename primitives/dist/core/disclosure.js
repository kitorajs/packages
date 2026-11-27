import { listIndex, listMove } from "./roving/nav.js";
//#region src/core/disclosure.ts
/** Keys an accordion header answers to besides Enter and Space. */
const ACCORDION_KEYS = [
	"ArrowDown",
	"ArrowUp",
	"ArrowRight",
	"ArrowLeft",
	"Home",
	"End"
];
/** True for a key an accordion header handles itself. */
function isAccordionKey(key) {
	return ACCORDION_KEYS.includes(key);
}
/**
* The enabled header to focus after `key`, as a position among the enabled headers, or `-1` when the key does
* nothing here (Up and Down only move a vertical accordion, Left and Right only a horizontal one, mirrored
* under RTL; PageUp and PageDown do nothing). Without `loop` the first and last headers hold. The walk itself
* is the roving one (`listMove` / `listIndex`), so an accordion moves exactly as every other roving list.
*/
function accordionFocusTarget({ key, index, count, orientation, rtl, loop }) {
	const move = listMove({ key }, {
		orientation,
		dir: rtl ? "rtl" : "ltr"
	});
	if (move === null || move === "pageNext" || move === "pagePrev") return -1;
	const target = listIndex(move, index, {
		count,
		loop
	});
	if (target !== null) return target;
	return move === "next" && index === count - 1 ? index : -1;
}
/** A measured panel size as the CSS custom property value styles read: `auto` while unmeasured, else pixels. */
function panelSizeValue(size) {
	return size === void 0 ? "auto" : `${size}px`;
}
//#endregion
export { ACCORDION_KEYS, accordionFocusTarget, isAccordionKey, panelSizeValue };
