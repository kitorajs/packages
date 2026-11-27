import { isModifierStroke, normalizeKeyName, strokeKey } from "../core/keys.js";
//#region src/dom/key-state.ts
/** The canonical spelling a name is compared in: the binding grammar's for keys it knows, else as written (`Shift`, `Control`). */
function canonicalName(name) {
	return normalizeKeyName(name) ?? name;
}
/** Creates a held-key tracker for `platform`. */
function createKeyState(platform) {
	/** Held keys by code (or by key when the code is empty): code → canonical key. */
	const held = /* @__PURE__ */ new Map();
	const listeners = /* @__PURE__ */ new Set();
	const notify = () => {
		for (const listener of listeners) listener();
	};
	const slot = (s) => s.code || `key:${strokeKey(s)}`;
	return {
		track(s) {
			if (s.type === "keydown") {
				if (held.get(slot(s)) === strokeKey(s)) return;
				held.set(slot(s), strokeKey(s));
				notify();
				return;
			}
			const removed = held.delete(slot(s));
			if (platform === "mac" && s.key === "Meta") {
				for (const [code, key] of held) if (!isModifierStroke({
					...s,
					key
				})) held.delete(code);
				notify();
				return;
			}
			if (removed) notify();
		},
		reset() {
			if (held.size === 0) return;
			held.clear();
			notify();
		},
		isPressed(name) {
			if (name.startsWith("[") && name.endsWith("]")) return held.has(name.slice(1, -1));
			const wanted = name === "Mod" ? platform === "mac" ? "Meta" : "Control" : canonicalName(name);
			for (const key of held.values()) if (key === wanted) return true;
			return false;
		},
		pressed: () => [...held.values()],
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
	};
}
//#endregion
export { createKeyState };
