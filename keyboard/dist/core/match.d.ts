import { Platform } from "./vocabulary.js";
import { KeyStroke } from "./keys.js";
import { Chord } from "./binding.js";
//#region src/core/match.d.ts
/** The modifier bits a stroke carries (`MOD_BITS`, never `Mod`). */
export declare function strokeModifiers(stroke: KeyStroke): number;
/** True when the stroke can be a shortcut press at all (not composing, not a lone dead key, not a modifier alone). */
export declare function isShortcutCandidate(stroke: KeyStroke): boolean;
/** True when `stroke` is the press `chord` describes on `platform`. */
export declare function matchChord(chord: Chord, stroke: KeyStroke, platform: Platform): boolean;
/**
 * The canonical string of the chord a stroke presses (K19): `Mod` for the
 * platform's primary modifier, letters upper-cased (`Mod+Shift+P`, `?`,
 * `Alt+ArrowUp`). `null` for a stroke that can never be a shortcut press (a
 * modifier alone, composition). The recorder and devtools store this form;
 * parsing it gives a chord that matches the same stroke.
 */
export declare function strokeToChordString(stroke: KeyStroke, platform: Platform): string | null;
//#endregion