//#region src/dom/store.ts
/** A store in memory (the default; tests, and hosts that persist elsewhere). */
function memoryKeymapStore(initial = null) {
	let value = initial;
	return {
		load: () => value,
		save(rules) {
			value = [...rules];
		},
		saved: () => value
	};
}
/**
* A store in `localStorage` under `key` (opt-in). Unreadable JSON loads as
* `null`; a storage that throws (private mode, quota) is reported through the
* caller's `onError` in `persistUserKeymap`.
*/
function localStorageKeymapStore(key, storage = typeof localStorage === "undefined" ? void 0 : localStorage) {
	return {
		load() {
			const text = storage?.getItem(key) ?? null;
			if (text === null) return null;
			try {
				return JSON.parse(text);
			} catch {
				return null;
			}
		},
		save(rules) {
			storage?.setItem(key, JSON.stringify(rules));
		}
	};
}
/**
* Loads `store` into the keyboard's user layer, then saves the user layer
* whenever the keymap changes (K39). A save is skipped when the layer's JSON
* did not change, so default and plugin rule changes write nothing.
*/
async function persistUserKeymap(keyboard, store, options = {}) {
	const onError = options.onError ?? ((error) => console.warn("keyboard: keymap store failed", error));
	let loaded = {
		imported: 0,
		errors: []
	};
	try {
		const value = await store.load();
		if (value !== null && value !== void 0) loaded = keyboard.keymap.importUser(value);
	} catch (error) {
		onError(error);
	}
	let last = JSON.stringify(keyboard.keymap.exportUser());
	const stop = keyboard.keymap.subscribe(() => {
		const rules = keyboard.keymap.exportUser();
		const text = JSON.stringify(rules);
		if (text === last) return;
		last = text;
		Promise.resolve().then(() => store.save(rules)).catch(onError);
	});
	return {
		loaded,
		dispose: stop
	};
}
/** The value `persistCharacterKeys` stores when single-character shortcuts are off; anything else (or nothing) means on. */
const CHARACTER_KEYS_OFF = "off";
/**
* Keeps the WCAG 2.1.4 switch (K129) in `storage` under `key`: reads it once
* (an "off" turns the keys off), then writes every change. A user who turned
* single-character shortcuts off once must not find them back on the next
* visit. Opt-in like the keymap store. A storage that throws is
* reported through `onError` and the switch keeps working in memory.
*/
function persistCharacterKeys(keyboard, key, storage = typeof localStorage === "undefined" ? void 0 : localStorage, options = {}) {
	const onError = options.onError ?? ((error) => console.warn("keyboard: character-key setting store failed", error));
	if (!storage) return () => {};
	try {
		if (storage.getItem(key) === "off") keyboard.setCharacterKeys(false);
	} catch (error) {
		onError(error);
	}
	return keyboard.subscribe((kind) => {
		if (kind !== "settings") return;
		try {
			if (keyboard.characterKeys()) storage.removeItem?.(key);
			else storage.setItem(key, "off");
		} catch (error) {
			onError(error);
		}
	});
}
//#endregion
export { CHARACTER_KEYS_OFF, localStorageKeymapStore, memoryKeymapStore, persistCharacterKeys, persistUserKeymap };
