//#region src/state/url-codec.ts
const KEYS = {
	q: "q",
	f: "f",
	s: "s",
	p: "p",
	ps: "ps",
	v: "v",
	hc: "hc",
	co: "co",
	d: "d",
	l: "l"
};
/** Which query key carries each state piece; `exclude` is resolved through
*  this, so a piece and its key can never drift apart. */
const PIECE_KEY = {
	search: "q",
	filters: "f",
	sort: "s",
	pagination: "p",
	pageSize: "ps",
	viewId: "v",
	hiddenColumns: "hc",
	columnOrder: "co",
	density: "d",
	layoutId: "l"
};
function excludedKeys(opts) {
	return new Set((opts?.exclude ?? []).map((piece) => PIECE_KEY[piece]));
}
function ns(opts, key) {
	const prefix = opts?.namespace;
	return prefix ? `${prefix}.${key}` : key;
}
function encodeJson(v) {
	return encodeURIComponent(JSON.stringify(v));
}
function decodeJson(s, fallback) {
	if (!s) return fallback;
	try {
		return JSON.parse(decodeURIComponent(s));
	} catch {
		return fallback;
	}
}
function encodeSort(rules) {
	return rules.map((r) => `${r.fieldId}:${r.direction}`).join(",");
}
function decodeSort(s) {
	if (!s) return [];
	return s.split(",").map((p) => {
		const [fieldId, direction] = p.split(":");
		if (!fieldId || direction !== "asc" && direction !== "desc") return null;
		return {
			fieldId,
			direction
		};
	}).filter(Boolean);
}
/** Read URL state from a `URLSearchParams`. Pass `new URLSearchParams(window.location.search)`. */
function readUrlState(params, options) {
	const skip = excludedKeys(options);
	const get = (k) => skip.has(k) ? null : params.get(ns(options, KEYS[k]));
	const out = {};
	const q = get("q");
	if (q !== null) out.search = q;
	const f = get("f");
	if (f !== null) out.filters = decodeJson(f, []);
	const s = get("s");
	if (s !== null) out.sort = decodeSort(s);
	const p = get("p");
	const ps = get("ps");
	if (!skip.has("p") && (p !== null || ps !== null)) out.pagination = {
		direction: "forward",
		cursor: null,
		page: p ? Math.max(1, Number(p) || 1) : 1
	};
	if (ps !== null) out.pageSize = Math.max(1, Number(ps) || 20);
	const v = get("v");
	if (v !== null) out.viewId = v || null;
	const hc = get("hc");
	if (hc !== null) out.hiddenColumns = hc ? hc.split(",") : [];
	const co = get("co");
	if (co !== null) out.columnOrder = co ? co.split(",") : [];
	const d = get("d");
	if (d === "compact" || d === "comfortable") out.density = d;
	const l = get("l");
	if (l !== null) out.layoutId = l;
	return out;
}
/** Encode the live grid state into a `URLSearchParams`. Mutates `params` so
*  callers can layer multiple grids onto the same query string. */
function writeUrlState(params, state, options) {
	const skip = excludedKeys(options);
	const set = (k, value) => {
		if (skip.has(k)) return;
		const key = ns(options, KEYS[k]);
		if (value === null || value === "") params.delete(key);
		else params.set(key, value);
	};
	set("q", state.search || null);
	set("f", state.filters.length ? encodeJson(state.filters) : null);
	set("s", state.sort.length ? encodeSort(state.sort) : null);
	set("p", state.pagination.page > 1 ? String(state.pagination.page) : null);
	set("ps", state.pageSize !== (options?.defaultPageSize ?? 20) ? String(state.pageSize) : null);
	set("v", state.viewId);
	set("hc", state.hiddenColumns.length ? state.hiddenColumns.join(",") : null);
	set("co", state.columnOrder.length ? state.columnOrder.join(",") : null);
	set("d", state.density === "comfortable" ? null : state.density);
	set("l", state.layoutId === "table" ? null : state.layoutId);
	return params;
}
//#endregion
export { readUrlState, writeUrlState };
