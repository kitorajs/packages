//#region src/core/shortcut.ts
/** The search palette's default chord, Mod+K. */
const SEARCH_SHORTCUT = {
	key: "k",
	mod: true
};
const keyName = (key) => key.length === 1 ? key.toUpperCase() : key;
/** The chord in the keyboard kit's binding grammar (`Mod+Shift+P`). */
function shortcutBinding(shortcut) {
	return [
		shortcut.mod ? "Mod" : null,
		shortcut.alt ? "Alt" : null,
		shortcut.shift ? "Shift" : null,
		keyName(shortcut.key)
	].filter((x) => x !== null).join("+");
}
/** `aria-keyshortcuts` for a chord: both mod spellings, since either fires it. */
function ariaKeyShortcuts(shortcut) {
	const extra = [shortcut.alt ? "Alt" : null, shortcut.shift ? "Shift" : null].filter((x) => x !== null);
	const chord = (mod) => [
		mod,
		...extra,
		keyName(shortcut.key)
	].filter((x) => x !== null).join("+");
	return shortcut.mod ? `${chord("Meta")} ${chord("Control")}` : chord(null);
}
//#endregion
export { SEARCH_SHORTCUT, ariaKeyShortcuts, shortcutBinding };
