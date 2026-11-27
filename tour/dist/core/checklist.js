//#region src/core/checklist.ts
/** The empty checklist state: nothing done, expanded, not dismissed. */
const INITIAL_CHECKLIST_STATE = {
	done: [],
	collapsed: false,
	dismissed: false
};
/** Pure checklist reducer; unknown ids are accepted (the host may tick a task before the list loads). */
function checklistReducer(state, action) {
	switch (action.type) {
		case "complete": return state.done.includes(action.id) ? state : {
			...state,
			done: [...state.done, action.id]
		};
		case "uncomplete": return state.done.includes(action.id) ? {
			...state,
			done: state.done.filter((id) => id !== action.id)
		} : state;
		case "toggle": return checklistReducer(state, {
			type: state.done.includes(action.id) ? "uncomplete" : "complete",
			id: action.id
		});
		case "collapse": return state.collapsed === action.collapsed ? state : {
			...state,
			collapsed: action.collapsed
		};
		case "dismiss": return {
			...state,
			dismissed: true
		};
		case "restore": return {
			...state,
			dismissed: false
		};
		case "reset": return INITIAL_CHECKLIST_STATE;
	}
}
/** Counts the required tasks done and finds the next open task. */
function checklistProgress(items, state) {
	const required = items.filter((i) => !i.optional);
	const done = required.filter((i) => state.done.includes(i.id)).length;
	const total = required.length;
	const open = (i) => !state.done.includes(i.id);
	return {
		done,
		total,
		percent: total === 0 ? 100 : Math.round(done / total * 100),
		complete: done === total,
		next: required.find(open) ?? items.find(open) ?? null
	};
}
/** Version written into a saved checklist snapshot; `parseChecklist` rejects any other version. */
const CHECKLIST_SNAPSHOT_VERSION = 1;
/** Turns checklist state into a versioned JSON string for storage. */
function serializeChecklist(state) {
	return JSON.stringify({
		v: 1,
		...state
	});
}
/** The saved state, or null when nothing valid is saved. */
function parseChecklist(text) {
	if (text === null) return null;
	let value;
	try {
		value = JSON.parse(text);
	} catch {
		return null;
	}
	if (typeof value !== "object" || value === null || !("v" in value) || value.v !== 1) return null;
	return {
		done: "done" in value && Array.isArray(value.done) ? value.done.filter((v) => typeof v === "string") : [],
		collapsed: "collapsed" in value && value.collapsed === true,
		dismissed: "dismissed" in value && value.dismissed === true
	};
}
//#endregion
export { CHECKLIST_SNAPSHOT_VERSION, INITIAL_CHECKLIST_STATE, checklistProgress, checklistReducer, parseChecklist, serializeChecklist };
