//#region src/ui/specials/shortcut.ts
/** The modifier names a shortcut may use; `mod` is ⌘ on macOS and Ctrl elsewhere. */
const SHORTCUT_MODIFIERS = [
	"mod",
	"ctrl",
	"meta",
	"alt",
	"shift"
];
/** The palette's default: ⌘K on macOS, Ctrl+K elsewhere. */
const DEFAULT_PALETTE_SHORTCUT = "mod+k";
function isModifier(part) {
	return SHORTCUT_MODIFIERS.some((m) => m === part);
}
/** `"mod+shift+p"` → key `p` + {mod, shift}. Throws on an empty key so a typo fails at the call, not silently never matching. */
function parseShortcut(spec) {
	const parts = spec.toLowerCase().split("+").map((p) => p.trim()).filter(Boolean);
	const key = parts.at(-1);
	if (!key || isModifier(key)) throw new Error(`overlay: shortcut "${spec}" has no key`);
	const modifiers = /* @__PURE__ */ new Set();
	for (const part of parts.slice(0, -1)) {
		if (!isModifier(part)) throw new Error(`overlay: shortcut "${spec}" has an unknown modifier "${part}"`);
		modifiers.add(part);
	}
	return {
		key,
		modifiers
	};
}
/**
* True when `event` is exactly `shortcut`. `mod` is ⌘ on Apple platforms and
* Ctrl elsewhere (`apple`); any modifier the shortcut does not name must be up,
* so `mod+k` does not fire on `mod+shift+k`.
*/
function matchShortcut(shortcut, event, apple) {
	if (event.key.toLowerCase() !== shortcut.key) return false;
	const m = shortcut.modifiers;
	const wantMeta = m.has("meta") || m.has("mod") && apple;
	const wantCtrl = m.has("ctrl") || m.has("mod") && !apple;
	return event.metaKey === wantMeta && event.ctrlKey === wantCtrl && event.altKey === m.has("alt") && event.shiftKey === m.has("shift");
}
/** macOS / iOS: where `mod` means ⌘. */
function isApplePlatform() {
	if (typeof navigator === "undefined") return false;
	return /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent);
}
/** A short label for the shortcut (`⌘K`, `Ctrl+K`) for hints and `aria-keyshortcuts`-style text. */
function shortcutLabel(shortcut, apple) {
	const names = [];
	const m = shortcut.modifiers;
	if (m.has("ctrl") || m.has("mod") && !apple) names.push(apple ? "⌃" : "Ctrl");
	if (m.has("alt")) names.push(apple ? "⌥" : "Alt");
	if (m.has("shift")) names.push(apple ? "⇧" : "Shift");
	if (m.has("meta") || m.has("mod") && apple) names.push(apple ? "⌘" : "Meta");
	const key = shortcut.key.length === 1 ? shortcut.key.toUpperCase() : shortcut.key;
	return apple ? [...names, key].join("") : [...names, key].join("+");
}
//#endregion
export { DEFAULT_PALETTE_SHORTCUT, SHORTCUT_MODIFIERS, isApplePlatform, matchShortcut, parseShortcut, shortcutLabel };
