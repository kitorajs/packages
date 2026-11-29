//#region src/devtools/model.ts
/** Record members whose change re-renders a field (every `FieldRecord` key; a record is replaced when one changes). */
const RECORD_KEYS = [
	"value",
	"error",
	"warning",
	"touched",
	"dirty",
	"validating",
	"registered",
	"kind",
	"origin",
	"active",
	"required",
	"disabled",
	"readOnly",
	"options",
	"save"
];
/** Timeline length: older events drop off (the panel is a debugging aid, not a log store). */
const TIMELINE_LIMIT = 200;
/** The members that differ between two records of one field — why its subscribers re-rendered. */
function recordDiff(prev, next) {
	if (prev === void 0) return ["registered"];
	return RECORD_KEYS.filter((k) => !Object.is(prev[k], next[k]));
}
/**
* Fold one inspection into the render stats: a field whose record object was
* replaced since `prev` re-rendered once (fields subscribe by record identity);
* the reason is the members that differ. Untouched fields keep their stats.
*/
function countRenders(prev, next, stats) {
	const before = new Map(prev?.records.map((r) => [r.path, r.record]));
	const out = new Map(stats);
	for (const { path, record } of next.records) {
		const old = before.get(path);
		if (old === record) continue;
		const why = recordDiff(old, record);
		if (why.length === 0) continue;
		out.set(path, {
			count: (stats.get(path)?.count ?? 0) + 1,
			why
		});
	}
	return out;
}
/** Summarize an event for the timeline. Exhaustive over `FormEvent`: a new event type is a compile error here. */
function timelineLine(e) {
	const base = {
		ts: e.ts,
		type: e.type,
		path: e.path ?? "",
		origin: ""
	};
	switch (e.type) {
		case "change": return {
			...base,
			origin: e.origin,
			detail: e.array ? "array" : ""
		};
		case "validate": return {
			...base,
			path: e.scope ?? base.path,
			detail: e.valid ? "valid" : "invalid"
		};
		case "status": return {
			...base,
			detail: e.status
		};
		case "step": return {
			...base,
			detail: `${e.from} → ${e.to}`
		};
		case "errors": return {
			...base,
			detail: `${e.paths.length} path${e.paths.length === 1 ? "" : "s"}`
		};
		case "error": return {
			...base,
			detail: `${e.kind}: ${e.message}`
		};
		case "load": return {
			...base,
			detail: e.status
		};
		case "work": return {
			...base,
			detail: `${e.pending} in flight`
		};
		case "context": return {
			...base,
			detail: e.keys.join(", ")
		};
		case "messages": return {
			...base,
			detail: e.locale
		};
		case "abandon": return {
			...base,
			path: e.lastPath ?? base.path,
			detail: ""
		};
		case "leave": return {
			...base,
			detail: `${e.reason}${e.dirty ? ", dirty" : ""}`
		};
		case "focus":
		case "blur":
		case "submit":
		case "reset":
		case "commit": return {
			...base,
			detail: ""
		};
	}
}
/** One-line preview of a value for the state table: strings quoted, JSON cut to {@link VALUE_PREVIEW_CHARS} with an ellipsis, `undefined` as an em dash. */
function previewValue(v) {
	if (v === void 0) return "—";
	const text = typeof v === "string" ? JSON.stringify(v) : JSON.stringify(v) ?? String(v);
	return text.length > 60 ? `${text.slice(0, 59)}…` : text;
}
//#endregion
export { RECORD_KEYS, TIMELINE_LIMIT, countRenders, previewValue, recordDiff, timelineLine };
