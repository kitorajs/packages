//#region src/views/storage/local-storage-view-storage.ts
/**
* Per-table localStorage backed view storage.
*
* Storage key: `dg:views:<scope>` — JSON array of `SavedView`.
* Multiple grids on different `scope` values stay isolated.
*
* Safe across SSR (no-op when `window` is undefined).
*/
var LocalStorageViewStorage = class {
	key;
	constructor(scope) {
		this.key = `dg:views:${scope}`;
	}
	read() {
		if (typeof window === "undefined") return [];
		try {
			const raw = window.localStorage.getItem(this.key);
			if (!raw) return [];
			const parsed = JSON.parse(raw);
			return Array.isArray(parsed) ? parsed : [];
		} catch {
			return [];
		}
	}
	write(views) {
		if (typeof window === "undefined") return;
		try {
			window.localStorage.setItem(this.key, JSON.stringify(views));
		} catch {}
	}
	async list() {
		return this.read();
	}
	async get(id) {
		return this.read().find((v) => v.id === id) ?? null;
	}
	async save(view) {
		const all = this.read();
		const idx = all.findIndex((v) => v.id === view.id);
		const now = (/* @__PURE__ */ new Date()).toISOString();
		const next = {
			...view,
			updatedAt: now,
			createdAt: idx >= 0 ? all[idx].createdAt : view.createdAt ?? now
		};
		if (idx >= 0) all[idx] = next;
		else all.push(next);
		this.write(all);
		return next;
	}
	async delete(id) {
		this.write(this.read().filter((v) => v.id !== id));
	}
	async setDefault(id) {
		this.write(this.read().map((v) => ({
			...v,
			isDefault: id !== null && v.id === id
		})));
	}
	async setFavorite(id, favorite) {
		this.write(this.read().map((v) => v.id === id ? {
			...v,
			isFavorite: favorite
		} : v));
	}
};
//#endregion
export { LocalStorageViewStorage };
