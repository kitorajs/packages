import { isComposingStroke, isDigit, isModifierStroke, isNonAsciiCharacter, isSymbol, strokeKey, usKeyForCode } from "./keys.js";
import { MOD_BITS, resolveModifiers } from "./binding.js";
//#region src/core/match.ts
/** The modifier bits a stroke carries (`MOD_BITS`, never `Mod`). */
function strokeModifiers(stroke) {
	return (stroke.ctrlKey ? MOD_BITS.Ctrl : 0) | (stroke.metaKey ? MOD_BITS.Meta : 0) | (stroke.altKey ? MOD_BITS.Alt : 0) | (stroke.shiftKey ? MOD_BITS.Shift : 0);
}
/** Ctrl, Meta or Alt: the modifiers that turn a typing key into a shortcut. */
const COMMAND_MODIFIERS = MOD_BITS.Ctrl | MOD_BITS.Meta | MOD_BITS.Alt;
/** The stroke's modifiers with AltGr's Ctrl+Alt removed when AltGr typed a character (K7). */
function effectiveModifiers(stroke) {
	const bits = strokeModifiers(stroke);
	if (stroke.altGraph && [...stroke.key].length === 1) return bits & ~(MOD_BITS.Ctrl | MOD_BITS.Alt);
	return bits;
}
/** True when the stroke can be a shortcut press at all (not composing, not a lone dead key, not a modifier alone). */
function isShortcutCandidate(stroke) {
	if (isComposingStroke(stroke) || isModifierStroke(stroke)) return false;
	if (stroke.key === "Dead") return (strokeModifiers(stroke) & COMMAND_MODIFIERS) !== 0;
	return true;
}
/** True when `stroke` is the press `chord` describes on `platform`. */
function matchChord(chord, stroke, platform) {
	if (!isShortcutCandidate(stroke)) return false;
	const want = resolveModifiers(chord.modifiers, platform);
	let free = resolveModifiers(chord.optional, platform);
	if (chord.by === "key" && isSymbol(chord.value) && !(want & MOD_BITS.Shift)) free |= MOD_BITS.Shift;
	if ((effectiveModifiers(stroke) & ~free) !== (want & ~free)) return false;
	if (chord.by === "code") return stroke.code === chord.value;
	if (strokeKey(stroke) === chord.value) return true;
	if (usKeyForCode(stroke.code) !== chord.value) return false;
	const layoutTypedOther = isNonAsciiCharacter(stroke.key) || stroke.key === "Dead";
	const modifierChangedSymbol = (want & (MOD_BITS.Shift | MOD_BITS.Alt)) !== 0 && isSymbol(chord.value);
	return layoutTypedOther || modifierChangedSymbol || isDigit(chord.value);
}
/**
* The canonical string of the chord a stroke presses (K19): `Mod` for the
* platform's primary modifier, letters upper-cased (`Mod+Shift+P`, `?`,
* `Alt+ArrowUp`). `null` for a stroke that can never be a shortcut press (a
* modifier alone, composition). The recorder and devtools store this form;
* parsing it gives a chord that matches the same stroke.
*/
function strokeToChordString(stroke, platform) {
	if (!isShortcutCandidate(stroke)) return null;
	const bits = effectiveModifiers(stroke);
	const primary = platform === "mac" ? MOD_BITS.Meta : MOD_BITS.Ctrl;
	const parts = [];
	if (bits & primary) parts.push("Mod");
	if (bits & MOD_BITS.Ctrl & ~primary) parts.push("Ctrl");
	if (bits & MOD_BITS.Alt) parts.push("Alt");
	const key = stroke.key === "Dead" || isNonAsciiCharacter(stroke.key) ? usKeyForCode(stroke.code) ?? strokeKey(stroke) : strokeKey(stroke);
	if (bits & MOD_BITS.Shift && !isSymbol(key)) parts.push("Shift");
	if (bits & MOD_BITS.Meta & ~primary) parts.push("Meta");
	parts.push(key === "+" ? "Plus" : key.length === 1 ? key.toUpperCase() : key);
	return parts.join("+");
}
//#endregion
export { isShortcutCandidate, matchChord, strokeModifiers, strokeToChordString };
