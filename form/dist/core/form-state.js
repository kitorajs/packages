//#region src/core/form-state.ts
/**
* Outcome of one server round trip:
* - `idle` — nothing submitted yet, or an `$intent` (array add/remove) was applied without submitting
* - `invalid` — server validation failed; `issues` lists the field messages
* - `success` — the handler ran; `result` is what it returned
* - `error` / `conflict` — the handler threw; `error` is the SubmitError JSON (its `fields` are also in `issues`)
*/
const FORM_STATE_STATUSES = [
	"idle",
	"invalid",
	"success",
	"error",
	"conflict"
];
/**
* The state before any submit: `useActionState(action, initialFormState())`.
* `R` defaults to `never` so the initial state fits an action of any result type.
*/
function initialFormState(values = {}) {
	return {
		status: "idle",
		values,
		issues: []
	};
}
const isRecord = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
/** Structural check for a {@link FormState} (a value read back from an untyped boundary). */
function isFormState(x) {
	if (!isRecord(x) || !isRecord(x.values) || !Array.isArray(x.issues)) return false;
	return typeof x.status === "string" && FORM_STATE_STATUSES.includes(x.status);
}
/** The posted key carrying an intent (reserved: never decoded as a value). */
const INTENT_KEY = "$intent";
/** Intents a button may carry. Canonical list. */
const INTENT_ACTIONS = ["append", "remove"];
/** Separates the action from its target in an intent value (`append:items`). */
const INTENT_SEPARATOR = ":";
/** The intent value a button posts. */
function intentValue(action, path) {
	return `${action}:${path}`;
}
const isAction = (s) => INTENT_ACTIONS.includes(s);
/** Parse an intent value; `undefined` when malformed or unknown (ignored, never thrown). */
function parseIntent(raw) {
	const at = raw.indexOf(":");
	if (at <= 0) return void 0;
	const action = raw.slice(0, at);
	const path = raw.slice(at + 1);
	return isAction(action) && path !== "" ? {
		action,
		path
	} : void 0;
}
//#endregion
export { FORM_STATE_STATUSES, INTENT_ACTIONS, INTENT_KEY, INTENT_SEPARATOR, initialFormState, intentValue, isFormState, parseIntent };
