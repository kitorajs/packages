//#region src/dom/storage.ts
/** Default key prefix: one namespace for every Kitora windows layout on the origin. */
const DEFAULT_LAYOUT_KEY_PREFIX = "kitora.windows.layout.";
/**
* A `LayoutStore` over Web Storage. A value that is not valid JSON loads as
* the raw string, so `parseLayout` reports it ("not an object") instead of the
* store pretending nothing was saved. A storage that throws on access (a
* private window, a blocked site) loads as nothing and rejects saves with the
* browser's error.
*/
function createLocalStorageLayoutStore(options = {}) {
	const prefix = options.prefix ?? "kitora.windows.layout.";
	const storage = options.storage ?? (() => localStorage);
	const key = (name) => `${prefix}${name}`;
	return {
		load: async (name) => {
			let text;
			try {
				text = storage().getItem(key(name));
			} catch {
				return null;
			}
			if (text === null) return null;
			try {
				return JSON.parse(text);
			} catch {
				return text;
			}
		},
		save: async (name, layout) => {
			storage().setItem(key(name), JSON.stringify(layout));
		},
		remove: async (name) => {
			storage().removeItem(key(name));
		},
		list: async () => {
			const s = storage();
			const names = [];
			for (let i = 0; i < s.length; i++) {
				const k = s.key(i);
				if (k !== null && k.startsWith(prefix)) names.push(k.slice(prefix.length));
			}
			return names.toSorted();
		}
	};
}
//#endregion
export { DEFAULT_LAYOUT_KEY_PREFIX, createLocalStorageLayoutStore };
