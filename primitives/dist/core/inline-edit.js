//#region src/core/inline-edit.ts
/** The idle state: nothing being edited. */
function initialInlineEditState() {
	return {
		session: null,
		error: null,
		pending: false
	};
}
/** The state after `event` (see file header). Events that make no sense in the current state return it unchanged. */
function inlineEditReducer(state, event) {
	switch (event.type) {
		case "start":
			if (state.pending) return state;
			return {
				session: {
					before: event.value,
					draft: event.value
				},
				error: null,
				pending: false
			};
		case "change":
			if (state.pending) return state;
			return {
				session: {
					before: state.session?.before ?? event.value,
					draft: event.draft
				},
				error: null,
				pending: false
			};
		case "invalid": return {
			...state,
			error: event.error,
			pending: false
		};
		case "submitStart": return state.session ? {
			...state,
			error: null,
			pending: true
		} : state;
		case "submitDone":
		case "cancel": return initialInlineEditState();
		case "submitFailed": return {
			...state,
			error: event.error,
			pending: false
		};
	}
}
/**
* Plans a submit of `draft` against `before`: `busy` while one is pending,
* `invalid` when `validate` returns a message, `unchanged` when the draft equals
* the value from before editing (by `equals`, default `Object.is`), else `submit`.
*/
function planSubmit(state, draft, before, validate, equals = Object.is) {
	if (state.pending) return { kind: "busy" };
	const error = validate?.(draft);
	if (error) return {
		kind: "invalid",
		error
	};
	if (equals(draft, before)) return { kind: "unchanged" };
	return {
		kind: "submit",
		draft
	};
}
/** Keys on the shown value that start editing: Enter, and F2 as in spreadsheets. */
const INLINE_EDIT_START_KEYS = ["Enter", "F2"];
/**
* The editor's key table: Escape cancels; Enter submits a single-line editor,
* while a multi-line one keeps Enter for new lines and submits on Ctrl/⌘+Enter.
* Shift+Enter in a single-line editor still submits (there is no new line to type).
*/
function inlineEditKeyAction(key, { multiline = false, mod = false } = {}) {
	if (key === "Escape") return "cancel";
	if (key === "Enter" && (!multiline || mod)) return "submit";
	return null;
}
/** The message shown for a rejected `onSubmit`: an Error's message, a string as is, else a generic line. */
function submitErrorMessage(reason, fallback = "Could not save") {
	if (reason instanceof Error && reason.message) return reason.message;
	if (typeof reason === "string" && reason) return reason;
	return fallback;
}
//#endregion
export { INLINE_EDIT_START_KEYS, initialInlineEditState, inlineEditKeyAction, inlineEditReducer, planSubmit, submitErrorMessage };
