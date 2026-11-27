import { KeyStroke } from "../core/keys.js";
//#region src/dom/stroke.d.ts
/**
 * The stroke for `event`. `composing` is the dom layer's own composition flag
 * (between `compositionstart` and `compositionend`): some browsers report
 * `isComposing: false` on the key that ends a composition, so the flag is
 * OR-ed in (K9). AltGr comes from `getModifierState("AltGraph")` (K7).
 */
export declare function strokeFromEvent(event: KeyboardEvent, composing?: boolean): KeyStroke;
/** True for a `keydown` / `keyup` event from any realm (an iframe's events fail the parent's `instanceof KeyboardEvent`). */
export declare function isKeyEvent(event: Event): event is KeyboardEvent;
//#endregion