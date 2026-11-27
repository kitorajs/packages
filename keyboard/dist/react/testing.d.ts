import { Platform } from "../core/vocabulary.js";
import { Chord } from "../core/binding.js";
//#region src/react/testing.d.ts
/** `KeyboardEvent` fields for one chord on `platform` (`Mod` resolved). Letters are sent lower-case, as a keyboard does. */
export declare function chordEventInit(chord: Chord, platform: Platform): KeyboardEventInit;
/**
 * Presses `binding` on `target` (default: the focused element, else `document.body`):
 * a keydown and a keyup per chord. Returns the keydown events, so a test can
 * read `defaultPrevented` (consumed, K44).
 */
export declare function press(binding: string, options?: {
  readonly platform?: Platform;
  readonly target?: EventTarget;
}): KeyboardEvent[];
/** Presses and holds one key (`Meta`, `Control`, `Shift`) until the returned function releases it. */
export declare function hold(key: string, options?: {
  readonly target?: EventTarget;
}): () => void;
//#endregion