import { INITIAL_SIDEBAR_STATE, clampWidth } from "./state.js";
//#region src/core/persist.ts
/** The current snapshot version. Bump it with a migration whenever the shape changes. */
const SIDEBAR_SNAPSHOT_VERSION = 3;
/**
* Migration from version `from` to `from + 1`. History:
* - v1 (first draft): `{ v: 1, open: boolean, width: number, expanded: string[] }` — `open` was the inverse of `collapsed`.
* - v2: `collapsed` replaced `open`; `sections` held the collapsed section ids.
* - v3: `sections` renamed `collapsedSections`; `showAll`, `hiddenSections`, `panel` and `recents` added.
*/
const SIDEBAR_MIGRATIONS = [{
	from: 1,
	migrate: ({ open, ...rest }) => ({
		...rest,
		v: 2,
		collapsed: open === false,
		sections: []
	})
}, {
	from: 2,
	migrate: ({ sections, ...rest }) => ({
		...rest,
		v: 3,
		collapsedSections: sections ?? [],
		showAll: [],
		hiddenSections: [],
		panel: null,
		recents: []
	})
}];
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function stringList(value, fallback) {
	if (!Array.isArray(value)) return fallback;
	const strings = value.filter((x) => typeof x === "string");
	return strings.length === value.length ? strings : fallback;
}
/** The snapshot of `state`. */
function toSnapshot(state) {
	return {
		v: 3,
		collapsed: state.collapsed,
		width: state.width,
		expanded: state.expanded,
		collapsedSections: state.collapsedSections,
		showAll: state.showAll,
		hiddenSections: state.hiddenSections,
		panel: state.panel,
		recents: state.recents
	};
}
/**
* `raw` (a stored string, or an already-parsed value) as a state on top of
* `base`; see the file header for the version rules.
*/
function parseSnapshot(raw, base = INITIAL_SIDEBAR_STATE) {
	if (raw === null || raw === void 0 || raw === "") return {
		state: base,
		status: "empty"
	};
	let value = raw;
	if (typeof raw === "string") try {
		value = JSON.parse(raw);
	} catch {
		return {
			state: base,
			status: "corrupt"
		};
	}
	if (!isRecord(value) || typeof value.v !== "number" || !Number.isInteger(value.v) || value.v < 1) return {
		state: base,
		status: "corrupt"
	};
	if (value.v > 3) return {
		state: base,
		status: "newer"
	};
	const start = value.v;
	let record = value;
	for (const step of SIDEBAR_MIGRATIONS) if (step.from >= start && step.from < 3) record = step.migrate(record);
	const width = typeof record.width === "number" && Number.isFinite(record.width) ? clampWidth(record.width) : base.width;
	return {
		state: {
			...base,
			collapsed: typeof record.collapsed === "boolean" ? record.collapsed : base.collapsed,
			width,
			expanded: stringList(record.expanded, base.expanded),
			collapsedSections: stringList(record.collapsedSections, base.collapsedSections),
			showAll: stringList(record.showAll, base.showAll),
			hiddenSections: stringList(record.hiddenSections, base.hiddenSections),
			panel: typeof record.panel === "string" ? record.panel : base.panel,
			recents: stringList(record.recents, base.recents).slice(0, 8)
		},
		status: start === 3 ? "ok" : "migrated"
	};
}
/** Reads `key` from `storage` (a throwing storage counts as empty: private mode, blocked cookies). */
function loadSidebar(storage, key, base) {
	let raw = null;
	try {
		raw = storage.load(key);
	} catch {
		raw = null;
	}
	return parseSnapshot(raw, base);
}
/** Writes `state` to `storage` under `key`; a throwing storage (quota, private mode) is ignored. */
function saveSidebar(storage, key, state) {
	try {
		storage.save(key, JSON.stringify(toSnapshot(state)));
	} catch {}
}
//#endregion
export { SIDEBAR_MIGRATIONS, SIDEBAR_SNAPSHOT_VERSION, loadSidebar, parseSnapshot, saveSidebar, toSnapshot };
