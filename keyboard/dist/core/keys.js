//#region src/core/keys.ts
/** `keyCode` an IME reports while it owns the key (`isComposing` can still be false on the first event). */
const IME_KEY_CODE = 229;
/** `key` values that mean "an IME or the OS took this key" or "unknown". */
const IME_KEYS = /* @__PURE__ */ new Set(["Process", "Unidentified"]);
/** The `key` of a dead key (accent waiting for the next letter, K14). */
const DEAD_KEY = "Dead";
/** `key` values of the modifier keys themselves: pressing one alone is never a shortcut press. */
const MODIFIER_KEYS = /* @__PURE__ */ new Set([
	"Control",
	"Meta",
	"Alt",
	"Shift",
	"AltGraph",
	"OS",
	"Super",
	"Hyper",
	"Fn",
	"FnLock",
	"CapsLock",
	"NumLock",
	"ScrollLock",
	"Symbol",
	"SymbolLock"
]);
/**
* Named (multi-character) keys a binding may use, in `KeyboardEvent.key`
* spelling, which is also the canonical spelling. `Space` stands for `" "`
* because a binding string is split on spaces. Function keys `F1`–`F24` are
* accepted by pattern (`FUNCTION_KEY`).
*/
const NAMED_KEYS = [
	"Enter",
	"Escape",
	"Tab",
	"Backspace",
	"Delete",
	"Insert",
	"Space",
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End",
	"PageUp",
	"PageDown",
	"ContextMenu",
	"PrintScreen",
	"Pause",
	"Help",
	"Clear"
];
/** `F1`–`F24`. */
const FUNCTION_KEY = /^F([1-9]|1[0-9]|2[0-4])$/;
/** A `KeyboardEvent.code` value: PascalCase, letters and digits (`KeyW`, `Digit1`, `NumpadAdd`, `F5`). */
const CODE_NAME = /^[A-Z][A-Za-z0-9]*$/;
/**
* Lower-cased spellings people write for named and symbol keys, mapped to the
* canonical name. Symbol names exist so a binding can name `+` and space-like
* keys without breaking the `+` / space grammar (`Mod+Plus`).
*/
const KEY_ALIASES = {
	esc: "Escape",
	escape: "Escape",
	return: "Enter",
	enter: "Enter",
	space: "Space",
	spacebar: "Space",
	up: "ArrowUp",
	down: "ArrowDown",
	left: "ArrowLeft",
	right: "ArrowRight",
	del: "Delete",
	ins: "Insert",
	pgup: "PageUp",
	pgdn: "PageDown",
	pagedown: "PageDown",
	pageup: "PageUp",
	plus: "+",
	minus: "-",
	comma: ",",
	period: ".",
	slash: "/",
	backslash: "\\",
	backquote: "`",
	semicolon: ";",
	quote: "'",
	equal: "=",
	bracketleft: "[",
	bracketright: "]",
	menu: "ContextMenu"
};
const ALIAS_LOOKUP = /* @__PURE__ */ new Map(Object.entries(KEY_ALIASES));
/** True for one printable character (`"a"`, `"?"`, `"é"`, `"@"`), as opposed to a named key. */
function isCharacter(key) {
	return [...key].length === 1 && key !== " ";
}
/** True for an ASCII letter. Letters are compared case-insensitively; Shift is then explicit. */
function isLetter(key) {
	return /^[a-z]$/i.test(key);
}
/** True for an ASCII digit `0`–`9`. */
function isDigit(key) {
	return /^[0-9]$/.test(key);
}
/**
* True for a printable ASCII symbol (`?`, `/`, `!`, `@`, …): neither a letter nor
* a digit. A symbol already says whether Shift was needed on the user's layout,
* so Shift is not compared for symbols unless the binding names it (K8).
*/
function isSymbol(key) {
	return /^[\x21-\x7e]$/.test(key) && !isLetter(key) && !isDigit(key);
}
/** True for a single character outside printable ASCII: a non-Latin layout (`с`) or a macOS Option symbol (`œ`). */
function isNonAsciiCharacter(key) {
	return isCharacter(key) && !/^[\x20-\x7e]$/.test(key);
}
/**
* The canonical name of a key token from a binding string, or `null` when it
* names no key (K144 reports it). Single characters are lower-cased (letters are
* matched case-insensitively), named keys take their `KeyboardEvent.key`
* spelling whatever case was written, and aliases (`esc`, `plus`, …) resolve.
*/
function normalizeKeyName(token) {
	if (token.length === 0) return null;
	if (isCharacter(token)) return token.toLowerCase();
	const lower = token.toLowerCase();
	const alias = ALIAS_LOOKUP.get(lower);
	if (alias !== void 0) return alias;
	const named = NAMED_KEYS.find((name) => name.toLowerCase() === lower);
	if (named !== void 0) return named;
	const fn = /^f(\d{1,2})$/.exec(lower);
	if (fn && FUNCTION_KEY.test(`F${fn[1]}`)) return `F${fn[1]}`;
	return null;
}
/** True when `code` is shaped like a `KeyboardEvent.code` (`KeyW`, `Digit1`, `Numpad1`, `F5`). */
function isCodeName(code) {
	return CODE_NAME.test(code);
}
/** The stroke's key in the canonical spelling `normalizeKeyName` gives a binding token (`" "` → `Space`, `"K"` → `k`). */
function strokeKey(stroke) {
	if (stroke.key === " ") return "Space";
	return isCharacter(stroke.key) ? stroke.key.toLowerCase() : stroke.key;
}
/** An IME owns the key: never a shortcut, never part of a sequence (K9). */
function isComposingStroke(stroke) {
	return stroke.isComposing === true || stroke.keyCode === 229 || IME_KEYS.has(stroke.key);
}
/** The modifier key itself (Shift, Control, …), pressed or released alone. */
function isModifierStroke(stroke) {
	return MODIFIER_KEYS.has(stroke.key);
}
/**
* The key a US QWERTY layout puts at `code`, in canonical spelling, or
* `undefined` for codes with no fixed meaning. Used as the fallback when a
* layout produced a non-Latin or Option-layer character (K3) and for digit-row
* bindings on layouts whose digit row types symbols (AZERTY).
*/
function usKeyForCode(code) {
	const letter = /^Key([A-Z])$/.exec(code);
	if (letter?.[1]) return letter[1].toLowerCase();
	const digit = /^Digit([0-9])$/.exec(code);
	if (digit?.[1]) return digit[1];
	return US_PUNCTUATION[code];
}
/** US QWERTY punctuation by physical code. */
const US_PUNCTUATION = {
	Minus: "-",
	Equal: "=",
	BracketLeft: "[",
	BracketRight: "]",
	Backslash: "\\",
	Semicolon: ";",
	Quote: "'",
	Backquote: "`",
	Comma: ",",
	Period: ".",
	Slash: "/",
	Space: "Space"
};
/**
* Builds a `KeyStroke` with every modifier up unless given. For tests, scripted
* presses and the recorder; the dom layer builds strokes from real events.
*/
function stroke(init) {
	return {
		type: init.type ?? "keydown",
		key: init.key,
		code: init.code ?? "",
		ctrlKey: init.ctrlKey ?? false,
		metaKey: init.metaKey ?? false,
		altKey: init.altKey ?? false,
		shiftKey: init.shiftKey ?? false,
		altGraph: init.altGraph ?? false,
		repeat: init.repeat ?? false,
		isComposing: init.isComposing ?? false,
		...init.keyCode === void 0 ? {} : { keyCode: init.keyCode }
	};
}
//#endregion
export { DEAD_KEY, IME_KEY_CODE, KEY_ALIASES, MODIFIER_KEYS, NAMED_KEYS, isCharacter, isCodeName, isComposingStroke, isDigit, isLetter, isModifierStroke, isNonAsciiCharacter, isSymbol, normalizeKeyName, stroke, strokeKey, usKeyForCode };
