import { subtract } from "../core/geometry.js";
import { pointerWithin } from "../core/collision.js";
//#region src/devtools/model.ts
/** The monitor events the timeline records; `move` is left out on purpose (one per frame would drown the rest). */
const DEVTOOLS_EVENTS = [
	"pending",
	"abort",
	"start",
	"over",
	"end"
];
/** Timeline length: older lines drop off (a debugging aid, not a log store). */
const TIMELINE_LIMIT = 60;
/** Corners the panel can sit in. */
const DEVTOOLS_CORNERS = [
	"bottom-right",
	"bottom-left",
	"top-right",
	"top-left"
];
/** Each target box of the overlay carries its target id here, for tests and the headless check. */
const DEVTOOLS_TARGET_ATTR = "data-dnd-devtools-target";
/** Wraps `detector` (default `pointerWithin`, the engine's) so the devtools can show every hit and its score. */
function traceCollision(detector = pointerWithin) {
	let last = [];
	let count = 0;
	return {
		detector: (input) => {
			last = detector(input);
			count += 1;
			return last;
		},
		hits: () => last,
		passes: () => count
	};
}
/** The modifier trace for a live drag; null when idle or not yet moved. */
function modifierTrace(state) {
	if (!state.pointer || !state.origin) return null;
	const raw = subtract(state.pointer, state.origin);
	const applied = state.transform;
	return {
		raw,
		applied,
		modified: raw.x !== applied.x || raw.y !== applied.y
	};
}
/** `a, b → list after c (move)`: a MoveOp on one line. */
function formatOp(op) {
	const where = op.to.target === null ? `end of ${op.to.container}` : `${op.to.position} ${op.to.target}`;
	return `${op.ids.join(", ")} → ${op.to.container}: ${where} (${op.operation})`;
}
/** The timeline text of an event. `end` takes the end event; the others the drag state or the source. */
function timelineText(event, payload) {
	if ("reason" in payload) return `end · ${payload.reason}${payload.op ? ` · ${formatOp(payload.op)}` : ""}${payload.committed ? "" : " · rolled back"}`;
	if ("phase" in payload) {
		const who = payload.source ? `${payload.source.id} (${payload.source.kind})` : "?";
		if (event === "over") return `over · ${payload.over ? `${payload.over.id} ${payload.over.position}` : "nothing"}`;
		return `${event} · ${who}`;
	}
	return `${event} · ${payload.id} (${payload.kind})`;
}
/** Appends a line, keeping the newest `TIMELINE_LIMIT`. */
function appendTimeline(lines, event, text) {
	const seq = (lines.at(-1)?.seq ?? 0) + 1;
	return [...lines, {
		seq,
		event,
		text
	}].slice(-60);
}
//#endregion
export { DEVTOOLS_CORNERS, DEVTOOLS_EVENTS, DEVTOOLS_TARGET_ATTR, TIMELINE_LIMIT, appendTimeline, formatOp, modifierTrace, timelineText, traceCollision };
