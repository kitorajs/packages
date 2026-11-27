//#region src/core/roving/nav.ts
/** Which arrows move in a 1D list: one axis, or all four (a wrapping toolbar or a radio group). */
const ROVING_ORIENTATIONS = [
	"vertical",
	"horizontal",
	"both"
];
/** Text direction; `rtl` mirrors Left and Right so "next" is always reading order (K67). */
const TEXT_DIRECTIONS = ["ltr", "rtl"];
/**
* What a disabled item does (K66): `skip` (menus, toolbars: navigation steps
* over it) or `focusable` (listboxes and grids per WAI-ARIA: it takes focus so
* a screen reader can announce it, but cannot be activated).
*/
const DISABLED_POLICIES = ["skip", "focusable"];
/** Every move a key can mean; 1D uses the first six, a grid all but `next` / `prev`. */
const NAV_MOVES = [
	"next",
	"prev",
	"first",
	"last",
	"pageNext",
	"pagePrev",
	"up",
	"down",
	"left",
	"right",
	"rowStart",
	"rowEnd",
	"gridStart",
	"gridEnd"
];
/** How many items PageUp / PageDown jump in a list when the host gives no page size. */
const DEFAULT_PAGE_SIZE = 10;
/** How many rows PageUp / PageDown jump in a grid when the host gives none. */
const DEFAULT_PAGE_ROWS = 5;
/** Typeahead buffer lifetime: WAI-ARIA's listbox example and React Aria both use about half a second. */
const DEFAULT_TYPEAHEAD_TIMEOUT_MS = 500;
/** Left ↔ Right under RTL; every other key unchanged. */
function mirror(key, dir) {
	if (dir !== "rtl") return key;
	if (key === "ArrowLeft") return "ArrowRight";
	if (key === "ArrowRight") return "ArrowLeft";
	return key;
}
/**
* Alt, Ctrl and Meta arrows belong to the host (word jumps, history, the
* engine's bindings), and Shift arrows to range selection, so a plain key only.
*/
function plain(event) {
	return !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
}
const LIST_ARROWS = {
	vertical: {
		ArrowDown: "next",
		ArrowUp: "prev"
	},
	horizontal: {
		ArrowRight: "next",
		ArrowLeft: "prev"
	},
	both: {
		ArrowDown: "next",
		ArrowRight: "next",
		ArrowUp: "prev",
		ArrowLeft: "prev"
	}
};
/** The move a key means in a 1D list (K63), or `null` when it is not a navigation key. */
function listMove(event, options = {}) {
	if (!plain(event)) return null;
	const key = mirror(event.key, options.dir);
	const arrow = LIST_ARROWS[options.orientation ?? "vertical"][key];
	if (arrow) return arrow;
	if (options.homeEnd !== false && key === "Home") return "first";
	if (options.homeEnd !== false && key === "End") return "last";
	if (key === "PageDown") return "pageNext";
	if (key === "PageUp") return "pagePrev";
	return null;
}
const GRID_KEYS = {
	ArrowUp: "up",
	ArrowDown: "down",
	ArrowLeft: "left",
	ArrowRight: "right",
	Home: "rowStart",
	End: "rowEnd",
	PageUp: "pagePrev",
	PageDown: "pageNext"
};
/** The move a key means in a 2D grid (K64): arrows by cell, Home / End by row, Ctrl+Home / End to the corners. */
function gridMove(event, options = {}) {
	const key = mirror(event.key, options.dir);
	const corner = (event.ctrlKey === true || event.metaKey === true) && !event.altKey && !event.shiftKey;
	if (corner && key === "Home") return "gridStart";
	if (corner && key === "End") return "gridEnd";
	if (!plain(event)) return null;
	return GRID_KEYS[key] ?? null;
}
/** True when navigation may land on `index`. */
function landable(collection, index) {
	if (index < 0 || index >= collection.count) return false;
	if ((collection.disabled ?? "skip") === "focusable") return true;
	return !(collection.isDisabled?.(index) ?? false);
}
/** First landable index walking from `from` by `step` (inclusive), within bounds; `null` when none. */
function firstLandable(collection, from, step) {
	for (let i = from; i >= 0 && i < collection.count; i += step) if (landable(collection, i)) return i;
	return null;
}
/** Landable index nearest to `target`, preferring the `step` direction (a page jump that lands on a disabled item). */
function nearestLandable(collection, target, step) {
	const clamped = Math.min(collection.count - 1, Math.max(0, target));
	return firstLandable(collection, clamped, step) ?? firstLandable(collection, clamped, step === 1 ? -1 : 1);
}
/** Next landable index after `current` by `step`, wrapping when `loop`; `null` at an edge or when nothing is landable. */
function stepLandable(collection, current, step, loop) {
	const n = collection.count;
	for (let k = 1; k <= n; k++) {
		let i = current + step * k;
		if (i < 0 || i >= n) {
			if (!loop) return null;
			i = (i % n + n) % n;
		}
		if (i === current) return null;
		if (landable(collection, i)) return i;
	}
	return null;
}
/**
* Where `move` lands from `current` in a 1D list (K63, K66). `current` is -1
* when nothing is active yet: `next` then lands on the first item, `prev` on
* the last. Returns `null` for no move; never an index outside `0 … count - 1`.
*/
function listIndex(move, current, options) {
	if (options.count <= 0) return null;
	const loop = options.loop ?? false;
	const page = Math.max(1, options.pageSize ?? 10);
	switch (move) {
		case "first": return firstLandable(options, 0, 1);
		case "last": return firstLandable(options, options.count - 1, -1);
		case "next":
		case "down":
		case "right": return current < 0 ? firstLandable(options, 0, 1) : stepLandable(options, current, 1, loop);
		case "prev":
		case "up":
		case "left": return current < 0 ? firstLandable(options, options.count - 1, -1) : stepLandable(options, current, -1, loop);
		case "pageNext": return nearestLandable(options, Math.max(0, current) + page, 1);
		case "pagePrev": return nearestLandable(options, Math.max(0, current) - page, -1);
		default: return null;
	}
}
/**
* Where `move` lands from `current` in a 2D grid (K64, K66). Up / Down keep the
* column, stepping over disabled cells in that column; Down into a short last
* row lands on its last item (the cell below does not exist). `null` = no move.
*/
function gridIndex(move, current, options) {
	const { count } = options;
	if (count <= 0) return null;
	const cols = Math.max(1, Math.floor(options.columns));
	const loop = options.loop ?? false;
	if (current < 0 || current >= count) return firstLandable(options, 0, 1);
	const row = Math.floor(current / cols);
	const rowStart = row * cols;
	const rowEnd = Math.min(count, rowStart + cols) - 1;
	const rows = Math.ceil(count / cols);
	const vertical = (step, by) => {
		const col = current - rowStart;
		for (let r = row + step * by, tries = 0; tries < rows; r += step, tries++) {
			let at = r;
			if (at < 0 || at >= rows) {
				if (!loop || by > 1) return null;
				at = (at % rows + rows) % rows;
			}
			if (at === row) return null;
			const index = Math.min(at * cols + col, count - 1);
			if (landable(options, index)) return index;
		}
		return null;
	};
	switch (move) {
		case "left":
		case "right": {
			const step = move === "right" ? 1 : -1;
			if (options.flow) return stepLandable(options, current, step, loop);
			for (let i = current + step; i >= rowStart && i <= rowEnd; i += step) if (landable(options, i)) return i;
			return null;
		}
		case "up": return vertical(-1, 1);
		case "down": return vertical(1, 1);
		case "rowStart": return firstLandable({
			...options,
			count: rowEnd + 1
		}, rowStart, 1);
		case "rowEnd": {
			const last = firstLandable(options, rowEnd, -1);
			return last !== null && last >= rowStart ? last : null;
		}
		case "gridStart":
		case "first": return firstLandable(options, 0, 1);
		case "gridEnd":
		case "last": return firstLandable(options, count - 1, -1);
		case "pageNext":
		case "pagePrev": {
			const step = move === "pageNext" ? 1 : -1;
			const by = Math.max(1, options.pageRows ?? 5);
			const target = Math.min(rows - 1, Math.max(0, row + step * by));
			if (target === row) return null;
			return nearestLandable(options, Math.min(target * cols + (current - rowStart), count - 1), step);
		}
		default: return null;
	}
}
/**
* A single printable character with no Ctrl, Meta or Alt: a typeahead key. A
* space only continues a search already in progress (alone it activates).
*/
function isTypeaheadKey(event, buffer) {
	if (event.ctrlKey || event.metaKey || event.altKey) return false;
	if ([...event.key].length !== 1) return false;
	return event.key !== " " || buffer.length > 0;
}
/**
* Typeahead per WAI-ARIA: characters typed within `timeout` of each other build
* a prefix searched from the current item; the same character repeated cycles
* through the items starting with it. Matching is case-insensitive and wraps.
*/
function createTypeahead(options = {}) {
	const timeout = options.timeout ?? 500;
	const now = options.now ?? Date.now;
	let typed = "";
	let last = Number.NEGATIVE_INFINITY;
	const live = () => now() - last > timeout ? "" : typed;
	return {
		next(char, current, collection) {
			typed = live() + char.toLowerCase();
			last = now();
			const n = collection.count;
			if (n <= 0) return null;
			const repeated = [...typed].every((c) => c === typed[0]);
			const needle = repeated ? typed[0] ?? "" : typed;
			const start = repeated ? current + 1 : Math.max(0, current);
			for (let k = 0; k < n; k++) {
				const i = ((start + k) % n + n) % n;
				if (landable(collection, i) && collection.labelAt(i).trim().toLowerCase().startsWith(needle)) return i;
			}
			return null;
		},
		buffer: live,
		reset() {
			typed = "";
			last = Number.NEGATIVE_INFINITY;
		}
	};
}
//#endregion
export { DEFAULT_PAGE_ROWS, DEFAULT_PAGE_SIZE, DEFAULT_TYPEAHEAD_TIMEOUT_MS, DISABLED_POLICIES, NAV_MOVES, ROVING_ORIENTATIONS, TEXT_DIRECTIONS, createTypeahead, gridIndex, gridMove, isTypeaheadKey, listIndex, listMove };
