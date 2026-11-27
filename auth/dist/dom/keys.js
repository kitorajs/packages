//#region src/dom/keys.ts
/** Whether Caps Lock is on, as the event reports it. */
function capsLockOn(event) {
	return event.getModifierState("CapsLock");
}
//#endregion
export { capsLockOn };
