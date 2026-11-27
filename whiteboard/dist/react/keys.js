import { bindingText, detectPlatform, matchChord, stroke, tryParseBinding } from "@kitora/keyboard";
//#region src/react/keys.ts
/** Parsed bindings, by their text. Keymaps are a few dozen fixed strings, so the cache stays tiny. */
const PARSED = /* @__PURE__ */ new Map();
function parsed(text) {
	let binding = PARSED.get(text);
	if (binding === void 0) {
		const result = tryParseBinding(text);
		binding = "error" in result ? null : result.binding;
		PARSED.set(text, binding);
	}
	return binding;
}
/** The kit's stroke for a key event. `isComposing` is read when the event carries it (IME presses never match). */
function strokeOf(event) {
	return stroke({
		key: event.key,
		code: event.code,
		ctrlKey: event.ctrlKey,
		metaKey: event.metaKey,
		altKey: event.altKey,
		shiftKey: event.shiftKey,
		isComposing: event.isComposing ?? false
	});
}
/** Does the press match `binding`? Only one-chord bindings apply to a single press; an unparsable binding never matches. */
function matchesBinding(press, binding, platform) {
	const chords = parsed(binding);
	const chord = chords?.length === 1 ? chords[0] : void 0;
	return chord !== void 0 && matchChord(chord, press, platform);
}
/** The first command (in the keymap's own order) with a binding the press matches, or null. */
function commandFor(press, keymap, platform = detectPlatform()) {
	for (const [command, bindings] of Object.entries(keymap)) if (bindings?.some((b) => matchesBinding(press, b, platform))) return command;
	return null;
}
/** The first binding of a board command, raw ("Mod+Shift+Z"), for a key-cap renderer such as the keyboard kit's `Kbd`. */
function shortcutBinding(command, keymap) {
	return keymap[command]?.[0];
}
/** A binding as display text for this platform: "⌘⇧Z" on macOS, "Ctrl+Shift+Z" elsewhere. */
function formatCombo(binding, platform = detectPlatform()) {
	return bindingText(binding, platform);
}
//#endregion
export { commandFor, formatCombo, matchesBinding, shortcutBinding, strokeOf };
