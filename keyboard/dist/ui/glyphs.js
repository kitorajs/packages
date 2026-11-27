import { usKeyForCode } from "../core/keys.js";
import { MOD_BITS, resolveChord, tryParseBinding } from "../core/binding.js";
//#region src/ui/glyphs.ts
/** Modifier labels in display order per platform: Apple's ⌃⌥⇧⌘ order on macOS, Ctrl+Alt+Shift+Win elsewhere. */
const MODIFIER_LABELS = {
	mac: [
		[MOD_BITS.Ctrl, "⌃"],
		[MOD_BITS.Alt, "⌥"],
		[MOD_BITS.Shift, "⇧"],
		[MOD_BITS.Meta, "⌘"]
	],
	win: [
		[MOD_BITS.Ctrl, "Ctrl"],
		[MOD_BITS.Alt, "Alt"],
		[MOD_BITS.Shift, "Shift"],
		[MOD_BITS.Meta, "Win"]
	],
	linux: [
		[MOD_BITS.Ctrl, "Ctrl"],
		[MOD_BITS.Alt, "Alt"],
		[MOD_BITS.Shift, "Shift"],
		[MOD_BITS.Meta, "Super"]
	]
};
/** Named keys shown as glyphs on macOS (Apple's own menu glyphs) and as short words elsewhere. */
const KEY_LABELS = {
	ArrowUp: {
		mac: "↑",
		other: "↑"
	},
	ArrowDown: {
		mac: "↓",
		other: "↓"
	},
	ArrowLeft: {
		mac: "←",
		other: "←"
	},
	ArrowRight: {
		mac: "→",
		other: "→"
	},
	Enter: {
		mac: "↩",
		other: "Enter"
	},
	Escape: {
		mac: "Esc",
		other: "Esc"
	},
	Backspace: {
		mac: "⌫",
		other: "Backspace"
	},
	Delete: {
		mac: "⌦",
		other: "Del"
	},
	Tab: {
		mac: "⇥",
		other: "Tab"
	},
	Space: {
		mac: "Space",
		other: "Space"
	},
	PageUp: {
		mac: "⇞",
		other: "PgUp"
	},
	PageDown: {
		mac: "⇟",
		other: "PgDn"
	},
	Home: {
		mac: "↖",
		other: "Home"
	},
	End: {
		mac: "↘",
		other: "End"
	},
	Plus: {
		mac: "+",
		other: "+"
	}
};
/** What a screen reader should say for a label: glyphs spelled out (`⌘` → "Command"). */
const SPOKEN = {
	"⌃": "Control",
	"⌥": "Option",
	"⇧": "Shift",
	"⌘": "Command",
	"↑": "Up",
	"↓": "Down",
	"←": "Left",
	"→": "Right",
	"↩": "Return",
	"⌫": "Delete",
	"⌦": "Forward Delete",
	"⇥": "Tab",
	"⇞": "Page Up",
	"⇟": "Page Down",
	"↖": "Home",
	"↘": "End",
	Esc: "Escape",
	Del: "Delete",
	PgUp: "Page Up",
	PgDn: "Page Down"
};
/** A binding as words for assistive technology: "Command Shift P, then Command S". */
function spokenBinding(text, platform) {
	const labels = bindingLabels(text, platform);
	if (!labels) return text;
	return labels.map((chord) => chord.map((label) => SPOKEN[label] ?? label).join(" ")).join(", then ");
}
/** ARIA's names for the modifiers (`aria-keyshortcuts` uses DOM key values). */
const ARIA_MODIFIERS = [
	[MOD_BITS.Ctrl, "Control"],
	[MOD_BITS.Alt, "Alt"],
	[MOD_BITS.Shift, "Shift"],
	[MOD_BITS.Meta, "Meta"]
];
/** The key part of a chord as a person reads it: letters upper-case, a `[Code]` chord by its US key. */
function keyLabel(chord, platform) {
	const raw = chord.by === "code" ? usKeyForCode(chord.value) ?? chord.value : chord.value;
	const named = KEY_LABELS[raw];
	if (named) return platform === "mac" ? named.mac : named.other;
	return raw.length === 1 ? raw.toUpperCase() : raw;
}
/** One chord as its labels, `Mod` resolved for `platform`; optional modifiers (`[Shift]`) are not shown. */
function chordLabels(chord, platform) {
	const bits = resolveChord(chord, platform).modifiers;
	return [...MODIFIER_LABELS[platform].filter(([bit]) => (bits & bit) !== 0).map(([, label]) => label), keyLabel(chord, platform)];
}
/**
* A binding as display labels, one array per chord (`[["⌘", "K"], ["⌘", "S"]]`).
* `null` for text that does not parse (a half-typed binding in the editor).
*/
function bindingLabels(text, platform) {
	const parsed = tryParseBinding(text);
	if ("error" in parsed) return null;
	return parsed.binding.map((chord) => chordLabels(chord, platform));
}
/** A binding as one string: `⌘K ⌘S` on macOS, `Ctrl+K Ctrl+S` elsewhere. For titles and tooltips. */
function bindingText(text, platform) {
	const labels = bindingLabels(text, platform);
	if (!labels) return text;
	return labels.map((chord) => chord.join(platform === "mac" ? "" : "+")).join(" ");
}
/**
* The `aria-keyshortcuts` value for bindings (K112): single-chord bindings
* only, because the attribute's spaces separate alternatives and cannot
* express a sequence. `undefined` when none qualifies.
*/
function ariaKeyShortcuts(texts, platform) {
	const values = texts.flatMap((text) => {
		const parsed = tryParseBinding(text);
		if ("error" in parsed || parsed.binding.length !== 1) return [];
		const [chord] = parsed.binding;
		if (!chord) return [];
		const bits = resolveChord(chord, platform).modifiers;
		const mods = ARIA_MODIFIERS.filter(([bit]) => (bits & bit) !== 0).map(([, name]) => name);
		const raw = chord.by === "code" ? usKeyForCode(chord.value) ?? chord.value : chord.value;
		const key = raw === "Plus" ? "+" : raw.length === 1 ? raw.toUpperCase() : raw;
		return [[...mods, key].join("+")];
	});
	return values.length > 0 ? values.join(" ") : void 0;
}
//#endregion
export { ariaKeyShortcuts, bindingLabels, bindingText, chordLabels, spokenBinding };
