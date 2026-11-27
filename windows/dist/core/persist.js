import { WINDOW_STATES, WINDOW_TIERS, isMember } from "./vocabulary.js";
//#region src/core/persist.ts
/** The layout format this code writes and reads. A different version is rejected, never guessed at. */
const LAYOUT_VERSION = 1;
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isFiniteNumber(value) {
	return typeof value === "number" && Number.isFinite(value);
}
function isStringArray(value) {
	return Array.isArray(value) && value.every((x) => typeof x === "string");
}
function readRect(value) {
	if (!isRecord(value)) return null;
	const { left, top, width, height } = value;
	if (!isFiniteNumber(left) || !isFiniteNumber(top) || !isFiniteNumber(width) || !isFiniteNumber(height) || width < 0 || height < 0) return null;
	return {
		left,
		top,
		width,
		height
	};
}
function readState(value) {
	return typeof value === "string" && isMember(WINDOW_STATES, value) ? value : null;
}
function readWindow(value, at, errors) {
	if (!isRecord(value)) {
		errors.push(`${at}: not an object`);
		return null;
	}
	const before = errors.length;
	const id = typeof value.id === "string" && value.id !== "" ? value.id : null;
	if (id === null) errors.push(`${at}.id: not a non-empty string`);
	const key = value.key === null || value.key === void 0 ? null : typeof value.key === "string" ? value.key : void 0;
	if (key === void 0) errors.push(`${at}.key: not a string or null`);
	const rect = readRect(value.rect);
	if (rect === null) errors.push(`${at}.rect: not a rect of finite numbers with a non-negative size`);
	const state = readState(value.state);
	if (state === null) errors.push(`${at}.state: not one of ${WINDOW_STATES.join(", ")}`);
	const stack = Array.isArray(value.restoreStack) ? value.restoreStack.map(readState) : null;
	const restoreStack = stack?.every((s) => s !== null) ? stack : null;
	if (restoreStack === null) errors.push(`${at}.restoreStack: not a list of states`);
	const zone = value.zone === null || value.zone === void 0 ? null : typeof value.zone === "string" ? value.zone : void 0;
	if (zone === void 0) errors.push(`${at}.zone: not a string or null`);
	const tier = typeof value.tier === "string" && isMember(WINDOW_TIERS, value.tier) ? value.tier : null;
	if (tier === null) errors.push(`${at}.tier: not one of ${WINDOW_TIERS.join(", ")}`);
	if (typeof value.collapsed !== "boolean") errors.push(`${at}.collapsed: not a boolean`);
	if (typeof value.hidden !== "boolean") errors.push(`${at}.hidden: not a boolean`);
	if (errors.length > before || id === null || key === void 0 || rect === null || state === null || restoreStack === null || zone === void 0 || tier === null) return null;
	return {
		id,
		key,
		rect,
		state,
		restoreStack,
		zone,
		tier,
		collapsed: value.collapsed === true,
		hidden: value.hidden === true
	};
}
/**
* `value` as a layout, or every reason it is not one (W82). Checks the version,
* every window field, duplicate ids, and that `stack`, `mru` and `focused` are
* strings; ids they name that no saved window has are dropped later by
* `applyLayout`, not rejected here, so an edited layout still loads.
*/
function parseLayout(value) {
	if (!isRecord(value)) return {
		ok: false,
		errors: ["layout: not an object"]
	};
	const errors = [];
	if (value.version !== 1) errors.push(`layout.version: expected 1, got ${JSON.stringify(value.version) ?? "undefined"}`);
	const windows = [];
	if (!Array.isArray(value.windows)) errors.push("layout.windows: not a list");
	else for (const [index, raw] of value.windows.entries()) {
		const saved = readWindow(raw, `layout.windows[${index}]`, errors);
		if (saved === null) continue;
		if (windows.some((w) => w.id === saved.id)) errors.push(`layout.windows[${index}].id: duplicate "${saved.id}"`);
		else windows.push(saved);
	}
	const stack = isStringArray(value.stack) ? value.stack : null;
	if (stack === null) errors.push("layout.stack: not a list of ids");
	const mru = isStringArray(value.mru) ? value.mru : null;
	if (mru === null) errors.push("layout.mru: not a list of ids");
	const focused = value.focused === null || value.focused === void 0 ? null : typeof value.focused === "string" ? value.focused : void 0;
	if (focused === void 0) errors.push("layout.focused: not an id or null");
	if (errors.length > 0 || stack === null || mru === null || focused === void 0) return {
		ok: false,
		errors
	};
	return {
		ok: true,
		layout: {
			version: 1,
			windows,
			stack,
			mru,
			focused
		}
	};
}
/**
* The default store: memory only, gone on reload. Values are kept as JSON text,
* so a saved layout cannot be changed through a reference the caller kept, and
* a round trip behaves like the `localStorage` store's.
*/
function createMemoryLayoutStore() {
	const entries = /* @__PURE__ */ new Map();
	return {
		load: async (name) => {
			const text = entries.get(name);
			if (text === void 0) return null;
			return JSON.parse(text);
		},
		save: async (name, layout) => {
			entries.set(name, JSON.stringify(layout));
		},
		remove: async (name) => {
			entries.delete(name);
		},
		list: async () => [...entries.keys()].toSorted()
	};
}
//#endregion
export { LAYOUT_VERSION, createMemoryLayoutStore, parseLayout };
