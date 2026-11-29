import { EN_MESSAGES } from "./messages.js";
//#region src/core/types.ts
/**
* English message for a failed `required` rule (the catalog's `required` key; a
* store with `messages` uses its own locale). Override per field by passing a
* string as `required`.
*/
const REQUIRED_MESSAGE = EN_MESSAGES.required;
/**
* Submit lifecycle: `idle → validating → submitting → success | error | conflict`,
* or `validating → invalid` when client validation blocks ("you have
* a typo" is not "the server said no"). Canonical list: {@link SUBMIT_STATUSES}.
*/
const SUBMIT_STATUSES = [
	"idle",
	"validating",
	"submitting",
	"success",
	"error",
	"conflict",
	"invalid"
];
/** Statuses during which a submit is in flight (re-entrant submits are ignored, `Form.Submit` is busy). */
const BUSY_STATUSES = /* @__PURE__ */ new Set(["validating", "submitting"]);
/**
* State of loading a record into a form (`useForm({ load })`). Separate
* from the submit status: a form can be loading while idle, or loaded and
* submitting. `idle` = nothing loading (never loaded, or cancelled).
*/
const LOAD_STATUSES = [
	"idle",
	"loading",
	"loaded",
	"error"
];
/**
* Why a form is being left (gap F), the `reason` of a `leave` event. Closed set:
* - `unmount` — `<Form>` unmounted (in-app navigation; React calls it, once even under StrictMode)
* - `pagehide` — the document is going away; a host that wants a draft on tab close calls `store.leave("pagehide")` itself, the engine never does
*/
const LEAVE_REASONS = ["unmount", "pagehide"];
/**
* Event-bus event kinds: every mutation that can change a
* form-level aggregate (status, issues, dirtiness) emits one, because the
* form-level React hooks re-read on events. Canonical list: {@link FORM_EVENT_TYPES}.
*/
const FORM_EVENT_TYPES = [
	"focus",
	"blur",
	"change",
	"validate",
	"step",
	"submit",
	"abandon",
	"leave",
	"status",
	"reset",
	"commit",
	"errors",
	"error",
	"load",
	"work",
	"context",
	"messages"
];
//#endregion
export { BUSY_STATUSES, FORM_EVENT_TYPES, LEAVE_REASONS, LOAD_STATUSES, REQUIRED_MESSAGE, SUBMIT_STATUSES };
