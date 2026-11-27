import { Platform } from "../core/vocabulary.js";
import { Chord } from "../core/binding.js";
//#region src/ui/glyphs.d.ts
/** A binding as words for assistive technology: "Command Shift P, then Command S". */
export declare function spokenBinding(text: string, platform: Platform): string;
/** One chord as its labels, `Mod` resolved for `platform`; optional modifiers (`[Shift]`) are not shown. */
export declare function chordLabels(chord: Chord, platform: Platform): string[];
/**
 * A binding as display labels, one array per chord (`[["⌘", "K"], ["⌘", "S"]]`).
 * `null` for text that does not parse (a half-typed binding in the editor).
 */
export declare function bindingLabels(text: string, platform: Platform): string[][] | null;
/** A binding as one string: `⌘K ⌘S` on macOS, `Ctrl+K Ctrl+S` elsewhere. For titles and tooltips. */
export declare function bindingText(text: string, platform: Platform): string;
/**
 * The `aria-keyshortcuts` value for bindings (K112): single-chord bindings
 * only, because the attribute's spaces separate alternatives and cannot
 * express a sequence. `undefined` when none qualifies.
 */
export declare function ariaKeyShortcuts(texts: readonly string[], platform: Platform): string | undefined;
//#endregion