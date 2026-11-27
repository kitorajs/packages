import { stroke } from "../core/keys.js";
//#region src/dom/stroke.ts
/**
* The stroke for `event`. `composing` is the dom layer's own composition flag
* (between `compositionstart` and `compositionend`): some browsers report
* `isComposing: false` on the key that ends a composition, so the flag is
* OR-ed in (K9). AltGr comes from `getModifierState("AltGraph")` (K7).
*/
function strokeFromEvent(event, composing = false) {
	return stroke({
		type: event.type === "keyup" ? "keyup" : "keydown",
		key: event.key,
		code: event.code,
		ctrlKey: event.ctrlKey,
		metaKey: event.metaKey,
		altKey: event.altKey,
		shiftKey: event.shiftKey,
		altGraph: typeof event.getModifierState === "function" && event.getModifierState("AltGraph"),
		repeat: event.repeat,
		isComposing: event.isComposing || composing,
		keyCode: event.keyCode
	});
}
/** True for a `keydown` / `keyup` event from any realm (an iframe's events fail the parent's `instanceof KeyboardEvent`). */
function isKeyEvent(event) {
	return (event.type === "keydown" || event.type === "keyup") && "key" in event && "code" in event;
}
//#endregion
export { isKeyEvent, strokeFromEvent };
