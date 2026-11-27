import { isCharacter, isDigit, isLetter, usKeyForCode } from "./keys.js";
import { MOD_BITS, formatBinding, parseBinding } from "./binding.js";
//#region src/core/a11y.ts
/** Modifiers that make a chord a command chord rather than typing (Shift does not). */
const COMMAND_BITS = MOD_BITS.Ctrl | MOD_BITS.Meta | MOD_BITS.Alt | MOD_BITS.Mod;
/** The modifier `withModifier` adds by default when remapping a character binding (K130): Alt works on every platform and the matcher's code fallback keeps it working on the macOS Option layer. */
const DEFAULT_REMAP_MODIFIER = "Alt";
/** The printable character a chord produces when pressed alone: its key, or a `[Code]` chord's US letter. */
function chordCharacter(chord) {
	return chord.by === "key" ? chord.value : usKeyForCode(chord.value);
}
/** True when `chord` is a printable character key with no command modifier (Shift allowed). */
function isCharacterChord(chord) {
	if ((chord.modifiers & COMMAND_BITS) !== 0) return false;
	const character = chordCharacter(chord);
	return character !== void 0 && isCharacter(character);
}
/** True when the binding's first press is a character key alone: what the WCAG 2.1.4 switch turns off (K129). */
function isCharacterBinding(binding) {
	const [first] = binding;
	return first !== void 0 && isCharacterChord(first);
}
/**
* Keys screen readers take for browse-mode / quick-navigation in a web page
* (K132): NVDA browse mode and JAWS virtual cursor use nearly every letter
* (h headings, k links, b buttons, e edits, f form fields, t tables, l lists,
* i list items, g graphics, d landmarks, …, Shift for the reverse direction)
* and the digits 1–6 for heading levels; VoiceOver's single-key Quick Nav uses
* the same letters. So every ASCII letter and digit is listed: in browse mode
* the reader consumes the key and the page never sees it, and in focus or
* application mode the shortcut hijacks the reader's navigation key.
*/
function isScreenReaderKey(chord) {
	if (!isCharacterChord(chord)) return false;
	const character = chordCharacter(chord);
	return character !== void 0 && (isLetter(character) || isDigit(character));
}
/** True when the binding starts with a screen-reader browse-mode key (K132). */
function startsWithScreenReaderKey(binding) {
	const [first] = binding;
	return first !== void 0 && isScreenReaderKey(first);
}
/**
* The binding text with `modifier` added to its first chord (K130): `g i` →
* `Alt+G I`, `?` → `Alt+?`, `Shift+G` → `Alt+Shift+G`. Only the first chord
* changes, because only the first press can fire by accident; the rest of a
* sequence is read only while it waits. Throws `BindingParseError` on a bad
* string, like `parseBinding`.
*/
function withModifier(text, modifier = "Alt") {
	const [first, ...rest] = parseBinding(text);
	if (!first) return text;
	return formatBinding([{
		...first,
		modifiers: first.modifiers | MOD_BITS[modifier],
		optional: first.optional & ~MOD_BITS[modifier]
	}, ...rest]);
}
//#endregion
export { DEFAULT_REMAP_MODIFIER, isCharacterBinding, isCharacterChord, isScreenReaderKey, startsWithScreenReaderKey, withModifier };
