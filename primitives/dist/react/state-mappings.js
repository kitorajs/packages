//#region src/react/state-mappings.ts
/** `data-open` while open, `data-closed` otherwise. */
const popupStateMapping = { open(value) {
	return value ? { "data-open": "" } : { "data-closed": "" };
} };
/** `data-popup-open` on a trigger while its popup is open. */
const triggerOpenStateMapping = { open(value) {
	return value ? { "data-popup-open": "" } : null;
} };
/** `data-popup-open` and `data-pressed` on a trigger whose popup a press opened. */
const pressableTriggerOpenStateMapping = { open(value) {
	return value ? {
		"data-popup-open": "",
		"data-pressed": ""
	} : null;
} };
//#endregion
export { popupStateMapping, pressableTriggerOpenStateMapping, triggerOpenStateMapping };
