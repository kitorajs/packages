import { transitionStatusMapping } from "../transition-status.js";
import { popupStateMapping } from "../state-mappings.js";
//#region src/react/popup/mappings.ts
const anchoredStateMapping = {
	...popupStateMapping,
	anchorHidden(value) {
		return value ? { "data-anchor-hidden": "" } : null;
	}
};
/** The popup and positioner's maps, typed loosely over their state. */
const popupMapping = {
	...anchoredStateMapping,
	...transitionStatusMapping
};
const positionerMapping = anchoredStateMapping;
/** While an element is on its first frame its transitions are off, so it appears in its start style and animates from there. */
function startingStyle(status) {
	return status === "starting" ? { style: { transition: "none" } } : {};
}
//#endregion
export { anchoredStateMapping, popupMapping, positionerMapping, startingStyle };
