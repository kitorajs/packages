import { isCodeName, normalizeKeyName } from "./keys.js";
//#region src/core/binding.ts
/** Modifier bits. `MOD` is symbolic until `resolveModifiers` turns it into `META` (macOS) or `CTRL`. */
const MOD_BITS = {
	Ctrl: 1,
	Meta: 2,
	Alt: 4,
	Shift: 8,
	Mod: 16
};
/** The printing order of modifiers in canonical strings: `Mod+Ctrl+Alt+Shift+Meta+K`. */
const CANONICAL_ORDER = [
	"Mod",
	"Ctrl",
	"Alt",
	"Shift",
	"Meta"
];
/** Every spelling a modifier token may take, lower-cased. */
const MODIFIER_ALIASES = {
	mod: "Mod",
	$mod: "Mod",
	ctrl: "Ctrl",
	control: "Ctrl",
	"⌃": "Ctrl",
	meta: "Meta",
	cmd: "Meta",
	command: "Meta",
	"⌘": "Meta",
	super: "Meta",
	win: "Meta",
	alt: "Alt",
	option: "Alt",
	opt: "Alt",
	"⌥": "Alt",
	shift: "Shift",
	"⇧": "Shift"
};
const MODIFIER_LOOKUP = /* @__PURE__ */ new Map(Object.entries(MODIFIER_ALIASES));
/** A binding string that does not parse. `input` is the whole string; `reason` says what is wrong (K144). */
var BindingParseError = class extends Error {
	input;
	reason;
	constructor(input, reason) {
		super(`keyboard: binding "${input}": ${reason}`);
		this.name = "BindingParseError";
		this.input = input;
		this.reason = reason;
	}
};
/** The modifier a token names, or `undefined`. */
function modifierFromToken(token) {
	return MODIFIER_LOOKUP.get(token.toLowerCase());
}
/**
* Splits one chord into tokens. A `+` is a separator except where it is the
* key: `+` alone, or a trailing `++` (`Mod++`).
*/
function chordTokens(text) {
	if (text === "+") return ["+"];
	if (text.endsWith("++")) return [...text.slice(0, -2).split("+"), "+"];
	return text.split("+");
}
/** Parses one chord (`Mod+Shift+P`, `[Shift]+?`, `[KeyW]`). Throws `BindingParseError` with the whole binding as `input`. */
function parseChord(text, whole = text) {
	const tokens = chordTokens(text).map((token) => token.trim());
	const last = tokens.pop();
	if (last === void 0 || last === "") throw new BindingParseError(whole, `chord "${text}" has no key`);
	let modifiers = 0;
	let optional = 0;
	for (const token of tokens) {
		const bracketed = /^\[(.+)\]$/.exec(token);
		const modifier = modifierFromToken(bracketed?.[1] ?? token);
		if (modifier === void 0) throw new BindingParseError(whole, `"${token}" is not a modifier`);
		const bit = MOD_BITS[modifier];
		if ((modifiers | optional) & bit) throw new BindingParseError(whole, `modifier "${modifier}" appears twice`);
		if (bracketed) optional |= bit;
		else modifiers |= bit;
	}
	if (modifierFromToken(last) !== void 0) throw new BindingParseError(whole, `chord "${text}" ends with a modifier; it needs a key`);
	const code = /^\[(.+)\]$/.exec(last);
	if (code?.[1] !== void 0) {
		if (!isCodeName(code[1])) throw new BindingParseError(whole, `"${code[1]}" is not a physical key code name (KeyW, Digit1, Numpad1, …)`);
		return {
			modifiers,
			optional,
			by: "code",
			value: code[1]
		};
	}
	const key = normalizeKeyName(last);
	if (key === null) throw new BindingParseError(whole, `"${last}" is not a key name`);
	return {
		modifiers,
		optional,
		by: "key",
		value: key
	};
}
/** Parses a binding string into its chords (K20–K22). Throws `BindingParseError` (K144). */
function parseBinding(text) {
	const parts = text.trim().split(/\s+/);
	if (parts.length === 0 || parts[0] === "") throw new BindingParseError(text, "empty binding");
	return parts.map((part) => parseChord(part, text));
}
/** `parseBinding` that returns the error instead of throwing, for validation passes. */
function tryParseBinding(text) {
	try {
		return { binding: parseBinding(text) };
	} catch (error) {
		if (error instanceof BindingParseError) return { error };
		throw error;
	}
}
/** Replaces the symbolic `Mod` bit with Meta (macOS) or Ctrl (K4). */
function resolveModifiers(bits, platform) {
	if (!(bits & MOD_BITS.Mod)) return bits;
	const primary = platform === "mac" ? MOD_BITS.Meta : MOD_BITS.Ctrl;
	return bits & ~MOD_BITS.Mod | primary;
}
/** A chord with `Mod` resolved for `platform`: what the user's keyboard actually needs. */
function resolveChord(chord, platform) {
	return {
		...chord,
		modifiers: resolveModifiers(chord.modifiers, platform),
		optional: resolveModifiers(chord.optional, platform)
	};
}
/** The display spelling of a key value in canonical strings: `+` and space need names to stay parseable. */
function keyToken(chord) {
	if (chord.by === "code") return `[${chord.value}]`;
	if (chord.value === "+") return "Plus";
	return chord.value.length === 1 ? chord.value.toUpperCase() : chord.value;
}
/**
* The canonical string of a chord: modifiers in a fixed order, optional ones in
* brackets, letters upper-cased (`Mod+Shift+P`, `[Shift]+?`, `[KeyW]`). Parsing
* it gives the same chord back, so it is the comparison key for conflicts and
* the stored form for recorded keys (K19).
*/
function formatChord(chord) {
	const parts = [];
	for (const modifier of CANONICAL_ORDER) {
		const bit = MOD_BITS[modifier];
		if (chord.modifiers & bit) parts.push(modifier);
		else if (chord.optional & bit) parts.push(`[${modifier}]`);
	}
	parts.push(keyToken(chord));
	return parts.join("+");
}
/** The canonical string of a binding: its chords' canonical strings joined by spaces. */
function formatBinding(binding) {
	return binding.map(formatChord).join(" ");
}
/** Re-spells a binding string canonically (`ctrl+shift+p` → `Ctrl+Shift+P`). Throws on a bad string. */
function normalizeBinding(text) {
	return formatBinding(parseBinding(text));
}
/**
* A binding string checked at compile time (K141) and at run time (K144):
* `binding("Mod+Shift+P")` returns its argument; `binding("Mod+Kx")` does not
* compile, and a string that slips through (a widened `string`) throws here.
*/
function binding(text) {
	parseBinding(text);
	return text;
}
//#endregion
export { BindingParseError, MODIFIER_ALIASES, MOD_BITS, binding, formatBinding, formatChord, modifierFromToken, normalizeBinding, parseBinding, parseChord, resolveChord, resolveModifiers, tryParseBinding };
